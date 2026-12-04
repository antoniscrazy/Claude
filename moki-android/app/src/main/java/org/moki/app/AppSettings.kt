package org.moki.app

import android.content.Context
import android.content.SharedPreferences
import org.json.JSONObject

/** Einstellungen der Web-Seite (Bridge) und der gemerkte Stand der Abfrage. */
class AppSettings(context: Context) {
    private val p: SharedPreferences =
        context.applicationContext.getSharedPreferences("moki_prefs", Context.MODE_PRIVATE)

    companion object {
        val KEYS = listOf("push", "updates", "games", "announce", "sound", "vibrate")
        val DEFAULTS = mapOf(
            "push" to true, "updates" to true, "games" to true,
            "announce" to true, "sound" to true, "vibrate" to false
        )
    }

    fun get(key: String): Boolean = p.getBoolean("s_$key", DEFAULTS[key] ?: false)

    fun toJson(): String {
        val o = JSONObject()
        for (k in KEYS) o.put(k, get(k))
        return o.toString()
    }

    /** Uebernimmt nur bekannte Schluessel mit Boolean-Wert; alles andere wird ignoriert. */
    fun applyJson(json: String) {
        val o = try { JSONObject(json) } catch (_: Exception) { return }
        val e = p.edit()
        for (k in KEYS) if (o.has(k) && o.opt(k) is Boolean) e.putBoolean("s_$k", o.getBoolean(k))
        e.apply()
    }

    var permissionAsked: Boolean
        get() = p.getBoolean("perm_asked", false)
        set(v) { p.edit().putBoolean("perm_asked", v).apply() }

    // ---- gemerkter Stand der Hintergrund-Abfrage ----
    var initialized: Boolean
        get() = p.getBoolean("seen_init", false)
        set(v) { p.edit().putBoolean("seen_init", v).apply() }

    var updateId: String?
        get() = p.getString("seen_update", null)
        set(v) { p.edit().putString("seen_update", v).apply() }

    var gameIds: Set<String>
        get() = p.getStringSet("seen_games", emptySet()) ?: emptySet()
        set(v) { p.edit().putStringSet("seen_games", v.toSet()).apply() }

    var announceIds: Set<String>
        get() = p.getStringSet("seen_announce", emptySet()) ?: emptySet()
        set(v) { p.edit().putStringSet("seen_announce", v.toSet()).apply() }
}
