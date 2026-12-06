"use client";

import React, { useState, useMemo } from "react";
import {
  Search,
  Bookmark,
  BookmarkCheck,
  CheckCircle2,
  XCircle,
  Eye,
  Flag,
  Filter,
  Sparkles,
  StickyNote,
} from "lucide-react";
import { MathText } from "@/components/math/MathText";
import { difficultyLabel, sourceTypeLabel, toPersianDigits } from "@/lib/utils";

export interface QuestionItem {
  id: string;
  topicId: string;
  topicTitle: string;
  chapterTitle: string;
  subjectId: string;
  subjectName: string;
  majorName: string;
  grade: number;
  type: string;
  difficulty: number;
  sourceType: string;
  sourceYear: number;
  sourceLabel: string;
  bodyMarkdown: string;
  options: string[];
  correctOption: number;
  solutionMarkdown: string;
  avgTimeSec: number;
  isBookmarked: boolean;
  note: string;
}

interface SubjectFilter {
  id: string;
  name: string;
  grade: number;
  majorName: string;
  topics: Array<{ id: string; title: string }>;
}

export function QuestionBankClient({
  initialQuestions,
  subjects,
}: {
  initialQuestions: QuestionItem[];
  subjects: SubjectFilter[];
}) {
  const [questions, setQuestions] = useState<QuestionItem[]>(initialQuestions);
  const [subjectId, setSubjectId] = useState("");
  const [topicId, setTopicId] = useState("");
  const [difficulty, setDifficulty] = useState("");
  const [sourceType, setSourceType] = useState("");
  const [bookmarkedOnly, setBookmarkedOnly] = useState(false);
  const [search, setSearch] = useState("");

  // Per-question interactive state
  const [selectedMap, setSelectedMap] = useState<Record<string, number>>({});
  const [checkedMap, setCheckedMap] = useState<Record<string, boolean>>({});
  const [showSolutionMap, setShowSolutionMap] = useState<Record<string, boolean>>({});
  const [noteOpenId, setNoteOpenId] = useState<string | null>(null);
  const [noteDraft, setNoteDraft] = useState("");
  const [toast, setToast] = useState<string | null>(null);

  const activeSubject = subjects.find((s) => s.id === subjectId);

  const filtered = useMemo(() => {
    return questions.filter((q) => {
      if (subjectId && q.subjectId !== subjectId) return false;
      if (topicId && q.topicId !== topicId) return false;
      if (difficulty && q.difficulty !== Number(difficulty)) return false;
      if (sourceType && q.sourceType !== sourceType) return false;
      if (bookmarkedOnly && !q.isBookmarked) return false;
      if (
        search.trim() &&
        !q.bodyMarkdown.includes(search.trim()) &&
        !q.topicTitle.includes(search.trim()) &&
        !q.sourceLabel.includes(search.trim())
      ) {
        return false;
      }
      return true;
    });
  }, [questions, subjectId, topicId, difficulty, sourceType, bookmarkedOnly, search]);

  function notify(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(null), 2600);
  }

  async function handleSelectOption(q: QuestionItem, optIndex: number) {
    if (checkedMap[q.id]) return;
    setSelectedMap((prev) => ({ ...prev, [q.id]: optIndex }));
    setCheckedMap((prev) => ({ ...prev, [q.id]: true }));
    setShowSolutionMap((prev) => ({ ...prev, [q.id]: true }));

    const res = await fetch("/api/questions/practice-answer", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ questionId: q.id, selectedOption: optIndex }),
    });
    if (res.ok) {
      const data = await res.json();
      notify(
        data.isCorrect
          ? `آفرین! پاسخ صحیح بود (+${toPersianDigits(data.xpEarned)} امتیاز)`
          : `پاسخ تشریحی را بررسی کن (+${toPersianDigits(data.xpEarned)} امتیاز تلاش)`
      );
    }
  }

  async function toggleBookmark(q: QuestionItem) {
    const res = await fetch("/api/questions/bookmark", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ questionId: q.id }),
    });
    if (res.ok) {
      const data = await res.json();
      setQuestions((prev) =>
        prev.map((item) =>
          item.id === q.id ? { ...item, isBookmarked: data.isBookmarked } : item
        )
      );
      notify(data.isBookmarked ? "سوال نشان‌دار شد" : "نشان سوال برداشته شد");
    }
  }

  async function saveNote(qId: string) {
    const res = await fetch("/api/questions/bookmark", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ questionId: qId, note: noteDraft }),
    });
    if (res.ok) {
      setQuestions((prev) =>
        prev.map((item) =>
          item.id === qId ? { ...item, isBookmarked: true, note: noteDraft } : item
        )
      );
      setNoteOpenId(null);
      notify("یادداشت شخصی شما ذخیره شد");
    }
  }

  async function reportQuestion(qId: string) {
    const reason = window.prompt("لطفاً توضیح خطای علمی یا تایپی سوال را بنویسید:");
    if (!reason?.trim()) return;
    const res = await fetch("/api/questions/report", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ questionId: qId, reason }),
    });
    if (res.ok) notify("گزارش شما برای تیم علمی ثبت شد. سپاس!");
  }

  return (
    <div className="space-y-6">
      {toast && (
        <div className="fixed bottom-6 left-6 z-50 flex items-center gap-2 rounded-2xl bg-slate-900 px-4 py-3 text-xs font-bold text-white shadow-xl">
          <Sparkles className="h-4 w-4 text-amber-400" />
          {toast}
        </div>
      )}

      {/* Filter Bar */}
      <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-sm font-extrabold text-slate-900">
            <Filter className="h-4 w-4 text-brand-600" />
            فیلتر هوشمند بانک تست ({toPersianDigits(filtered.length)} سوال)
          </div>
          <button
            onClick={() => setBookmarkedOnly(!bookmarkedOnly)}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-bold transition ${
              bookmarkedOnly
                ? "bg-amber-100 text-amber-800 ring-1 ring-amber-300"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            }`}
          >
            <Bookmark className="h-3.5 w-3.5" />
            فقط سوالات نشان‌دار
          </button>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <div className="relative lg:col-span-2">
            <Search className="pointer-events-none absolute right-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="جستجو در صورت سوال، مبحث یا منبع..."
              className="w-full rounded-xl border border-slate-300 bg-slate-50 py-2 pl-3 pr-9 text-xs outline-none focus:border-brand-500 focus:bg-white"
            />
          </div>

          <select
            value={subjectId}
            onChange={(e) => {
              setSubjectId(e.target.value);
              setTopicId("");
            }}
            className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-medium"
          >
            <option value="">همه دروس</option>
            {subjects.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name} ({s.majorName})
              </option>
            ))}
          </select>

          <select
            value={topicId}
            onChange={(e) => setTopicId(e.target.value)}
            disabled={!activeSubject}
            className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-medium disabled:bg-slate-100"
          >
            <option value="">همه مباحث</option>
            {activeSubject?.topics.map((t) => (
              <option key={t.id} value={t.id}>
                {t.title}
              </option>
            ))}
          </select>

          <div className="grid grid-cols-2 gap-2">
            <select
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value)}
              className="rounded-xl border border-slate-300 bg-white px-2 py-2 text-xs font-medium"
            >
              <option value="">سختی</option>
              <option value="2">آسان</option>
              <option value="3">متوسط</option>
              <option value="4">سخت</option>
              <option value="5">چالشی</option>
            </select>
            <select
              value={sourceType}
              onChange={(e) => setSourceType(e.target.value)}
              className="rounded-xl border border-slate-300 bg-white px-2 py-2 text-xs font-medium"
            >
              <option value="">منبع</option>
              <option value="KONKOOR">کنکور</option>
              <option value="AUTHORED">تألیفی</option>
            </select>
          </div>
        </div>
      </div>

      {/* Question Cards */}
      <div className="space-y-5">
        {filtered.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-12 text-center text-sm text-slate-500">
            سوالی با فیلترهای انتخابی یافت نشد. فیلترها را تغییر دهید.
          </div>
        ) : (
          filtered.map((q, index) => {
            const diff = difficultyLabel(q.difficulty);
            const selected = selectedMap[q.id];
            const isChecked = checkedMap[q.id];
            const showSol = showSolutionMap[q.id];

            return (
              <div
                key={q.id}
                className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
              >
                {/* Meta Row */}
                <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                  <div className="flex flex-wrap items-center gap-2 text-[11px]">
                    <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-slate-900 font-bold text-white">
                      {toPersianDigits(index + 1)}
                    </span>
                    <span className="rounded-lg bg-brand-50 px-2.5 py-1 font-bold text-brand-700">
                      {q.subjectName}
                    </span>
                    <span className="rounded-lg bg-slate-100 px-2.5 py-1 font-medium text-slate-700">
                      {q.topicTitle}
                    </span>
                    <span className={`rounded-lg border px-2 py-0.5 font-bold ${diff.color}`}>
                      {diff.label}
                    </span>
                    <span className="rounded-lg bg-indigo-50 px-2 py-0.5 font-semibold text-indigo-700">
                      {q.sourceLabel || sourceTypeLabel(q.sourceType)}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => toggleBookmark(q)}
                      title="نشان‌دار کردن"
                      className={`rounded-lg p-1.5 transition ${
                        q.isBookmarked
                          ? "bg-amber-100 text-amber-600"
                          : "text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                      }`}
                    >
                      {q.isBookmarked ? (
                        <BookmarkCheck className="h-4 w-4" />
                      ) : (
                        <Bookmark className="h-4 w-4" />
                      )}
                    </button>
                    <button
                      onClick={() => {
                        setNoteOpenId(noteOpenId === q.id ? null : q.id);
                        setNoteDraft(q.note || "");
                      }}
                      title="یادداشت شخصی"
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                    >
                      <StickyNote className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => reportQuestion(q.id)}
                      title="گزارش خطای سوال"
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                    >
                      <Flag className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {/* Body */}
                <MathText text={q.bodyMarkdown} className="text-sm font-medium sm:text-base" />

                {/* Options */}
                <div className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {q.options.map((opt, optIdx) => {
                    const isCorrectOpt = optIdx === q.correctOption;
                    const isUserSelected = selected === optIdx;

                    let style =
                      "border-slate-200 bg-slate-50/70 hover:border-brand-300 hover:bg-brand-50/40 text-slate-800";
                    if (isChecked) {
                      if (isCorrectOpt) {
                        style = "border-emerald-400 bg-emerald-50 text-emerald-950 ring-1 ring-emerald-400";
                      } else if (isUserSelected && !isCorrectOpt) {
                        style = "border-rose-400 bg-rose-50 text-rose-950 ring-1 ring-rose-400";
                      } else {
                        style = "border-slate-200 bg-white opacity-70";
                      }
                    }

                    return (
                      <button
                        key={optIdx}
                        type="button"
                        onClick={() => handleSelectOption(q, optIdx)}
                        className={`flex items-center justify-between gap-3 rounded-2xl border p-3.5 text-right transition ${style}`}
                      >
                        <div className="flex items-center gap-3">
                          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white text-xs font-extrabold shadow-sm">
                            {toPersianDigits(optIdx + 1)}
                          </span>
                          <MathText text={opt} className="text-xs font-medium sm:text-sm" />
                        </div>
                        {isChecked && isCorrectOpt && (
                          <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
                        )}
                        {isChecked && isUserSelected && !isCorrectOpt && (
                          <XCircle className="h-5 w-5 shrink-0 text-rose-600" />
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Note Editor */}
                {noteOpenId === q.id && (
                  <div className="mt-4 rounded-2xl border border-amber-200 bg-amber-50/60 p-3.5">
                    <textarea
                      rows={2}
                      value={noteDraft}
                      onChange={(e) => setNoteDraft(e.target.value)}
                      placeholder="نکته کلیدی یا یادداشت شخصی خود روی این تست را بنویسید..."
                      className="w-full rounded-xl border border-amber-200 bg-white p-2.5 text-xs outline-none focus:border-amber-400"
                    />
                    <div className="mt-2 flex justify-end gap-2">
                      <button
                        onClick={() => setNoteOpenId(null)}
                        className="rounded-lg px-3 py-1 text-xs text-slate-600 hover:bg-white"
                      >
                        انصراف
                      </button>
                      <button
                        onClick={() => saveNote(q.id)}
                        className="rounded-lg bg-amber-600 px-3 py-1 text-xs font-bold text-white hover:bg-amber-700"
                      >
                        ذخیره یادداشت
                      </button>
                    </div>
                  </div>
                )}

                {q.note && noteOpenId !== q.id && (
                  <div className="mt-3 rounded-xl bg-amber-50 px-3.5 py-2 text-xs text-amber-900">
                    <strong>یادداشت شما:</strong> {q.note}
                  </div>
                )}

                {/* Footer Controls & Solution */}
                <div className="mt-4 flex items-center justify-between pt-2">
                  <span className="text-[11px] text-slate-400">
                    زمان استاندارد پاسخ‌گویی: {toPersianDigits(q.avgTimeSec)} ثانیه
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setShowSolutionMap((prev) => ({ ...prev, [q.id]: !prev[q.id] }))
                    }
                    className="inline-flex items-center gap-1.5 rounded-xl bg-slate-100 px-3.5 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-200"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    {showSol ? "بستن پاسخ تشریحی" : "مشاهده پاسخ تشریحی"}
                  </button>
                </div>

                {showSol && (
                  <div className="mt-4 rounded-2xl border border-emerald-200 bg-emerald-50/50 p-4">
                    <div className="mb-2 text-xs font-extrabold text-emerald-800">
                      پاسخ‌نامه تشریحی (گزینه صحیح: {toPersianDigits(q.correctOption + 1)})
                    </div>
                    <MathText text={q.solutionMarkdown} className="text-xs sm:text-sm" />
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
