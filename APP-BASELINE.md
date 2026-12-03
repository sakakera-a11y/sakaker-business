# SAKAKER BUSINESS — App Baseline

## محفوظ النسخة المرجعية

- ملف Android الموجود في جذر المستودع: `business.apk`
- معرّف الحزمة الظاهر في صفحة البناء: `co.sakaker.business`
- الموقع الذي يفتحه التطبيق: `https://business.sakaker.co`
- الإصدار الظاهر في صفحة البناء: `1.0.0`
- حالة الاستخدام: نسخة Android مرجعية للاختبار والاستدعاء عند تطوير أو مقارنة تطبيقات SAKAKER BUSINESS.

## رابط تنزيل Android المباشر

`https://raw.githubusercontent.com/sakakera-a11y/sakaker-business/main/business.apk`

## حدود التوافق

ملف APK هو حزمة تثبيت Android فقط، ولا يمكن تثبيته على iPhone أو iPad أو أنظمة Apple. وجود معماريات Android متعددة داخل APK لا يحوله إلى تطبيق iOS.

للتوافق متعدد الأنظمة يجب الاحتفاظ بمصدر المشروع وإنتاج مخرجات منفصلة:
- Android: APK أو AAB.
- iOS/iPadOS: مشروع iOS أصلي أو بناء WebView/PWA مناسب، ثم توقيعه وتوزيعه وفق متطلبات Apple.
- الويب: الموقع المتجاوب و/أو PWA ليعمل من المتصفح على Android وiPhone وغيرها.

## قواعد المحافظة على النسخة

1. لا تستبدل `business.apk` قبل اختبار النسخة الجديدة ومقارنة معرّف الحزمة والتوقيع والإصدار.
2. احتفظ بنسخة المصدر القابلة للبناء؛ ملف APK وحده ليس مشروعاً مصدرياً قابلاً للتحرير أو إعادة البناء.
3. عند إصدار نسخة جديدة، حدّث رقم الإصدار وسجّل تاريخ البناء وملفات التوزيع لكل منصة بشكل منفصل.
4. استخدم معرّف الحزمة نفسه فقط عندما تكون النسخة الجديدة موقعة بالمفتاح نفسه؛ وإلا فقد يتعذر التحديث فوق النسخة المثبتة.

## Reference-use policy

The owner confirmed that this generated app opens the Business site and works as expected. Keep the root `business.apk` as the known-good Android reference for future troubleshooting and comparison. Do not overwrite it with a rebuild or a different generator output without first preserving a separately named copy and confirming the new build works.

Direct raw download URL (Android only):
https://raw.githubusercontent.com/sakakera-a11y/sakaker-business/main/business.apk

The repository also contains an Android source/build workflow. Its output must be treated as a separate build until it has been tested against this reference. An APK is a compiled package, not the editable source project, and cannot by itself be converted into a native iOS app.

## Cross-platform release checklist

- [ ] Android APK: build, install, and test on real Android devices.
- [ ] Android AAB: produce separately for Google Play and test its signing/update path.
- [ ] iOS/iPadOS: create and test a separate Apple-compatible build (IPA) with Apple signing; do not reuse the APK.
- [ ] PWA: verify installability and core site functions in Android browsers and iOS Safari.
- [ ] Keep package/bundle identifiers, version numbers, signing credentials, and release files documented separately for each platform.


## Approved build details captured from the builder

- Builder-reported package ID: `co.sakaker.business`
- Builder-reported version: `1.0.0`
- Builder-reported output size: APK 10.0 MB; AAB 9.2 MB
- Signing fingerprints shown by the builder:
  - SHA-256: `3D:68:CC:8F:79:7E:AB:0B:4A:45:91:3A:AA:C1:70:07:6E:F6:2A:5A:FB:8F:D9:F5:40:8E:42:95:7D:08:BD:A5:19`
  - SHA-1: `D8:F0:AC:B0:33:3C:83:3E:00:32:34:13:99:B4:54:D1:4F:5B:C2:09`

The fingerprints above are transcribed from the builder screen. Verify the actual APK certificate with Android build tools before relying on them for an update. Matching the package ID is not enough; an Android update generally must also be signed with the compatible signing key.

## Reusable baseline for other SAKAKER apps

Use this successful build as a behavior and quality reference when creating or repairing another app:
1. Preserve the reference APK unchanged as a recovery copy.
2. Record each new app's target URL, display name, application ID, version, orientation, and navigation behavior.
3. Test login/session persistence, back navigation, external links, downloads/uploads, media, and side-menu opening/closing on a real device.
4. Check portrait and landscape layouts, small screens, and text readability.
5. Save each tested build separately with its platform, version, build date, and signing information. Do not replace the known-good APK until its replacement passes testing.

## Platform deliverables

The `business.apk` file is an Android installer only. It does not run on iPhone/iPad and cannot be turned into an iOS app by renaming or repackaging. To support multiple operating systems, keep the website as the shared experience and create separate outputs:
- Android: APK for direct installation and AAB for Google Play.
- iOS/iPadOS: a separate Apple-compatible iOS build (IPA) made from an iOS-capable source project, signed and distributed under Apple's requirements.
- Other phones and desktops: responsive website and/or PWA, tested in their supported browsers.

The existing `android-app/` source/build workflow is a separate Android project; do not assume it is the source project used by the generated reference APK. A compiled APK is not an editable builder project. Keep the original builder project/source if future rebuilds are required.
