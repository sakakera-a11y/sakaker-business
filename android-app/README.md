# Sakaker Business Android

Independent Android application for **https://business.sakaker.co/**.

- Application ID: `co.sakaker.business` (separate from Sakaker Official)
- Uses AndroidX Browser **Custom Tabs** to preserve browser-based login/session behavior.
- Provides an actual native landing screen underneath the Custom Tab, so closing the tab returns to app content rather than a blank template.
- Includes Arabic and English strings that follow the device language.
- Minimum Android API 26; compile/target API 35; JDK 17; Gradle 8.9.

## Build
Run the **Build Sakaker Business Android app** workflow in GitHub Actions. It builds an installable debug APK and attaches it as a workflow artifact. The debug APK is suitable for testing; a production signed release requires a separate signing key and release workflow.
