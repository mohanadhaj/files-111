# 📱 دليل بناء تطبيق عقارات الجوف للموبايل

## 🎯 نظرة عامة

تطبيق موبايل أصلي (Native) لأجهزة iOS و Android مبني بـ React Native و Expo

---

## 🚀 البدء السريع

### 1. تثبيت المتطلبات

```bash
# تثبيت Node.js (الإصدار 16 أو أحدث)
# قم بتحميله من: https://nodejs.org

# تثبيت Expo CLI
npm install -g expo-cli

# أو استخدم npx مباشرة (بدون تثبيت)
npx expo --version
```

### 2. إنشاء المشروع

```bash
# إنشاء مجلد المشروع
mkdir JoufPropertiesApp
cd JoufPropertiesApp

# نسخ الملفات
# ضع ملف App.js في المجلد الرئيسي
# ضع ملف app.json في المجلد الرئيسي
# أعد تسمية app-package.json إلى package.json

# تثبيت المكتبات
npm install
```

### 3. تشغيل التطبيق

```bash
# للتشغيل على جميع المنصات
npm start

# للتشغيل على Android فقط
npm run android

# للتشغيل على iOS فقط (Mac فقط)
npm run ios

# للتشغيل على المتصفح
npm run web
```

---

## 📲 التشغيل على الهاتف

### طريقة 1: باستخدام Expo Go (الأسهل)

1. ##حمّل تطبيق
   - Android: https://play.google.com/store/apps/details?id=host.exp.exponent
   - iOS: https://apps.apple.com/app/expo-go/id982107779

2. **شغّل التطبيق**
   ```bash
   npm start
   ```

3. **امسح QR Code**
   - Android: استخدم تطبيق Expo Go مباشرة
   - iOS: استخدم كاميرا الهاتف

✅ **ميزة**: سريع وسهل للتجربة
❌ **عيب**: يتطلب اتصال بالإنترنت

### طريقة 2: بناء APK/IPA (للاستخدام الفعلي)

انظر قسم "البناء للإنتاج" أدناه

---

## 🔧 إعداد بيئة التطوير

### لنظام Windows (تطوير Android)

```bash
# 1. تثبيت Android Studio
# قم بتحميله من: https://developer.android.com/studio

# 2. تثبيت Android SDK
# من داخل Android Studio:
# Tools → SDK Manager → SDK Platforms
# حدد Android 13 (API 33)

# 3. إعداد متغيرات البيئة
# أضف للـ Path:
C:\Users\YOUR_USERNAME\AppData\Local\Android\Sdk\platform-tools
C:\Users\YOUR_USERNAME\AppData\Local\Android\Sdk\tools

# 4. إنشاء Emulator
# من Android Studio:
# Tools → Device Manager → Create Virtual Device
```

### لنظام Mac (تطوير iOS و Android)

```bash
# 1. تثبيت Xcode (للـ iOS)
# من App Store

# 2. تثبيت Xcode Command Line Tools
xcode-select --install

# 3. تثبيت CocoaPods (مدير المكتبات لـ iOS)
sudo gem install cocoapods

# 4. تثبيت Android Studio (للـ Android)
# نفس خطوات Windows
```

---

## 📦 البناء للإنتاج

### البناء باستخدام EAS (Expo Application Services)

#### 1. إعداد EAS

```bash
# تثبيت EAS CLI
npm install -g eas-cli

# تسجيل الدخول (أو إنشاء حساب)
eas login

# إعداد المشروع
eas build:configure
```

#### 2. بناء تطبيق Android (APK)

```bash
# بناء APK للتوزيع الداخلي
eas build --platform android --profile preview

# بناء AAB لرفعه على Google Play
eas build --platform android --profile production

# تحميل الملف بعد اكتمال البناء
# سيتم إرسال رابط التحميل عبر البريد أو يمكنك تحميله من لوحة Expo
```

**ملاحظات:**
- APK: ملف يمكن تثبيته مباشرة على أي جهاز Android
- AAB: ملف مخصص لـ Google Play Store (حجم أصغر)

#### 3. بناء تطبيق iOS (IPA)

```bash
# يتطلب حساب Apple Developer (99$ سنوياً)

# بناء للتطوير
eas build --platform ios --profile development

# بناء للإنتاج
eas build --platform ios --profile production
```

**ملاحظة:** بناء iOS يتطلب:
- Apple Developer Account
- معرّف Bundle Identifier فريد
- شهادات توقيع رقمية

---

## 🏪 النشر على المتاجر

### Google Play Store (Android)

#### المتطلبات:
- حساب Google Play Developer (رسوم تسجيل لمرة واحدة: 25$)
- ملف AAB (Android App Bundle)

#### الخطوات:

1. **إنشاء حساب المطور**
   - اذهب إلى https://play.google.com/console
   - سجل كمطور ادفع الرسوم

2. **إنشاء تطبيق جديد**
   - من Console اختر "Create App"
   - املأ معلومات التطبيق

3. **تحضير البيانات المطلوبة:**
   - أيقونة التطبيق (512x512 px)
   - صور شاشات التطبيق (2-8 صور)
   - وصف التطبيق بالعربية
   - سياسة الخصوصية (يمكن إنشاؤها مجاناً)

4. **رفع الملف**
   - اختر "Production" أو "Internal Testing"
   - ارفع ملف AAB
   - املأ جميع المعلومات المطلوبة
   - أرسل للمراجعة

5. **انتظر الموافقة**
   - عادة من 1-3 أيام
   - قد يتم طلب تعديلات

### App Store (iOS)

#### المتطلبات:
- حساب Apple Developer (99$ سنوياً)
- جهاز Mac للتطوير
- ملف IPA

#### الخطوات:

1. **إنشاء حساب المطور**
   - اذهب إلى https://developer.apple.com
   - سجل كمطور وادفع الرسوم

2. **إنشاء App ID**
   - من Certificates, Identifiers & Profiles
   - أنشئ App ID جديد

3. **تحضير في App Store Connect**
   - اذهب إلى https://appstoreconnect.apple.com
   - أنشئ تطبيق جديد

4. **تحضير البيانات:**
   - أيقونة 1024x1024 px
   - صور شاشات حسب أحجام الأجهزة
   - وصف بالعربية
   - معلومات الخصوصية

5. **رفع البناء**
   ```bash
   # باستخدام EAS
   eas submit --platform ios
   ```

6. **إرسال للمراجعة**
   - املأ جميع المعلومات
   - أرسل للمراجعة
   - الموافقة عادة 24-48 ساعة

---

## 🎨 تخصيص التطبيق

### تغيير الأيقونة والشاشة الافتتاحية

1. **إنشاء الأيقونة**
   - حجم: 1024x1024 px
   - صيغة: PNG بخلفية شفافة
   - احفظها باسم `icon.png` في مجلد `assets/`

2. **إنشاء شاشة البداية (Splash)**
   - حجم: 1284x2778 px
   - صيغة: PNG
   - احفظها باسم `splash.png` في مجلد `assets/`

3. **إنشاء Adaptive Icon (Android)**
   - حجم: 1024x1024 px
   - اجعل الأيقونة في دائرة بقطر 66%
   - احفظها باسم `adaptive-icon.png` في مجلد `assets/`

### تغيير الألوان والعلامة التجارية

في ملف `App.js`، عدّل على:

```javascript
// الألوان الرئيسية
const COLORS = {
  primary: '#059669',      // اللون الأساسي
  secondary: '#0c4a6e',    // اللون الثانوي
  accent: '#f59e0b',       // لون التمييز
  background: '#0c4a6e',   // لون الخلفية
};
```

---

## 🔌 الربط بالسيرفر

### إعداد API في التطبيق

في ملف `App.js`، أضف:

```javascript
// في أعلى الملف
const API_URL = 'https://your-server.com/api';
const API_KEY = 'your-api-key';

// دالة لجلب العقارات من السيرفر
const fetchPropertiesFromServer = async () => {
  try {
    const response = await fetch(`${API_URL}/properties`, {
      headers: {
        'Authorization': `Bearer ${API_KEY}`
      }
    });
    const data = await response.json();
    setProperties(data.properties);
  } catch (error) {
    console.error('Error fetching properties:', error);
  }
};

// دالة لإضافة عقار للسيرفر
const addPropertyToServer = async (propertyData) => {
  try {
    const response = await fetch(`${API_URL}/properties`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${API_KEY}`
      },
      body: JSON.stringify(propertyData)
    });
    return await response.json();
  } catch (error) {
    console.error('Error adding property:', error);
  }
};
```

---

## 🐛 حل المشاكل الشائعة

### 1. خطأ في تثبيت المكتبات

```bash
# احذف مجلد node_modules و package-lock.json
rm -rf node_modules package-lock.json

# أعد التثبيت
npm install

# أو استخدم yarn
npm install -g yarn
yarn install
```

### 2. التطبيق لا يعمل على Android

```bash
# تأكد من تفعيل USB Debugging
# Settings → Developer Options → USB Debugging

# تأكد من اتصال الهاتف
adb devices

# نظف وأعد البناء
cd android
./gradlew clean
cd ..
npm run android
```

### 3. التطبيق لا يعمل على iOS

```bash
# نظف مجلد build
cd ios
rm -rf build
pod install
cd ..

# أعد التشغيل
npm run ios
```

### 4. مشاكل الصور

```bash
# تأكد من صلاحيات الوصول للكاميرا والمعرض
# في app.json تحت ios و android
```

### 5. مشكلة حجم التطبيق الكبير

```bash
# استخدم ProGuard لتصغير حجم Android
# في android/app/build.gradle
# أضف:
minifyEnabled true
shrinkResources true
```

---

## 📊 الميزات المتقدمة

### 1. إضافة الإشعارات الفورية

```bash
# تثبيت المكتبة
expo install expo-notifications

# في App.js
import * as Notifications from 'expo-notifications';
```

### 2. إضافة خرائط تفاعلية

```bash
# تثبيت المكتبة
expo install react-native-maps

# في App.js
import MapView, { Marker } from 'react-native-maps';
```

### 3. إضافة مشاركة عبر السوشيال ميديا

```bash
# تثبيت المكتبة
expo install expo-sharing

# في App.js
import * as Sharing from 'expo-sharing';
```

### 4. إضافة تحليلات الاستخدام

```bash
# استخدم Firebase Analytics أو Segment
npm install @react-native-firebase/app
npm install @react-native-firebase/analytics
```

---

## 📈 تحسين الأداء

### 1. تحسين الصور

```javascript
// استخدم expo-image للتحميل الأسرع
import { Image } from 'expo-image';

<Image
  source={{ uri: imageUrl }}
  style={styles.image}
  contentFit="cover"
  transition={200}
/>
```

### 2. استخدام Lazy Loading

```javascript
// للقوائم الطويلة
import { FlatList } from 'react-native';

<FlatList
  data={properties}
  renderItem={renderItem}
  maxToRenderPerBatch={10}
  windowSize={10}
  removeClippedSubviews={true}
/>
```

### 3. تخزين مؤقت للبيانات

```javascript
// استخدم AsyncStorage مع TTL
const cacheData = async (key, data, ttl = 3600000) => {
  const item = {
    data: data,
    timestamp: Date.now(),
    ttl: ttl
  };
  await AsyncStorage.setItem(key, JSON.stringify(item));
};
```

---

## 🔒 الأمان

### 1. تشفير البيانات الحساسة

```bash
expo install expo-secure-store
```

```javascript
import * as SecureStore from 'expo-secure-store';

// حفظ
await SecureStore.setItemAsync('apiKey', 'your-secret-key');

// جلب
const apiKey = await SecureStore.getItemAsync('apiKey');
```

### 2. منع Screenshot (اختياري)

```javascript
// للحماية من التقاط الشاشة
import { Platform } from 'react-native';

if (Platform.OS === 'android') {
  // يتطلب كود native إضافي
}
```

---

## 📝 قائمة مراجعة قبل النشر

### ✅ للتطبيق:
- [ ] جميع الميزات تعمل بشكل صحيح
- [ ] لا توجد أخطاء في Console
- [ ] التطبيق يعمل على أجهزة مختلفة
- [ ] الصور والأيقونات بجودة عالية
- [ ] تم اختبار جميع السيناريوهات

### ✅ للمتجر:
- [ ] أيقونة التطبيق (1024x1024)
- [ ] صور الشاشات (8 صور على الأقل)
- [ ] وصف جذاب بالعربية والإنجليزية
- [ ] سياسة الخصوصية
- [ ] شروط الاستخدام
- [ ] معلومات التواصل

### ✅ قانونية:
- [ ] تأكد من امتلاك حقوق جميع الصور
- [ ] سياسة خصوصية واضحة
- [ ] الامتثال لقوانين الخصوصية السعودية
- [ ] معلومات صحيحة عن الشركة/المطور

---

## 🎓 موارد إضافية

### تعلم React Native:
- الوثائق الرسمية: https://reactnative.dev/docs
- دورة مجانية: https://www.youtube.com/react-native

### تعلم Expo:
- الوثائق: https://docs.expo.dev
- أمثلة: https://github.com/expo/examples

### مجتمعات الدعم:
- Stack Overflow: تبحث بـ `react-native` أو `expo`
- Discord: https://discord.gg/expo
- منتديات عربية للبرمجة

---

## 💰 التكاليف المتوقعة

### مجاني:
- ✅ React Native & Expo
- ✅ أدوات التطوير
- ✅ التطبيق على الهاتف الشخصي

### مدفوع:
- 💵 حساب Google Play Developer: 25$ (مرة واحدة)
- 💵 حساب Apple Developer: 99$ (سنوياً)
- 💵 EAS Build (اختياري): مجاني للمشاريع الصغيرة
- 💵 السيرفر والاستضافة: من 5-50$ شهرياً

**التكلفة الإجمالية للبدء:** حوالي 150-200$ للسنة الأولى

---

## 🎉 نصائح للنجاح

1. **ابدأ صغيراً**: لا تحاول إضافة جميع الميزات دفعة واحدة
2. **اختبر كثيراً**: على أجهزة مختلفة وأحجام شاشات متنوعة
3. **اجمع التعليقات**: من مستخدمين حقيقيين
4. **حدّث باستمرار**: أصلح الأخطاء وأضف ميزات جديدة
5. **راقب التقييمات**: استجب لتعليقات المستخدمين

---

## 📞 الدعم

للمساعدة والاستفسارات:
- التوثيق: README.md في المشروع
- GitHub Issues: [رابط المشروع]
- البريد الإلكتروني: support@joufproperties.com

---

**🎊 مبروك! أنت الآن جاهز لبناء ونشر تطبيق عقارات الجوف!**

*تذكر: كل تطبيق ناجح بدأ بخطوة أولى. استمر وطوّر باستمرار!* ✨