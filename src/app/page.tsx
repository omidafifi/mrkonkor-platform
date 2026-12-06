import Link from "next/link";
import { ArrowLeft, Check, ChevronDown, Clock, FileText } from "lucide-react";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { HeroInteractiveQuestion } from "@/components/home/HeroInteractiveQuestion";
import { JsonLd } from "@/components/seo/JsonLd";
import { prisma } from "@/lib/db";
import { formatToman, toPersianDigits } from "@/lib/utils";
import { SITE_URL, SITE_NAME, SITE_DESCRIPTION } from "@/lib/seo";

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
        take: 4,
      }),
    ]);

  const heroQuestion = sampleQuestion
    ? {
        id: sampleQuestion.id,
        subjectName: sampleQuestion.topic.subject.name,
        topicTitle: sampleQuestion.topic.title,
        sourceLabel: sampleQuestion.sourceLabel,
        bodyMarkdown: sampleQuestion.bodyMarkdown,
        options: JSON.parse(sampleQuestion.optionsJson || "[]") as string[],
        correctOption: sampleQuestion.correctOption,
        solutionMarkdown: sampleQuestion.solutionMarkdown,
        avgTimeSec: sampleQuestion.avgTimeSec,
      }
    : null;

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
      q: "فرمول‌های ریاضی، فیزیک و شیمی در گوشی موبایل هم درست نمایش داده می‌شوند؟",
      a: "بله، تمامی صورت سوالات و پاسخ‌های تشریحی با موتور استاندارد KaTeX و ایزوله‌سازی چپ‌به‌راست فرمول در دل متن فارسی رندر می‌شوند و هیچ به‌هم‌ریختگی در موبایل یا دسکتاپ ندارند.",
    },
    {
      q: "دبیران چطور می‌توانند آزمون PDF برگزار کنند؟",
      a: "در پنل دبیر کافیست کلاس بسازید، لینک فایل PDF دفترچه و کلید سوالات را وارد کنید تا دانش‌آموزان در پاسخ‌برگ دیجیتال شرکت کرده و کارنامه رتبه‌بندی و تراز کلاسی به‌صورت آنی صادر شود.",
    },
    {
      q: "آیا امکان تخفیف برای خرید اشتراک وجود دارد؟",
      a: "بله، در صفحه تعرفه‌ها می‌توانید از کد تخفیف KONKOOR20 برای ۲۰ درصد تخفیف استفاده کنید.",
    },
  ];

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqItems.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.a,
      },
    })),
  };

  return (
    <div className="flex min-h-screen flex-col bg-paper-50 text-ink-950">
      <JsonLd data={orgSchema} />
      <JsonLd data={faqSchema} />
      <SiteHeader />

      {/* HERO: Paper-grid editorial layout with REAL interactive Konkoor question */}
      <section className="bg-exam-grid border-b border-paper-200 py-14 lg:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12">
            {/* Right editorial copy */}
            <div className="space-y-6 lg:col-span-6 lg:pt-3">
              <div className="inline-flex items-center gap-2 border-r-2 border-terracotta-500 pr-3 text-xs font-bold text-ink-600">
                <span>پایه‌های دهم، یازدهم و دوازدهم</span>
                <span className="text-paper-300">•</span>
                <span>تجربی، ریاضی و انسانی</span>
              </div>

              <h1 className="text-3xl font-black leading-[1.35] tracking-tight text-ink-950 sm:text-[42px]">
                تست‌زنی به سبک{" "}
                <span className="relative inline-block text-brand-600">
                  دفترچه واقعی کنکور
                  <span
                    aria-hidden="true"
                    className="absolute right-0 -bottom-1 h-[3px] w-full bg-terracotta-500/70"
                  />
                </span>
                ؛ با کارنامه و آزمون‌ساز دقیق
              </h1>

              <p className="max-w-xl text-[15px] leading-8 text-ink-600">
                به‌جای غرق شدن در کتاب‌های تست پراکنده، مباحث دقیق هر فصل را انتخاب کنید،
                آزمون زمان‌دار با نمره منفی بسازید، سوالات شک‌دار را علامت بزنید و
                برای امتحان نهایی با ریزبارم رسمی تمرین کنید.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  href="/auth"
                  className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-6 py-3.5 text-sm font-bold text-white transition hover:bg-brand-700"
                >
                  شروع تست رایگان ۲۴ ساعته
                  <ArrowLeft className="h-4 w-4" />
                </Link>
                <Link
                  href="/teachers"
                  className="inline-flex items-center gap-2 rounded-xl border border-paper-300 bg-white px-5 py-3.5 text-sm font-bold text-ink-800 transition hover:border-ink-800"
                >
                  ورود دبیران و مشاوران
                </Link>
              </div>

              {/* Clean ruled metric bar (NOT floating AI boxes) */}
              <div className="grid grid-cols-3 divide-x divide-x-reverse divide-paper-200 border-t border-paper-200 pt-6">
                <div className="pl-4">
                  <div className="text-xl font-black text-ink-950 tabular-nums-fa">
                    +{toPersianDigits(questionCount)}
                  </div>
                  <div className="mt-0.5 text-[11px] font-medium text-ink-600">
                    سوال کنکور و نهایی با پاسخ تشریحی
                  </div>
                </div>
                <div className="px-4">
                  <div className="text-xl font-black text-ink-950 tabular-nums-fa">
                    {toPersianDigits(topicCount)} مبحث
                  </div>
                  <div className="mt-0.5 text-[11px] font-medium text-ink-600">
                    فصل‌بندی درختی و استاندارد
                  </div>
                </div>
                <div className="pr-4">
                  <div className="text-xl font-black text-brand-600 tabular-nums-fa">
                    ۲۴ ساعت
                  </div>
                  <div className="mt-0.5 text-[11px] font-medium text-ink-600">
                    آزمایش کامل بدون کارت بانکی
                  </div>
                </div>
              </div>
            </div>

            {/* Left interactive real question sheet */}
            <div className="lg:col-span-6">
              {heroQuestion && <HeroInteractiveQuestion question={heroQuestion} />}
            </div>
          </div>
        </div>
      </section>

      {/* EDITORIAL ASYMMETRIC SHOWCASE (4 Tactile Modules, Zero Generic Icon Boxes) */}
      <section id="how-it-works" className="py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="mb-12 flex flex-col justify-between gap-4 border-b border-paper-200 pb-6 md:flex-row md:items-end">
            <div>
              <div className="text-xs font-bold text-terracotta-600">ساختار سامانه</div>
              <h2 className="mt-1.5 text-2xl font-black text-ink-950 sm:text-3xl">
                چهار ابزار واقعی که هر داوطلب جدی روزانه استفاده می‌کند
              </h2>
            </div>
            <p className="max-w-md text-xs leading-6 text-ink-600">
              بدون شلوغی اضافه و گزینه‌های تزئینی؛ هر صفحه دقیقاً برای بالا بردن سرعت تست‌زنی و کاهش غلط‌های بی‌دقت طراحی شده است.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Module 1: Wide — Tree Question Bank */}
            <div className="flex flex-col justify-between rounded-2xl border border-paper-200 bg-white p-6 lg:col-span-7">
              <div>
                <div className="text-[11px] font-bold text-brand-600">۰۱ / بانک سوال</div>
                <h3 className="mt-1 text-lg font-extrabold text-ink-950">
                  فیلتر دقیق تا سطح زیرمبحث، سال کنکور و درجه سختی
                </h3>
                <p className="mt-2 text-xs leading-7 text-ink-600">
                  تست‌های نشان‌دار، غلط‌های قبلی و یادداشت‌های شخصی هر سوال در پرونده شما ذخیره می‌شود تا شب آزمون دقیقاً همان‌ها را مرور کنید.
                </p>
              </div>

              {/* Tactile curriculum tree specimen */}
              <div className="mt-6 rounded-xl border border-paper-200 bg-paper-50 p-4 text-xs">
                <div className="flex items-center justify-between border-b border-paper-200 pb-2.5 font-bold text-ink-950">
                  <span>زیست‌شناسی ۳ — پایه دوازدهم</span>
                  <span className="text-[11px] text-brand-600">ضریب ۱۲</span>
                </div>
                <div className="mt-3 space-y-2 pr-3 border-r border-paper-300">
                  <div className="flex items-center justify-between rounded-lg bg-white px-3 py-2 border border-paper-200">
                    <span className="font-semibold text-ink-800">فصل ۱: ساختار DNA و همانندسازی</span>
                    <span className="rounded bg-brand-50 px-2 py-0.5 text-[10px] font-bold text-brand-700">
                      تسلط ۸۴٪
                    </span>
                  </div>
                  <div className="flex items-center justify-between rounded-lg bg-white px-3 py-2 border border-paper-200">
                    <span className="font-semibold text-ink-800">فصل ۲: رونویسی و ترجمه</span>
                    <span className="rounded bg-terracotta-50 px-2 py-0.5 text-[10px] font-bold text-terracotta-600">
                      نیازمند تمرین ۳۸٪
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Module 2: Narrow — Authentic Scantron Answer Sheet */}
            <div className="flex flex-col justify-between rounded-2xl border border-paper-200 bg-white p-6 lg:col-span-5">
              <div>
                <div className="text-[11px] font-bold text-brand-600">۰۲ / آزمون‌ساز زمان‌دار</div>
                <h3 className="mt-1 text-lg font-extrabold text-ink-950">
                  پاسخ‌برگ واقعی و ردیابی سوالات شک‌دار
                </h3>
                <p className="mt-2 text-xs leading-7 text-ink-600">
                  با تایمر همگام با سرور و علامت‌گذاری «شک‌دار»، دقیقاً می‌بینید چند درصد غلط‌های شما از حدس زدن بین دو گزینه است.
                </p>
              </div>

              {/* Mini Scantron Sheet */}
              <div className="mt-6 rounded-xl border border-paper-200 bg-paper-50 p-4">
                <div className="mb-2.5 flex items-center justify-between text-[11px] font-bold text-ink-600">
                  <span>پاسخ‌برگ دفترچه اختصاصی</span>
                  <span dir="ltr" className="font-mono text-ink-950">
                    ۱۴:۲۸
                  </span>
                </div>
                <div className="space-y-2">
                  {[
                    { num: "۱", filled: 1, doubtful: false },
                    { num: "۲", filled: 3, doubtful: true },
                    { num: "۳", filled: 0, doubtful: false },
                  ].map((row) => (
                    <div
                      key={row.num}
                      className="flex items-center justify-between rounded-lg bg-white px-3 py-1.5 border border-paper-200 text-xs"
                    >
                      <span className="font-bold text-ink-800 tabular-nums-fa">
                        سوال {row.num}
                        {row.doubtful && (
                          <span className="mr-1.5 rounded bg-terracotta-50 px-1.5 py-0.5 text-[10px] text-terracotta-600">
                            شک‌دار
                          </span>
                        )}
                      </span>
                      <div className="flex gap-1.5">
                        {[0, 1, 2, 3].map((b) => (
                          <span
                            key={b}
                            className={`flex h-5 w-5 items-center justify-center rounded-full border text-[10px] font-bold ${
                              b === row.filled
                                ? row.doubtful
                                  ? "border-terracotta-500 bg-terracotta-500 text-white"
                                  : "border-brand-600 bg-brand-600 text-white"
                                : "border-paper-300 text-ink-400"
                            }`}
                          >
                            {toPersianDigits(b + 1)}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Module 3: Narrow — Final Exam Rubric */}
            <div className="flex flex-col justify-between rounded-2xl border border-paper-200 bg-white p-6 lg:col-span-5">
              <div>
                <div className="text-[11px] font-bold text-brand-600">۰۳ / امتحان نهایی</div>
                <h3 className="mt-1 text-lg font-extrabold text-ink-950">
                  تمرین تشریحی با ریزبارم رسمی آموزش‌وپرورش
                </h3>
                <p className="mt-2 text-xs leading-7 text-ink-600">
                  پاسخ تشریحی خود را بنویسید، با کلید رسمی مقایسه کنید و نمره دقیق از ۲۰ را بر اساس بارم هر بند ثبت کنید.
                </p>
              </div>

              <div className="mt-6 rounded-xl border border-paper-200 bg-paper-50 p-4 text-xs space-y-2.5">
                <div className="flex items-center justify-between font-bold text-ink-950">
                  <span className="inline-flex items-center gap-1.5">
                    <FileText className="h-3.5 w-3.5 text-brand-600" />
                    نهایی خرداد ۱۴۰۳ — شیمی ۳
                  </span>
                  <span className="rounded bg-white px-2 py-0.5 border border-paper-200 text-terracotta-600">
                    بارم ۲ نمره
                  </span>
                </div>
                <p className="text-[11px] leading-6 text-ink-600">
                  نیم‌واکنش آندی (۰.۵) • نیم‌واکنش کاتدی (۰.۵) • جهت الکترون در مدار بیرونی (۰.۵) • جهت کاتیون‌ها (۰.۵)
                </p>
              </div>
            </div>

            {/* Module 4: Wide — Real Report Table */}
            <div className="flex flex-col justify-between rounded-2xl border border-paper-200 bg-white p-6 lg:col-span-7">
              <div>
                <div className="text-[11px] font-bold text-brand-600">۰۴ / کارنامه و آزمون هوشمند</div>
                <h3 className="mt-1 text-lg font-extrabold text-ink-950">
                  کارنامه درس‌به‌درس، تراز واقعی و ساخت خودکار آزمون جبرانی
                </h3>
                <p className="mt-2 text-xs leading-7 text-ink-600">
                  سیستم به‌محض پایان آزمون، درصد با نمره منفی، میانگین زمان هر تست و مباحثی را که باید دوباره کار کنید استخراج می‌کند.
                </p>
              </div>

              <div className="mt-6 overflow-hidden rounded-xl border border-paper-200">
                <table className="w-full text-right text-xs">
                  <thead className="bg-paper-100 text-[11px] text-ink-600">
                    <tr>
                      <th className="px-3.5 py-2 font-bold">درس</th>
                      <th className="px-3.5 py-2 font-bold">درست / غلط</th>
                      <th className="px-3.5 py-2 font-bold">میانگین زمان</th>
                      <th className="px-3.5 py-2 font-bold">درصد</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-paper-200 bg-white tabular-nums-fa">
                    <tr>
                      <td className="px-3.5 py-2.5 font-bold text-ink-950">زیست‌شناسی ۳</td>
                      <td className="px-3.5 py-2.5 text-ink-600">۸ / ۱</td>
                      <td className="px-3.5 py-2.5 text-ink-600">۵۲ ثانیه</td>
                      <td className="px-3.5 py-2.5 font-black text-[#1E7A4C]">۷۶.۷٪</td>
                    </tr>
                    <tr>
                      <td className="px-3.5 py-2.5 font-bold text-ink-950">شیمی ۳</td>
                      <td className="px-3.5 py-2.5 text-ink-600">۵ / ۳</td>
                      <td className="px-3.5 py-2.5 text-ink-600">۷۸ ثانیه</td>
                      <td className="px-3.5 py-2.5 font-black text-terracotta-600">۴۰.۰٪</td>
                    </tr>
                    <tr>
                      <td className="px-3.5 py-2.5 font-bold text-ink-950">فیزیک ۳</td>
                      <td className="px-3.5 py-2.5 text-ink-600">۷ / ۱</td>
                      <td className="px-3.5 py-2.5 text-ink-600">۶۴ ثانیه</td>
                      <td className="px-3.5 py-2.5 font-black text-brand-600">۶۶.۷٪</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* DARK EDITORIAL SECTION FOR TEACHERS & SCHOOLS (No Purple Gradient!) */}
      <section className="bg-exam-grid-dark border-y border-white/10 py-20 text-white">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            <div className="space-y-5 lg:col-span-7">
              <div className="inline-block border-r-2 border-terracotta-500 pr-3 text-xs font-bold text-paper-300">
                پنل دبیران، مشاوران تحصیلی و مدارس
              </div>
              <h2 className="text-2xl font-black leading-snug sm:text-3xl">
                کلاس خود را بسازید، دفترچه PDF آپلود کنید و کارنامه رتبه‌بندی تحویل بگیرید
              </h2>
              <p className="text-sm leading-8 text-paper-300/80">
                به‌جای تصحیح دستی و فایل‌های اکسل پراکنده، برای هر کلاس کد عضویت بگیرید، برنامه راهبردی تعریف کنید و با یک کلیک برای مباحث ضعیف هر دانش‌آموز آزمون اختصاصی بفرستید.
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <Link
                  href="/teachers"
                  className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-xs font-extrabold text-ink-950 transition hover:bg-paper-100"
                >
                  جزئیات پنل دبیر و مدرسه
                  <ArrowLeft className="h-4 w-4" />
                </Link>
                <Link
                  href="/auth"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/20 px-5 py-3 text-xs font-bold text-white transition hover:bg-white/10"
                >
                  تست مستقیم با حساب دمو دبیر
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="rounded-2xl border border-white/15 bg-white/[0.04] p-6">
                <div className="mb-4 text-xs font-bold text-brand-300">
                  امکانات فعال در پنل سازمانی
                </div>
                <ul className="divide-y divide-white/10 text-xs">
                  {[
                    "آپلود دفترچه سوال PDF + کلید و برگزاری آزمون آنلاین",
                    "محاسبه خودکار تراز واقعی (میانگین و انحراف معیار کلاس)",
                    "ارسال آزمون جبرانی خودکار از مباحث ضعیف هر دانش‌آموز",
                    "تعریف برنامه راهبردی هفتگی و پیگیری فعالیت دانش‌آموزان",
                  ].map((line) => (
                    <li key={line} className="flex items-start gap-2.5 py-3 text-paper-200">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-brand-300" />
                      <span>{line}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* PRICING SECTION: Clean Crisp Bordered Cards */}
      <section className="py-20 bg-white border-b border-paper-200">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <div className="text-xs font-bold text-terracotta-600">تعرفه‌های شفاف</div>
              <h2 className="mt-1 text-2xl font-black text-ink-950">اشتراک‌های دانش‌آموزی</h2>
            </div>
            <Link
              href="/pricing"
              className="inline-flex items-center gap-1 text-xs font-bold text-brand-600 hover:underline"
            >
              مقایسه کامل پلن‌ها و تعرفه دبیران
              <ArrowLeft className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            {plans.map((plan) => {
              const features: string[] = JSON.parse(plan.featuresJson || "[]");
              return (
                <div
                  key={plan.id}
                  className={`flex flex-col rounded-2xl border p-6 ${
                    plan.isPopular
                      ? "border-brand-600 bg-brand-50/30"
                      : "border-paper-200 bg-paper-50/40"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-extrabold text-ink-950">{plan.title}</h3>
                    {plan.isPopular && (
                      <span className="rounded-md bg-terracotta-500 px-2 py-0.5 text-[10px] font-bold text-white">
                        به‌صرفه‌ترین
                      </span>
                    )}
                  </div>

                  <div className="mt-4 flex items-baseline gap-2 border-b border-paper-200 pb-4">
                    <span className="text-2xl font-black text-ink-950 tabular-nums-fa">
                      {formatToman(plan.priceToman)}
                    </span>
                    {plan.originalPriceToman && (
                      <span className="text-xs text-ink-400 line-through tabular-nums-fa">
                        {formatToman(plan.originalPriceToman)}
                      </span>
                    )}
                  </div>

                  <ul className="mt-4 flex-1 space-y-2.5 text-xs leading-6 text-ink-600">
                    {features.map((feat, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <Check className="mt-1 h-3.5 w-3.5 shrink-0 text-brand-600" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>

                  <Link
                    href="/pricing"
                    className={`mt-6 block rounded-xl py-2.5 text-center text-xs font-bold transition ${
                      plan.isPopular
                        ? "bg-brand-600 text-white hover:bg-brand-700"
                        : "border border-paper-300 bg-white text-ink-950 hover:border-ink-950"
                    }`}
                  >
                    انتخاب پلن
                  </Link>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* EDITORIAL BLOG & EXAM BUDGETING LIST */}
      <section className="py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="mb-8 flex items-end justify-between border-b border-paper-200 pb-5">
            <div>
              <div className="text-xs font-bold text-terracotta-600">یادداشت‌ها و بودجه‌بندی</div>
              <h2 className="mt-1 text-2xl font-black text-ink-950">مجله آموزشی آقای کنکور</h2>
            </div>
            <Link
              href="/blog"
              className="inline-flex items-center gap-1 text-xs font-bold text-brand-600 hover:underline"
            >
              آرشیو مقالات
              <ArrowLeft className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-x-10 gap-y-6 md:grid-cols-2">
            {recentPosts.map((post) => (
              <Link
                key={post.id}
                href={`/blog/${post.slug}`}
                className="group flex flex-col justify-between border-b border-paper-200 pb-6 transition"
              >
                <div>
                  <div className="mb-2 flex items-center gap-3 text-[11px]">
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
                  <p className="mt-1.5 text-xs leading-6 text-ink-600">{post.excerpt}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* NATIVE INTERACTIVE ACCORDION FAQ */}
      <section className="border-t border-paper-200 bg-white py-16">
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          <h2 className="mb-8 text-center text-2xl font-black text-ink-950">
            پرسش‌های متداول داوطلبان و دبیران
          </h2>
          <div className="divide-y divide-paper-200 border-y border-paper-200">
            {[
              {
                q: "تست رایگان ۲۴ ساعته چطور فعال می‌شود؟",
                a: "بلافاصله پس از ورود با شماره موبایل، بدون نیاز به وارد کردن اطلاعات بانکی، دسترسی ۲۴ ساعته برای استفاده از بانک سوال، آزمون‌ساز و کارنامه برای شما باز می‌شود.",
              },
              {
                q: "فرمول‌های ریاضی، فیزیک و شیمی در گوشی موبایل هم درست نمایش داده می‌شوند؟",
                a: "بله، تمامی صورت سوالات و پاسخ‌های تشریحی با موتور استاندارد KaTeX و ایزوله‌سازی چپ‌به‌راست فرمول در دل متن فارسی رندر می‌شوند و هیچ به‌هم‌ریختگی در موبایل یا دسکتاپ ندارند.",
              },
              {
                q: "دبیران چطور می‌توانند آزمون PDF برگزار کنند؟",
                a: "در پنل دبیر کافیست کلاس بسازید، لینک فایل PDF دفترچه و کلید سوالات را وارد کنید تا دانش‌آموزان در پاسخ‌برگ دیجیتال شرکت کرده و کارنامه رتبه‌بندی و تراز کلاسی به‌صورت آنی صادر شود.",
              },
              {
                q: "آیا امکان تخفیف برای خرید اشتراک وجود دارد؟",
                a: "بله، در صفحه تعرفه‌ها می‌توانید از کد تخفیف KONKOOR20 برای ۲۰ درصد تخفیف استفاده کنید.",
              },
            ].map((item, idx) => (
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
