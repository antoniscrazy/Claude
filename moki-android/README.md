# Moki Android-App

Duenner WebView-Rahmen um https://mokiorg.netlify.app (Kotlin, eine Activity). Keine Seitendaten in der APK.

1. Installieren: Moki.apk aufs Handy, "Unbekannte Quellen" fuer den Dateimanager/Browser erlauben, antippen.
2. Start-Adresse aendern: `app/src/main/res/values/strings.xml` (`start_url` und `start_host`).
3. Bauen (JDK 17+, Android SDK 34): `export ANDROID_HOME=...; ./gradlew assembleDebug` (unsigniert/Debug) oder `assembleRelease`.
4. Signieren: Umgebungsvariablen `MOKI_KEYSTORE`, `MOKI_STORE_PASSWORD`, `MOKI_KEY_ALIAS`, `MOKI_KEY_PASSWORD` setzen oder `keystore.properties` (storeFile, storePassword, keyAlias, keyPassword) im Projektordner anlegen. Beides nicht committen.
5. Den Keystore sichern: ohne denselben Schluessel laesst sich die App nicht ueber die alte hinweg aktualisieren.
