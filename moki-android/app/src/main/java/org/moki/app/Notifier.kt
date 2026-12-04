package org.moki.app

import android.Manifest
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.graphics.Color
import android.os.Build
import androidx.core.app.NotificationCompat
import androidx.core.app.NotificationManagerCompat
import androidx.core.content.ContextCompat

object Notifier {
    const val EXTRA_TARGET = "moki_target"

    fun hasPermission(c: Context): Boolean {
        if (Build.VERSION.SDK_INT >= 33 &&
            ContextCompat.checkSelfPermission(c, Manifest.permission.POST_NOTIFICATIONS) !=
            PackageManager.PERMISSION_GRANTED) return false
        return NotificationManagerCompat.from(c).areNotificationsEnabled()
    }

    private fun base(cat: Category) = when (cat) {
        Category.UPDATES -> "updates" to "Updates"
        Category.GAMES -> "games" to "Neue Spiele"
        Category.ANNOUNCE -> "announce" to "Ankuendigungen"
    }

    /** Eigener Kanal je Kombination aus Ton und Vibration, weil Kanaele nachtraeglich nicht aenderbar sind. */
    fun channelId(cat: Category, sound: Boolean, vibrate: Boolean): String =
        base(cat).first + "_" + (if (sound) "sound" else "silent") + "_" + (if (vibrate) "vib" else "novib")

    private fun ensureChannel(c: Context, cat: Category, sound: Boolean, vibrate: Boolean): String {
        val id = channelId(cat, sound, vibrate)
        if (Build.VERSION.SDK_INT >= 26) {
            val nm = c.getSystemService(NotificationManager::class.java)
            if (nm.getNotificationChannel(id) == null) {
                val name = base(cat).second + " (" + (if (sound) "Ton" else "ohne Ton") +
                    (if (vibrate) ", Vibration" else "") + ")"
                val ch = NotificationChannel(id, name, NotificationManager.IMPORTANCE_DEFAULT)
                if (!sound) ch.setSound(null, null) // sonst Standardton
                ch.enableVibration(vibrate)
                if (vibrate) ch.vibrationPattern = longArrayOf(0, 250, 150, 250)
                ch.lightColor = Color.parseColor("#00e5a8")
                nm.createNotificationChannel(ch)
            }
        }
        return id
    }

    /** Zeigt eine Meldung, wenn die Erlaubnis da ist. Gibt zurueck, ob sie gesendet wurde. */
    fun show(c: Context, n: Notice, s: AppSettings): Boolean {
        if (!hasPermission(c)) return false
        val sound = s.get("sound")
        val vib = s.get("vibrate")
        val chId = ensureChannel(c, n.category, sound, vib)

        val open = Intent(c, MainActivity::class.java).apply {
            flags = Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_SINGLE_TOP
            putExtra(EXTRA_TARGET, n.target ?: "")
        }
        val rc = n.key.hashCode()
        val pi = PendingIntent.getActivity(
            c, rc, open, PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )
        val b = NotificationCompat.Builder(c, chId)
            .setSmallIcon(R.drawable.ic_stat_moki)
            .setColor(Color.parseColor("#00e5a8"))
            .setContentTitle(n.title)
            .setContentText(n.text)
            .setStyle(NotificationCompat.BigTextStyle().bigText(n.text))
            .setContentIntent(pi)
            .setAutoCancel(true)
            .setPriority(NotificationCompat.PRIORITY_DEFAULT)
        if (Build.VERSION.SDK_INT < 26) { // vor Kanaelen: pro Meldung
            var d = 0
            if (sound) d = d or NotificationCompat.DEFAULT_SOUND
            if (vib) d = d or NotificationCompat.DEFAULT_VIBRATE
            b.setDefaults(d)
        }
        return try {
            NotificationManagerCompat.from(c).notify(rc, b.build()); true
        } catch (_: SecurityException) { false }
    }
}
