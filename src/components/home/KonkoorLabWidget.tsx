"use client";

import React, { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import {
  Sliders,
  Timer,
  ArrowLeft,
  Check,
  X,
  RotateCcw,
  GraduationCap,
  TrendingUp,
} from "lucide-react";
import { MathText } from "@/components/math/MathText";
import { toPersianDigits } from "@/lib/utils";

export interface DiagnosticQuestion {
  id: string;
  subjectName: string;
  topicTitle: string;
  sourceLabel: string;
  bodyMarkdown: string;
  options: string[];
  correctOption: number;
  solutionMarkdown: string;
}

const TAJROBI_SUBJECTS = [
  { key: "bio", label: "زیست‌شناسی", weight: 12, defaultVal: 62 },
  { key: "chem", label: "شیمی", weight: 9, defaultVal: 54 },
  { key: "phys", label: "فیزیک", weight: 7, defaultVal: 58 },
  { key: "math", label: "ریاضی", weight: 7, defaultVal: 42 },
];

const RIYAZI_SUBJECTS = [
  { key: "math", label: "حسابان و ریاضی", weight: 12, defaultVal: 58 },
  { key: "phys", label: "فیزیک", weight: 9, defaultVal: 64 },
  { key: "chem", label: "شیمی", weight: 7, defaultVal: 50 },
  { key: "geo", label: "هندسه و گسسته", weight: 7, defaultVal: 48 },
];

function estimateRankFromTaraz(taraz: number): string {
  if (taraz >= 10600) return "زیر ۲۰۰ کشوری";
  if (taraz >= 10100) return "حدود ۲۰۰ تا ۸۰۰";
  if (taraz >= 9500) return "حدود ۸۰۰ تا ۲,۲۰۰";
  if (taraz >= 8900) return "حدود ۲,۲۰۰ تا ۵,۵۰۰";
  if (taraz >= 8200) return "حدود ۵,۵۰۰ تا ۱۲,۰۰۰";
  if (taraz >= 7400) return "حدود ۱۲,۰۰۰ تا ۲۵,۰۰۰";
  return "بالای ۲۵,۰۰۰ کشوری";
}

function unlockedMajors(major: "tajrobi" | "riyazi", taraz: number) {
  if (major === "tajrobi") {
    return [
      { title: "پزشکی دانشگاه تهران / شهید بهشتی", minTaraz: 10150 },
      { title: "دندانپزشکی و پزشکی تیپ ۱", minTaraz: 9550 },
      { title: "داروسازی و پزشکی تیپ ۲", minTaraz: 8950 },
      { title: "فیزیوتراپی و بینایی‌سنجی", minTaraz: 8250 },
      { title: "پرستاری و پیراپزشکی روزانه", minTaraz: 7300 },
    ].map((m) => ({ ...m, unlocked: taraz >= m.minTaraz }));
  }
  return [
    { title: "مهندسی کامپیوتر و برق شریف", minTaraz: 10050 },
    { title: "مهندسی برق / مکانیک تهران و امیرکبیر", minTaraz: 9300 },
    { title: "مهندسی صنایع و عمران تیپ ۱", minTaraz: 8600 },
    { title: "علوم کامپیوتر و مهندسی دانشگاه‌های برتر", minTaraz: 7800 },
    { title: "رشته‌های مهندسی روزانه سراسری", minTaraz: 7000 },
  ].map((m) => ({ ...m, unlocked: taraz >= m.minTaraz }));
}

export function KonkoorLabWidget({
  diagnosticQuestions,
}: {
  diagnosticQuestions: DiagnosticQuestion[];
}) {
  const [activeTab, setActiveTab] = useState<"simulator" | "challenge">("simulator");

  // --- Simulator State ---
  const [major, setMajor] = useState<"tajrobi" | "riyazi">("tajrobi");
  const [scores, setScores] = useState<Record<string, number>>({
    bio: 62,
    chem: 54,
    phys: 58,
    math: 42,
    geo: 48,
  });
  const [gpa, setGpa] = useState(18.75);

  const subjectList = major === "tajrobi" ? TAJROBI_SUBJECTS : RIYAZI_SUBJECTS;

  const simResult = useMemo(() => {
    const totalWeight = subjectList.reduce((acc, s) => acc + s.weight, 0);
    const weightedPct =
      subjectList.reduce((acc, s) => acc + (scores[s.key] ?? 50) * s.weight, 0) /
      totalWeight;

    const konkoorTaraz = Math.round(4600 + weightedPct * 68);
    // Final exam GPA (out of 20) -> Taraz scale (~4500 to ~11000)
    const gpaTaraz = Math.round(4200 + Math.max(0, gpa - 10) * 660);
    // 60% Final Exam + 40% Konkoor
    const combinedTaraz = Math.round(konkoorTaraz * 0.4 + gpaTaraz * 0.6);

    // Best ROI subject = highest weight * (100 - score)
    const bestRoi = [...subjectList].sort(
      (a, b) => b.weight * (100 - (scores[b.key] ?? 50)) - a.weight * (100 - (scores[a.key] ?? 50))
    )[0];

    const roiDelta = Math.round((15 * bestRoi.weight) / totalWeight * 68 * 0.4);

    return {
      weightedPct: Math.round(weightedPct * 10) / 10,
      konkoorTaraz,
      gpaTaraz,
      combinedTaraz,
      rankText: estimateRankFromTaraz(combinedTaraz),
      majors: unlockedMajors(major, combinedTaraz),
      bestRoi,
      roiDelta,
    };
  }, [major, scores, gpa, subjectList]);

  // --- 3-Question Live Diagnostic State ---
  const [qIndex, setQIndex] = useState(0);
  const [picked, setPicked] = useState<Record<number, number>>({});
  const [elapsedSec, setElapsedSec] = useState(0);
  const [finished, setFinished] = useState(false);

  useEffect(() => {
    if (activeTab !== "challenge" || finished) return;
    const t = setInterval(() => setElapsedSec((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [activeTab, finished]);

  const activeQ = diagnosticQuestions[qIndex];

  function handlePickOption(optIdx: number) {
    if (picked[qIndex] !== undefined) return;
    const next = { ...picked, [qIndex]: optIdx };
    setPicked(next);
    if (qIndex === diagnosticQuestions.length - 1) {
      setTimeout(() => setFinished(true), 600);
    }
  }

  function resetChallenge() {
    setQIndex(0);
    setPicked({});
    setElapsedSec(0);
    setFinished(false);
  }

  const diagStats = useMemo(() => {
    let correct = 0;
    let wrong = 0;
    diagnosticQuestions.forEach((q, idx) => {
      if (picked[idx] === undefined) return;
      if (picked[idx] === q.correctOption) correct++;
      else wrong++;
    });
    const total = diagnosticQuestions.length || 1;
    const pct = Math.round(((3 * correct - wrong) / (3 * total)) * 100 * 10) / 10;
    const taraz = Math.max(3800, Math.min(10800, Math.round(5200 + pct * 54)));
    return { correct, wrong, pct, taraz };
  }, [diagnosticQuestions, picked]);

  return (
    <div className="overflow-hidden rounded-3xl border border-paper-300 bg-white shadow-[0_22px_50px_-24px_rgba(20,24,31,0.18)]">
      {/* Studio Top Switcher Bar */}
      <div className="flex flex-col justify-between gap-4 border-b border-paper-200 bg-paper-100/70 px-6 py-4 sm:flex-row sm:items-center">
        <div>
          <span className="text-[11px] font-extrabold text-terracotta-600">
            تجربه تعاملی اختصاصی • بدون نیاز به ثبت‌نام
          </span>
          <h2 className="mt-0.5 text-lg font-black text-ink-950">
            آزمایشگاه زنده تراز و شبیه‌ساز قبولی ۱۴۰۵
          </h2>
        </div>

        <div className="inline-flex rounded-xl border border-paper-300 bg-white p-1">
          <button
            type="button"
            onClick={() => setActiveTab("simulator")}
            className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-bold transition ${
              activeTab === "simulator"
                ? "bg-brand-600 text-white"
                : "text-ink-600 hover:text-ink-950"
            }`}
          >
            <Sliders className="h-3.5 w-3.5" />
            شبیه‌ساز قبولی دانشگاه
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("challenge")}
            className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-bold transition ${
              activeTab === "challenge"
                ? "bg-brand-600 text-white"
                : "text-ink-600 hover:text-ink-950"
            }`}
          >
            <Timer className="h-3.5 w-3.5" />
            چالش ۳ تستی تعیین تراز
          </button>
        </div>
      </div>

      {/* TAB 1: Interactive Rank & Major Simulator */}
      {activeTab === "simulator" ? (
        <div className="grid grid-cols-1 divide-y divide-paper-200 lg:grid-cols-12 lg:divide-y-0 lg:divide-x lg:divide-x-reverse">
          {/* Sliders Column */}
          <div className="p-6 sm:p-8 lg:col-span-7 space-y-6">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-ink-600">گروه آزمایشی خود را انتخاب کنید:</span>
              <div className="inline-flex rounded-lg border border-paper-200 bg-paper-50 p-0.5 text-xs">
                <button
                  type="button"
                  onClick={() => setMajor("tajrobi")}
                  className={`rounded-md px-3 py-1 font-bold transition ${
                    major === "tajrobi" ? "bg-ink-950 text-white" : "text-ink-600"
                  }`}
                >
                  علوم تجربی
                </button>
                <button
                  type="button"
                  onClick={() => setMajor("riyazi")}
                  className={`rounded-md px-3 py-1 font-bold transition ${
                    major === "riyazi" ? "bg-ink-950 text-white" : "text-ink-600"
                  }`}
                >
                  ریاضی و فیزیک
                </button>
              </div>
            </div>

            {/* Subject Sliders */}
            <div className="space-y-4">
              {subjectList.map((sub) => {
                const val = scores[sub.key] ?? sub.defaultVal;
                return (
                  <div key={sub.key} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-ink-950">
                        {sub.label}{" "}
                        <span className="font-normal text-ink-400">
                          (ضریب {toPersianDigits(sub.weight)})
                        </span>
                      </span>
                      <span className="rounded-md bg-paper-100 px-2 py-0.5 font-black text-brand-700 tabular-nums-fa">
                        {toPersianDigits(val)}٪
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      step={2}
                      value={val}
                      onChange={(e) =>
                        setScores((prev) => ({ ...prev, [sub.key]: Number(e.target.value) }))
                      }
                      className="h-2 w-full cursor-pointer appearance-none rounded-lg bg-paper-200 accent-brand-600"
                    />
                  </div>
                );
              })}

              {/* Final Exam GPA Slider (60% weight!) */}
              <div className="rounded-2xl border border-terracotta-500/25 bg-terracotta-50/50 p-4 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-extrabold text-ink-950">
                    معدل کتبی امتحان نهایی{" "}
                    <span className="text-terracotta-600">(تأثیر قطعی ۶۰٪)</span>
                  </span>
                  <span className="rounded-md bg-white px-2.5 py-0.5 font-black text-terracotta-600 tabular-nums-fa border border-terracotta-100">
                    {toPersianDigits(gpa.toFixed(2))} از ۲۰
                  </span>
                </div>
                <input
                  type="range"
                  min={12}
                  max={20}
                  step={0.25}
                  value={gpa}
                  onChange={(e) => setGpa(Number(e.target.value))}
                  className="h-2 w-full cursor-pointer appearance-none rounded-lg bg-terracotta-100 accent-terracotta-500"
                />
              </div>
            </div>

            {/* Smart ROI Tip */}
            <div className="flex items-start gap-3 rounded-2xl border border-brand-200 bg-brand-50/60 p-4 text-xs">
              <TrendingUp className="mt-0.5 h-4 w-4 shrink-0 text-brand-700" />
              <div className="leading-6 text-ink-800">
                <strong className="text-brand-800">تحلیل هوشمند بیشترین بازدهی:</strong> با بالا
                بردن درصد <strong>{simResult.bestRoi.label}</strong> به اندازه فقط ۱۵٪، تراز
                ترکیبی شما حدود{" "}
                <strong className="text-brand-700 tabular-nums-fa">
                  +{toPersianDigits(simResult.roiDelta)} واحد
                </strong>{" "}
                رشد می‌کند.
              </div>
            </div>
          </div>

          {/* Live Output Column */}
          <div className="flex flex-col justify-between bg-paper-50/70 p-6 sm:p-8 lg:col-span-5 space-y-6">
            <div>
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-ink-600">تراز کل ترکیبی تخمینی</span>
                <span className="rounded-full bg-brand-600 px-3 py-1 text-[11px] font-bold text-white">
                  {simResult.rankText}
                </span>
              </div>

              <div className="mt-2 text-4xl font-black tracking-tight text-ink-950 tabular-nums-fa">
                {toPersianDigits(simResult.combinedTaraz.toLocaleString("en-US"))}
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3 text-xs">
                <div className="rounded-xl border border-paper-200 bg-white p-3">
                  <div className="text-[11px] text-ink-400">تراز کنکور (۴۰٪)</div>
                  <div className="mt-0.5 text-base font-black text-brand-700 tabular-nums-fa">
                    {toPersianDigits(simResult.konkoorTaraz.toLocaleString("en-US"))}
                  </div>
                </div>
                <div className="rounded-xl border border-paper-200 bg-white p-3">
                  <div className="text-[11px] text-ink-400">تراز نهایی (۶۰٪)</div>
                  <div className="mt-0.5 text-base font-black text-terracotta-600 tabular-nums-fa">
                    {toPersianDigits(simResult.gpaTaraz.toLocaleString("en-US"))}
                  </div>
                </div>
              </div>

              {/* Unlocked Universities/Majors */}
              <div className="mt-6">
                <div className="mb-2.5 flex items-center gap-1.5 text-xs font-extrabold text-ink-950">
                  <GraduationCap className="h-4 w-4 text-brand-600" />
                  محدوده رشته‌های قابل قبولی با این تراز:
                </div>
                <div className="space-y-2">
                  {simResult.majors.map((m) => (
                    <div
                      key={m.title}
                      className={`flex items-center justify-between rounded-xl border px-3.5 py-2 text-xs transition ${
                        m.unlocked
                          ? "border-brand-300 bg-white font-bold text-ink-950"
                          : "border-paper-200 bg-paper-100/60 text-ink-400"
                      }`}
                    >
                      <span>{m.title}</span>
                      {m.unlocked ? (
                        <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-brand-600 text-white">
                          <Check className="h-3 w-3" />
                        </span>
                      ) : (
                        <span className="text-[10px] tabular-nums-fa">
                          نیاز به {toPersianDigits(m.minTaraz.toLocaleString("en-US"))}
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <Link
              href="/auth"
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-ink-950 py-3.5 text-xs font-extrabold text-white transition hover:bg-brand-700"
            >
              ساخت برنامه تست‌زنی برای رسیدن به این تراز
              <ArrowLeft className="h-4 w-4" />
            </Link>
          </div>
        </div>
      ) : (
        /* TAB 2: 3-Question Live Diagnostic Challenge */
        <div className="p-6 sm:p-8">
          {finished ? (
            <div className="mx-auto max-w-2xl space-y-6 text-center">
              <div className="inline-flex items-center gap-2 rounded-full bg-brand-50 px-4 py-1.5 text-xs font-bold text-brand-700">
                نتیجه چالش سریع در {toPersianDigits(elapsedSec)} ثانیه
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div className="rounded-2xl border border-paper-200 bg-paper-50 p-4">
                  <div className="text-[11px] text-ink-600">تراز تخمینی</div>
                  <div className="mt-1 text-2xl font-black text-brand-700 tabular-nums-fa">
                    {toPersianDigits(diagStats.taraz.toLocaleString("en-US"))}
                  </div>
                </div>
                <div className="rounded-2xl border border-paper-200 bg-paper-50 p-4">
                  <div className="text-[11px] text-ink-600">درصد با نمره منفی</div>
                  <div className="mt-1 text-2xl font-black text-ink-950 tabular-nums-fa">
                    {toPersianDigits(diagStats.pct)}٪
                  </div>
                </div>
                <div className="rounded-2xl border border-paper-200 bg-paper-50 p-4">
                  <div className="text-[11px] text-ink-600">پاسخ صحیح</div>
                  <div className="mt-1 text-2xl font-black text-[#1E7A4C] tabular-nums-fa">
                    {toPersianDigits(diagStats.correct)} از {toPersianDigits(diagnosticQuestions.length)}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap justify-center gap-3">
                <Link
                  href="/auth"
                  className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-6 py-3 text-xs font-extrabold text-white hover:bg-brand-700"
                >
                  ذخیره نتیجه و شروع آزمون کامل رایگان
                  <ArrowLeft className="h-4 w-4" />
                </Link>
                <button
                  type="button"
                  onClick={resetChallenge}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-paper-300 bg-white px-5 py-3 text-xs font-bold text-ink-800 hover:bg-paper-50"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  تکرار چالش
                </button>
              </div>
            </div>
          ) : activeQ ? (
            <div className="mx-auto max-w-3xl space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-paper-200 pb-3 text-xs">
                <div className="flex items-center gap-2">
                  <span className="rounded-md bg-ink-950 px-2.5 py-1 font-bold text-white tabular-nums-fa">
                    سوال {toPersianDigits(qIndex + 1)} از {toPersianDigits(diagnosticQuestions.length)}
                  </span>
                  <span className="font-bold text-brand-700">{activeQ.subjectName}</span>
                  <span className="text-ink-400">• {activeQ.sourceLabel}</span>
                </div>
                <span className="inline-flex items-center gap-1 font-mono font-bold text-terracotta-600">
                  <Timer className="h-3.5 w-3.5" />
                  {toPersianDigits(elapsedSec)} ثانیه
                </span>
              </div>

              <MathText text={activeQ.bodyMarkdown} className="text-[15px] font-medium leading-8 text-ink-950" />

              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {activeQ.options.map((opt, optIdx) => {
                  const answered = picked[qIndex] !== undefined;
                  const isRight = optIdx === activeQ.correctOption;
                  const isUser = picked[qIndex] === optIdx;

                  let cls = "border-paper-200 bg-paper-50 hover:border-brand-600 hover:bg-brand-50/40";
                  if (answered) {
                    if (isRight) cls = "border-[#1E7A4C] bg-[#EDF7F1] text-[#114B2D]";
                    else if (isUser) cls = "border-[#B83232] bg-[#FDEFEF] text-[#7D1D1D]";
                    else cls = "border-paper-200 bg-white opacity-60";
                  }

                  return (
                    <button
                      key={optIdx}
                      type="button"
                      onClick={() => handlePickOption(optIdx)}
                      className={`flex items-center justify-between rounded-xl border px-4 py-3 text-right transition ${cls}`}
                    >
                      <div className="flex items-center gap-2.5">
                        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-paper-300 bg-white text-xs font-bold">
                          {toPersianDigits(optIdx + 1)}
                        </span>
                        <MathText text={opt} className="text-xs font-medium" />
                      </div>
                      {answered && isRight && <Check className="h-4 w-4 text-[#1E7A4C]" />}
                      {answered && isUser && !isRight && <X className="h-4 w-4 text-[#B83232]" />}
                    </button>
                  );
                })}
              </div>

              {picked[qIndex] !== undefined && (
                <div className="space-y-3 rounded-xl border border-brand-200 bg-brand-50/50 p-4">
                  <MathText text={activeQ.solutionMarkdown} className="text-xs leading-7" />
                  {qIndex < diagnosticQuestions.length - 1 && (
                    <div className="flex justify-end">
                      <button
                        type="button"
                        onClick={() => setQIndex(qIndex + 1)}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-brand-600 px-4 py-2 text-xs font-bold text-white hover:bg-brand-700"
                      >
                        سوال بعدی
                        <ArrowLeft className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
}
