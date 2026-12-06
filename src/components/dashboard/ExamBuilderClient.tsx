"use client";

import React, { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  SlidersHorizontal,
  Play,
  Check,
  Clock,
  ShieldAlert,
  BookOpen,
} from "lucide-react";
import { toPersianDigits } from "@/lib/utils";

interface SubjectOption {
  id: string;
  name: string;
  grade: number;
  majorName: string;
  questionCount: number;
  topics: Array<{ id: string; title: string; questionCount: number }>;
}

export function ExamBuilderClient({ subjects }: { subjects: SubjectOption[] }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const startExamId = searchParams.get("startExamId");

  const [title, setTitle] = useState("آزمون شبیه‌ساز اختصاصی من");
  const [selectedSubjectIds, setSelectedSubjectIds] = useState<string[]>([]);
  const [selectedTopicIds, setSelectedTopicIds] = useState<string[]>([]);
  const [questionCount, setQuestionCount] = useState(8);
  const [durationMinutes, setDurationMinutes] = useState(12);
  const [difficultyMin, setDifficultyMin] = useState(1);
  const [difficultyMax, setDifficultyMax] = useState(5);
  const [sourceType, setSourceType] = useState("");
  const [negativeMarking, setNegativeMarking] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Auto-launch if redirected from a class exam button
  useEffect(() => {
    if (!startExamId) return;
    let cancelled = false;
    async function launchExisting() {
      setLoading(true);
      try {
        const res = await fetch(`/api/exams/${startExamId}/start`, {
          method: "POST",
        });
        const data = await res.json();
        if (!cancelled && res.ok && data.attemptId) {
          router.replace(`/exam/${data.attemptId}`);
        } else if (!cancelled) {
          setError(data.error || "خطا در شروع آزمون کلاسی");
          setLoading(false);
        }
      } catch {
        if (!cancelled) {
          setError("خطا در اتصال به سرور");
          setLoading(false);
        }
      }
    }
    launchExisting();
    return () => {
      cancelled = true;
    };
  }, [startExamId, router]);

  function toggleSubject(id: string) {
    setSelectedSubjectIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  }

  function toggleTopic(id: string) {
    setSelectedTopicIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  }

  async function handleCreateAndStart(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/exams", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "CUSTOM",
          title,
          subjectIds: selectedSubjectIds,
          topicIds: selectedTopicIds,
          questionCount,
          durationMinutes,
          difficultyMin,
          difficultyMax,
          sourceType,
          negativeMarking,
          startNow: true,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "خطا در ساخت آزمون");
        setLoading(false);
      } else {
        router.push(`/exam/${data.attemptId}`);
      }
    } catch {
      setError("خطا در ارتباط با سرور");
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleCreateAndStart} className="space-y-6">
      {/* Step 1: Title & Subjects */}
      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm space-y-5">
        <div className="flex items-center gap-2 text-base font-extrabold text-slate-900">
          <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-brand-600 text-xs font-bold text-white">
            ۱
          </span>
          انتخاب عنوان و دروس آزمون
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-bold text-slate-700">عنوان آزمون</label>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full rounded-xl border border-slate-300 bg-slate-50 px-4 py-2.5 text-sm outline-none focus:border-brand-500 focus:bg-white"
          />
        </div>

        <div>
          <div className="mb-2 text-xs font-bold text-slate-700">
            دروس مورد نظر (اگر خالی بگذارید از تمام دروس بانک تست انتخاب می‌شود):
          </div>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {subjects.map((sub) => {
              const active = selectedSubjectIds.includes(sub.id);
              return (
                <button
                  key={sub.id}
                  type="button"
                  onClick={() => toggleSubject(sub.id)}
                  className={`flex items-center justify-between rounded-2xl border p-3.5 text-right transition ${
                    active
                      ? "border-brand-500 bg-brand-50 ring-1 ring-brand-500"
                      : "border-slate-200 bg-slate-50/70 hover:border-slate-300"
                  }`}
                >
                  <div>
                    <div className="text-xs font-extrabold text-slate-900">{sub.name}</div>
                    <div className="text-[11px] text-slate-500">
                      {sub.majorName} • {toPersianDigits(sub.questionCount)} تست
                    </div>
                  </div>
                  <span
                    className={`flex h-5 w-5 items-center justify-center rounded-md border ${
                      active
                        ? "border-brand-600 bg-brand-600 text-white"
                        : "border-slate-300 bg-white"
                    }`}
                  >
                    {active && <Check className="h-3.5 w-3.5" />}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Optional Topic Fine-Tuning */}
        {selectedSubjectIds.length > 0 && (
          <div className="rounded-2xl bg-slate-50 p-4 border border-slate-200/70">
            <div className="mb-2 flex items-center gap-1.5 text-xs font-bold text-slate-700">
              <BookOpen className="h-4 w-4 text-brand-600" />
              انتخاب دقیق مباحث (اختیاری):
            </div>
            <div className="flex flex-wrap gap-2">
              {subjects
                .filter((s) => selectedSubjectIds.includes(s.id))
                .flatMap((s) => s.topics)
                .map((t) => {
                  const active = selectedTopicIds.includes(t.id);
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => toggleTopic(t.id)}
                      className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                        active
                          ? "bg-brand-600 text-white"
                          : "bg-white text-slate-700 ring-1 ring-slate-200 hover:bg-brand-50"
                      }`}
                    >
                      {t.title} ({toPersianDigits(t.questionCount)})
                    </button>
                  );
                })}
            </div>
          </div>
        )}
      </div>

      {/* Step 2: Parameters */}
      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm space-y-5">
        <div className="flex items-center gap-2 text-base font-extrabold text-slate-900">
          <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-brand-600 text-xs font-bold text-white">
            ۲
          </span>
          تنظیمات تعداد سوال، زمان و سطح سختی
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label className="mb-1.5 block text-xs font-bold text-slate-700">
              تعداد سوال ({toPersianDigits(questionCount)} تست)
            </label>
            <input
              type="range"
              min={3}
              max={20}
              value={questionCount}
              onChange={(e) => {
                const count = Number(e.target.value);
                setQuestionCount(count);
                setDurationMinutes(Math.max(5, Math.round(count * 1.5)));
              }}
              className="w-full accent-brand-600"
            />
          </div>

          <div>
            <label className="mb-1.5 flex items-center gap-1 text-xs font-bold text-slate-700">
              <Clock className="h-3.5 w-3.5 text-brand-600" />
              مدت آزمون (دقیقه)
            </label>
            <input
              type="number"
              min={3}
              max={180}
              value={durationMinutes}
              onChange={(e) => setDurationMinutes(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-bold outline-none focus:border-brand-500"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold text-slate-700">منبع سوالات</label>
            <select
              value={sourceType}
              onChange={(e) => setSourceType(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold"
            >
              <option value="">ترکیبی (همه منابع)</option>
              <option value="KONKOOR">فقط کنکور سراسری</option>
              <option value="AUTHORED">فقط تألیفی آقای کنکور</option>
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold text-slate-700">
              بازه سختی ({toPersianDigits(difficultyMin)} تا {toPersianDigits(difficultyMax)})
            </label>
            <div className="flex items-center gap-2">
              <select
                value={difficultyMin}
                onChange={(e) => setDifficultyMin(Number(e.target.value))}
                className="flex-1 rounded-xl border border-slate-300 bg-white px-2 py-2 text-xs"
              >
                <option value={1}>از آسان</option>
                <option value={3}>از متوسط</option>
                <option value={4}>از سخت</option>
              </select>
              <select
                value={difficultyMax}
                onChange={(e) => setDifficultyMax(Number(e.target.value))}
                className="flex-1 rounded-xl border border-slate-300 bg-white px-2 py-2 text-xs"
              >
                <option value={3}>تا متوسط</option>
                <option value={4}>تا سخت</option>
                <option value={5}>تا چالشی</option>
              </select>
            </div>
          </div>
        </div>

        <label className="flex cursor-pointer items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-4">
          <input
            type="checkbox"
            checked={negativeMarking}
            onChange={(e) => setNegativeMarking(e.target.checked)}
            className="h-4 w-4 accent-brand-600"
          />
          <div className="flex items-center gap-2 text-xs font-bold text-slate-800">
            <ShieldAlert className="h-4 w-4 text-amber-500" />
            اعمال نمره منفی استاندارد کنکور (هر ۳ غلط، ۱ درست را حذف می‌کند)
          </div>
        </label>
      </div>

      {error && (
        <div className="rounded-2xl bg-rose-50 p-4 text-xs font-bold text-rose-700">
          {error}
        </div>
      )}

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-2xl bg-brand-600 px-8 py-4 text-sm font-extrabold text-white shadow-lg shadow-brand-600/25 transition hover:bg-brand-700 disabled:opacity-60"
        >
          {loading ? (
            <>
              <SlidersHorizontal className="h-4 w-4 animate-spin" />
              در حال آماده‌سازی دفترچه آزمون...
            </>
          ) : (
            <>
              <Play className="h-4 w-4" />
              ساخت و شروع فوری آزمون
            </>
          )}
        </button>
      </div>
    </form>
  );
}
