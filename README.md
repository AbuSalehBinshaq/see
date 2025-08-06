# Kasrah Frontend

الواجهة الأمامية لموقع كسرة الرياضي - موقع رياضي متعدد اللغات متخصص في الأخبار والتحليلات الرياضية.

## المميزات

- 🌐 **دعم متعدد اللغات**: العربية والإنجليزية مع تبديل سلس
- 📱 **تصميم متجاوب**: يعمل بشكل مثالي على جميع الأجهزة
- ⚡ **أداء عالي**: تحميل سريع وتفاعل سلس
- 🎨 **تصميم عصري**: واجهة مستخدم حديثة وجذابة
- ♿ **إمكانية الوصول**: دعم كامل لمعايير الوصول

## البنية التقنية

- **HTML5** مع Semantic Markup
- **CSS3** مع CSS Grid و Flexbox
- **Vanilla JavaScript** (ES6+)
- **Progressive Enhancement**
- **Mobile-First Design**

## هيكل المشروع

```
frontend/
├── index.html              # الصفحة الرئيسية
├── css/                    # ملفات التصميم
│   ├── style.css          # الأنماط الرئيسية
│   ├── language-support.css # دعم اللغات
│   └── responsive.css     # التصميم المتجاوب
├── js/                     # ملفات JavaScript
│   ├── config.js          # إعدادات التطبيق
│   ├── main.js            # الملف الرئيسي
│   ├── articles.js        # إدارة المقالات
│   └── language-switcher.js # مبدل اللغة
├── assets/                 # الملفات الثابتة
│   └── images/            # الصور
├── package.json           # تبعيات المشروع
└── README.md              # هذا الملف
```

## التثبيت المحلي

### المتطلبات
- Node.js (18.0.0 أو أحدث)
- npm أو yarn

### خطوات التثبيت

1. **استنساخ المشروع**:
```bash
git clone <repository-url>
cd kasrah-frontend
```

2. **تثبيت التبعيات**:
```bash
npm install
```

3. **إعداد متغيرات البيئة**:
```javascript
// في ملف js/config.js
const API_CONFIG = {
  BASE_URL: 'https://your-backend-api.onrender.com'
};
```

4. **تشغيل الخادم المحلي**:
```bash
# للتطوير
npm run dev

# للإنتاج
npm start
```

5. **فتح المتصفح**:
```
http://localhost:3000
```

## النشر على Replit

### 1. إنشاء مشروع جديد
1. انتقل إلى [Replit](https://replit.com)
2. انقر على "Create Repl"
3. اختر "Import from GitHub"
4. أدخل رابط المشروع

### 2. إعداد المشروع
1. تأكد من وجود ملف `.replit` في المجلد الجذر
2. تأكد من وجود ملف `replit.nix` للتبعيات
3. تأكد من وجود `package.json` مع scripts صحيحة

### 3. إعداد متغيرات البيئة
في ملف `js/config.js`:
```javascript
const API_CONFIG = {
  BASE_URL: 'https://your-backend-api.onrender.com'
};
```

### 4. النشر
1. انقر على "Run" في Replit
2. سيتم تشغيل `npm start` تلقائياً
3. ستحصل على رابط للموقع المنشور

## الإعدادات

### تغيير رابط API
في ملف `js/config.js`:
```javascript
const API_CONFIG = {
  BASE_URL: 'https://your-backend-api.onrender.com'
};
```

### تخصيص الألوان
في ملف `css/style.css`:
```css
:root {
  --primary-color: #1e3a8a;
  --secondary-color: #3b82f6;
  --accent-color: #f59e0b;
}
```

### إضافة لغات جديدة
في ملف `js/config.js`:
```javascript
const LANGUAGE_CONFIG = {
  SUPPORTED: ['ar', 'en', 'fr'], // إضافة الفرنسية
  DEFAULT: 'ar'
};
```

## الميزات الرئيسية

### دعم اللغات
- تبديل سلس بين العربية والإنجليزية
- حفظ تفضيل اللغة في المتصفح
- تنسيق التواريخ والأرقام حسب اللغة
- دعم اتجاه النص (RTL/LTR)

### تصميم متجاوب
- Mobile-First Approach
- نقاط توقف محسنة للأجهزة المختلفة
- صور متجاوبة مع Lazy Loading
- قوائم تنقل محسنة للجوال

### الأداء
- تحميل كسول للصور
- ضغط CSS و JavaScript
- استخدام Web Fonts بكفاءة
- تحسين Core Web Vitals

### إمكانية الوصول
- دعم قارئات الشاشة
- تنقل بلوحة المفاتيح
- تباين ألوان مناسب
- Focus indicators واضحة

## استكشاف الأخطاء

### مشاكل شائعة

#### 1. فشل تحميل المقالات
```javascript
// تحقق من رابط API في config.js
console.log('API URL:', window.CONFIG.UTILS.getApiUrl('/api/articles'));
```

#### 2. مشاكل في تبديل اللغة
```javascript
// تحقق من حفظ اللغة في localStorage
console.log('Current Language:', window.CONFIG.UTILS.getCurrentLanguage());
```

#### 3. مشاكل في التصميم المتجاوب
```css
/* تحقق من نقاط التوقف في responsive.css */
@media (max-width: 768px) {
  /* أنماط الجوال */
}
```

## التطوير

### إضافة صفحة جديدة
1. أنشئ ملف HTML جديد
2. أضف الروابط في navigation
3. حدث ملف `main.js` إذا لزم الأمر

### إضافة ميزة جديدة
1. أضف HTML markup
2. أضف CSS styles
3. أضف JavaScript functionality
4. اختبر على جميع الأجهزة

### إضافة language جديدة
1. حدث `LANGUAGE_CONFIG` في `config.js`
2. أضف النصوص في `language-switcher.js`
3. اختبر التبديل بين اللغات

## الدعم

للدعم التقني:
- GitHub Issues: [رابط المشروع]
- Email: support@kasrah.com

## الترخيص

هذا المشروع مرخص تحت رخصة MIT.

---

**تم تطوير هذا المشروع بواسطة فريق كسرة الرياضي** 🏆