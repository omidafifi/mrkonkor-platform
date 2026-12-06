import Link from "next/link";
import { redirect } from "next/navigation";
import { BarChart3, ArrowLeft, Award, HelpCircle, CheckCircle2, XCircle } from "lucide-react";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { toPersianDigits } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function ReportsListPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/auth");

  const attempts = await prisma.examAttempt.findMany({
    where: { userId: user.id, status: "SUBMITTED" },
    include: { exam: true },
    orderBy: { submittedAt: "desc" },
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900">کارنامه‌ها و تحلیل عملکرد</h1>
          <p className="mt-1 text-xs text-slate-500">
            تمامی آزمون‌های ثبت‌شده شما به همراه تراز، درصد، تحلیل سوالات شک‌دار و مرور پاسخ تشریحی.
          </p>
        </div>
        <Link
          href="/dashboard/exam-builder"
          className="rounded-xl bg-brand-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-brand-700"
        >
          ساخت آزمون جدید
        </Link>
      </div>

      {attempts.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <BarChart3 className="mx-auto h-10 w-10 text-slate-300" />
          <p className="mt-3 text-sm font-bold text-slate-700">هنوز کارنامه‌ای ثبت نشده است</p>
          <p className="mt-1 text-xs text-slate-500">
            یک آزمون شخصی یا هوشمند شروع کنید تا کارنامه تحلیلی کامل شما تولید شود.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {attempts.map((a) => (
            <Link
              key={a.id}
              href={`/dashboard/reports/${a.id}`}
              className="group flex flex-col justify-between gap-4 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-brand-300 hover:shadow-md sm:flex-row sm:items-center"
            >
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-base font-extrabold text-slate-900 group-hover:text-brand-600">
                    {a.exam.title}
                  </h2>
                  {a.rank && (
                    <span className="inline-flex items-center gap-1 rounded-lg bg-amber-50 px-2 py-0.5 text-[11px] font-bold text-amber-800">
                      <Award className="h-3.5 w-3.5" />
                      رتبه {toPersianDigits(a.rank)}
                    </span>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500">
                  <span className="inline-flex items-center gap-1 text-emerald-600 font-semibold">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    {toPersianDigits(a.correctCount)} درست
                  </span>
                  <span className="inline-flex items-center gap-1 text-rose-600 font-semibold">
                    <XCircle className="h-3.5 w-3.5" />
                    {toPersianDigits(a.wrongCount)} غلط
                  </span>
                  <span>{toPersianDigits(a.blankCount)} نزده</span>
                  <span className="inline-flex items-center gap-1 text-amber-600">
                    <HelpCircle className="h-3.5 w-3.5" />
                    {toPersianDigits(a.doubtfulCount)} شک‌دار
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-5">
                <div className="text-center">
                  <div className="text-[11px] text-slate-400">درصد کل</div>
                  <div className="text-lg font-black text-slate-900">
                    {toPersianDigits(a.scorePercent)}٪
                  </div>
                </div>
                <div className="text-center">
                  <div className="text-[11px] text-slate-400">تراز</div>
                  <div className="text-lg font-black text-brand-600">
                    {toPersianDigits(a.taraz.toLocaleString("en-US"))}
                  </div>
                </div>
                <ArrowLeft className="h-5 w-5 text-slate-400 transition group-hover:-translate-x-1 group-hover:text-brand-600" />
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
