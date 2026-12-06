import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Clock, Sparkles } from "lucide-react";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { prisma } from "@/lib/db";
import { toPersianDigits } from "@/lib/utils";
import { MathText } from "@/components/math/MathText";

export const dynamic = "force-dynamic";

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = await prisma.blogPost.findUnique({ where: { slug } });
  if (!post) notFound();

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <SiteHeader />
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-12 sm:px-6">
        <Link
          href="/blog"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-brand-600"
        >
          <ArrowRight className="h-4 w-4" />
          بازگشت به وبلاگ
        </Link>

        <article className="mt-6 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-10">
          <div className="mb-4 flex items-center gap-3 text-xs">
            <span className="rounded-lg bg-brand-50 px-2.5 py-1 font-bold text-brand-700">
              {post.category}
            </span>
            <span className="inline-flex items-center gap-1 text-slate-400">
              <Clock className="h-3.5 w-3.5" />
              {toPersianDigits(post.readingTimeMin)} دقیقه مطالعه
            </span>
          </div>

          <h1 className="text-2xl font-black leading-10 text-slate-900 sm:text-3xl">
            {post.title}
          </h1>
          <p className="mt-3 text-sm leading-7 text-slate-500">{post.excerpt}</p>

          <hr className="my-6 border-slate-100" />

          <div className="space-y-4 text-sm leading-8 text-slate-700">
            {post.contentMarkdown.split("\n\n").map((block, idx) => {
              if (block.startsWith("## ")) {
                return (
                  <h2 key={idx} className="pt-3 text-lg font-extrabold text-slate-900">
                    {block.replace("## ", "")}
                  </h2>
                );
              }
              if (block.startsWith("### ")) {
                return (
                  <h3 key={idx} className="pt-2 text-base font-bold text-slate-800">
                    {block.replace("### ", "")}
                  </h3>
                );
              }
              return <MathText key={idx} text={block} className="text-sm leading-8" />;
            })}
          </div>

          <div className="mt-10 rounded-2xl bg-brand-50 p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div>
              <div className="text-sm font-extrabold text-slate-900">
                همین الان مباحث این مقاله را تمرین کنید!
              </div>
              <p className="text-xs text-slate-600 mt-1">
                با تست رایگان ۲۴ ساعته به بانک سوال و آزمون‌ساز هوشمند دسترسی پیدا کنید.
              </p>
            </div>
            <Link
              href="/auth"
              className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-brand-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-brand-700"
            >
              <Sparkles className="h-4 w-4" />
              شروع تمرین رایگان
            </Link>
          </div>
        </article>
      </main>
      <SiteFooter />
    </div>
  );
}
