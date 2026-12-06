import Link from "next/link";
import { ArrowLeft, ArrowDown, Check, ChevronDown, Clock, Users } from "lucide-react";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { KonkoorLabWidget } from "@/components/home/KonkoorLabWidget";
import { EditorialStoryboard } from "@/components/home/EditorialStoryboard";
import { PricingClient } from "@/components/pricing/PricingClient";
import { NotebookBackdrop } from "@/components/ui/NotebookBackdrop";
import { JsonLd } from "@/components/seo/JsonLd";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { toPersianDigits } from "@/lib/utils";
import { SITE_URL, SITE_NAME, SITE_DESCRIPTION } from "@/lib/seo";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [questionCount, topicCount, diagRaw, plans, recentPosts, subjects, user] =
    await Promise.all([
      prisma.question.count({ where: { status: "PUBLISHED" } }),
      prisma.topic.count(),
      prisma.question.findMany({
        where: { type: "MCQ", status: "PUBLISHED" },
        include: { topic: { include: { subject: true } } },
        orderBy: { createdAt: "asc" },
        take: 3,
      }),
      prisma.subscriptionPlan.findMany({
        orderBy: { priceToman: "asc" },
      }),
      prisma.blogPost.findMany({
        orderBy: { publishedAt: "desc" },
        take: 4,
      }),
      prisma.subject.findMany({
        include: { major: true },
        orderBy: { weight: "desc" },
        take: 5,
      }),
      getCurrentUser(),
    ]);

  const diagnosticQuestions = diagRaw.map((q) => ({
    id: q.id,
    subjectName: q.topic.subject.name,
    topicTitle: q.topic.title,
    sourceLabel: q.sourceLabel,
    bodyMarkdown: q.bodyMarkdown,
    options: JSON.parse(q.optionsJson || "[]") as string[],
    correctOption: q.correctOption,
    solutionMarkdown: q.solutionMarkdown,
  }));

  const serializedPlans = plans.map((p) => ({
    ...p,
    features: JSON.parse(p.featuresJson || "[]") as string[],
  }));

  const orgSchema = {
    "@context": "https://schema.org",
    "@type": "EducationalOrganization",
    name: SITE_NAME,
    url: SITE_URL,
    description: SITE_DESCRIPTION,
    inLanguage: "fa-IR",
  };

  const faqItems = [
    {
      q: "تست رایگان ۲۴ ساعته چطور فعال می‌شود؟",
      a: "بلافاصله پس از ورود با شماره موبایل، بدون نیاز به وارد کردن اطلاعات بانکی، دسترسی ۲۴ ساعته برای استفاده از بانک سوال، آزمون‌ساز و کارنامه برای شما باز می‌شود.",
    },
    {
      q: "شبیه‌ساز تراز و قبولی دانشگاه بر چه اساسی محاسبه می‌کند؟",
      a: "این ابزار با در نظر گرفتن ضرایب دروس تخصصی (۴۰٪ نمره کل) و معدل امتحان نهایی دوازدهم (تأثیر قطعی ۶۰٪)، تراز ترکیبی و محدوده رشته‌های قابل قبولی را به‌صورت زنده تخمین می‌زند.",
    },
    {
      q: "دبیران چطور می‌توانند آزمون PDF برگزار کنند؟",
      a: "در پنل دبیر کافیست کلاس بسازید، لینک فایل PDF دفترچه و کلید سوالات را وارد کنید تا دانش‌آموزان در پاسخ‌برگ دیجیتال شرکت کرده و کارنامه رتبه‌بندی و تراز کلاسی به‌صورت آنی صادر شود.",
    },
    {
      q: "پرداخت اشتراک از طریق چه درگاهی انجام می‌شود؟",
      a: "تمامی پرداخت‌ها از طریق درگاه رسمی زرین‌پال با تایید امن سمت سرور و صدور کد پیگیری (RefID) انجام می‌شود و می‌توانید از کد تخفیف KONKOOR20 استفاده کنید.",
    },
  ];

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqItems.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a },
    })),
  };

  return (
    <div className="flex min-h-screen flex-col bg-paper-50 text-ink-950">
      <JsonLd data={orgSchema} />
      <JsonLd data={faqSchema} />
      <SiteHeader />

      {/* 1. CINEMATIC PHOTO-FIRST EDITORIAL HERO (Completely Distinct Architecture) */}
      <section className="px-4 pt-6 pb-12 sm:px-6">
        <div className="mx-auto max-w-6xl">
          <div className="relative overflow-hidden rounded-[28px] border border-paper-300 bg-ink-950">
            {/* Full-bleed bespoke editorial photograph */}
            <img
              src="/images/hero-study.jpg"
              alt="میز مطالعه و آمادگی کنکور آقای کنکور"
              className="absolute inset-0 h-full w-full object-cover object-center opacity-75"
            />
            {/* Editorial directional scrim for razor-sharp RTL legibility */}
            <div className="absolute inset-0 bg-[linear-gradient(270deg,rgba(20,24,31,0.92)_0%,rgba(20,24,31,0.72)_48%,rgba(20,24,31,0.22)_100%)]" />

            <div className="relative z-10 flex min-h-[520px] flex-col justify-between p-7 sm:p-12 lg:min-h-[560px]">
              {/* Top Minimal Editorial Tag */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-[11px] font-bold text-paper-100 backdrop-blur-md">
                  <span className="h-2 w-2 rounded-full bg-terracotta-500" />
                  <span>نسخه کنکور ۱۴۰۵ و امتحانات نهایی</span>
                </div>
                <div className="hidden text-xs font-semibold text-paper-200/80 sm:block">
                  تجربی • ریاضی و فیزیک • انسانی
                </div>
              </div>

              {/* Center Display Headline */}
              <div className="my-10 max-w-2xl space-y-5">
                <h1 className="text-3xl font-black leading-[1.32] tracking-tight text-white sm:text-5xl">
                  از حدس زدن دست بکش؛{" "}
                  <span className="text-brand-200">تراز واقعی‌ات</span> را قبل از جلسه کنکور بساز.
                </h1>
                <p className="max-w-xl text-sm leading-8 text-paper-200/90 sm:text-[15px]">
                  بانک سوال درختی، آزمون‌ساز زمان‌دار، تمرین تشریحی امتحان نهایی و شبیه‌ساز قبولی دانشگاه — همه‌چیز در یک فضای آرام، دقیق و بدون حواس‌پرتی.
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <Link
                    href="/auth"
                    className="inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3.5 text-xs font-black text-ink-950 transition hover:bg-brand-50 sm:text-sm"
                  >
                    شروع تست رایگان ۲۴ ساعته
                    <ArrowLeft className="h-4 w-4" />
                  </Link>
                  <a
                    href="#konkoor-lab"
                    className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-5 py-3.5 text-xs font-bold text-white backdrop-blur-md transition hover:bg-white/20 sm:text-sm"
                  >
                    تخمین تراز و قبولی دانشگاه
                    <ArrowDown className="h-4 w-4" />
                  </a>
                </div>
              </div>

              {/* Integrated Glass-Paper Stats Bar */}
              <div className="grid grid-cols-2 gap-4 rounded-2xl border border-white/15 bg-ink-950/65 p-4 backdrop-blur-md sm:grid-cols-4 sm:px-6">
                <div>
                  <div className="text-lg font-black text-white tabular-nums-fa">
                    +{toPersianDigits(questionCount)}
                  </div>
                  <div className="text-[11px] text-paper-300/80">تست کنکور و تشریحی نهایی</div>
                </div>
                <div>
                  <div className="text-lg font-black text-white tabular-nums-fa">
                    {toPersianDigits(topicCount)} مبحث
                  </div>
                  <div className="text-[11px] text-paper-300/80">طبقه‌بندی درختی استاندارد</div>
                </div>
                <div>
                  <div className="text-lg font-black text-brand-200">۶۰٪ + ۴۰٪</div>
                  <div className="text-[11px] text-paper-300/80">محاسبه دقیق نهایی و کنکور</div>
                </div>
                <div>
                  <div className="text-lg font-black text-terracotta-100">۲۴ ساعته</div>
                  <div className="text-[11px] text-paper-300/80">آزمایش کامل بدون کارت بانکی</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. SIGNATURE HOOK FEATURE: Interactive Taraz Simulator + 3-Test Diagnostic Lab */}
      <section id="konkoor-lab" className="relative overflow-hidden py-12 sm:py-16">
        <NotebookBackdrop opacityClass="opacity-[0.11]" fade="soft" />
        <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6">
          <KonkoorLabWidget diagnosticQuestions={diagnosticQuestions} />
        </div>
      </section>

      {/* 3. INTERACTIVE PHOTO-BACKED STORYBOARD (Replaces Repetitive Feature Grids) */}
      <section id="how-it-works" className="border-y border-paper-200 bg-white py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="mb-10 flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <div className="text-xs font-bold text-terracotta-600">تور تعاملی سامانه</div>
              <h2 className="mt-1.5 text-2xl font-black text-ink-950 sm:text-3xl">
                چهار ایستگاه کلیدی؛ از تست آموزشی تا تسلط کامل
              </h2>
            </div>
            <p className="max-w-md text-xs leading-6 text-ink-600">
              روی هر مرحله کلیک کنید تا محیط واقعی و امکانات آن را ببینید.
            </p>
          </div>

          <EditorialStoryboard />
        </div>
      </section>

      {/* 4. PHOTO-LED MENTORS, TEACHERS & SCHOOLS EDITORIAL SPLIT */}
      <section className="py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            {/* Editorial Copy Side */}
            <div className="space-y-6 lg:col-span-6">
              <div className="inline-flex items-center gap-2 border-r-2 border-brand-600 pr-3 text-xs font-bold text-brand-700">
                <Users className="h-3.5 w-3.5" />
                ویژه دبیران، مشاوران تحصیلی و مدارس
              </div>

              <h2 className="text-2xl font-black leading-snug text-ink-950 sm:text-3xl">
                کلاس هوشمند خود را در دو دقیقه راه‌اندازی کنید و دفترچه PDF بگیرید
              </h2>

              <p className="text-sm leading-8 text-ink-600">
                بدون اکسل و تصحیح دستی: برای کلاس کد عضویت بسازید، از بانک سوال یا فایل PDF خودتان آزمون هماهنگ برگزار کنید، تراز کلاسی بگیرید و برای مباحث ضعیف هر دانش‌آموز آزمون اختصاصی بفرستید.
              </p>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {[
                  "آزمون هماهنگ با دفترچه PDF و کلید",
                  "تراز و رتبه کلاسی خودکار",
                  "ارسال آزمون از نقاط ضعف هر نفر",
                  "تعریف برنامه راهبردی هفتگی",
                ].map((feat) => (
                  <div
                    key={feat}
                    className="flex items-center gap-2 rounded-xl border border-paper-200 bg-white px-3.5 py-2.5 text-xs font-bold text-ink-800"
                  >
                    <Check className="h-4 w-4 shrink-0 text-brand-600" />
                    <span>{feat}</span>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap gap-3 pt-2">
                <Link
                  href="/teachers"
                  className="inline-flex items-center gap-2 rounded-xl bg-ink-950 px-5 py-3 text-xs font-extrabold text-white transition hover:bg-brand-700"
                >
                  مشاهده امکانات پنل دبیر
                  <ArrowLeft className="h-4 w-4" />
                </Link>
                <Link
                  href="/auth"
                  className="inline-flex items-center gap-2 rounded-xl border border-paper-300 bg-white px-5 py-3 text-xs font-bold text-ink-800 hover:border-ink-950"
                >
                  تست با حساب دمو دبیر
                </Link>
              </div>
            </div>

            {/* Large Documentary Teacher Desk Photo Side (Zero AI Faces!) */}
            <div className="lg:col-span-6">
              <div className="relative overflow-hidden rounded-[26px] border border-paper-300 bg-ink-950">
                <img
                  src="/images/mentor-desk.jpg"
                  alt="میز کار دبیر، دفترچه آزمون و جزوه دست‌نویس آقای کنکور"
                  className="h-[420px] w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-ink-950/80 via-transparent to-transparent" />
                <div className="absolute inset-x-5 bottom-5 flex items-center justify-between rounded-2xl border border-white/15 bg-white/95 px-5 py-3.5 text-ink-950 backdrop-blur">
                  <div>
                    <div className="text-[11px] font-bold text-ink-600">کلاس فعال نمونه</div>
                    <div className="text-sm font-black">دوازدهم تجربی — آزمون هماهنگ</div>
                  </div>
                  <div className="rounded-lg bg-brand-50 px-3 py-1.5 text-left">
                    <div className="text-[10px] font-bold text-brand-700">کد کلاس</div>
                    <div dir="ltr" className="font-mono text-xs font-black text-ink-950">
                      SHARIF-1405
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. ATMOSPHERIC CAMPUS DREAM BAND + SUBJECT SEO CHIPS + EDITORIAL MAGAZINE */}
      <section className="px-4 py-6 sm:px-6">
        <div className="mx-auto max-w-6xl space-y-12">
          {/* Campus Inspiration Banner */}
          <div className="relative overflow-hidden rounded-[28px] border border-paper-300 bg-ink-950">
            <img
              src="/images/campus-dream.jpg"
              alt="محوطه دانشگاه هدف در صبح آفتابی"
              className="h-72 w-full object-cover opacity-65 sm:h-80"
            />
            <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(20,24,31,0.25)_0%,rgba(20,24,31,0.88)_100%)]" />
            <div className="absolute inset-0 flex flex-col justify-end p-6 sm:p-10">
              <div className="max-w-2xl space-y-3">
                <div className="text-xs font-bold text-terracotta-100">
                  مسیر تا دانشگاه هدف
                </div>
                <h2 className="text-2xl font-black text-white sm:text-3xl">
                  انتخاب درس، شروع تست‌زنی هدفمند
                </h2>
                <div className="flex flex-wrap gap-2 pt-2">
                  {subjects.map((sub) => (
                    <Link
                      key={sub.id}
                      href={`/subjects/${sub.slug}`}
                      className="rounded-xl border border-white/25 bg-white/10 px-3.5 py-2 text-xs font-bold text-white backdrop-blur-md transition hover:bg-white hover:text-ink-950"
                    >
                      بانک تست {sub.name}
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Editorial Magazine Strip */}
          <div>
            <div className="mb-6 flex items-end justify-between border-b border-paper-200 pb-4">
              <div>
                <div className="text-xs font-bold text-terracotta-600">مجله و بودجه‌بندی</div>
                <h2 className="mt-1 text-2xl font-black text-ink-950">
                  راهنمای بودجه‌بندی آزمون‌ها و استراتژی مطالعه
                </h2>
              </div>
              <Link
                href="/blog"
                className="inline-flex items-center gap-1 text-xs font-bold text-brand-600 hover:underline"
              >
                همه مقالات
                <ArrowLeft className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="grid grid-cols-1 gap-x-10 gap-y-6 md:grid-cols-2">
              {recentPosts.map((post) => (
                <Link
                  key={post.id}
                  href={`/blog/${post.slug}`}
                  className="group border-b border-paper-200 pb-5 transition"
                >
                  <div className="mb-1.5 flex items-center gap-3 text-[11px]">
                    <span className="font-bold text-brand-600">{post.category}</span>
                    <span className="text-paper-300">•</span>
                    <span className="inline-flex items-center gap-1 text-ink-400">
                      <Clock className="h-3 w-3" />
                      {toPersianDigits(post.readingTimeMin)} دقیقه
                    </span>
                  </div>
                  <h3 className="text-base font-extrabold leading-7 text-ink-950 group-hover:text-brand-600">
                    {post.title}
                  </h3>
                  <p className="mt-1 text-xs leading-6 text-ink-600">{post.excerpt}</p>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 6. INLINE INTERACTIVE PRICING (Student & Teacher Switcher + Zarinpal) */}
      <section className="relative mt-12 overflow-hidden border-t border-paper-200 bg-white py-20">
        <NotebookBackdrop opacityClass="opacity-[0.09]" fade="bottom" />
        <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6">
          <div className="mx-auto mb-10 max-w-2xl text-center">
            <div className="text-xs font-bold text-terracotta-600">پرداخت امن زرین‌پال</div>
            <h2 className="mt-1.5 text-2xl font-black text-ink-950 sm:text-3xl">
              تعرفه اشتراک دانش‌آموزی و سازمانی
            </h2>
            <p className="mt-2 text-xs text-ink-600">
              کد تخفیف ۲۰ درصدی ویژه شروع:{" "}
              <code className="rounded bg-paper-100 px-2 py-0.5 font-mono font-bold text-ink-950">
                KONKOOR20
              </code>
            </p>
          </div>

          <PricingClient plans={serializedPlans} isLoggedIn={Boolean(user)} />
        </div>
      </section>

      {/* 7. CLEAN ACCORDION FAQ */}
      <section className="relative overflow-hidden border-t border-paper-200 bg-paper-50 py-16">
        <NotebookBackdrop opacityClass="opacity-[0.08]" fade="left" />
        <div className="relative z-10 mx-auto max-w-3xl px-4 sm:px-6">
          <h2 className="mb-8 text-center text-2xl font-black text-ink-950">
            پرسش‌های متداول
          </h2>
          <div className="divide-y divide-paper-200 border-y border-paper-200">
            {faqItems.map((item, idx) => (
              <details key={idx} className="group py-4" open={idx === 0}>
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-bold text-ink-950">
                  <span>{item.q}</span>
                  <ChevronDown className="h-4 w-4 shrink-0 text-ink-400 transition group-open:rotate-180" />
                </summary>
                <p className="mt-3 text-xs leading-7 text-ink-600">{item.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <SiteFooter />
    </div>
  );
}
