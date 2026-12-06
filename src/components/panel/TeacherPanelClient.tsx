"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Users,
  Plus,
  FileUp,
  Target,
  CalendarRange,
  Award,
  CheckCircle2,
  BookOpen,
} from "lucide-react";
import { toPersianDigits } from "@/lib/utils";

interface ClassroomView {
  id: string;
  title: string;
  code: string;
  description: string;
  grade: number;
  majorName: string;
  strategicPlan: Array<{ week: string; date: string; topics: string; examTitle: string }>;
  members: Array<{
    studentId: string;
    fullName: string;
    phone: string;
    xpPoints: number;
    streakDays: number;
    latestTaraz: number | null;
    latestPercent: number | null;
  }>;
  exams: Array<{
    id: string;
    title: string;
    mode: string;
    durationSec: number;
    attemptCount: number;
  }>;
}

export function TeacherPanelClient({ classrooms }: { classrooms: ClassroomView[] }) {
  const router = useRouter();
  const [selectedClassId, setSelectedClassId] = useState(classrooms[0]?.id || "");
  const [newClassTitle, setNewClassTitle] = useState("");
  const [newClassDesc, setNewClassDesc] = useState("");
  const [showNewClass, setShowNewClass] = useState(false);

  // Create class exam (Bank or PDF)
  const [examMode, setExamMode] = useState<"CLASS_SYNC" | "PDF_BASED">("CLASS_SYNC");
  const [examTitle, setExamTitle] = useState("");
  const [examDuration, setExamDuration] = useState(20);
  const [examCount, setExamCount] = useState(8);
  const [pdfUrl, setPdfUrl] = useState("https://example.com/konkoor-booklet.pdf");
  const [pdfKey, setPdfKey] = useState("1,2,3,1,4,2,1,3");
  const [statusMsg, setStatusMsg] = useState("");
  const [loading, setLoading] = useState(false);

  const activeClass = classrooms.find((c) => c.id === selectedClassId) || classrooms[0];

  async function handleCreateClassroom(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/classrooms", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: newClassTitle, description: newClassDesc }),
      });
      if (res.ok) {
        setNewClassTitle("");
        setNewClassDesc("");
        setShowNewClass(false);
        setStatusMsg("کلاس جدید با موفقیت ساخته شد!");
        router.refresh();
      }
    } finally {
      setLoading(false);
    }
  }

  async function handleCreateClassExam(e: React.FormEvent) {
    e.preventDefault();
    if (!activeClass) return;
    setLoading(true);
    setStatusMsg("");
    try {
      const parsedKey = pdfKey
        .split(",")
        .map((n) => Math.max(0, Math.min(3, Number(n.trim()) - 1)))
        .filter((n) => !Number.isNaN(n));

      const res = await fetch("/api/exams", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: examMode,
          title: examTitle || "آزمون هماهنگ کلاسی",
          classroomId: activeClass.id,
          questionCount: examCount,
          durationMinutes: examDuration,
          negativeMarking: true,
          pdfQuestionUrl: examMode === "PDF_BASED" ? pdfUrl : null,
          answerKey: examMode === "PDF_BASED" ? parsedKey : [],
          startNow: false,
        }),
      });
      if (res.ok) {
        setExamTitle("");
        setStatusMsg("آزمون کلاسی منتشر شد و در داشبورد تمام دانش‌آموزان کلاس قابل شرکت است!");
        router.refresh();
      }
    } finally {
      setLoading(false);
    }
  }

  async function assignWeakTopicExam(studentId: string, studentName: string) {
    if (!activeClass) return;
    setLoading(true);
    setStatusMsg("");
    try {
      const res = await fetch("/api/exams", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "SMART_ADAPTIVE",
          title: `آزمون جبرانی اختصاصی (${studentName})`,
          classroomId: activeClass.id,
          targetStudentId: studentId,
          questionCount: 6,
          durationMinutes: 10,
          startNow: false,
        }),
      });
      if (res.ok) {
        setStatusMsg(`آزمون اختصاصی از مباحث ضعیف برای «${studentName}» ساخته و ارسال شد!`);
        router.refresh();
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      {statusMsg && (
        <div className="flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-xs font-bold text-emerald-800">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          {statusMsg}
        </div>
      )}

      {/* Class Selector & New Class Button */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {classrooms.map((c) => (
            <button
              key={c.id}
              onClick={() => setSelectedClassId(c.id)}
              className={`rounded-2xl px-4 py-2.5 text-xs font-extrabold transition ${
                activeClass?.id === c.id
                  ? "bg-brand-600 text-white shadow-sm"
                  : "bg-white text-slate-700 ring-1 ring-slate-200 hover:bg-slate-50"
              }`}
            >
              {c.title} ({toPersianDigits(c.members.length)} نفر)
            </button>
          ))}
        </div>

        <button
          onClick={() => setShowNewClass(!showNewClass)}
          className="inline-flex items-center gap-1.5 rounded-2xl bg-slate-900 px-4 py-2.5 text-xs font-bold text-white hover:bg-slate-800"
        >
          <Plus className="h-4 w-4" />
          ایجاد کلاس جدید
        </button>
      </div>

      {showNewClass && (
        <form
          onSubmit={handleCreateClassroom}
          className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm space-y-3"
        >
          <div className="text-sm font-extrabold text-slate-900">ساخت کلاس یا گروه مشاوره جدید</div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <input
              type="text"
              required
              value={newClassTitle}
              onChange={(e) => setNewClassTitle(e.target.value)}
              placeholder="عنوان کلاس (مثلاً فیزیک دوازدهم گروه A)"
              className="rounded-xl border border-slate-300 px-3.5 py-2 text-xs outline-none focus:border-brand-500"
            />
            <input
              type="text"
              value={newClassDesc}
              onChange={(e) => setNewClassDesc(e.target.value)}
              placeholder="توضیحات کوتاه کلاس"
              className="rounded-xl border border-slate-300 px-3.5 py-2 text-xs outline-none focus:border-brand-500"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="rounded-xl bg-brand-600 px-5 py-2 text-xs font-bold text-white hover:bg-brand-700"
          >
            ثبت کلاس و دریافت کد عضویت
          </button>
        </form>
      )}

      {activeClass && (
        <>
          {/* Classroom Header Info */}
          <div className="rounded-2xl border border-ink-950 bg-ink-950 p-6 text-white">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <div className="text-xs font-semibold text-brand-300">
                  {activeClass.majorName} • پایه {toPersianDigits(activeClass.grade)}
                </div>
                <h2 className="mt-1 text-xl font-black">{activeClass.title}</h2>
                <p className="mt-1 text-xs text-paper-300/80">{activeClass.description}</p>
              </div>
              <div className="rounded-xl border border-white/15 bg-white/5 px-5 py-3 text-center">
                <div className="text-[11px] text-paper-300">کد دعوت دانش‌آموزان</div>
                <div dir="ltr" className="mt-0.5 font-mono text-lg font-black tracking-wider">
                  {activeClass.code}
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Student Roster & Weak-Topic Action */}
            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-7 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-base font-extrabold text-slate-900">
                  <Users className="h-5 w-5 text-brand-600" />
                  دانش‌آموزان کلاس و عملکرد ({toPersianDigits(activeClass.members.length)} نفر)
                </div>
              </div>

              {activeClass.members.length === 0 ? (
                <p className="text-xs text-slate-500">
                  هنوز دانش‌آموزی عضو نشده است. کد <strong>{activeClass.code}</strong> را در اختیار دانش‌آموزان قرار دهید.
                </p>
              ) : (
                <div className="space-y-2.5">
                  {activeClass.members.map((m) => (
                    <div
                      key={m.studentId}
                      className="flex flex-col justify-between gap-3 rounded-2xl border border-slate-100 bg-slate-50 p-4 sm:flex-row sm:items-center"
                    >
                      <div>
                        <div className="text-sm font-bold text-slate-900">{m.fullName}</div>
                        <div className="mt-0.5 flex flex-wrap gap-3 text-[11px] text-slate-500">
                          <span dir="ltr">{m.phone}</span>
                          <span>امتیاز: {toPersianDigits(m.xpPoints)} XP</span>
                          {m.latestTaraz && (
                            <span className="font-bold text-brand-700">
                              آخرین تراز: {toPersianDigits(m.latestTaraz.toLocaleString("en-US"))} (
                              {toPersianDigits(m.latestPercent ?? 0)}٪)
                            </span>
                          )}
                        </div>
                      </div>
                      <button
                        type="button"
                        disabled={loading}
                        onClick={() => assignWeakTopicExam(m.studentId, m.fullName)}
                        className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-terracotta-500/30 bg-terracotta-50 px-3 py-2 text-xs font-bold text-terracotta-700 hover:bg-terracotta-100"
                      >
                        <Target className="h-3.5 w-3.5" />
                        آزمون از مباحث ضعیف
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Publish Class Exam (Bank or PDF) */}
            <form
              onSubmit={handleCreateClassExam}
              className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-5 space-y-4"
            >
              <div className="flex items-center gap-2 text-base font-extrabold text-slate-900">
                <FileUp className="h-5 w-5 text-indigo-600" />
                برگزاری آزمون هماهنگ / PDF
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setExamMode("CLASS_SYNC")}
                  className={`rounded-xl py-2 text-xs font-bold ${
                    examMode === "CLASS_SYNC"
                      ? "bg-brand-600 text-white"
                      : "bg-slate-100 text-slate-600"
                  }`}
                >
                  از بانک سوال
                </button>
                <button
                  type="button"
                  onClick={() => setExamMode("PDF_BASED")}
                  className={`rounded-xl py-2 text-xs font-bold ${
                    examMode === "PDF_BASED"
                      ? "bg-brand-600 text-white"
                      : "bg-slate-100 text-slate-600"
                  }`}
                >
                  دفترچه PDF + کلید
                </button>
              </div>

              <input
                type="text"
                required
                value={examTitle}
                onChange={(e) => setExamTitle(e.target.value)}
                placeholder="عنوان آزمون (مثلاً آزمون مرحله دوم فیزیک)"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs outline-none focus:border-brand-500"
              />

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-[11px] font-bold text-slate-600">
                    مدت (دقیقه)
                  </label>
                  <input
                    type="number"
                    min={5}
                    value={examDuration}
                    onChange={(e) => setExamDuration(Number(e.target.value))}
                    className="w-full rounded-xl border border-slate-300 px-3 py-1.5 text-xs"
                  />
                </div>
                {examMode === "CLASS_SYNC" && (
                  <div>
                    <label className="mb-1 block text-[11px] font-bold text-slate-600">
                      تعداد سوال
                    </label>
                    <input
                      type="number"
                      min={3}
                      max={20}
                      value={examCount}
                      onChange={(e) => setExamCount(Number(e.target.value))}
                      className="w-full rounded-xl border border-slate-300 px-3 py-1.5 text-xs"
                    />
                  </div>
                )}
              </div>

              {examMode === "PDF_BASED" && (
                <div className="space-y-3 rounded-2xl bg-slate-50 p-3.5 border border-slate-200/70">
                  <div>
                    <label className="mb-1 block text-[11px] font-bold text-slate-700">
                      لینک فایل PDF دفترچه سوال
                    </label>
                    <input
                      type="url"
                      dir="ltr"
                      value={pdfUrl}
                      onChange={(e) => setPdfUrl(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-left text-xs"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] font-bold text-slate-700">
                      کلید سوالات (اعداد ۱ تا ۴ با کاما، مثال: 1,2,3,4,1)
                    </label>
                    <input
                      type="text"
                      dir="ltr"
                      value={pdfKey}
                      onChange={(e) => setPdfKey(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-left font-mono text-xs"
                    />
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-xl bg-brand-600 py-2.5 text-xs font-extrabold text-white hover:bg-brand-700 disabled:opacity-60"
              >
                انتشار آزمون برای کل کلاس
              </button>
            </form>
          </div>

          {/* Published Class Exams & Strategic Plan */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-6 space-y-3">
              <div className="flex items-center gap-2 text-base font-extrabold text-slate-900">
                <Award className="h-5 w-5 text-amber-500" />
                آزمون‌های منتشرشده کلاس
              </div>
              {activeClass.exams.map((ex) => (
                <div
                  key={ex.id}
                  className="flex items-center justify-between rounded-2xl bg-slate-50 p-3.5 text-xs"
                >
                  <div>
                    <div className="font-bold text-slate-900">{ex.title}</div>
                    <div className="text-[11px] text-slate-500">
                      نوع: {ex.mode === "PDF_BASED" ? "دفترچه PDF" : "بانک سوال هوشمند"} •{" "}
                      {toPersianDigits(Math.round(ex.durationSec / 60))} دقیقه
                    </div>
                  </div>
                  <span className="rounded-lg bg-brand-50 px-2.5 py-1 font-bold text-brand-700">
                    {toPersianDigits(ex.attemptCount)} شرکت‌کننده
                  </span>
                </div>
              ))}
            </div>

            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-6 space-y-3">
              <div className="flex items-center gap-2 text-base font-extrabold text-slate-900">
                <CalendarRange className="h-5 w-5 text-emerald-600" />
                برنامه راهبردی کلاس
              </div>
              {activeClass.strategicPlan.map((step, i) => (
                <div
                  key={i}
                  className="flex items-start gap-3 rounded-2xl bg-slate-50 p-3.5 text-xs"
                >
                  <BookOpen className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                  <div>
                    <div className="font-bold text-slate-900">
                      {step.week} ({step.date}) — {step.examTitle}
                    </div>
                    <div className="mt-0.5 text-slate-600">{step.topics}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
