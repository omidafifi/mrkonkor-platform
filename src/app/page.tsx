import Link from "next/link";
import {
  Sparkles,
  Database,
  BrainCircuit,
  BarChart3,
  FileText,
  Users,
  CheckCircle2,
  ArrowLeft,
  Clock,
  ShieldCheck,
  Award,
  SlidersHorizontal,
} from "lucide-react";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { prisma } from "@/lib/db";
import { formatToman, toPersianDigits } from "@/lib/utils";
import { MathText } from "@/components/math/MathText";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [questionCount, topicCount, sampleQuestion, plans, recentPosts] =
    await Promise.all([
      prisma.question.count({ where: { status: "PUBLISHED" } }),
      prisma.topic.count(),
      prisma.question.findFirst({
        where: { type: "MCQ", status: "PUBLISHED" },
        include: { topic: { include: { subject: true } } },
        orderBy: { createdAt: "asc" },
      }),
      prisma.subscriptionPlan.findMany({
        where: { audience: "STUDENT" },
        orderBy: { durationDays: "asc" },
      }),
      prisma.blogPost.findMany({
        orderBy: { publishedAt: "desc" },
        take: 3,
      }),
    ]);

  const sampleOptions: string[] = sampleQuestion
    ? JSON.parse(sampleQuestion.optionsJson || "[]")
    : [];

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <SiteHeader />

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-white via-brand-50/40 to-slate-50 pt-12 pb-20 lg:pt-20 lg:pb-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            <div className="space-y-6 lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-full border border-brand-200 bg-brand-50 px-3.5 py-1.5 text-xs font-bold text-brand-700">
                <Sparkles className="h-3.5 w-3.5" />
                <span>پلتفرم هوشمند کنکور ۱۴۰۵ و امتحانات نهایی — با مدیریت فارغ‌تحصیلان شریف</span>
              </div>

              <h1 className="text-3xl font-black leading-[1.4] tracking-tight text-slate-900 sm:text-5xl">
                بانک سوال هوشمند،{" "}
                <span className="bg-gradient-to-l from-brand-600 to-indigo-600 bg-clip-text text-transparent">
                  آزمون‌ساز شخصی
                </span>{" "}
                و کارنامه تحلیلی دقیق
              </h1>

              <p className="max-w-2xl text-base leading-8 text-slate-600 sm:text-lg">
                همه سوالات کنکور سراسری، تست‌های تألیفی و تمرین‌های تشریحی امتحان نهایی پایه‌های{" "}
                <strong className="text-slate-900">دهم، یازدهم و دوازدهم</strong> در یک سامانه هوشمند. مباحث ضعیف خود را دقیق بشناسید، آزمون زمان‌دار بسازید و تراز خود را هدفمند بالا ببرید.
              </p>

              <div className="flex flex-wrap items-center gap-3.5 pt-2">
                <Link
                  href="/auth"
                  className="inline-flex items-center gap-2 rounded-2xl bg-brand-600 px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-brand-600/25 transition hover:bg-brand-700"
                >
                  <Sparkles className="h-4 w-4" />
                  شروع تست رایگان ۲۴ ساعته
                </Link>
                <Link
                  href="/teachers"
                  className="inline-flex items-center gap-2 rounded-2xl border border-slate-300 bg-white px-6 py-3.5 text-sm font-bold text-slate-800 transition hover:bg-slate-50"
                >
                  <Users className="h-4 w-4 text-indigo-600" />
                  پنل دبیر، مشاور و مدرسه
                </Link>
              </div>

              {/* Trust Stats */}
              <div className="grid grid-cols-3 gap-4 pt-6 sm:max-w-lg">
                <div className="rounded-2xl border border-slate-200/80 bg-white p-3.5 shadow-sm">
                  <div className="text-xl font-black text-brand-600">
                    +{toPersianDigits(questionCount)}
                  </div>
                  <div className="mt-0.5 text-xs font-medium text-slate-500">
                    سوال نمونه فعال با پاسخ تشریحی
                  </div>
                </div>
                <div className="rounded-2xl border border-slate-200/80 bg-white p-3.5 shadow-sm">
                  <div className="text-xl font-black text-indigo-600">
                    {toPersianDigits(topicCount)}
                  </div>
                  <div className="mt-0.5 text-xs font-medium text-slate-500">
                    مبحث درختی طبقه‌بندی‌شده
                  </div>
                </div>
                <div className="rounded-2xl border border-slate-200/80 bg-white p-3.5 shadow-sm">
                  <div className="text-xl font-black text-emerald-600">۲۴ ساعته</div>
                  <div className="mt-0.5 text-xs font-medium text-slate-500">
                    فرصت تست رایگان سامانه
                  </div>
                </div>
              </div>
            </div>

            {/* Interactive Question Preview Card */}
            <div className="lg:col-span-5">
              <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl shadow-slate-200/70">
                <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3">
                  <div className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
                    <span className="text-xs font-bold text-slate-700">
                      پیش‌نمایش زنده رندر فرمول در بانک سوال
                    </span>
                  </div>
                  {sampleQuestion && (
                    <span className="rounded-lg bg-brand-50 px-2.5 py-1 text-[11px] font-bold text-brand-700">
                      {sampleQuestion.sourceLabel}
                    </span>
                  )}
                </div>

                {sampleQuestion && (
                  <div className="space-y-4">
                    <div className="flex flex-wrap gap-2 text-[11px]">
                      <span className="rounded-md bg-slate-100 px-2 py-0.5 font-semibold text-slate-700">
                        {sampleQuestion.topic.subject.name}
                      </span>
                      <span className="rounded-md bg-slate-100 px-2 py-0.5 text-slate-600">
                        {sampleQuestion.topic.title}
                      </span>
                    </div>

                    <MathText text={sampleQuestion.bodyMarkdown} className="text-sm font-medium" />

                    <div className="grid grid-cols-2 gap-2.5">
                      {sampleOptions.map((opt, idx) => (
                        <div
                          key={idx}
                          className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-medium ${
                            idx === sampleQuestion.correctOption
                              ? "border-emerald-300 bg-emerald-50/70 text-emerald-900"
                              : "border-slate-200 bg-slate-50 text-slate-700"
                          }`}
                        >
                          <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-white text-[11px] font-bold shadow-sm">
                            {toPersianDigits(idx + 1)}
                          </span>
                          <MathText text={opt} className="text-xs leading-6" />
                        </div>
                      ))}
                    </div>

                    <div className="rounded-2xl bg-slate-900 p-3.5 text-xs text-slate-100">
                      <div className="mb-1 flex items-center justify-between text-emerald-400 font-bold">
                        <span>تحلیل هوشمند کارنامه</span>
                        <span>تراز تخمینی: ۶,۸۴۰</span>
                      </div>
                      <p className="text-slate-300 leading-6">
                        در سامانه پس از هر تست، پاسخ‌نامه تشریحی کامل، زمان استاندارد سوال و درصد تسلط مبحثی شما ثبت می‌شود.
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Core Features Grid */}
      <section id="features" className="py-20 bg-white border-y border-slate-200/70">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-2xl font-black text-slate-900 sm:text-3xl">
              هر آنچه برای موفقیت در کنکور و امتحان نهایی نیاز دارید
            </h2>
            <p className="mt-3 text-sm leading-7 text-slate-600">
              طراحی‌شده دقیقاً برای نیاز دانش‌آموزان، دبیران و مشاوران ایرانی؛ از تست آموزشی تا آزمون‌های هماهنگ کلاسی.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[
              {
                icon: Database,
                color: "bg-brand-50 text-brand-600",
                title: "بانک سوال درختی با پاسخ تشریحی",
                desc: "دسترسی به سوالات کنکور سراسری و تألیفی به تفکیک پایه، درس، فصل، مبحث، سطح دشواری و سال؛ همراه با یادداشت شخصی و نشان‌دار کردن.",
              },
              {
                icon: SlidersHorizontal,
                color: "bg-indigo-50 text-indigo-600",
                title: "آزمون‌ساز شخصی‌سازی‌شده",
                desc: "در کمتر از ۳۰ ثانیه از مباحث دلخواه خود آزمون زمان‌دار با نمره منفی کنکور و دفترچه‌بندی بسازید و مثل جلسه اصلی تمرین کنید.",
              },
              {
                icon: BrainCircuit,
                color: "bg-violet-50 text-violet-600",
                title: "آزمون هوشمند (تطبیقی و جبرانی)",
                desc: "موتور هوشمند سطح سختی سوالات را با پاسخ شما تنظیم می‌کند و از مباحثی که درصد پایین‌تری دارید آزمون جبرانی خودکار می‌سازد.",
              },
              {
                icon: FileText,
                color: "bg-emerald-50 text-emerald-600",
                title: "تمرین تشریحی امتحان نهایی",
                desc: "بانک سوالات تشریحی امتحان نهایی با بارم‌بندی رسمی و امکان خودارزیابی گام‌به‌گام برای کسب نمره ۲۰ و حداکثر تراز معدل.",
              },
              {
                icon: BarChart3,
                color: "bg-amber-50 text-amber-600",
                title: "کارنامه تحلیلی، زمان‌سنجی و شک‌دارها",
                desc: "نمایش درصد درس‌به‌درس، تراز، میانگین زمان هر سوال، تحلیل سوالات شک‌دار و نقشه نقاط ضعف و قوت در طول زمان.",
              },
              {
                icon: Users,
                color: "bg-rose-50 text-rose-600",
                title: "پنل اختصاصی دبیر، مشاور و مدرسه",
                desc: "کلاس‌بندی دانش‌آموزان، ساخت آزمون از نقاط ضعف هر نفر، آپلود دفترچه PDF با کلید، برنامه راهبردی و کارنامه تجمیعی با رتبه و تراز.",
              },
            ].map((f) => {
              const Icon = f.icon;
              return (
                <div
                  key={f.title}
                  className="rounded-3xl border border-slate-200/80 bg-slate-50/50 p-6 transition hover:border-brand-200 hover:bg-white hover:shadow-lg hover:shadow-slate-200/50"
                >
                  <div className={`mb-4 inline-flex h-12 w-12 items-center justify-center rounded-2xl ${f.color}`}>
                    <Icon className="h-6 w-6" />
                  </div>
                  <h3 className="text-base font-bold text-slate-900">{f.title}</h3>
                  <p className="mt-2 text-sm leading-7 text-slate-600">{f.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Teacher / Advisor Banner */}
      <section className="py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="overflow-hidden rounded-3xl bg-gradient-to-l from-slate-900 via-brand-950 to-indigo-950 p-8 text-white shadow-2xl sm:p-12">
            <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
              <div className="space-y-4 lg:col-span-8">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-bold text-brand-200">
                  <Award className="h-3.5 w-3.5" />
                  ویژه دبیران، مشاوران تحصیلی و مدارس
                </span>
                <h2 className="text-2xl font-black sm:text-3xl">
                  آزمون هماهنگ برگزار کنید، پیشرفت تک‌تک دانش‌آموزان را رصد کنید
                </h2>
                <p className="text-sm leading-7 text-slate-300">
                  از طراحی آزمون با بانک سوال یا آپلود فایل PDF دفترچه تا ساخت آزمون اختصاصی از مباحث ضعیف دانش‌آموز، تعریف برنامه راهبردی و صدور خودکار کارنامه رتبه‌بندی و تراز کلاسی.
                </p>
                <div className="flex flex-wrap gap-4 pt-2 text-xs text-slate-200">
                  <span className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                    آزمون با دفترچه PDF و کلید
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                    محاسبه خودکار تراز و رتبه کلاسی
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                    برنامه راهبردی اختصاصی
                  </span>
                </div>
              </div>
              <div className="flex flex-col gap-3 lg:col-span-4 lg:items-end">
                <Link
                  href="/teachers"
                  className="inline-flex items-center justify-center gap-2 rounded-2xl bg-white px-6 py-3.5 text-sm font-extrabold text-slate-900 shadow-lg transition hover:bg-brand-50"
                >
                  مشاهده امکانات پنل دبیر
                  <ArrowLeft className="h-4 w-4" />
                </Link>
                <Link
                  href="/auth"
                  className="text-xs font-semibold text-brand-200 underline-offset-4 hover:underline"
                >
                  یا ورود سریع با حساب دمو دبیر
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing Teaser */}
      <section className="py-16 bg-white border-y border-slate-200/70">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h2 className="text-2xl font-black text-slate-900">تعرفه‌های اشتراک دانش‌آموزی</h2>
              <p className="mt-2 text-sm text-slate-600">
                ابتدا ۲۴ ساعت رایگان امتحان کنید، سپس با کد تخفیف <code className="rounded bg-brand-50 px-1.5 py-0.5 font-mono text-xs font-bold text-brand-700">KONKOOR20</code> اشتراک خود را فعال کنید.
              </p>
            </div>
            <Link
              href="/pricing"
              className="inline-flex items-center gap-1 text-sm font-bold text-brand-600 hover:text-brand-700"
            >
              مشاهده تمام پلن‌ها و پنل مدارس
              <ArrowLeft className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
            {plans.map((plan) => {
              const features: string[] = JSON.parse(plan.featuresJson || "[]");
              return (
                <div
                  key={plan.id}
                  className={`relative flex flex-col rounded-3xl border p-6 ${
                    plan.isPopular
                      ? "border-brand-500 bg-brand-50/30 shadow-xl shadow-brand-500/10"
                      : "border-slate-200 bg-white"
                  }`}
                >
                  {plan.isPopular && (
                    <span className="absolute -top-3 left-6 rounded-full bg-brand-600 px-3 py-1 text-[11px] font-bold text-white">
                      محبوب‌ترین انتخاب
                    </span>
                  )}
                  <h3 className="text-base font-extrabold text-slate-900">{plan.title}</h3>
                  <div className="mt-4 flex items-baseline gap-2">
                    <span className="text-2xl font-black text-slate-900">
                      {formatToman(plan.priceToman)}
                    </span>
                    {plan.originalPriceToman && (
                      <span className="text-xs text-slate-400 line-through">
                        {formatToman(plan.originalPriceToman)}
                      </span>
                    )}
                  </div>
                  <ul className="mt-5 flex-1 space-y-2.5 text-xs leading-6 text-slate-600">
                    {features.map((feat, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-emerald-500" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                  <Link
                    href="/pricing"
                    className={`mt-6 block rounded-xl py-2.5 text-center text-sm font-bold transition ${
                      plan.isPopular
                        ? "bg-brand-600 text-white hover:bg-brand-700"
                        : "bg-slate-900 text-white hover:bg-slate-800"
                    }`}
                  >
                    انتخاب و فعال‌سازی
                  </Link>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Blog & Exam Budgeting */}
      <section className="py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between">
            <div>
              <h2 className="text-2xl font-black text-slate-900">
                آخرین مطالب وبلاگ و بودجه‌بندی آزمون‌ها
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                راهنمای بودجه‌بندی قلم‌چی، ماز، گزینه دو و استراتژی کسب نمره ۲۰ در امتحان نهایی
              </p>
            </div>
            <Link
              href="/blog"
              className="inline-flex items-center gap-1 text-sm font-bold text-brand-600 hover:text-brand-700"
            >
              همه مقالات
              <ArrowLeft className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
            {recentPosts.map((post) => (
              <Link
                key={post.id}
                href={`/blog/${post.slug}`}
                className="group flex flex-col rounded-3xl border border-slate-200 bg-white p-6 transition hover:border-brand-300 hover:shadow-lg"
              >
                <div className="mb-3 flex items-center justify-between text-xs">
                  <span className="rounded-lg bg-brand-50 px-2.5 py-1 font-bold text-brand-700">
                    {post.category}
                  </span>
                  <span className="inline-flex items-center gap-1 text-slate-400">
                    <Clock className="h-3.5 w-3.5" />
                    {toPersianDigits(post.readingTimeMin)} دقیقه
                  </span>
                </div>
                <h3 className="text-base font-bold leading-7 text-slate-900 group-hover:text-brand-600">
                  {post.title}
                </h3>
                <p className="mt-2 flex-1 text-xs leading-6 text-slate-600">
                  {post.excerpt}
                </p>
                <div className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-brand-600">
                  مطالعه مقاله
                  <ArrowLeft className="h-3.5 w-3.5 transition group-hover:-translate-x-1" />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-16 bg-white border-t border-slate-200">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <h2 className="text-center text-2xl font-black text-slate-900">سوالات متداول</h2>
          <div className="mt-8 space-y-4">
            {[
              {
                q: "تست رایگان ۲۴ ساعته شامل چه امکاناتی است؟",
                a: "بلافاصله پس از ثبت‌نام با شماره موبایل، به مدت ۲۴ ساعت دسترسی تست رایگان برای بررسی بانک سوال، آزمون‌ساز شخصی، تمرین امتحان نهایی و کارنامه تحلیلی برای شما فعال می‌شود.",
              },
              {
                q: "آیا سوالات دارای پاسخ‌نامه تشریحی و فرمول استاندارد هستند؟",
                a: "بله، تمامی تست‌های کنکور سراسری و تألیفی با پاسخ‌نامه کاملاً تشریحی و فرمول‌نویسی دقیق ریاضی، فیزیک و شیمی (با استاندارد KaTeX) در سامانه قرار دارند.",
              },
              {
                q: "دبیران و مشاوران چگونه می‌توانند آزمون اختصاصی یا PDF برگزار کنند؟",
                a: "در پنل دبیر و مشاور می‌توانید کلاس بسازید، از بانک سوال آزمون طراحی کنید یا فایل دفترچه PDF به همراه کلید سوالات را ثبت کرده و آزمون هماهنگ با رتبه و تراز برگزار کنید.",
              },
            ].map((item) => (
              <div
                key={item.q}
                className="rounded-2xl border border-slate-200 bg-slate-50/70 p-5"
              >
                <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                  <ShieldCheck className="h-4 w-4 text-brand-600" />
                  {item.q}
                </div>
                <p className="mt-2 text-xs leading-7 text-slate-600">{item.a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <SiteFooter />
    </div>
  );
}
