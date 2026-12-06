"use client";

import React, { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import {
  Clock,
  HelpCircle,
  CheckCircle2,
  ChevronRight,
  ChevronLeft,
  Send,
  Eraser,
  FileText,
} from "lucide-react";
import { MathText } from "@/components/math/MathText";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { formatDuration, toPersianDigits } from "@/lib/utils";

interface LiveQuestion {
  id: string;
  orderIndex: number;
  bookletName: string;
  subjectName: string;
  topicTitle: string;
  sourceLabel: string;
  bodyMarkdown: string;
  options: string[];
}

interface LiveExamProps {
  attemptId: string;
  examTitle: string;
  mode: string;
  durationSec: number;
  startedAtIso: string;
  negativeMarking: boolean;
  pdfQuestionUrl: string | null;
  pdfQuestionCount: number;
  questions: LiveQuestion[];
  initialAnswers: Record<
    string,
    { selectedOption: number | null; isDoubtful: boolean; timeSpentSec: number }
  >;
}

export function LiveExamClient({
  attemptId,
  examTitle,
  mode,
  durationSec,
  startedAtIso,
  negativeMarking,
  pdfQuestionUrl,
  pdfQuestionCount,
  questions,
  initialAnswers,
}: LiveExamProps) {
  const router = useRouter();
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState(initialAnswers);
  const [pdfSelections, setPdfSelections] = useState<Record<string, number | null>>({});
  const [submitting, setSubmitting] = useState(false);

  // Sync remaining timer with server startedAt
  const [remainingSec, setRemainingSec] = useState(() => {
    const elapsed = Math.floor((Date.now() - new Date(startedAtIso).getTime()) / 1000);
    return Math.max(0, durationSec - elapsed);
  });

  const lastTickRef = useRef<number>(Date.now());

  useEffect(() => {
    const timer = setInterval(() => {
      setRemainingSec((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Track time spent per question
  const currentQuestion = questions[currentIdx];

  function recordCurrentTime(): number {
    const now = Date.now();
    const delta = Math.max(1, Math.round((now - lastTickRef.current) / 1000));
    lastTickRef.current = now;
    if (!currentQuestion) return 0;
    const prevTime = answers[currentQuestion.id]?.timeSpentSec || 0;
    return prevTime + delta;
  }

  async function updateAnswer(
    qId: string,
    selectedOption: number | null,
    isDoubtful?: boolean
  ) {
    const timeSpentSec = recordCurrentTime();
    const prev = answers[qId] || { selectedOption: null, isDoubtful: false, timeSpentSec: 0 };
    const next = {
      selectedOption,
      isDoubtful: isDoubtful !== undefined ? isDoubtful : prev.isDoubtful,
      timeSpentSec,
    };
    setAnswers((all) => ({ ...all, [qId]: next }));

    // Background autosave
    fetch(`/api/attempts/${attemptId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ questionId: qId, ...next }),
    }).catch(() => {});
  }

  function goToQuestion(idx: number) {
    if (currentQuestion) {
      const timeSpentSec = recordCurrentTime();
      setAnswers((all) => ({
        ...all,
        [currentQuestion.id]: {
          selectedOption: all[currentQuestion.id]?.selectedOption ?? null,
          isDoubtful: all[currentQuestion.id]?.isDoubtful ?? false,
          timeSpentSec,
        },
      }));
    }
    setCurrentIdx(idx);
  }

  async function handleSubmit() {
    if (submitting) return;
    setSubmitting(true);
    try {
      const payloadAnswers = questions.map((q) => ({
        questionId: q.id,
        selectedOption: answers[q.id]?.selectedOption ?? null,
        isDoubtful: answers[q.id]?.isDoubtful ?? false,
        timeSpentSec: answers[q.id]?.timeSpentSec ?? 0,
      }));

      const res = await fetch(`/api/attempts/${attemptId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          answers: payloadAnswers,
          pdfSelections,
        }),
      });
      if (res.ok) {
        router.push(`/dashboard/reports/${attemptId}`);
        router.refresh();
      } else {
        setSubmitting(false);
      }
    } catch {
      setSubmitting(false);
    }
  }

  const answeredCount =
    mode === "PDF_BASED"
      ? Object.values(pdfSelections).filter((v) => v !== null && v !== undefined).length
      : Object.values(answers).filter((a) => a.selectedOption !== null).length;

  const doubtfulCount = Object.values(answers).filter((a) => a.isDoubtful).length;

  return (
    <div className="min-h-screen bg-exam-grid flex flex-col">
      {/* Sticky Exam Topbar */}
      <header className="sticky top-0 z-30 border-b border-paper-200 bg-white px-4 py-3">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4">
          <div>
            <h1 className="text-sm font-black text-slate-900 sm:text-base">{examTitle}</h1>
            <div className="text-[11px] text-slate-500">
              پاسخ‌داده‌شده: {toPersianDigits(answeredCount)} از{" "}
              {toPersianDigits(mode === "PDF_BASED" ? pdfQuestionCount : questions.length)} •{" "}
              {negativeMarking ? "با نمره منفی کنکور" : "بدون نمره منفی"}
            </div>
          </div>

          <div className="flex items-center gap-3">
            <ThemeToggle compact />
            <div
              className={`flex items-center gap-2 rounded-2xl px-4 py-2 font-mono text-sm font-black ${
                remainingSec < 120
                  ? "bg-rose-100 text-rose-700 animate-pulse"
                  : "bg-slate-900 text-white"
              }`}
            >
              <Clock className="h-4 w-4" />
              <span dir="ltr">{formatDuration(remainingSec)}</span>
            </div>

            <button
              onClick={handleSubmit}
              disabled={submitting}
              className="inline-flex items-center gap-1.5 rounded-xl bg-brand-600 px-4 py-2.5 text-xs font-extrabold text-white hover:bg-brand-700 disabled:opacity-60"
            >
              <Send className="h-4 w-4" />
              {submitting ? "در حال تصحیح..." : "پایان و دریافت کارنامه"}
            </button>
          </div>
        </div>
      </header>

      {/* PDF-Based Exam Split View */}
      {mode === "PDF_BASED" ? (
        <div className="mx-auto grid w-full max-w-7xl flex-1 grid-cols-1 gap-6 p-4 lg:grid-cols-12">
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-7 flex flex-col">
            <div className="mb-3 flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm font-extrabold text-slate-900">
                <FileText className="h-4 w-4 text-brand-600" />
                دفترچه PDF آزمون
              </div>
              {pdfQuestionUrl && (
                <a
                  href={pdfQuestionUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="text-xs font-bold text-brand-600 hover:underline"
                >
                  باز کردن در تب جدید
                </a>
              )}
            </div>
            <div className="flex flex-1 items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-8 text-center">
              <div className="space-y-2">
                <FileText className="mx-auto h-10 w-10 text-slate-400" />
                <div className="text-sm font-bold text-slate-700">
                  فایل دفترچه متصل: {pdfQuestionUrl || "دفترچه PDF کلاس"}
                </div>
                <p className="text-xs text-slate-500">
                  پاسخ‌های خود را در پاسخ‌برگ دیجیتال سمت چپ وارد کنید تا پس از ثبت، کارنامه و تراز شما محاسبه شود.
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-5">
            <h2 className="mb-4 text-sm font-extrabold text-slate-900">پاسخ‌برگ دیجیتال کلیدی</h2>
            <div className="space-y-2.5 max-h-[65vh] overflow-y-auto pl-1">
              {Array.from({ length: pdfQuestionCount }).map((_, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50 px-3 py-2"
                >
                  <span className="text-xs font-extrabold text-slate-700">
                    سوال {toPersianDigits(idx + 1)}
                  </span>
                  <div className="flex items-center gap-1.5">
                    {[0, 1, 2, 3].map((opt) => {
                      const active = pdfSelections[String(idx)] === opt;
                      return (
                        <button
                          key={opt}
                          type="button"
                          onClick={() =>
                            setPdfSelections((prev) => ({
                              ...prev,
                              [String(idx)]: active ? null : opt,
                            }))
                          }
                          className={`h-8 w-8 rounded-lg text-xs font-bold transition ${
                            active
                              ? "bg-brand-600 text-white"
                              : "bg-white text-slate-700 ring-1 ring-slate-200 hover:bg-brand-50"
                          }`}
                        >
                          {toPersianDigits(opt + 1)}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        /* Standard Interactive Question Exam View */
        <div className="mx-auto grid w-full max-w-7xl flex-1 grid-cols-1 gap-6 p-4 lg:grid-cols-12">
          {/* Active Question Panel */}
          <div className="lg:col-span-8 space-y-4">
            {currentQuestion && (
              <div className="rounded-2xl border border-paper-300 bg-white p-6 sm:p-8">
                <div className="mb-5 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="rounded-xl bg-slate-900 px-3 py-1 font-extrabold text-white">
                      سوال {toPersianDigits(currentIdx + 1)} از {toPersianDigits(questions.length)}
                    </span>
                    <span className="rounded-lg bg-brand-50 px-2.5 py-1 font-bold text-brand-700">
                      {currentQuestion.subjectName}
                    </span>
                    <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-slate-600">
                      {currentQuestion.topicTitle}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        updateAnswer(
                          currentQuestion.id,
                          answers[currentQuestion.id]?.selectedOption ?? null,
                          !(answers[currentQuestion.id]?.isDoubtful ?? false)
                        )
                      }
                      className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                        answers[currentQuestion.id]?.isDoubtful
                          ? "bg-amber-100 text-amber-800 ring-1 ring-amber-400"
                          : "bg-slate-100 text-slate-600 hover:bg-amber-50"
                      }`}
                    >
                      <HelpCircle className="h-4 w-4" />
                      سوال شک‌دار
                    </button>

                    {answers[currentQuestion.id]?.selectedOption !== null &&
                      answers[currentQuestion.id]?.selectedOption !== undefined && (
                        <button
                          type="button"
                          onClick={() => updateAnswer(currentQuestion.id, null)}
                          className="inline-flex items-center gap-1 rounded-xl bg-rose-50 px-3 py-1.5 text-xs font-bold text-rose-700 hover:bg-rose-100"
                        >
                          <Eraser className="h-3.5 w-3.5" />
                          پاک کردن گزینه
                        </button>
                      )}
                  </div>
                </div>

                <MathText
                  text={currentQuestion.bodyMarkdown}
                  className="text-base font-medium leading-9"
                />

                <div className="mt-6 space-y-3">
                  {currentQuestion.options.map((opt, optIdx) => {
                    const selected = answers[currentQuestion.id]?.selectedOption === optIdx;
                    return (
                      <button
                        key={optIdx}
                        type="button"
                        onClick={() => updateAnswer(currentQuestion.id, optIdx)}
                        className={`flex w-full items-center justify-between gap-3 rounded-2xl border p-4 text-right transition ${
                          selected
                            ? "border-brand-600 bg-brand-50 text-brand-950 ring-2 ring-brand-500/30"
                            : "border-slate-200 bg-slate-50/70 hover:border-brand-300 hover:bg-white"
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <span
                            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-extrabold ${
                              selected
                                ? "bg-brand-600 text-white"
                                : "bg-white text-slate-700 shadow-sm"
                            }`}
                          >
                            {toPersianDigits(optIdx + 1)}
                          </span>
                          <MathText text={opt} className="text-sm font-medium" />
                        </div>
                        {selected && <CheckCircle2 className="h-5 w-5 text-brand-600" />}
                      </button>
                    );
                  })}
                </div>

                {/* Prev / Next Navigation */}
                <div className="mt-8 flex items-center justify-between border-t border-slate-100 pt-5">
                  <button
                    type="button"
                    disabled={currentIdx === 0}
                    onClick={() => goToQuestion(currentIdx - 1)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
                  >
                    <ChevronRight className="h-4 w-4" />
                    سوال قبلی
                  </button>

                  {currentIdx < questions.length - 1 ? (
                    <button
                      type="button"
                      onClick={() => goToQuestion(currentIdx + 1)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-brand-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-brand-700"
                    >
                      سوال بعدی
                      <ChevronLeft className="h-4 w-4" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={handleSubmit}
                      disabled={submitting}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-extrabold text-white hover:bg-emerald-700"
                    >
                      <Send className="h-4 w-4" />
                      ثبت نهایی و مشاهده کارنامه
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Digital Answer Sheet Sidebar */}
          <aside className="lg:col-span-4">
            <div className="sticky top-20 rounded-2xl border border-paper-300 bg-white p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-extrabold text-slate-900">پاسخ‌برگ دیجیتال</h2>
                <span className="text-xs text-slate-500">
                  شک‌دار: {toPersianDigits(doubtfulCount)}
                </span>
              </div>

              <div className="grid grid-cols-5 gap-2">
                {questions.map((q, idx) => {
                  const ans = answers[q.id];
                  const isAnswered = ans?.selectedOption !== null && ans?.selectedOption !== undefined;
                  const isDoubtful = ans?.isDoubtful;
                  const isActive = idx === currentIdx;

                  let cls = "bg-slate-100 text-slate-700";
                  if (isDoubtful) cls = "bg-amber-100 text-amber-900 ring-1 ring-amber-400";
                  else if (isAnswered) cls = "bg-brand-600 text-white";

                  return (
                    <button
                      key={q.id}
                      type="button"
                      onClick={() => goToQuestion(idx)}
                      className={`relative flex h-10 items-center justify-center rounded-xl text-xs font-extrabold transition ${cls} ${
                        isActive ? "ring-2 ring-slate-900 ring-offset-2" : ""
                      }`}
                    >
                      {toPersianDigits(idx + 1)}
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap gap-3 border-t border-slate-100 pt-3 text-[11px] text-slate-500">
                <span className="flex items-center gap-1">
                  <span className="h-2.5 w-2.5 rounded-full bg-brand-600" />
                  پاسخ‌داده‌شده
                </span>
                <span className="flex items-center gap-1">
                  <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
                  شک‌دار
                </span>
                <span className="flex items-center gap-1">
                  <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
                  نزده
                </span>
              </div>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
