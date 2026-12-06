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

## انتقال دیتابیس به PostgreSQL در محیط Production
در فایل `prisma/schema.prisma` مقدار `provider` را از `"sqlite"` به `"postgresql"` تغییر داده و `DATABASE_URL` را در `.env` به آدرس PostgreSQL متصل کنید و دستور `npm run db:setup` را اجرا نمایید.
