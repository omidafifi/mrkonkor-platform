"use client";

import React, { useState } from "react";
import { FileText, CheckCircle2, Eye, Award } from "lucide-react";
import { MathText } from "@/components/math/MathText";
import { NotebookBackdrop } from "@/components/ui/NotebookBackdrop";
import { toPersianDigits } from "@/lib/utils";

interface DescriptiveQuestion {
  id: string;
  subjectName: string;
  topicTitle: string;
  sourceLabel: string;
  bodyMarkdown: string;
  solutionMarkdown: string;
  rubricScore: number;
}

export function FinalExamsClient({ questions }: { questions: DescriptiveQuestion[] }) {
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [revealed, setRevealed] = useState<Record<string, boolean>>({});
  const [scores, setScores] = useState<Record<string, number>>({});

  const totalRubric = questions.reduce((s, q) => s + q.rubricScore, 0);
  const earnedScore = Object.values(scores).reduce((s, v) => s + v, 0);
  const scaledOutOf20 =
    totalRubric > 0 ? Math.round((earnedScore / totalRubric) * 20 * 100) / 100 : 0;

  return (
    <div className="space-y-6">
      {/* Live Self-Evaluation Score Banner with Subtle Lined Notebook Sheet */}
      <div className="relative overflow-hidden rounded-2xl border border-brand-200 bg-brand-50/60 p-5">
        <NotebookBackdrop opacityClass="opacity-[0.14]" fade="left" />
        <div className="relative z-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-600 text-white">
            <Award className="h-5 w-5" />
          </div>
          <div>
            <div className="text-sm font-extrabold text-ink-950">
              خودارزیابی تشریحی امتحان نهایی (با بارم‌بندی رسمی)
            </div>
            <p className="text-xs text-ink-600">
              پاسخ تشریحی خود را بنویسید، با کلید رسمی آموزش‌وپرورش مقایسه کنید و نمره خود را ثبت نمایید.
            </p>
          </div>
        </div>
        <div className="rounded-xl border border-paper-200 bg-white px-5 py-2.5 text-center">
          <div className="text-[11px] font-semibold text-ink-600">نمره فعلی از ۲۰</div>
          <div className="text-2xl font-black text-brand-700 tabular-nums-fa">
            {toPersianDigits(scaledOutOf20)} <span className="text-xs text-ink-400">/ ۲۰</span>
          </div>
        </div>
        </div>
      </div>

      {/* Descriptive Question Cards */}
      <div className="space-y-5">
        {questions.map((q, idx) => (
          <div
            key={q.id}
            className="rounded-2xl border border-paper-200 bg-white p-6 space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-emerald-600 font-bold text-white">
                  {toPersianDigits(idx + 1)}
                </span>
                <span className="rounded-lg bg-brand-50 px-2.5 py-1 font-bold text-brand-700">
                  {q.subjectName}
                </span>
                <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-slate-700">
                  {q.topicTitle}
                </span>
                <span className="rounded-lg bg-emerald-50 px-2.5 py-1 font-bold text-emerald-700">
                  {q.sourceLabel}
                </span>
              </div>
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-3 py-1 text-xs font-extrabold text-amber-800">
                <FileText className="h-3.5 w-3.5" />
                بارم: {toPersianDigits(q.rubricScore)} نمره
              </span>
            </div>

            <MathText text={q.bodyMarkdown} className="text-sm font-medium" />

            <div>
              <label className="mb-1.5 block text-xs font-bold text-slate-700">
                پاسخ تشریحی شما:
              </label>
              <textarea
                rows={3}
                value={answers[q.id] || ""}
                onChange={(e) =>
                  setAnswers((prev) => ({ ...prev, [q.id]: e.target.value }))
                }
                placeholder="پاسخ کامل خود را با ذکر کلیدواژه‌ها و روابط بنویسید..."
                className="w-full rounded-2xl border border-slate-300 bg-slate-50 p-3.5 text-sm outline-none focus:border-brand-500 focus:bg-white"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() =>
                  setRevealed((prev) => ({ ...prev, [q.id]: !prev[q.id] }))
                }
                className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white hover:bg-slate-800"
              >
                <Eye className="h-4 w-4" />
                {revealed[q.id] ? "پنهان کردن پاسخ‌نامه رسمی" : "مشاهده پاسخ‌نامه و ریزبارم رسمی"}
              </button>

              {revealed[q.id] && (
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-slate-700">نمره خودارزیابی شما:</span>
                  {[0, q.rubricScore / 2, q.rubricScore].map((val) => {
                    const rounded = Math.round(val * 100) / 100;
                    const active = scores[q.id] === rounded;
                    return (
                      <button
                        key={rounded}
                        type="button"
                        onClick={() => setScores((prev) => ({ ...prev, [q.id]: rounded }))}
                        className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                          active
                            ? "bg-emerald-600 text-white"
                            : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                        }`}
                      >
                        {toPersianDigits(rounded)}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {revealed[q.id] && (
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-4">
                <div className="mb-1.5 flex items-center gap-1.5 text-xs font-extrabold text-emerald-800">
                  <CheckCircle2 className="h-4 w-4" />
                  کلید رسمی تصحیح امتحان نهایی
                </div>
                <MathText text={q.solutionMarkdown} className="text-xs sm:text-sm" />
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
