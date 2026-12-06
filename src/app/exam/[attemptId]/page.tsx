import { redirect, notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { LiveExamClient } from "@/components/exam/LiveExamClient";

export const dynamic = "force-dynamic";

export default async function LiveExamPage({
  params,
}: {
  params: Promise<{ attemptId: string }>;
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/auth");

  const { attemptId } = await params;
  const attempt = await prisma.examAttempt.findUnique({
    where: { id: attemptId },
    include: {
      exam: {
        include: {
          questions: {
            orderBy: { orderIndex: "asc" },
            include: {
              question: { include: { topic: { include: { subject: true } } } },
            },
          },
        },
      },
      answers: true,
    },
  });

  if (!attempt || attempt.userId !== user.id) notFound();
  if (attempt.status === "SUBMITTED") {
    redirect(`/dashboard/reports/${attempt.id}`);
  }

  const questions = attempt.exam.questions.map((eq) => ({
    id: eq.question.id,
    orderIndex: eq.orderIndex,
    bookletName: eq.bookletName,
    subjectName: eq.question.topic.subject.name,
    topicTitle: eq.question.topic.title,
    sourceLabel: eq.question.sourceLabel,
    bodyMarkdown: eq.question.bodyMarkdown,
    options: JSON.parse(eq.question.optionsJson || "[]") as string[],
  }));

  const initialAnswers: Record<
    string,
    { selectedOption: number | null; isDoubtful: boolean; timeSpentSec: number }
  > = {};
  for (const ans of attempt.answers) {
    initialAnswers[ans.questionId] = {
      selectedOption: ans.selectedOption,
      isDoubtful: ans.isDoubtful,
      timeSpentSec: ans.timeSpentSec,
    };
  }

  const pdfAnswerKey = JSON.parse(attempt.exam.answerKeyJson || "[]") as number[];

  return (
    <LiveExamClient
      attemptId={attempt.id}
      examTitle={attempt.exam.title}
      mode={attempt.exam.mode}
      durationSec={attempt.exam.durationSec}
      startedAtIso={attempt.startedAt.toISOString()}
      negativeMarking={attempt.exam.negativeMarking}
      pdfQuestionUrl={attempt.exam.pdfQuestionUrl}
      pdfQuestionCount={pdfAnswerKey.length}
      questions={questions}
      initialAnswers={initialAnswers}
    />
  );
}
