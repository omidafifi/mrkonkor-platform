import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Clock, ArrowLeft } from "lucide-react";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { NotebookBackdrop } from "@/components/ui/NotebookBackdrop";
import { JsonLd } from "@/components/seo/JsonLd";
import { prisma } from "@/lib/db";
import { toPersianDigits } from "@/lib/utils";
import { MathText } from "@/components/math/MathText";
import { SITE_URL, SITE_NAME } from "@/lib/seo";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = await prisma.blogPost.findUnique({ where: { slug } });
  if (!post) return { title: "مقاله یافت نشد" };

  return {
    title: post.title,
    description: post.excerpt,
    alternates: { canonical: `/blog/${post.slug}` },
    openGraph: {
      type: "article",
      locale: "fa_IR",
      url: `${SITE_URL}/blog/${post.slug}`,
      title: post.title,
      description: post.excerpt,
      publishedTime: post.publishedAt.toISOString(),
      section: post.category,
    },
  };
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = await prisma.blogPost.findUnique({ where: { slug } });
  if (!post) notFound();

  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title,
    description: post.excerpt,
    inLanguage: "fa-IR",
    datePublished: post.publishedAt.toISOString(),
    author: { "@type": "Organization", name: SITE_NAME },
    publisher: { "@type": "Organization", name: SITE_NAME, url: SITE_URL },
    mainEntityOfPage: `${SITE_URL}/blog/${post.slug}`,
  };

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "صفحه اصلی", item: SITE_URL },
      { "@type": "ListItem", position: 2, name: "مجله و بودجه‌بندی", item: `${SITE_URL}/blog` },
      { "@type": "ListItem", position: 3, name: post.title, item: `${SITE_URL}/blog/${post.slug}` },
    ],
  };

  return (
    <div className="flex min-h-screen flex-col bg-paper-50">
      <JsonLd data={articleSchema} />
      <JsonLd data={breadcrumbSchema} />
      <SiteHeader />
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-12 sm:px-6">
        <nav aria-label="مسیر صفحه" className="flex items-center gap-2 text-xs text-ink-600">
          <Link href="/" className="hover:text-brand-600">
            خانه
          </Link>
          <span>/</span>
          <Link href="/blog" className="inline-flex items-center gap-1 hover:text-brand-600">
            <ArrowRight className="h-3.5 w-3.5" />
            مجله و بودجه‌بندی
          </Link>
        </nav>

        <article className="relative mt-6 overflow-hidden rounded-2xl border border-paper-200 bg-white p-6 sm:p-10">
          <NotebookBackdrop opacityClass="opacity-[0.07]" fade="bottom" />
          <div className="relative z-10">
          <div className="mb-4 flex items-center gap-3 text-xs">
            <span className="font-bold text-brand-600">{post.category}</span>
            <span className="text-paper-300">•</span>
            <span className="inline-flex items-center gap-1 text-ink-400">
              <Clock className="h-3.5 w-3.5" />
              {toPersianDigits(post.readingTimeMin)} دقیقه
            </span>
          </div>

          <h1 className="text-2xl font-black leading-10 text-ink-950 sm:text-3xl">
            {post.title}
          </h1>
          <p className="mt-3 text-sm leading-7 text-ink-600">{post.excerpt}</p>

          <hr className="my-6 border-paper-200" />

          <div className="space-y-4 text-sm leading-8 text-ink-800">
            {post.contentMarkdown.split("\n\n").map((block, idx) => {
              if (block.startsWith("## ")) {
                return (
                  <h2 key={idx} className="pt-3 text-lg font-extrabold text-ink-950">
                    {block.replace("## ", "")}
                  </h2>
                );
              }
              if (block.startsWith("### ")) {
                return (
                  <h3 key={idx} className="pt-2 text-base font-bold text-ink-950">
                    {block.replace("### ", "")}
                  </h3>
                );
              }
              return <MathText key={idx} text={block} className="text-sm leading-8" />;
            })}
          </div>

          <div className="mt-10 flex flex-col items-start justify-between gap-4 rounded-xl border border-brand-200 bg-brand-50/50 p-5 sm:flex-row sm:items-center">
            <div>
              <div className="text-sm font-extrabold text-ink-950">
                همین مباحث را در آزمون‌ساز تمرین کنید
              </div>
              <p className="mt-1 text-xs text-ink-600">
                ۲۴ ساعت تست رایگان بدون نیاز به کارت بانکی برای تمام داوطلبان جدید.
              </p>
            </div>
            <Link
              href="/auth"
              className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-brand-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-brand-700"
            >
              شروع تمرین
              <ArrowLeft className="h-3.5 w-3.5" />
            </Link>
          </div>
          </div>
        </article>
      </main>
      <SiteFooter />
    </div>
  );
}
