"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { BrainCircuit, Target, Zap } from "lucide-react";
import { toPersianDigits } from "@/lib/utils";

interface MasteryRow {
  topicId: string;
  topicTitle: string;
  subjectName: string;
  masteryScore: number;
  totalAnswered: number;
}

export function SmartExamClient({ masteries }: { masteries: MasteryRow[] }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function launchSmart(title: string, questionCount: number) {
    setLoading(true);
    try {
      const res = await fetch("/api/exams", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "SMART_ADAPTIVE",
          title,
          questionCount,
          durationMinutes: Math.round(questionCount * 1.5),
          negativeMarking: true,
          startNow: true,
        }),
      });
      const data = await res.json();
      if (res.ok && data.attemptId) {
        router.push(`/exam/${data.attemptId}`);
      } else {
        setLoading(false);
      }
    } catch {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <div className="rounded-2xl border border-brand-700 bg-brand-700 p-6 text-white">
          <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-white/10">
            <BrainCircuit className="h-5 w-5" />
          </div>
          <h2 className="text-base font-black">آزمون جبرانی مباحث ضعیف</h2>
          <p className="mt-2 text-xs leading-6 text-brand-100">
            مباحثی که درصد تسلط شما در آن‌ها کمتر از ۷۰٪ است به‌صورت خودکار انتخاب می‌شوند و یک آزمون ۸ سوالی هدفمند برایتان ساخته می‌شود.
          </p>
          <button
            disabled={loading}
            onClick={() => launchSmart("آزمون هوشمند جبرانی نقاط ضعف", 8)}
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-xs font-extrabold text-brand-800 hover:bg-paper-100 disabled:opacity-60"
          >
            <Target className="h-4 w-4" />
            {loading ? "در حال ساخت دفترچه..." : "شروع آزمون جبرانی"}
          </button>
        </div>

        <div className="rounded-2xl border border-paper-200 bg-white p-6">
          <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-terracotta-50 text-terracotta-600">
            <Zap className="h-5 w-5" />
          </div>
          <h2 className="text-base font-black text-ink-950">آزمون کوتاه روزانه (۵ تست)</h2>
          <p className="mt-2 text-xs leading-6 text-ink-600">
            برای گرم‌کردن ذهن، حفظ پیوستگی مطالعه روزانه و سنجش سریع بدون نیاز به تنظیمات دستی.
          </p>
          <button
            disabled={loading}
            onClick={() => launchSmart("آزمون سریع هوشمند روزانه", 5)}
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-ink-950 px-4 py-2.5 text-xs font-extrabold text-white hover:bg-ink-800 disabled:opacity-60"
          >
            {loading ? "در حال آماده‌سازی..." : "شروع آزمون ۵ سوالی"}
          </button>
        </div>
      </div>

      <div className="rounded-2xl border border-paper-200 bg-white p-6">
        <h3 className="text-sm font-extrabold text-ink-950">
          وضعیت تسلط مبحثی شما (Topic Mastery)
        </h3>
        <p className="mt-1 text-xs text-ink-600">
          اولویت‌بندی سوالات در آزمون جبرانی بر اساس این جدول انجام می‌شود.
        </p>

        {masteries.length === 0 ? (
          <div className="mt-5 rounded-xl bg-paper-50 p-6 text-center text-xs text-ink-600">
            هنوز داده‌ای ثبت نشده است. اولین آزمون را شروع کنید.
          </div>
        ) : (
          <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {masteries.map((m) => (
              <div
                key={m.topicId}
                className="rounded-xl border border-paper-200 bg-paper-50/70 p-4"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-xs font-extrabold text-ink-950">{m.topicTitle}</div>
                    <div className="text-[11px] text-ink-600">
                      {m.subjectName} • {toPersianDigits(m.totalAnswered)} پاسخ
                    </div>
                  </div>
                  <span
                    className={`rounded-md px-2 py-0.5 text-xs font-black tabular-nums-fa ${
                      m.masteryScore < 50
                        ? "bg-[#FDEFEF] text-[#B83232]"
                        : m.masteryScore < 75
                        ? "bg-terracotta-50 text-terracotta-600"
                        : "bg-brand-50 text-brand-700"
                    }`}
                  >
                    {toPersianDigits(Math.round(m.masteryScore))}٪
                  </span>
                </div>
                <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-paper-200">
                  <div
                    className={`h-full rounded-full ${
                      m.masteryScore < 50
                        ? "bg-[#B83232]"
                        : m.masteryScore < 75
                        ? "bg-terracotta-500"
                        : "bg-brand-600"
                    }`}
                    style={{ width: `${Math.max(8, m.masteryScore)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
