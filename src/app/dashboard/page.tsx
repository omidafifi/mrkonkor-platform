import Link from "next/link";
import { redirect } from "next/navigation";
import {
  BrainCircuit,
  SlidersHorizontal,
  Database,
  FileText,
  Trophy,
  Flame,
  TrendingUp,
  AlertTriangle,
  PlayCircle,
  ArrowLeft,
} from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { toPersianDigits } from "@/lib/utils";
import { TarazTrendChart, JoinClassroomCard } from "@/components/dashboard/OverviewCharts";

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
      {/* Header Banner */}
      <div className="rounded-3xl bg-gradient-to-l from-brand-700 via-brand-600 to-indigo-600 p-6 text-white shadow-lg shadow-brand-600/20 sm:p-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-xl font-black sm:text-2xl">
              سلام {user.fullName} عزیز! آماده‌ای امروز ترازت رو بالا ببری؟
            </h1>
            <p className="mt-1.5 text-xs text-brand-100 sm:text-sm">
              {user.major?.name || "علوم تجربی"} • پایه {toPersianDigits(user.grade)} • وضعیت اشتراک:{" "}
              <strong className="text-white">
                {user.planType === "FREE_TRIAL" ? "تست رایگان ۲۴ ساعته" : "اشتراک فعال"}
              </strong>
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <Link
              href="/dashboard/smart-exam"
              className="inline-flex items-center gap-2 rounded-2xl bg-white px-4 py-2.5 text-xs font-extrabold text-brand-700 shadow-sm hover:bg-brand-50"
            >
              <BrainCircuit className="h-4 w-4" />
              شروع آزمون هوشمند
            </Link>
            <Link
              href="/dashboard/exam-builder"
              className="inline-flex items-center gap-2 rounded-2xl bg-white/15 px-4 py-2.5 text-xs font-bold text-white backdrop-blur hover:bg-white/25"
            >
              <SlidersHorizontal className="h-4 w-4" />
              آزمون‌ساز شخصی
            </Link>
          </div>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>آخرین تراز</span>
            <TrendingUp className="h-4 w-4 text-brand-600" />
          </div>
          <div className="mt-2 text-2xl font-black text-slate-900">
            {toPersianDigits(latestTaraz.toLocaleString("en-US"))}
          </div>
          <div className="mt-1 text-[11px] font-medium text-emerald-600">
            میانگین درصد: {toPersianDigits(avgPercent)}٪
          </div>
        </div>

        <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>تعداد آزمون‌ها</span>
            <FileText className="h-4 w-4 text-indigo-600" />
          </div>
          <div className="mt-2 text-2xl font-black text-slate-900">
            {toPersianDigits(attempts.length)}
          </div>
          <Link
            href="/dashboard/reports"
            className="mt-1 inline-block text-[11px] font-semibold text-brand-600 hover:underline"
          >
            مشاهده همه کارنامه‌ها
          </Link>
        </div>

        <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>امتیاز باشگاه پیشرفت</span>
            <Trophy className="h-4 w-4 text-amber-500" />
          </div>
          <div className="mt-2 text-2xl font-black text-slate-900">
            {toPersianDigits(user.xpPoints)} XP
          </div>
          <Link
            href="/dashboard/club"
            className="mt-1 inline-block text-[11px] font-semibold text-amber-600 hover:underline"
          >
            رتبه در لیگ هفتگی
          </Link>
        </div>

        <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>استریک مطالعه پیوسته</span>
            <Flame className="h-4 w-4 text-orange-500" />
          </div>
          <div className="mt-2 text-2xl font-black text-slate-900">
            {toPersianDigits(user.streakDays)} روز
          </div>
          <div className="mt-1 text-[11px] text-slate-500">عالی! پیوستگی را حفظ کن</div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { href: "/dashboard/question-bank", title: "بانک تست آموزشی", icon: Database, color: "text-brand-600 bg-brand-50" },
          { href: "/dashboard/exam-builder", title: "ساخت آزمون دلخواه", icon: SlidersHorizontal, color: "text-indigo-600 bg-indigo-50" },
          { href: "/dashboard/smart-exam", title: "آزمون جبرانی هوشمند", icon: BrainCircuit, color: "text-violet-600 bg-violet-50" },
          { href: "/dashboard/final-exams", title: "تمرین امتحان نهایی", icon: FileText, color: "text-emerald-600 bg-emerald-50" },
        ].map((q) => {
          const Icon = q.icon;
          return (
            <Link
              key={q.href}
              href={q.href}
              className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 transition hover:border-brand-300 hover:shadow-md"
            >
              <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${q.color}`}>
                <Icon className="h-5 w-5" />
              </div>
              <span className="text-xs font-bold text-slate-800">{q.title}</span>
            </Link>
          );
        })}
      </div>

      {/* Main 2-Column Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Taraz Chart */}
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-7">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-base font-extrabold text-slate-900">نمودار روند رشد تراز</h2>
              <p className="text-xs text-slate-500">بر اساس آزمون‌های ثبت‌شده شما در سامانه</p>
            </div>
            <Link
              href="/dashboard/reports"
              className="inline-flex items-center gap-1 text-xs font-bold text-brand-600"
            >
              کارنامه کامل
              <ArrowLeft className="h-3.5 w-3.5" />
            </Link>
          </div>
          <TarazTrendChart data={chartData} />
        </div>

        {/* Weak Topics Spotlight */}
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-5">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-amber-500" />
              <h2 className="text-base font-extrabold text-slate-900">مباحث نیازمند تمرین بیشتر</h2>
            </div>
            <Link
              href="/dashboard/smart-exam"
              className="text-xs font-bold text-brand-600 hover:underline"
            >
              آزمون جبرانی
            </Link>
          </div>

          {masteries.length === 0 ? (
            <p className="text-xs leading-6 text-slate-500">
              با حل چند تست در بانک سوال یا آزمون‌ساز، سیستم به‌طور خودکار مباحث ضعیف شما را شناسایی می‌کند.
            </p>
          ) : (
            <div className="space-y-3">
              {masteries.map((m) => (
                <div key={m.id} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <div>
                      <span className="font-bold text-slate-800">{m.topic.title}</span>
                      <span className="mr-1.5 text-[11px] text-slate-400">
                        ({m.topic.subject.name})
                      </span>
                    </div>
                    <span
                      className={`font-bold ${
                        m.masteryScore < 50
                          ? "text-rose-600"
                          : m.masteryScore < 75
                          ? "text-amber-600"
                          : "text-emerald-600"
                      }`}
                    >
                      {toPersianDigits(Math.round(m.masteryScore))}٪ تسلط
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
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

      {/* Classrooms & Assigned Exams */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-7">
          <h2 className="text-base font-extrabold text-slate-900">آزمون‌های کلاسی و هماهنگ شما</h2>
          {classExams.length === 0 ? (
            <p className="mt-3 text-xs text-slate-500">
              هنوز آزمون کلاسی فعالی ندارید. می‌توانید با کد کلاس دبیر عضو شوید.
            </p>
          ) : (
            <div className="mt-4 space-y-3">
              {classExams.map((ex) => (
                <div
                  key={ex.id}
                  className="flex flex-col justify-between gap-3 rounded-2xl border border-slate-100 bg-slate-50 p-4 sm:flex-row sm:items-center"
                >
                  <div>
                    <div className="text-sm font-bold text-slate-900">{ex.title}</div>
                    <div className="mt-0.5 text-xs text-slate-500">
                      {ex.classroomTitle} • {ex.teacherName} • مدت:{" "}
                      {toPersianDigits(Math.round(ex.durationSec / 60))} دقیقه
                    </div>
                  </div>
                  <StartExamButton examId={ex.id} />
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

function StartExamButton({ examId }: { examId: string }) {
  return (
    <Link
      href={`/dashboard/exam-builder?startExamId=${examId}`}
      className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-brand-600 px-4 py-2 text-xs font-bold text-white hover:bg-brand-700"
    >
      <PlayCircle className="h-4 w-4" />
      شرکت در آزمون
    </Link>
  );
}
