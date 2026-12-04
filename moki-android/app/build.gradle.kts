import java.util.Properties

plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}

// Signierdaten kommen aus keystore.properties (nicht im Repo) oder aus Umgebungsvariablen.
val ksProps = Properties().apply {
    val f = rootProject.file("keystore.properties")
    if (f.exists()) f.inputStream().use { load(it) }
}
fun sign(key: String, env: String): String? = ksProps.getProperty(key) ?: System.getenv(env)

android {
    namespace = "org.moki.app"
    compileSdk = 34

    defaultConfig {
        applicationId = "org.moki.app"
        minSdk = 24
        targetSdk = 34
        versionCode = 2
        versionName = "1.1"
    }

    signingConfigs {
        create("release") {
            val path = sign("storeFile", "MOKI_KEYSTORE")
            if (path != null) {
                storeFile = file(path)
                storePassword = sign("storePassword", "MOKI_STORE_PASSWORD")
                keyAlias = sign("keyAlias", "MOKI_KEY_ALIAS") ?: "moki"
                keyPassword = sign("keyPassword", "MOKI_KEY_PASSWORD")
            }
        }
    }

    buildTypes {
        release {
            isMinifyEnabled = false
            if (sign("storeFile", "MOKI_KEYSTORE") != null) {
                signingConfig = signingConfigs.getByName("release")
            }
        }
    }
    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
    kotlinOptions { jvmTarget = "17" }
}

dependencies {
    implementation("androidx.core:core-ktx:1.13.1")
    implementation("androidx.activity:activity-ktx:1.9.1")
    implementation("androidx.core:core-splashscreen:1.0.1")
    implementation("androidx.work:work-runtime:2.9.1")
    testImplementation("junit:junit:4.13.2")
    testImplementation("org.json:json:20240303")
}
