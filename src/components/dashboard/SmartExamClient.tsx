"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { BrainCircuit, Sparkles, Target, Zap } from "lucide-react";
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
      {/* Two Smart Exam Cards */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <div className="rounded-3xl border border-violet-200 bg-gradient-to-br from-violet-600 to-indigo-700 p-6 text-white shadow-lg">
          <div className="mb-3 inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-white/15">
            <BrainCircuit className="h-6 w-6" />
          </div>
          <h2 className="text-lg font-black">آزمون هوشمند جبرانی (رفع نقاط ضعف)</h2>
          <p className="mt-2 text-xs leading-6 text-violet-100">
            موتور هوشمند به‌صورت خودکار مباحثی را که درصد تسلط شما در آن‌ها زیر ۷۰٪ است شناسایی کرده و یک آزمون ۸ سوالی هدفمند برای جبران آن‌ها می‌سازد.
          </p>
          <button
            disabled={loading}
            onClick={() => launchSmart("آزمون هوشمند جبرانی نقاط ضعف", 8)}
            className="mt-5 inline-flex items-center gap-2 rounded-2xl bg-white px-5 py-3 text-xs font-extrabold text-violet-700 shadow-sm hover:bg-violet-50 disabled:opacity-60"
          >
            <Target className="h-4 w-4" />
            {loading ? "در حال تحلیل و ساخت آزمون..." : "شروع آزمون جبرانی هوشمند"}
          </button>
        </div>

        <div className="rounded-3xl border border-brand-200 bg-white p-6 shadow-sm">
          <div className="mb-3 inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-50 text-brand-600">
            <Zap className="h-6 w-6" />
          </div>
          <h2 className="text-lg font-black text-slate-900">آزمون سریع روزانه (تثبیت استریک)</h2>
          <p className="mt-2 text-xs leading-6 text-slate-600">
            یک آزمون کوتاه ۵ سوالی ترکیبی برای گرم‌کردن ذهن، حفظ استریک مطالعه روزانه و کسب امتیاز سریع در باشگاه پیشرفت.
          </p>
          <button
            disabled={loading}
            onClick={() => launchSmart("آزمون سریع هوشمند روزانه", 5)}
            className="mt-5 inline-flex items-center gap-2 rounded-2xl bg-brand-600 px-5 py-3 text-xs font-extrabold text-white shadow-sm hover:bg-brand-700 disabled:opacity-60"
          >
            <Sparkles className="h-4 w-4" />
            {loading ? "در حال آماده‌سازی..." : "شروع آزمون سریع ۵ سوالی"}
          </button>
        </div>
      </div>

      {/* Topic Mastery Heatmap */}
      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <h3 className="text-base font-extrabold text-slate-900">
          نقشه حرارتی تسلط مباحث شما (Topic Mastery)
        </h3>
        <p className="mt-1 text-xs text-slate-500">
          الگوریتم آزمون هوشمند از این جدول برای اولویت‌بندی سوالات شما استفاده می‌کند.
        </p>

        {masteries.length === 0 ? (
          <div className="mt-6 rounded-2xl bg-slate-50 p-6 text-center text-xs text-slate-500">
            هنوز داده‌ای ثبت نشده است. اولین آزمون هوشمند خود را شروع کنید تا نقشه تسلط شما شکل بگیرد.
          </div>
        ) : (
          <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {masteries.map((m) => (
              <div
                key={m.topicId}
                className="rounded-2xl border border-slate-100 bg-slate-50/80 p-4"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-xs font-extrabold text-slate-900">{m.topicTitle}</div>
                    <div className="text-[11px] text-slate-500">
                      {m.subjectName} • {toPersianDigits(m.totalAnswered)} پاسخ ثبت‌شده
                    </div>
                  </div>
                  <span
                    className={`rounded-xl px-2.5 py-1 text-xs font-black ${
                      m.masteryScore < 50
                        ? "bg-rose-100 text-rose-700"
                        : m.masteryScore < 75
                        ? "bg-amber-100 text-amber-800"
                        : "bg-emerald-100 text-emerald-700"
                    }`}
                  >
                    {toPersianDigits(Math.round(m.masteryScore))}٪
                  </span>
                </div>
                <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-slate-200">
                  <div
                    className={`h-full rounded-full ${
                      m.masteryScore < 50
                        ? "bg-rose-500"
                        : m.masteryScore < 75
                        ? "bg-amber-500"
                        : "bg-emerald-500"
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
