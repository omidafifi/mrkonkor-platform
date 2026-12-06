import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Check } from "lucide-react";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { NotebookBackdrop } from "@/components/ui/NotebookBackdrop";
import { JsonLd } from "@/components/seo/JsonLd";
import { SITE_URL, SITE_NAME } from "@/lib/seo";

export const metadata: Metadata = {
  title: "پنل دبیر، مشاور تحصیلی و مدرسه — آزمون‌ساز و آزمون PDF",
  description:
    "مدیریت کلاس‌ها، ساخت آزمون هماهنگ از بانک سوال یا دفترچه PDF، محاسبه خودکار تراز و رتبه کلاسی و ساخت آزمون از مباحث ضعیف دانش‌آموزان.",
  alternates: { canonical: "/teachers" },
};

export default function TeachersLandingPage() {
  const teacherSchema = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: `پنل دبیر، مشاور و مدرسه ${SITE_NAME}`,
    applicationCategory: "EducationalApplication",
    operatingSystem: "Web",
    url: `${SITE_URL}/teachers`,
  };

  return (
    <div className="flex min-h-screen flex-col bg-paper-50">
      <JsonLd data={teacherSchema} />
      <SiteHeader />
      <main className="flex-1">
        <section className="relative overflow-hidden border-b border-white/10 bg-ink-950 py-20 text-white">
          <img
            src="/images/mentor-desk.jpg"
            alt="میز کار دبیران و مشاوران"
            className="absolute inset-0 h-full w-full object-cover opacity-35"
          />
          <div className="absolute inset-0 bg-[linear-gradient(270deg,rgba(20,24,31,0.92)_0%,rgba(20,24,31,0.72)_65%,rgba(20,24,31,0.45)_100%)]" />
          <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6">
            <div className="max-w-3xl space-y-5">
              <div className="inline-block border-r-2 border-terracotta-500 pr-3 text-xs font-bold text-paper-300">
                پنل تخصصی دبیران، مشاوران تحصیلی و مدارس
              </div>
              <h1 className="text-3xl font-black leading-snug sm:text-4xl">
                آزمون هماهنگ برگزار کنید، تراز کلاسی بگیرید و ضعف هر دانش‌آموز را دقیق رصد کنید
              </h1>
              <p className="text-sm leading-8 text-paper-300/80">
                از انتخاب سوال از بانک کنکور و آپلود دفترچه PDF تا ساخت خودکار آزمون جبرانی برای مباحث ضعیف هر دانش‌آموز و تعریف برنامه راهبردی کلاس.
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <Link
                  href="/auth"
                  className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-xs font-extrabold text-ink-950 transition hover:bg-paper-100"
                >
                  ورود به پنل دبیر (حساب دمو فعال)
                  <ArrowLeft className="h-4 w-4" />
                </Link>
                <Link
                  href="/pricing"
                  className="rounded-xl border border-white/20 px-5 py-3 text-xs font-bold text-white transition hover:bg-white/10"
                >
                  مشاهده تعرفه سازمانی
                </Link>
              </div>
            </div>
          </div>
        </section>

        <section className="relative mx-auto max-w-6xl overflow-hidden px-4 py-16 sm:px-6">
          <NotebookBackdrop opacityClass="opacity-[0.09]" fade="soft" />
          <div className="relative z-10 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {[
              {
                num: "۰۱",
                title: "کلاس‌بندی و کد عضویت اختصاصی",
                desc: "برای هر پایه و مدرسه کلاس مجزا بسازید و با یک کد دعوت دانش‌آموزان را وارد کلاس کنید.",
              },
              {
                num: "۰۲",
                title: "آزمون دفترچه‌ای PDF + کلید",
                desc: "فایل PDF سوالات اختصاصی خود را بارگذاری کنید، کلید را ثبت نمایید و پاسخ‌برگ آنلاین بگیرید.",
              },
              {
                num: "۰۳",
                title: "آزمون از مباحث ضعیف هر دانش‌آموز",
                desc: "با یک کلیک روی نام هر دانش‌آموز، از مباحثی که درصد پایینی داشته آزمون جبرانی بفرستید.",
              },
              {
                num: "۰۴",
                title: "طراحی آزمون اشتراکی چند دبیر",
                desc: "دبیران دروس مختلف مدرسه می‌توانند سوالات خود را در یک آزمون هماهنگ جامع تجمیع کنند.",
              },
              {
                num: "۰۵",
                title: "تعریف برنامه راهبردی",
                desc: "بودجه‌بندی هفتگی کلاس را ثبت کنید تا دانش‌آموزان دقیقاً طبق نقشه راه شما پیش بروند.",
              },
              {
                num: "۰۶",
                title: "محاسبه تراز و رتبه‌بندی کلاسی",
                desc: "پس از پایان بازه آزمون، تراز واقعی بر اساس میانگین و انحراف معیار کلاس صادر می‌شود.",
              },
            ].map((item) => (
              <div
                key={item.num}
                className="rounded-2xl border border-paper-200 bg-white p-6"
              >
                <div className="text-xs font-black text-terracotta-600">{item.num}</div>
                <h3 className="mt-2 text-sm font-extrabold text-ink-950">{item.title}</h3>
                <p className="mt-2 text-xs leading-7 text-ink-600">{item.desc}</p>
              </div>
            ))}
          </div>

          <div className="mt-12 flex flex-col items-start justify-between gap-4 rounded-2xl border border-brand-200 bg-brand-50/60 p-6 sm:flex-row sm:items-center">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-sm font-extrabold text-ink-950">
                <Check className="h-4 w-4 text-brand-600" />
                همین الان پنل دبیر را با دیتای واقعی تست کنید
              </div>
              <p className="text-xs text-ink-600">
                در صفحه ورود روی دکمه «دبیر / مشاور» کلیک کنید تا کلاس نمونه SHARIF-1405 را ببینید.
              </p>
            </div>
            <Link
              href="/auth"
              className="shrink-0 rounded-xl bg-brand-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-brand-700"
            >
              ورود به پنل دبیر
            </Link>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
