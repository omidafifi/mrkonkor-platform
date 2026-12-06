import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { TeacherPanelClient } from "@/components/panel/TeacherPanelClient";

export const dynamic = "force-dynamic";

export default async function TeacherPanelPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/auth");

  const classrooms = await prisma.classroom.findMany({
    where: user.role === "ADMIN" ? {} : { teacherId: user.id },
    include: {
      major: true,
      members: {
        include: {
          student: {
            include: {
              attempts: {
                where: { status: "SUBMITTED" },
                orderBy: { submittedAt: "desc" },
                take: 1,
              },
            },
          },
        },
      },
      exams: {
        include: { _count: { select: { attempts: true } } },
        orderBy: { createdAt: "desc" },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  const formatted = classrooms.map((c) => ({
    id: c.id,
    title: c.title,
    code: c.code,
    description: c.description,
    grade: c.grade,
    majorName: c.major?.name || "علوم تجربی",
    strategicPlan: JSON.parse(c.strategicPlanJson || "[]"),
    members: c.members.map((m) => ({
      studentId: m.student.id,
      fullName: m.student.fullName,
      phone: m.student.phone,
      xpPoints: m.student.xpPoints,
      streakDays: m.student.streakDays,
      latestTaraz: m.student.attempts[0]?.taraz ?? null,
      latestPercent: m.student.attempts[0]?.scorePercent ?? null,
    })),
    exams: c.exams.map((ex) => ({
      id: ex.id,
      title: ex.title,
      mode: ex.mode,
      durationSec: ex.durationSec,
      attemptCount: ex._count.attempts,
    })),
  }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-black text-slate-900">پنل مدیریت دبیر، مشاور و مدرسه</h1>
        <p className="mt-1 text-xs text-slate-500">
          کلاس‌ها را مدیریت کنید، آزمون هماهنگ یا PDF برگزار کنید و از مباحث ضعیف هر دانش‌آموز آزمون اختصاصی بسازید.
        </p>
      </div>
      <TeacherPanelClient classrooms={formatted} />
    </div>
  );
}
