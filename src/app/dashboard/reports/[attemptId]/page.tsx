import Link from "next/link";
import { redirect, notFound } from "next/navigation";
import {
  ArrowRight,
  Award,
  CheckCircle2,
  XCircle,
  MinusCircle,
  HelpCircle,
  Clock,
  BrainCircuit,
} from "lucide-react";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { toPersianDigits } from "@/lib/utils";
import { SubjectPercentChart } from "@/components/dashboard/ReportCharts";
import { MathText } from "@/components/math/MathText";

export const dynamic = "force-dynamic";

export default async function ReportDetailPage({
  params,
}: {
  params: Promise<{ attemptId: string }>;
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/auth");

  const { attemptId } = await params;
  const attempt = await prisma.examAttempt.findUnique({
    where: { id: attemptId },
    include: {
      exam: {
        include: {
          questions: {
            orderBy: { orderIndex: "asc" },
            include: {
              question: { include: { topic: { include: { subject: true } } } },
            },
          },
        },
      },
      answers: true,
    },
  });

  if (!attempt || (attempt.userId !== user.id && user.role !== "ADMIN" && user.role !== "TEACHER")) {
    notFound();
  }

  const analytics = JSON.parse(attempt.analyticsJson || "{}") as {
    avgTimeSec?: number;
    subjects?: Array<{
      subjectName: string;
      total: number;
      correct: number;
      wrong: number;
      blank: number;
      percent: number;
      avgTimeSec: number;
    }>;
    weakTopics?: Array<{
      topicTitle: string;
      subjectName: string;
      percent: number;
    }>;
  };

  const answerByQ = new Map(attempt.answers.map((a) => [a.questionId, a]));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link
            href="/dashboard/reports"
            className="inline-flex items-center gap-1 text-xs font-bold text-slate-500 hover:text-brand-600"
          >
            <ArrowRight className="h-4 w-4" />
            بازگشت به لیست کارنامه‌ها
          </Link>
          <h1 className="mt-1 text-2xl font-black text-slate-900">
            کارنامه تحلیلی: {attempt.exam.title}
          </h1>
        </div>
        <Link
          href="/dashboard/smart-exam"
          className="inline-flex items-center gap-1.5 rounded-xl bg-violet-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-violet-700"
        >
          <BrainCircuit className="h-4 w-4" />
          ساخت آزمون جبرانی از غلط‌ها
        </Link>
      </div>

      {/* Top KPI Cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
        <div className="rounded-3xl bg-gradient-to-br from-brand-600 to-indigo-600 p-5 text-white shadow-md">
          <div className="text-xs text-brand-100">تراز کل</div>
          <div className="mt-1 text-3xl font-black">
            {toPersianDigits(attempt.taraz.toLocaleString("en-US"))}
          </div>
          {attempt.rank && (
            <div className="mt-1 inline-flex items-center gap-1 text-xs font-bold text-amber-300">
              <Award className="h-3.5 w-3.5" />
              رتبه {toPersianDigits(attempt.rank)}
            </div>
          )}
        </div>

        <div className="rounded-3xl border border-slate-200 bg-white p-5">
          <div className="text-xs text-slate-500">درصد کل</div>
          <div className="mt-1 text-2xl font-black text-slate-900">
            {toPersianDigits(attempt.scorePercent)}٪
          </div>
          <div className="mt-1 text-[11px] text-slate-400">
            {attempt.exam.negativeMarking ? "با نمره منفی" : "بدون نمره منفی"}
          </div>
        </div>

        <div className="rounded-3xl border border-slate-200 bg-white p-5">
          <div className="flex items-center gap-1 text-xs text-emerald-600 font-bold">
            <CheckCircle2 className="h-4 w-4" />
            پاسخ صحیح
          </div>
          <div className="mt-1 text-2xl font-black text-slate-900">
            {toPersianDigits(attempt.correctCount)}
          </div>
          <div className="mt-1 text-[11px] text-slate-400">
            از {toPersianDigits(attempt.totalQuestions)} سوال
          </div>
        </div>

        <div className="rounded-3xl border border-slate-200 bg-white p-5">
          <div className="flex items-center gap-1 text-xs text-rose-600 font-bold">
            <XCircle className="h-4 w-4" />
            غلط / نزده
          </div>
          <div className="mt-1 text-2xl font-black text-slate-900">
            {toPersianDigits(attempt.wrongCount)}{" "}
            <span className="text-sm font-medium text-slate-400">
              / {toPersianDigits(attempt.blankCount)}
            </span>
          </div>
          <div className="mt-1 inline-flex items-center gap-1 text-[11px] text-amber-600 font-semibold">
            <HelpCircle className="h-3 w-3" />
            {toPersianDigits(attempt.doubtfulCount)} سوال شک‌دار
          </div>
        </div>

        <div className="rounded-3xl border border-slate-200 bg-white p-5">
          <div className="flex items-center gap-1 text-xs text-slate-500">
            <Clock className="h-4 w-4 text-brand-600" />
            میانگین زمان هر تست
          </div>
          <div className="mt-1 text-2xl font-black text-slate-900">
            {toPersianDigits(analytics.avgTimeSec || 60)}{" "}
            <span className="text-xs font-medium text-slate-500">ثانیه</span>
          </div>
          <div className="mt-1 text-[11px] text-slate-400">زمان استاندارد: ۷۰ ثانیه</div>
        </div>
      </div>

      {/* Subject Breakdown Chart & Weak Topics */}
      {analytics.subjects && analytics.subjects.length > 0 && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-7">
            <h2 className="mb-4 text-base font-extrabold text-slate-900">
              نمودار درصد درس‌به‌درس
            </h2>
            <SubjectPercentChart data={analytics.subjects} />
          </div>

          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-5 space-y-4">
            <h2 className="text-base font-extrabold text-slate-900">جدول تفکیکی دروس</h2>
            <div className="space-y-2.5">
              {analytics.subjects.map((sub, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between rounded-2xl bg-slate-50 p-3 text-xs"
                >
                  <div>
                    <div className="font-bold text-slate-900">{sub.subjectName}</div>
                    <div className="text-[11px] text-slate-500">
                      {toPersianDigits(sub.correct)} درست • {toPersianDigits(sub.wrong)} غلط •{" "}
                      {toPersianDigits(sub.blank)} نزده
                    </div>
                  </div>
                  <span
                    className={`rounded-xl px-2.5 py-1 font-black ${
                      sub.percent >= 70
                        ? "bg-emerald-100 text-emerald-700"
                        : sub.percent >= 40
                        ? "bg-brand-100 text-brand-700"
                        : "bg-rose-100 text-rose-700"
                    }`}
                  >
                    {toPersianDigits(sub.percent)}٪
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Question-by-Question Review with Full Solutions */}
      {attempt.exam.questions.length > 0 && (
        <div className="space-y-4">
          <h2 className="text-lg font-black text-slate-900">
            مرور سوال‌به‌سوال و پاسخ‌نامه تشریحی
          </h2>
          {attempt.exam.questions.map((eq, idx) => {
            const q = eq.question;
            const ans = answerByQ.get(q.id);
            const options: string[] = JSON.parse(q.optionsJson || "[]");
            const isBlank =
              ans?.selectedOption === null || ans?.selectedOption === undefined;
            const isCorrect = !isBlank && ans.selectedOption === q.correctOption;

            return (
              <div
                key={q.id}
                className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-slate-900 font-bold text-white">
                      {toPersianDigits(idx + 1)}
                    </span>
                    <span className="rounded-lg bg-brand-50 px-2.5 py-1 font-bold text-brand-700">
                      {q.topic.subject.name}
                    </span>
                    <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-slate-600">
                      {q.topic.title}
                    </span>
                    {ans?.isDoubtful && (
                      <span className="rounded-lg bg-amber-100 px-2 py-0.5 font-bold text-amber-800">
                        شک‌دار
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-3 text-xs font-bold">
                    <span className="text-slate-400">
                      زمان: {toPersianDigits(ans?.timeSpentSec || 0)} ثانیه
                    </span>
                    {isBlank ? (
                      <span className="inline-flex items-center gap-1 text-slate-500">
                        <MinusCircle className="h-4 w-4" />
                        نزده
                      </span>
                    ) : isCorrect ? (
                      <span className="inline-flex items-center gap-1 text-emerald-600">
                        <CheckCircle2 className="h-4 w-4" />
                        صحیح
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-rose-600">
                        <XCircle className="h-4 w-4" />
                        غلط
                      </span>
                    )}
                  </div>
                </div>

                <MathText text={q.bodyMarkdown} className="text-sm font-medium" />

                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {options.map((opt, optIdx) => {
                    const isRight = optIdx === q.correctOption;
                    const isPicked = ans?.selectedOption === optIdx;
                    let cls = "border-slate-200 bg-slate-50 text-slate-700";
                    if (isRight) cls = "border-emerald-400 bg-emerald-50 text-emerald-950 font-bold";
                    else if (isPicked) cls = "border-rose-400 bg-rose-50 text-rose-950";
                    return (
                      <div key={optIdx} className={`flex items-center gap-2 rounded-xl border p-3 text-xs ${cls}`}>
                        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white font-bold shadow-sm">
                          {toPersianDigits(optIdx + 1)}
                        </span>
                        <MathText text={opt} className="text-xs leading-6" />
                      </div>
                    );
                  })}
                </div>

                <div className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-4">
                  <div className="mb-1 text-xs font-extrabold text-emerald-800">
                    پاسخ تشریحی:
                  </div>
                  <MathText text={q.solutionMarkdown} className="text-xs sm:text-sm" />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
