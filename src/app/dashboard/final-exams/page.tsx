import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { FinalExamsClient } from "@/components/dashboard/FinalExamsClient";

export const dynamic = "force-dynamic";

export default async function FinalExamsPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/auth");

  const descriptiveQuestions = await prisma.question.findMany({
    where: { type: "DESCRIPTIVE", status: "PUBLISHED" },
    include: { topic: { include: { subject: true } } },
    orderBy: { createdAt: "desc" },
  });

  const formatted = descriptiveQuestions.map((q) => ({
    id: q.id,
    subjectName: q.topic.subject.name,
    topicTitle: q.topic.title,
    sourceLabel: q.sourceLabel,
    bodyMarkdown: q.bodyMarkdown,
    solutionMarkdown: q.solutionMarkdown,
    rubricScore: q.rubricScore,
  }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-black text-slate-900">تمرین تشریحی امتحان نهایی</h1>
        <p className="mt-1 text-xs text-slate-500">
          سوالات منتخب امتحانات نهایی دوازدهم با ریزبارم رسمی برای کسب حداکثر تراز سوابق تحصیلی.
        </p>
      </div>
      <FinalExamsClient questions={formatted} />
    </div>
  );
}
