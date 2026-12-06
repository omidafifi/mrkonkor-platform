# آقای کنکور — پلتفرم بانک سوال، آزمون هوشمند و آزمون‌ساز کنکور

پیاده‌سازی کامل پلتفرم آموزشی مشابه `mrkonkor.com` با **Next.js (App Router) + TypeScript + Tailwind CSS (RTL) + Prisma + KaTeX + Recharts**.

## اجرای سریع در محیط لوکال

```bash
npm install
npm run db:setup   # تولید کلاینت Prisma، ساخت دیتابیس و بارگذاری سوالات و داده‌های نمونه
npm run dev        # اجرا روی http://localhost:3000
```

## حساب‌های دمو (ورود سریع از صفحه `/auth`)
- **دانش‌آموز:** `09120000001` (دارای سابقه کارنامه، نمودار تراز و کلاس عضو)
- **دبیر / مشاور:** `09120000002` (دارای کلاس نمونه `SHARIF-1405` و دانش‌آموزان)
- **ادمین سامانه (CMS):** `09120000003` (دسترسی کامل به ویرایشگر بانک سوال و گزارش‌ها)

## کدهای تخفیف تست در صفحه `/pricing`
- `KONKOOR20` یا `SHARIF20` (۲۰٪ تخفیف)
- `WELCOME10` (۱۰٪ تخفیف)

## فعال‌سازی درگاه واقعی زرین‌پال (فقط ۲ خط در `.env`)
کل فرآیند درگاه پرداخت **Zarinpal REST API v4** (ایجاد سفارش، دریافت `Authority`، هدایت به `StartPay`، تایید سمت سرور `verify.json` با مبلغ دیتابیس، جلوگیری از تکرار و نمایش رسید با `RefID`) آماده است. برای فعال‌سازی فروش واقعی فقط این دو خط را در فایل `.env` تنظیم کنید:

```env
ZARINPAL_MODE="production"
ZARINPAL_MERCHANT_ID="کد-مرچنت-۳۶-کاراکتری-شما-از-پنل-زرین‌پال"
```

- برای تست با سندباکس رسمی زرین‌پال: `ZARINPAL_MODE="sandbox"`
- برای تست آفلاین لوکال بدون نیاز به مرچنت: `ZARINPAL_MODE="mock"`
- آدرس بازگشت خودکار (Callback URL): `https://YOUR-DOMAIN/api/payments/zarinpal/verify`

## انتقال دیتابیس به PostgreSQL در محیط Production
در فایل `prisma/schema.prisma` مقدار `provider` را از `"sqlite"` به `"postgresql"` تغییر داده و `DATABASE_URL` را در `.env` به آدرس PostgreSQL متصل کنید و دستور `npm run db:setup` را اجرا نمایید.
