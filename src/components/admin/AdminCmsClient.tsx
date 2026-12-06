"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { PlusCircle, Trash2, Eye, CheckCircle2, Flag } from "lucide-react";
import { MathText } from "@/components/math/MathText";
import { toPersianDigits } from "@/lib/utils";

interface TopicOption {
  id: string;
  label: string;
}

interface AdminQuestionRow {
  id: string;
  subjectName: string;
  topicTitle: string;
  type: string;
  difficulty: number;
  sourceLabel: string;
  bodyMarkdown: string;
}

interface ReportRow {
  id: string;
  reason: string;
  userName: string;
  questionSnippet: string;
}

export function AdminCmsClient({
  topics,
  questions,
  reports,
}: {
  topics: TopicOption[];
  questions: AdminQuestionRow[];
  reports: ReportRow[];
}) {
  const router = useRouter();
  const [topicId, setTopicId] = useState(topics[0]?.id || "");
  const [type, setType] = useState<"MCQ" | "DESCRIPTIVE">("MCQ");
  const [difficulty, setDifficulty] = useState(3);
  const [sourceType, setSourceType] = useState("KONKOOR");
  const [sourceLabel, setSourceLabel] = useState("کنکور سراسری ۱۴۰۴");
  const [bodyMarkdown, setBodyMarkdown] = useState(
    "مقدار حد $\\lim_{x \\to 3} \\frac{x^2 - 9}{x - 3}$ کدام است؟"
  );
  const [opt1, setOpt1] = useState("$3$");
  const [opt2, setOpt2] = useState("$6$");
  const [opt3, setOpt3] = useState("$9$");
  const [opt4, setOpt4] = useState("$0$");
  const [correctOption, setCorrectOption] = useState(1);
  const [solutionMarkdown, setSolutionMarkdown] = useState(
    "با تجزیه صورت داریم: $$\\lim_{x \\to 3} \\frac{(x-3)(x+3)}{x-3} = 3 + 3 = 6$$"
  );
  const [loading, setLoading] = useState(false);
  const [savedMsg, setSavedMsg] = useState("");

  async function handleCreateQuestion(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setSavedMsg("");
    try {
      const res = await fetch("/api/questions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          topicId,
          type,
          difficulty,
          sourceType,
          sourceLabel,
          bodyMarkdown,
          options: type === "MCQ" ? [opt1, opt2, opt3, opt4] : [],
          correctOption,
          solutionMarkdown,
        }),
      });
      if (res.ok) {
        setSavedMsg("سوال جدید با موفقیت در بانک سوال منتشر شد!");
        router.refresh();
      }
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(id: string) {
    if (!window.confirm("این سوال از بانک سوال حذف شود؟")) return;
    await fetch(`/api/questions/${id}`, { method: "DELETE" });
    router.refresh();
  }

  return (
    <div className="space-y-6">
      {savedMsg && (
        <div className="flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-xs font-bold text-emerald-800">
          <CheckCircle2 className="h-4 w-4" />
          {savedMsg}
        </div>
      )}

      {/* Live Question CMS Editor + KaTeX Preview */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <form
          onSubmit={handleCreateQuestion}
          className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-7 space-y-4"
        >
          <div className="flex items-center gap-2 text-base font-extrabold text-slate-900">
            <PlusCircle className="h-5 w-5 text-brand-600" />
            افزودن سوال جدید به بانک (پشتیبانی از LaTeX)
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">مبحث درسی</label>
              <select
                value={topicId}
                onChange={(e) => setTopicId(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs"
              >
                {topics.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">نوع سوال</label>
                <select
                  value={type}
                  onChange={(e) => setType(e.target.value as "MCQ" | "DESCRIPTIVE")}
                  className="w-full rounded-xl border border-slate-300 bg-white px-2.5 py-2 text-xs"
                >
                  <option value="MCQ">چهارگزینه‌ای</option>
                  <option value="DESCRIPTIVE">تشریحی نهایی</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">سختی (۱ تا ۵)</label>
                <input
                  type="number"
                  min={1}
                  max={5}
                  value={difficulty}
                  onChange={(e) => setDifficulty(Number(e.target.value))}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <select
              value={sourceType}
              onChange={(e) => setSourceType(e.target.value)}
              className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs"
            >
              <option value="KONKOOR">کنکور سراسری</option>
              <option value="FINAL_EXAM">امتحان نهایی</option>
              <option value="AUTHORED">تألیفی آقای کنکور</option>
            </select>
            <input
              type="text"
              value={sourceLabel}
              onChange={(e) => setSourceLabel(e.target.value)}
              placeholder="برچسب منبع (مثلاً کنکور ۱۴۰۴)"
              className="rounded-xl border border-slate-300 px-3 py-2 text-xs"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">
              صورت سوال (فرمول بین $...$ یا $$...$$)
            </label>
            <textarea
              rows={3}
              required
              value={bodyMarkdown}
              onChange={(e) => setBodyMarkdown(e.target.value)}
              className="w-full rounded-xl border border-slate-300 p-3 text-xs outline-none focus:border-brand-500"
            />
          </div>

          {type === "MCQ" && (
            <div className="space-y-2">
              <div className="grid grid-cols-2 gap-2">
                <input
                  value={opt1}
                  onChange={(e) => setOpt1(e.target.value)}
                  placeholder="گزینه ۱"
                  className="rounded-xl border border-slate-300 px-3 py-2 text-xs"
                />
                <input
                  value={opt2}
                  onChange={(e) => setOpt2(e.target.value)}
                  placeholder="گزینه ۲"
                  className="rounded-xl border border-slate-300 px-3 py-2 text-xs"
                />
                <input
                  value={opt3}
                  onChange={(e) => setOpt3(e.target.value)}
                  placeholder="گزینه ۳"
                  className="rounded-xl border border-slate-300 px-3 py-2 text-xs"
                />
                <input
                  value={opt4}
                  onChange={(e) => setOpt4(e.target.value)}
                  placeholder="گزینه ۴"
                  className="rounded-xl border border-slate-300 px-3 py-2 text-xs"
                />
              </div>
              <div className="flex items-center gap-3 text-xs">
                <span className="font-bold text-slate-700">گزینه صحیح:</span>
                {[0, 1, 2, 3].map((i) => (
                  <label key={i} className="inline-flex items-center gap-1 cursor-pointer">
                    <input
                      type="radio"
                      checked={correctOption === i}
                      onChange={() => setCorrectOption(i)}
                    />
                    گزینه {toPersianDigits(i + 1)}
                  </label>
                ))}
              </div>
            </div>
          )}

          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">پاسخ‌نامه تشریحی</label>
            <textarea
              rows={3}
              required
              value={solutionMarkdown}
              onChange={(e) => setSolutionMarkdown(e.target.value)}
              className="w-full rounded-xl border border-slate-300 p-3 text-xs outline-none focus:border-brand-500"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-brand-600 py-3 text-xs font-extrabold text-white hover:bg-brand-700 disabled:opacity-60"
          >
            {loading ? "در حال ذخیره..." : "انتشار فوری در بانک سوال"}
          </button>
        </form>

        {/* Live KaTeX Preview */}
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-5 space-y-4">
          <div className="flex items-center gap-2 text-sm font-extrabold text-slate-900">
            <Eye className="h-4 w-4 text-brand-600" />
            پیش‌نمایش زنده رندر KaTeX
          </div>
          <div className="rounded-2xl border border-slate-100 bg-slate-50 p-4 space-y-4">
            <MathText text={bodyMarkdown} className="text-sm font-medium" />
            {type === "MCQ" && (
              <div className="grid grid-cols-2 gap-2">
                {[opt1, opt2, opt3, opt4].map((o, idx) => (
                  <div
                    key={idx}
                    className={`rounded-xl border p-2 text-xs ${
                      idx === correctOption
                        ? "border-emerald-400 bg-emerald-50"
                        : "border-slate-200 bg-white"
                    }`}
                  >
                    <span className="ml-1 font-bold">{toPersianDigits(idx + 1)})</span>
                    <MathText text={o} className="inline text-xs" />
                  </div>
                ))}
              </div>
            )}
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3">
              <div className="text-[11px] font-bold text-emerald-800 mb-1">پاسخ تشریحی:</div>
              <MathText text={solutionMarkdown} className="text-xs" />
            </div>
          </div>

          {/* Open Reports */}
          <div className="pt-2">
            <div className="mb-2 flex items-center gap-1.5 text-xs font-extrabold text-slate-800">
              <Flag className="h-3.5 w-3.5 text-rose-500" />
              گزارش‌های خطای کاربران ({toPersianDigits(reports.length)})
            </div>
            {reports.length === 0 ? (
              <p className="text-xs text-slate-400">گزارش خطای باز وجود ندارد.</p>
            ) : (
              <div className="space-y-2">
                {reports.map((r) => (
                  <div key={r.id} className="rounded-xl bg-rose-50 p-3 text-xs text-rose-900">
                    <div className="font-bold">{r.userName}: {r.reason}</div>
                    <div className="mt-0.5 text-[11px] text-rose-700 truncate">
                      {r.questionSnippet}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Existing Questions Table */}
      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="mb-4 text-base font-extrabold text-slate-900">
          لیست سوالات ثبت‌شده ({toPersianDigits(questions.length)})
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-right text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500">
                <th className="py-2.5 px-2">درس و مبحث</th>
                <th className="py-2.5 px-2">نوع / منبع</th>
                <th className="py-2.5 px-2">خلاصه صورت سوال</th>
                <th className="py-2.5 px-2">عملیات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {questions.map((q) => (
                <tr key={q.id} className="hover:bg-slate-50">
                  <td className="py-3 px-2 font-bold text-slate-800">
                    {q.subjectName}
                    <div className="text-[11px] font-normal text-slate-500">{q.topicTitle}</div>
                  </td>
                  <td className="py-3 px-2">
                    <span className="rounded-md bg-brand-50 px-2 py-0.5 font-semibold text-brand-700">
                      {q.type === "MCQ" ? "تستی" : "تشریحی"}
                    </span>
                    <div className="mt-1 text-[11px] text-slate-500">{q.sourceLabel}</div>
                  </td>
                  <td className="max-w-md truncate py-3 px-2 text-slate-600">
                    {q.bodyMarkdown.slice(0, 90)}...
                  </td>
                  <td className="py-3 px-2">
                    <button
                      onClick={() => handleDelete(q.id)}
                      className="rounded-lg p-1.5 text-rose-500 hover:bg-rose-50"
                      title="حذف"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
