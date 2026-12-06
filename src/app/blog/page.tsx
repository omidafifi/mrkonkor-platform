import Link from "next/link";
import { Clock, ArrowLeft, BookOpen } from "lucide-react";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { prisma } from "@/lib/db";
import { toPersianDigits } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function BlogIndexPage() {
  const posts = await prisma.blogPost.findMany({
    orderBy: { publishedAt: "desc" },
  });

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <SiteHeader />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-14 sm:px-6 lg:px-8">
        <div className="mb-10 max-w-2xl">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-3 py-1 text-xs font-bold text-brand-700">
            <BookOpen className="h-3.5 w-3.5" />
            مجله آموزشی و بودجه‌بندی آزمون‌ها
          </div>
          <h1 className="mt-3 text-3xl font-black text-slate-900">
            وبلاگ کنکور، بودجه‌بندی و امتحان نهایی
          </h1>
          <p className="mt-2 text-sm leading-7 text-slate-600">
            مقالات تخصصی روش مطالعه، تحلیل آزمون‌های آزمایشی و راهنمای کسب نمره ۲۰ در امتحانات نهایی.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {posts.map((post) => (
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
                  {toPersianDigits(post.readingTimeMin)} دقیقه مطالعه
                </span>
              </div>
              <h2 className="text-lg font-extrabold leading-8 text-slate-900 group-hover:text-brand-600">
                {post.title}
              </h2>
              <p className="mt-2 flex-1 text-sm leading-7 text-slate-600">
                {post.excerpt}
              </p>
              <div className="mt-5 inline-flex items-center gap-1 text-xs font-bold text-brand-600">
                ادامه مطلب
                <ArrowLeft className="h-3.5 w-3.5" />
              </div>
            </Link>
          ))}
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
