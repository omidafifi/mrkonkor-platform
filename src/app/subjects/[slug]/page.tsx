import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, BookOpen } from "lucide-react";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { NotebookBackdrop } from "@/components/ui/NotebookBackdrop";
import { JsonLd } from "@/components/seo/JsonLd";
import { MathText } from "@/components/math/MathText";
import { prisma } from "@/lib/db";
import { gradeLabel, toPersianDigits } from "@/lib/utils";
import { SITE_URL, SITE_NAME } from "@/lib/seo";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const subject = await prisma.subject.findUnique({
    where: { slug },
    include: { major: true },
  });
  if (!subject) return { title: "درس یافت نشد" };

  const title = `بانک تست و سوالات کنکور ${subject.name} (${subject.major.name})`;
  const description = `دسترسی به بانک سوالات تستی و امتحان نهایی ${subject.name} ${gradeLabel(subject.grade)} رشته ${subject.major.name} همراه با پاسخ تشریحی و آزمون‌ساز زمان‌دار.`;

  return {
    title,
    description,
    alternates: { canonical: `/subjects/${subject.slug}` },
    openGraph: {
      type: "website",
      locale: "fa_IR",
      url: `${SITE_URL}/subjects/${subject.slug}`,
      title,
      description,
    },
  };
}

export default async function SubjectSeoPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const subject = await prisma.subject.findUnique({
    where: { slug },
    include: {
      major: true,
      topics: {
        orderBy: { orderIndex: "asc" },
        include: {
          questions: {
            where: { status: "PUBLISHED" },
            orderBy: { createdAt: "desc" },
            take: 3,
          },
          _count: { select: { questions: true } },
        },
      },
    },
  });

  if (!subject) notFound();

  const totalQuestions = subject.topics.reduce((s, t) => s + t._count.questions, 0);
  const sampleQuestions = subject.topics.flatMap((t) =>
    t.questions.map((q) => ({ ...q, topicTitle: t.title }))
  );

  const courseSchema = {
    "@context": "https://schema.org",
    "@type": "Course",
    name: `بانک سوال و آزمون ${subject.name} (${subject.major.name})`,
    description: `بانک تست کنکور و سوالات تشریحی امتحان نهایی ${subject.name} با پاسخ تشریحی.`,
    provider: {
      "@type": "EducationalOrganization",
      name: SITE_NAME,
      sameAs: SITE_URL,
    },
    inLanguage: "fa-IR",
  };

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "صفحه اصلی", item: SITE_URL },
      {
        "@type": "ListItem",
        position: 2,
        name: `بانک سوال ${subject.name}`,
        item: `${SITE_URL}/subjects/${subject.slug}`,
      },
    ],
  };

  return (
    <div className="flex min-h-screen flex-col bg-paper-50">
      <JsonLd data={courseSchema} />
      <JsonLd data={breadcrumbSchema} />
      <SiteHeader />

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-12 sm:px-6">
        <nav aria-label="مسیر صفحه" className="mb-6 flex items-center gap-2 text-xs text-ink-600">
          <Link href="/" className="hover:text-brand-600">
            صفحه اصلی
          </Link>
          <span>/</span>
          <span className="font-bold text-ink-950">{subject.name}</span>
        </nav>

        <div className="relative overflow-hidden rounded-2xl border border-paper-200 bg-white p-6 sm:p-8">
          <NotebookBackdrop opacityClass="opacity-[0.15]" fade="left" />
          <div className="relative z-10">
          <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-brand-700">
            <span>{subject.major.name}</span>
            <span className="text-paper-300">•</span>
            <span>{gradeLabel(subject.grade)}</span>
            <span className="text-paper-300">•</span>
            <span>ضریب کنکور: {toPersianDigits(subject.weight)}</span>
          </div>

          <h1 className="mt-2 text-2xl font-black text-ink-950 sm:text-3xl">
            بانک تست کنکور و امتحان نهایی {subject.name}
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-7 text-ink-600">
            مجموعه سوالات طبقه‌بندی‌شده {subject.name} شامل{" "}
            <strong className="text-ink-950">{toPersianDigits(subject.topics.length)} مبحث</strong> و{" "}
            <strong className="text-ink-950">{toPersianDigits(totalQuestions)} سوال</strong> با پاسخ‌نامه کاملاً تشریحی و فرمول استاندارد.
          </p>

          <div className="mt-5 flex flex-wrap gap-3">
            <Link
              href="/auth"
              className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-brand-700"
            >
              شروع تست‌زنی رایگان این درس
              <ArrowLeft className="h-3.5 w-3.5" />
            </Link>
            <Link
              href="/dashboard/exam-builder"
              className="rounded-xl border border-paper-300 bg-paper-50 px-5 py-2.5 text-xs font-bold text-ink-800 hover:border-ink-950"
            >
              ساخت آزمون زمان‌دار از {subject.name}
            </Link>
          </div>
          </div>
        </div>

        {/* Topics Syllabus */}
        <section className="mt-8 rounded-2xl border border-paper-200 bg-white p-6">
          <h2 className="mb-4 flex items-center gap-2 text-base font-extrabold text-ink-950">
            <BookOpen className="h-4 w-4 text-brand-600" />
            سرفصل‌ها و مباحث {subject.name}
          </h2>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {subject.topics.map((t) => (
              <div
                key={t.id}
                className="flex items-center justify-between rounded-xl border border-paper-200 bg-paper-50 px-4 py-3 text-xs"
              >
                <div>
                  <div className="font-bold text-ink-950">{t.title}</div>
                  <div className="text-[11px] text-ink-600">{t.chapterTitle}</div>
                </div>
                <span className="rounded-md bg-white px-2 py-0.5 font-bold text-brand-700 border border-paper-200 tabular-nums-fa">
                  {toPersianDigits(t._count.questions)} سوال
                </span>
              </div>
            ))}
          </div>
        </section>

        {/* Sample Solved Questions for Organic Search Value */}
        {sampleQuestions.length > 0 && (
          <section className="mt-8 space-y-4">
            <h2 className="text-lg font-black text-ink-950">
              نمونه سوالات حل‌شده {subject.name}
            </h2>
            {sampleQuestions.slice(0, 4).map((q, idx) => (
              <article
                key={q.id}
                className="rounded-2xl border border-paper-200 bg-white p-6 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-bold text-brand-700">
                    نمونه سوال {toPersianDigits(idx + 1)} — {q.topicTitle}
                  </span>
                  <span className="text-terracotta-600 font-semibold">{q.sourceLabel}</span>
                </div>
                <MathText text={q.bodyMarkdown} className="text-sm font-medium text-ink-950" />
                <details className="rounded-xl border border-brand-200 bg-brand-50/40 p-3.5 text-xs">
                  <summary className="cursor-pointer font-bold text-brand-700">
                    مشاهده پاسخ تشریحی
                  </summary>
                  <div className="mt-2.5 border-t border-brand-200/70 pt-2.5">
                    <MathText text={q.solutionMarkdown} className="text-xs leading-7" />
                  </div>
                </details>
              </article>
            ))}
          </section>
        )}
      </main>

      <SiteFooter />
    </div>
  );
}
