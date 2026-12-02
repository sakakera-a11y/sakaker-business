plugins { id("com.android.application") }

android {
    namespace = "co.sakaker.business"
    compileSdk = 35
    defaultConfig {
        applicationId = "co.sakaker.business"
        minSdk = 26
        targetSdk = 35
        versionCode = 1
        versionName = "1.0.0"
    }
}
dependencies {
    implementation("androidx.browser:browser:1.8.0")
}
