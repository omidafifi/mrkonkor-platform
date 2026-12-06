"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Check, X, RotateCcw, ArrowLeft } from "lucide-react";
import { MathText } from "@/components/math/MathText";
import { toPersianDigits } from "@/lib/utils";

interface HeroQuestionProps {
  question: {
    id: string;
    subjectName: string;
    topicTitle: string;
    sourceLabel: string;
    bodyMarkdown: string;
    options: string[];
    correctOption: number;
    solutionMarkdown: string;
    avgTimeSec: number;
  };
}

export function HeroInteractiveQuestion({ question }: HeroQuestionProps) {
  const [selected, setSelected] = useState<number | null>(null);
  const [showSolution, setShowSolution] = useState(false);

  const isAnswered = selected !== null;
  const isCorrect = selected === question.correctOption;

  return (
    <div className="overflow-hidden rounded-2xl border border-paper-300 bg-white shadow-[0_14px_34px_-18px_rgba(20,24,31,0.18)]">
      {/* Authentic Konkoor Booklet Strip */}
      <div className="flex items-center justify-between border-b border-paper-200 bg-paper-100/80 px-5 py-3">
        <div className="flex items-center gap-2 text-xs">
          <span className="inline-flex h-6 items-center rounded-md bg-ink-950 px-2 font-bold text-white tabular-nums-fa">
            تست ۱
          </span>
          <span className="font-bold text-ink-950">{question.subjectName}</span>
          <span className="text-paper-300">|</span>
          <span className="text-ink-600">{question.topicTitle}</span>
        </div>
        <span className="text-[11px] font-semibold text-terracotta-600">
          {question.sourceLabel}
        </span>
      </div>

      {/* Question Body */}
      <div className="p-5 sm:p-6">
        <MathText
          text={question.bodyMarkdown}
          className="text-[14px] font-medium leading-8 text-ink-950 sm:text-[15px]"
        />

        {/* Real Scantron-style interactive options */}
        <div className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {question.options.map((opt, idx) => {
            const isRight = idx === question.correctOption;
            const isPicked = selected === idx;

            let cls =
              "border-paper-200 bg-paper-50/70 text-ink-800 hover:border-brand-600 hover:bg-brand-50/40";
            let bubbleCls = "border-paper-300 bg-white text-ink-800";

            if (isAnswered) {
              if (isRight) {
                cls = "border-[#1E7A4C] bg-[#EDF7F1] text-[#114B2D]";
                bubbleCls = "border-[#1E7A4C] bg-[#1E7A4C] text-white";
              } else if (isPicked) {
                cls = "border-[#B83232] bg-[#FDEFEF] text-[#7D1D1D]";
                bubbleCls = "border-[#B83232] bg-[#B83232] text-white";
              } else {
                cls = "border-paper-200 bg-white text-ink-400 opacity-75";
              }
            }

            return (
              <button
                key={idx}
                type="button"
                onClick={() => {
                  if (isAnswered) return;
                  setSelected(idx);
                  setShowSolution(true);
                }}
                className={`group flex items-center justify-between gap-2.5 rounded-xl border px-3.5 py-2.5 text-right transition ${cls}`}
              >
                <div className="flex items-center gap-2.5">
                  <span
                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-[11px] font-bold transition ${bubbleCls}`}
                  >
                    {isAnswered && isRight ? (
                      <Check className="h-3.5 w-3.5" />
                    ) : isAnswered && isPicked ? (
                      <X className="h-3.5 w-3.5" />
                    ) : (
                      toPersianDigits(idx + 1)
                    )}
                  </span>
                  <MathText text={opt} className="text-xs font-medium leading-6 sm:text-[13px]" />
                </div>
              </button>
            );
          })}
        </div>

        {/* Status / Solution bar */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-paper-200 pt-3.5 text-xs">
          {!isAnswered ? (
            <span className="text-ink-600">
              یک گزینه انتخاب کنید تا پاسخ‌نامه تشریحی باز شود (زمان استاندارد:{" "}
              <strong className="text-ink-950">{toPersianDigits(question.avgTimeSec)} ثانیه</strong>)
            </span>
          ) : (
            <div className="flex items-center gap-2">
              <span
                className={`font-bold ${
                  isCorrect ? "text-[#1E7A4C]" : "text-[#B83232]"
                }`}
              >
                {isCorrect
                  ? "درست زدی! دقیقا مثل سر جلسه."
                  : `پاسخ صحیح گزینه ${toPersianDigits(question.correctOption + 1)} بود.`}
              </span>
              <button
                type="button"
                onClick={() => {
                  setSelected(null);
                  setShowSolution(false);
                }}
                className="inline-flex items-center gap-1 rounded-md border border-paper-200 px-2 py-0.5 text-[11px] text-ink-600 hover:bg-paper-100"
              >
                <RotateCcw className="h-3 w-3" />
                تلاش مجدد
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={() => setShowSolution(!showSolution)}
            className="font-bold text-brand-600 hover:text-brand-700"
          >
            {showSolution ? "بستن پاسخ‌نامه" : "دیدن پاسخ تشریحی"}
          </button>
        </div>

        {showSolution && (
          <div className="mt-4 rounded-xl border border-brand-200 bg-brand-50/50 p-4">
            <div className="mb-1.5 flex items-center justify-between text-[11px] font-bold text-brand-700">
              <span>پاسخ تشریحی</span>
              <Link
                href="/auth"
                className="inline-flex items-center gap-1 text-terracotta-600 hover:underline"
              >
                ادامه تست‌زنی در بانک سوال
                <ArrowLeft className="h-3 w-3" />
              </Link>
            </div>
            <MathText text={question.solutionMarkdown} className="text-xs leading-7 text-ink-800" />
          </div>
        )}
      </div>
    </div>
  );
}
