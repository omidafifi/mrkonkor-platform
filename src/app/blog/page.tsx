import type { Metadata } from "next";
import Link from "next/link";
import { Clock, ArrowLeft } from "lucide-react";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { prisma } from "@/lib/db";
import { toPersianDigits } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "مجله آموزشی، بودجه‌بندی آزمون‌ها و مشاوره کنکور",
  description:
    "بودجه‌بندی آزمون‌های آزمایشی قلم‌چی، ماز و گزینه دو، استراتژی کسب نمره ۲۰ امتحان نهایی و روش‌های مدیریت زمان کنکور.",
  alternates: { canonical: "/blog" },
};

export default async function BlogIndexPage() {
  const posts = await prisma.blogPost.findMany({
    orderBy: { publishedAt: "desc" },
  });

  return (
    <div className="flex min-h-screen flex-col bg-paper-50">
      <SiteHeader />
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-10 sm:px-6">
        <div className="relative mb-10 overflow-hidden rounded-3xl border border-paper-300 bg-ink-950 p-7 text-white sm:p-10">
          <img
            src="/images/campus-dream.jpg"
            alt="مجله آموزشی و بودجه‌بندی کنکور"
            className="absolute inset-0 h-full w-full object-cover opacity-40"
          />
          <div className="absolute inset-0 bg-[linear-gradient(270deg,rgba(20,24,31,0.9)_0%,rgba(20,24,31,0.55)_100%)]" />
          <div className="relative z-10 max-w-2xl">
            <div className="text-xs font-bold text-terracotta-100">مجله آموزشی و بودجه‌بندی</div>
            <h1 className="mt-2 text-2xl font-black sm:text-3xl">
              یادداشت‌های کنکور، بودجه‌بندی و امتحان نهایی
            </h1>
            <p className="mt-2 text-xs leading-7 text-paper-200/90">
              برنامه‌ریزی دوهفته‌ای منطبق بر آزمون‌های آزمایشی و تکنیک‌های افزایش تراز.
            </p>
          </div>
        </div>

        <div className="divide-y divide-paper-200 border-b border-paper-200">
          {posts.map((post) => (
            <Link
              key={post.id}
              href={`/blog/${post.slug}`}
              className="group grid grid-cols-1 gap-3 py-7 transition md:grid-cols-12 md:items-center"
            >
              <div className="flex items-center gap-3 text-xs md:col-span-3 md:flex-col md:items-start md:gap-1">
                <span className="font-bold text-brand-600">{post.category}</span>
                <span className="inline-flex items-center gap-1 text-ink-400">
                  <Clock className="h-3.5 w-3.5" />
                  {toPersianDigits(post.readingTimeMin)} دقیقه مطالعه
                </span>
              </div>
              <div className="md:col-span-8">
                <h2 className="text-lg font-extrabold leading-8 text-ink-950 group-hover:text-brand-600">
                  {post.title}
                </h2>
                <p className="mt-1.5 text-xs leading-7 text-ink-600">{post.excerpt}</p>
              </div>
              <div className="hidden justify-end md:col-span-1 md:flex">
                <ArrowLeft className="h-4 w-4 text-ink-400 transition group-hover:-translate-x-1 group-hover:text-brand-600" />
              </div>
            </Link>
          ))}
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
