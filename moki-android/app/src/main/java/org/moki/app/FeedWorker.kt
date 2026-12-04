package org.moki.app

import android.content.Context
import androidx.work.Constraints
import androidx.work.ExistingPeriodicWorkPolicy
import androidx.work.NetworkType
import androidx.work.PeriodicWorkRequestBuilder
import androidx.work.WorkManager
import androidx.work.Worker
import androidx.work.WorkerParameters
import java.net.HttpURLConnection
import java.net.URL
import java.util.concurrent.TimeUnit

/** Fragt alle 15 Minuten Startseite (Feed) und Supabase (Ankuendigungen) ab. Fehler werden still ignoriert. */
class FeedWorker(ctx: Context, params: WorkerParameters) : Worker(ctx, params) {

    override fun doWork(): Result {
        val ctx = applicationContext
        val s = AppSettings(ctx)
        val base = ctx.getString(R.string.start_url).trimEnd('/')
        try {
            val feed = Net.get("$base/?t=${System.currentTimeMillis()}")?.let { FeedLogic.parseFeed(it) }
            val ann = Net.post(
                ctx.getString(R.string.sb_url) + "/rest/v1/rpc/moki_announcements_active", "{}",
                mapOf("apikey" to ctx.getString(R.string.sb_key),
                    "Authorization" to "Bearer " + ctx.getString(R.string.sb_key))
            )?.let { FeedLogic.parseAnnouncements(it) }

            val seen = Seen(s.initialized, s.updateId, s.gameIds, s.announceIds)
            val flags = Flags(s.get("push"), s.get("updates"), s.get("games"), s.get("announce"))
            val r = FeedLogic.evaluate(feed, ann, seen, flags)
            // Stand zuerst speichern: nie zweimal dieselbe Meldung.
            s.initialized = r.newSeen.initialized
            s.updateId = r.newSeen.updateId
            s.gameIds = r.newSeen.gameIds
            s.announceIds = r.newSeen.announceIds
            for (n in r.notices) Notifier.show(ctx, n, s)
        } catch (_: Exception) {
            // still ignorieren, naechster Lauf probiert es erneut
        }
        return Result.success()
    }

    companion object {
        const val NAME = "moki_feed"
        fun schedule(ctx: Context) {
            val req = PeriodicWorkRequestBuilder<FeedWorker>(15, TimeUnit.MINUTES)
                .setConstraints(Constraints.Builder().setRequiredNetworkType(NetworkType.CONNECTED).build())
                .build()
            WorkManager.getInstance(ctx).enqueueUniquePeriodicWork(NAME, ExistingPeriodicWorkPolicy.KEEP, req)
        }
    }
}

object Net {
    fun get(url: String): String? = request(url, null, emptyMap())
    fun post(url: String, body: String, headers: Map<String, String>): String? = request(url, body, headers)

    private fun request(url: String, body: String?, headers: Map<String, String>): String? {
        val c = URL(url).openConnection() as HttpURLConnection
        return try {
            c.connectTimeout = 15000
            c.readTimeout = 20000
            c.useCaches = false
            c.setRequestProperty("Cache-Control", "no-cache")
            headers.forEach { (k, v) -> c.setRequestProperty(k, v) }
            if (body != null) {
                c.requestMethod = "POST"
                c.doOutput = true
                c.setRequestProperty("Content-Type", "application/json")
                c.outputStream.use { it.write(body.toByteArray()) }
            }
            if (c.responseCode !in 200..299) null
            else c.inputStream.bufferedReader().use { it.readText() }
        } catch (_: Exception) { null } finally { c.disconnect() }
    }
}
