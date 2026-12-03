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
