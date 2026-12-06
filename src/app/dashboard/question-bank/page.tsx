import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { QuestionBankClient } from "@/components/dashboard/QuestionBankClient";

export const dynamic = "force-dynamic";

export default async function QuestionBankPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/auth");

  const [questions, subjects] = await Promise.all([
    prisma.question.findMany({
      where: { status: "PUBLISHED", type: "MCQ" },
      include: {
        topic: { include: { subject: { include: { major: true } } } },
        bookmarks: { where: { userId: user.id } },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.subject.findMany({
      include: { major: true, topics: { orderBy: { orderIndex: "asc" } } },
      orderBy: { grade: "desc" },
    }),
  ]);

  const initialQuestions = questions.map((q) => ({
    id: q.id,
    topicId: q.topicId,
    topicTitle: q.topic.title,
    chapterTitle: q.topic.chapterTitle,
    subjectId: q.topic.subject.id,
    subjectName: q.topic.subject.name,
    majorName: q.topic.subject.major.name,
    grade: q.topic.subject.grade,
    type: q.type,
    difficulty: q.difficulty,
    sourceType: q.sourceType,
    sourceYear: q.sourceYear,
    sourceLabel: q.sourceLabel,
    bodyMarkdown: q.bodyMarkdown,
    options: JSON.parse(q.optionsJson || "[]") as string[],
    correctOption: q.correctOption,
    solutionMarkdown: q.solutionMarkdown,
    avgTimeSec: q.avgTimeSec,
    isBookmarked: q.bookmarks.length > 0,
    note: q.bookmarks[0]?.note || "",
  }));

  const subjectFilters = subjects.map((s) => ({
    id: s.id,
    name: s.name,
    grade: s.grade,
    majorName: s.major.name,
    topics: s.topics.map((t) => ({ id: t.id, title: t.title })),
  }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-black text-slate-900">بانک سوال و تست آموزشی</h1>
        <p className="mt-1 text-xs text-slate-500">
          تست‌های کنکور سراسری و تألیفی با پاسخ‌نامه تشریحی و فرمول‌های علمی؛ با هر پاسخ سطح تسلط مبحثی شما به‌روز می‌شود.
        </p>
      </div>
      <QuestionBankClient initialQuestions={initialQuestions} subjects={subjectFilters} />
    </div>
  );
}
