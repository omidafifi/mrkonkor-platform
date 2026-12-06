import Link from "next/link";
import {
  Users,
  FileUp,
  Target,
  CalendarRange,
  BarChart3,
  Share2,
  ArrowLeft,
  CheckCircle2,
} from "lucide-react";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";

export default function TeachersLandingPage() {
  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <SiteHeader />
      <main className="flex-1">
        <section className="bg-gradient-to-b from-slate-900 to-indigo-950 py-20 text-white">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-3xl space-y-5">
              <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1 text-xs font-bold text-brand-200">
                حساب اختصاصی دبیران، مشاوران تحصیلی و مدارس
              </span>
              <h1 className="text-3xl font-black leading-snug sm:text-5xl">
                کلاس خود را هوشمند مدیریت کنید و آزمون‌های هماهنگ دقیق برگزار کنید
              </h1>
              <p className="text-base leading-8 text-slate-300">
                بدون دردسر تصحیح دستی و اکسل! از بانک سوال آزمون بسازید یا دفترچه PDF خود را آپلود کنید، کارنامه تراز و رتبه کلاسی تحویل بگیرید و برای مباحث ضعیف هر دانش‌آموز آزمون اختصاصی بفرستید.
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <Link
                  href="/auth"
                  className="inline-flex items-center gap-2 rounded-2xl bg-brand-500 px-6 py-3.5 text-sm font-bold text-white transition hover:bg-brand-600"
                >
                  ورود به پنل دبیر و مشاور (دمو فعال)
                  <ArrowLeft className="h-4 w-4" />
                </Link>
                <Link
                  href="/pricing"
                  className="inline-flex items-center gap-2 rounded-2xl border border-white/20 bg-white/5 px-6 py-3.5 text-sm font-bold text-white transition hover:bg-white/10"
                >
                  مشاهده تعرفه سازمانی
                </Link>
              </div>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[
              {
                icon: Users,
                title: "مدیریت کلاس‌ها و پیگیری فعالیت",
                desc: "ایجاد کلاس‌های جداگانه برای هر پایه، عضویت دانش‌آموزان با کد کلاس و رصد تعداد تست، استریک و وضعیت پیشرفت هر فرد.",
              },
              {
                icon: Target,
                title: "آزمون اختصاصی از مباحث ضعیف",
                desc: "سیستم مباحثی را که دانش‌آموز در آن‌ها درصد پایینی دارد شناسایی می‌کند تا با یک کلیک آزمون جبرانی برای او ارسال کنید.",
              },
              {
                icon: FileUp,
                title: "آزمون با فایل PDF + کلید",
                desc: "اگر سوالات اختصاصی خود را در قالب فایل PDF دارید، به‌سادگی بارگذاری کنید، کلید را وارد نمایید و پاسخ‌برگ آنلاین تحویل بگیرید.",
              },
              {
                icon: Share2,
                title: "طراحی آزمون اشتراکی چند دبیر",
                desc: "دبیران زیست، شیمی، فیزیک و ریاضی یک مدرسه می‌توانند به‌صورت همزمان سوالات درس خود را در یک آزمون جامع هماهنگ اضافه کنند.",
              },
              {
                icon: CalendarRange,
                title: "تعریف برنامه راهبردی",
                desc: "برنامه هفتگی و بودجه‌بندی کلاس را ثبت کنید تا دانش‌آموزان دقیقاً بدانند در هر مرحله کدام فصل‌ها را باید مطالعه و تمرین کنند.",
              },
              {
                icon: BarChart3,
                title: "رتبه‌بندی، تراز و کارنامه کلاسی",
                desc: "بلافاصله پس از پایان آزمون، تراز واقعی بر اساس میانگین و انحراف معیار کلاس و کارنامه تفکیکی درس‌به‌درس تولید می‌شود.",
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm"
                >
                  <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="text-base font-bold text-slate-900">{item.title}</h3>
                  <p className="mt-2 text-xs leading-7 text-slate-600">{item.desc}</p>
                </div>
              );
            })}
          </div>

          <div className="mt-12 rounded-3xl border border-brand-200 bg-brand-50/50 p-6 sm:p-8 flex flex-col sm:flex-row items-center justify-between gap-6">
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-base font-extrabold text-slate-900">
                <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                آماده تست پنل دبیر هستید؟
              </div>
              <p className="text-xs leading-6 text-slate-600">
                در صفحه ورود کافیست روی دکمه «ورود سریع دبیر / مشاور» کلیک کنید تا کلاس نمونه و دانش‌آموزان آن را ببینید.
              </p>
            </div>
            <Link
              href="/auth"
              className="shrink-0 rounded-2xl bg-brand-600 px-6 py-3 text-sm font-bold text-white hover:bg-brand-700"
            >
              تست پنل دبیر
            </Link>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
