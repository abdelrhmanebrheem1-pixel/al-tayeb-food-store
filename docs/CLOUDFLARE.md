# إعداد Cloudflare — الطيب لتجارة المواد الغذائية

تم تجهيز الموارد التالية بالفعل على حساب Cloudflare باسم أحمد:
- D1: `altyeb-food-store-db` (المعرّف موجود في `wrangler.toml`).
- KV: `altyeb-food-store-media` (المعرّف موجود في `wrangler.toml`).
- تم تطبيق `0001_core_schema.sql` والتحقق من وجود 16 جدولًا أساسيًا، وتسجيل الـ migration في `d1_migrations`.

## متطلبات النشر
1. ثبّت Node.js 20 أو أحدث ثم `npm install`.
2. سجّل الدخول إلى حساب أحمد في Cloudflare: `npx wrangler login`.
3. أضف سر الإعداد الأول من داخل Cloudflare أو عبر:
   `npx wrangler secret put ADMIN_SETUP_TOKEN`
   استخدم قيمة عشوائية طويلة لا تقل عن 16 حرفًا، ولا تضعها في GitHub.
4. انشر من جذر المشروع:
   `npx wrangler deploy`

بعد نجاح النشر افتح `/admin/` لإنشاء حساب المدير الأول، ثم اضبط بيانات المتجر وصوره وأقسامه ومناطق التوصيل وطرق الدفع.

## تحديثات قاعدة البيانات
كل Migration جديدة توضع في `migrations/` باسم متتابع، ثم:
`npx wrangler d1 migrations apply altyeb-food-store-db --remote`

## ملاحظات أمان
- لا تحذف قاعدة البيانات أو مساحة KV؛ فهما خاصتان بهذا المتجر.
- لا تضع `ADMIN_SETUP_TOKEN` في ملفات المشروع أو GitHub.
- لا تشارك كلمة مرور المدير أو رمز الإعداد في رسائل عامة.
