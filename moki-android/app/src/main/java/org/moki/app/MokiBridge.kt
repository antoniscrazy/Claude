package org.moki.app

import android.content.Intent
import android.content.pm.PackageManager
import android.net.Uri
import android.os.Build
import android.provider.Settings
import android.webkit.JavascriptInterface
import androidx.core.content.ContextCompat

/** JavaScript-Schnittstelle "MokiApp". Nur Strings als Rueckgabe. */
class MokiBridge(private val activity: MainActivity, private val settings: AppSettings) {

    @JavascriptInterface
    fun getSettings(): String = settings.toJson()

    @JavascriptInterface
    fun setSettings(json: String?) {
        if (json != null) settings.applyJson(json)
    }

    @JavascriptInterface
    fun getPermission(): String {
        if (Build.VERSION.SDK_INT < 33) return "granted"
        val ok = ContextCompat.checkSelfPermission(activity, android.Manifest.permission.POST_NOTIFICATIONS) ==
            PackageManager.PERMISSION_GRANTED
        return when {
            ok -> "granted"
            settings.permissionAsked -> "denied"
            else -> "unknown"
        }
    }

    @JavascriptInterface
    fun requestPermission() {
        activity.runOnUiThread { activity.requestNotificationPermission() }
    }

    @JavascriptInterface
    fun openSystemSettings() {
        activity.runOnUiThread {
            val i = if (Build.VERSION.SDK_INT >= 26)
                Intent(Settings.ACTION_APP_NOTIFICATION_SETTINGS)
                    .putExtra(Settings.EXTRA_APP_PACKAGE, activity.packageName)
            else Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.parse("package:" + activity.packageName))
            try { activity.startActivity(i) } catch (_: Exception) {}
        }
    }

    @JavascriptInterface
    fun testNotification() {
        Notifier.show(
            activity,
            Notice(Category.UPDATES, "test:" + System.currentTimeMillis(), "Moki", "Moki: So klingt eine Meldung.", null),
            settings
        )
    }
}
