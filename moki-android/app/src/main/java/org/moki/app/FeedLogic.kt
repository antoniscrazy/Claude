package org.moki.app

import org.json.JSONArray
import org.json.JSONObject

/** Reine Logik ohne Android-Klassen (auf der JVM testbar). */

data class Game(val id: String, val title: String)
data class Update(val id: String, val title: String, val text: String)
data class Announcement(val id: String, val title: String, val body: String)
data class Feed(val update: Update?, val games: List<Game>)

enum class Category { UPDATES, GAMES, ANNOUNCE }

/** target = null: Startseite; sonst Pfad/Fragment relativ zur Start-Adresse, z. B. "#/spiel/zilcargo". */
data class Notice(
    val category: Category,
    val key: String,
    val title: String,
    val text: String,
    val target: String?
)

data class Seen(
    val initialized: Boolean,
    val updateId: String?,
    val gameIds: Set<String>,
    val announceIds: Set<String>
)

data class Flags(val push: Boolean, val updates: Boolean, val games: Boolean, val announce: Boolean)

data class Result(val notices: List<Notice>, val newSeen: Seen)

object FeedLogic {
    const val MAX_NOTICES = 3
    private val FEED_RE = Regex(
        "<script type=\"application/json\" id=\"moki-app-feed\">(.*?)</script>",
        RegexOption.DOT_MATCHES_ALL
    )

    fun parseFeed(html: String): Feed? {
        val m = FEED_RE.find(html) ?: return null
        return try {
            val o = JSONObject(m.groupValues[1])
            val u = o.optJSONObject("update")?.let {
                val id = it.optString("id")
                if (id.isEmpty()) null else Update(id, it.optString("title"), it.optString("text"))
            }
            val arr = o.optJSONArray("games") ?: JSONArray()
            val games = ArrayList<Game>()
            for (i in 0 until arr.length()) {
                val g = arr.optJSONObject(i) ?: continue
                val id = g.optString("id")
                if (id.isNotEmpty()) games.add(Game(id, g.optString("title", id)))
            }
            Feed(u, games)
        } catch (_: Exception) { null }
    }

    fun parseAnnouncements(json: String): List<Announcement> {
        return try {
            val arr = JSONArray(json)
            val out = ArrayList<Announcement>()
            for (i in 0 until arr.length()) {
                val a = arr.optJSONObject(i) ?: continue
                val id = a.opt("id")?.toString() ?: continue
                if (id.isEmpty() || id == "null") continue
                out.add(Announcement(id, a.optString("title"), a.optString("body")))
            }
            out
        } catch (_: Exception) { emptyList() }
    }

    fun gamesText(newGames: List<Game>): String {
        val names = newGames.map { it.title }
        return when {
            names.size <= 3 -> if (names.size == 1) names[0]
                else names.dropLast(1).joinToString(", ") + " und " + names.last()
            else -> names.take(2).joinToString(", ") + " und ${names.size - 2} weitere"
        }
    }

    /**
     * feed/announcements = null bedeutet: Abruf fehlgeschlagen, dann bleibt der Stand dieser Quelle unveraendert.
     * Erster Lauf: nur Stand speichern. Stand wird immer aktualisiert, auch wenn nichts gemeldet wird.
     */
    fun evaluate(feed: Feed?, announcements: List<Announcement>?, seen: Seen, flags: Flags): Result {
        val notices = ArrayList<Notice>()
        var updateId = seen.updateId
        var gameIds = seen.gameIds
        var announceIds = seen.announceIds
        val report = seen.initialized && flags.push

        if (feed != null) {
            feed.update?.let { u ->
                if (u.id != updateId) {
                    if (report && flags.updates)
                        notices.add(Notice(Category.UPDATES, "update:${u.id}", "Neues Update",
                            listOf(u.title, u.text).filter { it.isNotBlank() }.joinToString(": "), null))
                    updateId = u.id
                }
            }
            val newGames = feed.games.filter { it.id !in seen.gameIds }
            if (newGames.isNotEmpty()) {
                if (report && flags.games) {
                    val one = newGames.size == 1
                    notices.add(Notice(Category.GAMES, "games:" + newGames.joinToString(",") { it.id },
                        if (one) "Neues Spiel" else "Neue Spiele", gamesText(newGames),
                        if (one) "#/spiel/${newGames[0].id}" else null))
                }
                gameIds = seen.gameIds + newGames.map { it.id }
            }
        }
        if (announcements != null) {
            val fresh = announcements.filter { it.id !in seen.announceIds }
            if (report && flags.announce) {
                for (a in fresh) notices.add(
                    Notice(Category.ANNOUNCE, "announce:${a.id}", a.title.ifBlank { "Ankuendigung" }, a.body, null)
                )
            }
            // Nur aktuell aktive Ids merken, alte Ids fallen heraus.
            announceIds = announcements.map { it.id }.toSet()
        }

        return Result(limit(notices), Seen(seen.initialized || feed != null || announcements != null,
            updateId, gameIds, announceIds))
    }

    /** Hoechstens MAX_NOTICES; der Rest wird zu einer Sammelmeldung. */
    fun limit(n: List<Notice>): List<Notice> {
        if (n.size <= MAX_NOTICES) return n
        val keep = n.take(MAX_NOTICES - 1)
        val rest = n.drop(MAX_NOTICES - 1)
        val summary = Notice(rest[0].category, "summary:" + rest.joinToString(",") { it.key },
            "Neuigkeiten bei Moki", "${rest.size} weitere Meldungen", null)
        return keep + summary
    }
}
