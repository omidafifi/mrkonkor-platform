import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { SmartExamClient } from "@/components/dashboard/SmartExamClient";

export const dynamic = "force-dynamic";

export default async function SmartExamPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/auth");

  const masteries = await prisma.userTopicMastery.findMany({
    where: { userId: user.id },
    include: { topic: { include: { subject: true } } },
    orderBy: { masteryScore: "asc" },
  });

  const formatted = masteries.map((m) => ({
    topicId: m.topicId,
    topicTitle: m.topic.title,
    subjectName: m.topic.subject.name,
    masteryScore: m.masteryScore,
    totalAnswered: m.totalAnswered,
  }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-black text-slate-900">آزمون هوشمند (تطبیقی و جبرانی)</h1>
        <p className="mt-1 text-xs text-slate-500">
          سیستم هوشمند بر اساس سوابق پاسخ‌گویی شما، دقیقاً روی مباحثی تمرکز می‌کند که بیشترین رشد تراز را برایتان بسازند.
        </p>
      </div>
      <SmartExamClient masteries={formatted} />
    </div>
  );
}
