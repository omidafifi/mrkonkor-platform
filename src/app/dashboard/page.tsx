import Link from "next/link";
import { redirect } from "next/navigation";
import {
  BrainCircuit,
  SlidersHorizontal,
  Database,
  FileText,
  Play,
  ArrowLeft,
} from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { toPersianDigits } from "@/lib/utils";
import { TarazTrendChart, JoinClassroomCard } from "@/components/dashboard/OverviewCharts";
import { NotebookBackdrop } from "@/components/ui/NotebookBackdrop";

export const dynamic = "force-dynamic";

export default async function StudentDashboardPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/auth");

  const [attempts, masteries, memberships] = await Promise.all([
    prisma.examAttempt.findMany({
      where: { userId: user.id, status: "SUBMITTED" },
      include: { exam: true },
      orderBy: { submittedAt: "asc" },
      take: 10,
    }),
    prisma.userTopicMastery.findMany({
      where: { userId: user.id },
      include: { topic: { include: { subject: true } } },
      orderBy: { masteryScore: "asc" },
      take: 5,
    }),
    prisma.classMember.findMany({
      where: { studentId: user.id },
      include: {
        classroom: {
          include: {
            teacher: true,
            exams: { where: { isPublished: true }, orderBy: { createdAt: "desc" }, take: 3 },
          },
        },
      },
    }),
  ]);

  const latestTaraz = attempts.length > 0 ? attempts[attempts.length - 1].taraz : 5600;
  const avgPercent =
    attempts.length > 0
      ? Math.round(
          (attempts.reduce((s, a) => s + a.scorePercent, 0) / attempts.length) * 10
        ) / 10
      : 0;

  const chartData =
    attempts.length >= 2
      ? attempts.map((a, idx) => ({
          label: `آزمون ${idx + 1}`,
          taraz: a.taraz,
          percent: a.scorePercent,
        }))
      : [
          { label: "شروع", taraz: 5400, percent: 40 },
          ...attempts.map((a, idx) => ({
            label: `آزمون ${idx + 1}`,
            taraz: a.taraz,
            percent: a.scorePercent,
          })),
        ];

  const classExams = memberships.flatMap((m) =>
    m.classroom.exams.map((ex) => ({
      ...ex,
      classroomTitle: m.classroom.title,
      teacherName: m.classroom.teacher.fullName,
    }))
  );

  return (
    <div className="space-y-6">
      {/* Grounded Editorial Header Card with Subtle Handwritten Notebook Backdrop */}
      <div className="relative overflow-hidden rounded-2xl border border-paper-200 bg-white p-6">
        <NotebookBackdrop opacityClass="opacity-[0.13]" fade="left" />
        <div className="relative z-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <div className="text-xs font-semibold text-ink-600">
              {user.major?.name || "علوم تجربی"} • پایه {toPersianDigits(user.grade)}
            </div>
            <h1 className="mt-1 text-2xl font-black text-ink-950">
              میز کار {user.fullName}
            </h1>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              href="/dashboard/smart-exam"
              className="inline-flex items-center gap-1.5 rounded-xl bg-brand-600 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-brand-700"
            >
              <BrainCircuit className="h-4 w-4" />
              آزمون هوشمند جبرانی
            </Link>
            <Link
              href="/dashboard/exam-builder"
              className="inline-flex items-center gap-1.5 rounded-xl border border-paper-300 bg-white px-4 py-2.5 text-xs font-bold text-ink-800 transition hover:border-ink-950"
            >
              <SlidersHorizontal className="h-4 w-4" />
              آزمون‌ساز شخصی
            </Link>
          </div>
        </div>
      </div>

      {/* Ruled KPI Strip */}
      <div className="grid grid-cols-2 divide-y divide-paper-200 overflow-hidden rounded-2xl border border-paper-200 bg-white sm:divide-y-0 sm:divide-x sm:divide-x-reverse lg:grid-cols-4">
        <div className="p-5">
          <div className="text-xs font-medium text-ink-600">آخرین تراز ثبت‌شده</div>
          <div className="mt-1.5 text-2xl font-black text-brand-700 tabular-nums-fa">
            {toPersianDigits(latestTaraz.toLocaleString("en-US"))}
          </div>
          <div className="mt-1 text-[11px] text-ink-400">
            میانگین درصد: {toPersianDigits(avgPercent)}٪
          </div>
        </div>
        <div className="p-5">
          <div className="text-xs font-medium text-ink-600">آزمون‌های تکمیل‌شده</div>
          <div className="mt-1.5 text-2xl font-black text-ink-950 tabular-nums-fa">
            {toPersianDigits(attempts.length)}
          </div>
          <Link
            href="/dashboard/reports"
            className="mt-1 inline-block text-[11px] font-bold text-brand-600 hover:underline"
          >
            مشاهده کارنامه‌ها
          </Link>
        </div>
        <div className="p-5">
          <div className="text-xs font-medium text-ink-600">امتیاز باشگاه پیشرفت</div>
          <div className="mt-1.5 text-2xl font-black text-ink-950 tabular-nums-fa">
            {toPersianDigits(user.xpPoints)} XP
          </div>
          <Link
            href="/dashboard/club"
            className="mt-1 inline-block text-[11px] font-bold text-terracotta-600 hover:underline"
          >
            جایگاه در لیگ
          </Link>
        </div>
        <div className="p-5">
          <div className="text-xs font-medium text-ink-600">پیوستگی مطالعه</div>
          <div className="mt-1.5 text-2xl font-black text-ink-950 tabular-nums-fa">
            {toPersianDigits(user.streakDays)} روز
          </div>
          <div className="mt-1 text-[11px] text-ink-400">وضعیت: پیوسته و فعال</div>
        </div>
      </div>

      {/* Quick Shortcuts */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { href: "/dashboard/question-bank", title: "بانک تست آموزشی", icon: Database },
          { href: "/dashboard/exam-builder", title: "ساخت آزمون زمان‌دار", icon: SlidersHorizontal },
          { href: "/dashboard/smart-exam", title: "تمرین نقاط ضعف", icon: BrainCircuit },
          { href: "/dashboard/final-exams", title: "امتحان نهایی تشریحی", icon: FileText },
        ].map((q) => {
          const Icon = q.icon;
          return (
            <Link
              key={q.href}
              href={q.href}
              className="flex items-center gap-2.5 rounded-xl border border-paper-200 bg-white px-4 py-3.5 text-xs font-bold text-ink-800 transition hover:border-brand-600 hover:text-brand-700"
            >
              <Icon className="h-4 w-4 text-brand-600 shrink-0" />
              <span>{q.title}</span>
            </Link>
          );
        })}
      </div>

      {/* Main 2-Column Section */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-2xl border border-paper-200 bg-white p-6 lg:col-span-7">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-sm font-extrabold text-ink-950">روند تغییر تراز</h2>
              <p className="text-[11px] text-ink-600">مقایسه عملکرد در آزمون‌های اخیر</p>
            </div>
            <Link
              href="/dashboard/reports"
              className="inline-flex items-center gap-1 text-xs font-bold text-brand-600"
            >
              آرشیو کارنامه‌ها
              <ArrowLeft className="h-3.5 w-3.5" />
            </Link>
          </div>
          <TarazTrendChart data={chartData} />
        </div>

        <div className="rounded-2xl border border-paper-200 bg-white p-6 lg:col-span-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-sm font-extrabold text-ink-950">مباحث نیازمند مرور</h2>
            <Link
              href="/dashboard/smart-exam"
              className="text-xs font-bold text-terracotta-600 hover:underline"
            >
              ساخت آزمون جبرانی
            </Link>
          </div>

          {masteries.length === 0 ? (
            <p className="text-xs leading-6 text-ink-600">
              پس از حل چند تست، مباحث ضعیف شما به‌صورت خودکار اینجا فهرست می‌شوند.
            </p>
          ) : (
            <div className="space-y-3.5">
              {masteries.map((m) => (
                <div key={m.id} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <div className="truncate">
                      <span className="font-bold text-ink-950">{m.topic.title}</span>
                      <span className="mr-1.5 text-[11px] text-ink-400">
                        ({m.topic.subject.name})
                      </span>
                    </div>
                    <span
                      className={`font-bold tabular-nums-fa ${
                        m.masteryScore < 50
                          ? "text-[#B83232]"
                          : m.masteryScore < 75
                          ? "text-terracotta-600"
                          : "text-[#1E7A4C]"
                      }`}
                    >
                      {toPersianDigits(Math.round(m.masteryScore))}٪
                    </span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-paper-100">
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

      {/* Classrooms & Class Exams */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-2xl border border-paper-200 bg-white p-6 lg:col-span-7">
          <h2 className="text-sm font-extrabold text-ink-950">آزمون‌های کلاسی و هماهنگ</h2>
          {classExams.length === 0 ? (
            <p className="mt-3 text-xs text-ink-600">
              هنوز آزمون کلاسی ندارید. می‌توانید با کد کلاس دبیر عضو شوید.
            </p>
          ) : (
            <div className="mt-4 divide-y divide-paper-200 border-t border-paper-200">
              {classExams.map((ex) => (
                <div
                  key={ex.id}
                  className="flex flex-col justify-between gap-3 py-3.5 sm:flex-row sm:items-center"
                >
                  <div>
                    <div className="text-xs font-extrabold text-ink-950">{ex.title}</div>
                    <div className="mt-0.5 text-[11px] text-ink-600">
                      {ex.classroomTitle} • {ex.teacherName} •{" "}
                      {toPersianDigits(Math.round(ex.durationSec / 60))} دقیقه
                    </div>
                  </div>
                  <Link
                    href={`/dashboard/exam-builder?startExamId=${ex.id}`}
                    className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg bg-brand-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-brand-700"
                  >
                    <Play className="h-3.5 w-3.5" />
                    شروع آزمون
                  </Link>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-5">
          <JoinClassroomCard />
        </div>
      </div>
    </div>
  );
}
