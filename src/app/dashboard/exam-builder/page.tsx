import { Suspense } from "react";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { ExamBuilderClient } from "@/components/dashboard/ExamBuilderClient";

export const dynamic = "force-dynamic";

export default async function ExamBuilderPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/auth");

  const subjects = await prisma.subject.findMany({
    include: {
      major: true,
      topics: {
        include: {
          _count: { select: { questions: { where: { type: "MCQ", status: "PUBLISHED" } } } },
        },
        orderBy: { orderIndex: "asc" },
      },
    },
    orderBy: { grade: "desc" },
  });

  const formatted = subjects.map((s) => ({
    id: s.id,
    name: s.name,
    grade: s.grade,
    majorName: s.major.name,
    questionCount: s.topics.reduce((acc, t) => acc + t._count.questions, 0),
    topics: s.topics.map((t) => ({
      id: t.id,
      title: t.title,
      questionCount: t._count.questions,
    })),
  }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-black text-slate-900">آزمون‌ساز شخصی‌سازی‌شده</h1>
        <p className="mt-1 text-xs text-slate-500">
          دروس، مباحث، سطح سختی و زمان را انتخاب کنید تا دقیقاً مطابق بودجه‌بندی آزمون آزمایشی خودتان تمرین کنید.
        </p>
      </div>
      <Suspense fallback={<div className="text-xs text-slate-500">در حال بارگذاری...</div>}>
        <ExamBuilderClient subjects={formatted} />
      </Suspense>
    </div>
  );
}
