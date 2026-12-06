import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import {
  computeAttemptAnalytics,
  computeCohortTaraz,
  calculateKonkoorPercent,
  estimateTaraz,
} from "@/lib/exam-engine";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "لطفاً وارد شوید" }, { status: 401 });

  const { id } = await params;
  const attempt = await prisma.examAttempt.findUnique({
    where: { id },
    include: {
      exam: {
        include: {
          questions: {
            orderBy: { orderIndex: "asc" },
            include: {
              question: {
                include: { topic: { include: { subject: true } } },
              },
            },
          },
        },
      },
      answers: true,
    },
  });

  if (!attempt || (attempt.userId !== user.id && user.role !== "ADMIN")) {
    return NextResponse.json({ error: "آزمون یافت نشد" }, { status: 404 });
  }

  return NextResponse.json({ attempt });
}

// Autosave a single answer during exam
export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: "لطفاً وارد شوید" }, { status: 401 });

    const { id } = await params;
    const attempt = await prisma.examAttempt.findUnique({ where: { id } });
    if (!attempt || attempt.userId !== user.id || attempt.status !== "IN_PROGRESS") {
      return NextResponse.json({ error: "امکان ویرایش این آزمون وجود ندارد" }, { status: 400 });
    }

    const { questionId, selectedOption, isDoubtful, timeSpentSec } = await req.json();

    await prisma.attemptAnswer.upsert({
      where: { attemptId_questionId: { attemptId: id, questionId } },
      update: {
        selectedOption: selectedOption === null ? null : Number(selectedOption),
        isDoubtful: Boolean(isDoubtful),
        timeSpentSec: Number(timeSpentSec) || 0,
      },
      create: {
        attemptId: id,
        questionId,
        selectedOption: selectedOption === null ? null : Number(selectedOption),
        isDoubtful: Boolean(isDoubtful),
        timeSpentSec: Number(timeSpentSec) || 0,
      },
    });

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("PATCH attempt error:", error);
    return NextResponse.json({ error: "خطا در ذخیره پاسخ" }, { status: 500 });
  }
}

// Submit & Grade Exam
export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: "لطفاً وارد شوید" }, { status: 401 });

    const { id } = await params;
    const body = await req.json().catch(() => ({}));
    const clientAnswers: Array<{
      questionId: string;
      selectedOption: number | null;
      isDoubtful: boolean;
      timeSpentSec: number;
    }> = Array.isArray(body.answers) ? body.answers : [];

    const attempt = await prisma.examAttempt.findUnique({
      where: { id },
      include: {
        exam: {
          include: {
            questions: {
              orderBy: { orderIndex: "asc" },
              include: {
                question: {
                  include: { topic: { include: { subject: true } } },
                },
              },
            },
          },
        },
        answers: true,
      },
    });

    if (!attempt || attempt.userId !== user.id) {
      return NextResponse.json({ error: "آزمون یافت نشد" }, { status: 404 });
    }

    // Handle PDF_BASED exam grading via answerKeyJson
    if (attempt.exam.mode === "PDF_BASED") {
      const answerKey: number[] = JSON.parse(attempt.exam.answerKeyJson || "[]");
      const pdfSelections: Record<string, number | null> = body.pdfSelections || {};
      let correct = 0;
      let wrong = 0;
      let blank = 0;
      answerKey.forEach((correctOpt, idx) => {
        const picked = pdfSelections[String(idx)];
        if (picked === null || picked === undefined) blank++;
        else if (Number(picked) === Number(correctOpt)) correct++;
        else wrong++;
      });
      const scorePercent = calculateKonkoorPercent(
        correct,
        wrong,
        answerKey.length,
        attempt.exam.negativeMarking
      );
      const taraz = estimateTaraz(scorePercent, 3);

      const updated = await prisma.examAttempt.update({
        where: { id },
        data: {
          status: "SUBMITTED",
          submittedAt: new Date(),
          scorePercent,
          taraz,
          totalQuestions: answerKey.length,
          correctCount: correct,
          wrongCount: wrong,
          blankCount: blank,
          analyticsJson: JSON.stringify({
            pdfSelections,
            answerKey,
            subjects: [],
            weakTopics: [],
            avgTimeSec: 60,
          }),
        },
      });

      await prisma.user.update({
        where: { id: user.id },
        data: { xpPoints: { increment: 40 + correct * 5 } },
      });

      return NextResponse.json({ ok: true, attempt: updated });
    }

    // Merge saved DB answers with final payload from client
    const answerMap = new Map<
      string,
      { selectedOption: number | null; isDoubtful: boolean; timeSpentSec: number }
    >();
    for (const a of attempt.answers) {
      answerMap.set(a.questionId, {
        selectedOption: a.selectedOption,
        isDoubtful: a.isDoubtful,
        timeSpentSec: a.timeSpentSec,
      });
    }
    for (const ca of clientAnswers) {
      answerMap.set(ca.questionId, {
        selectedOption: ca.selectedOption,
        isDoubtful: Boolean(ca.isDoubtful),
        timeSpentSec: Number(ca.timeSpentSec) || 0,
      });
    }

    const statInputs = attempt.exam.questions.map((eq) => {
      const q = eq.question;
      const ans = answerMap.get(q.id);
      return {
        questionId: q.id,
        subjectId: q.topic.subject.id,
        subjectName: q.topic.subject.name,
        topicId: q.topic.id,
        topicTitle: q.topic.title,
        difficulty: q.difficulty,
        selectedOption: ans?.selectedOption ?? null,
        correctOption: q.correctOption,
        isDoubtful: ans?.isDoubtful ?? false,
        timeSpentSec: ans?.timeSpentSec ?? 0,
      };
    });

    const analytics = computeAttemptAnalytics(
      statInputs,
      attempt.exam.negativeMarking
    );

    // Save all final AttemptAnswers & update topic mastery
    for (const item of statInputs) {
      const isBlank = item.selectedOption === null;
      const isCorrect = !isBlank && item.selectedOption === item.correctOption;

      await prisma.attemptAnswer.upsert({
        where: { attemptId_questionId: { attemptId: id, questionId: item.questionId } },
        update: {
          selectedOption: item.selectedOption,
          isCorrect: isBlank ? null : isCorrect,
          isDoubtful: item.isDoubtful,
          timeSpentSec: item.timeSpentSec,
        },
        create: {
          attemptId: id,
          questionId: item.questionId,
          selectedOption: item.selectedOption,
          isCorrect: isBlank ? null : isCorrect,
          isDoubtful: item.isDoubtful,
          timeSpentSec: item.timeSpentSec,
        },
      });

      if (!isBlank) {
        const existingMastery = await prisma.userTopicMastery.findUnique({
          where: { userId_topicId: { userId: user.id, topicId: item.topicId } },
        });
        const totalAnswered = (existingMastery?.totalAnswered ?? 0) + 1;
        const correctCount = (existingMastery?.correctCount ?? 0) + (isCorrect ? 1 : 0);
        const masteryScore = Math.round((correctCount / totalAnswered) * 100);
        await prisma.userTopicMastery.upsert({
          where: { userId_topicId: { userId: user.id, topicId: item.topicId } },
          update: { totalAnswered, correctCount, masteryScore },
          create: {
            userId: user.id,
            topicId: item.topicId,
            totalAnswered,
            correctCount,
            masteryScore,
          },
        });
      }
    }

    // Compute Cohort Taraz & Rank if other attempts exist on this exam
    const peerAttempts = await prisma.examAttempt.findMany({
      where: { examId: attempt.examId, status: "SUBMITTED", id: { not: id } },
      select: { id: true, scorePercent: true },
    });

    const allScores = [...peerAttempts.map((p) => p.scorePercent), analytics.scorePercent];
    const finalTaraz =
      peerAttempts.length > 0
        ? computeCohortTaraz(analytics.scorePercent, allScores)
        : analytics.taraz;
    const rank =
      allScores.filter((s) => s > analytics.scorePercent).length + 1;

    const updated = await prisma.examAttempt.update({
      where: { id },
      data: {
        status: "SUBMITTED",
        submittedAt: new Date(),
        scorePercent: analytics.scorePercent,
        taraz: finalTaraz,
        rank,
        totalQuestions: analytics.totalQuestions,
        correctCount: analytics.correctCount,
        wrongCount: analytics.wrongCount,
        blankCount: analytics.blankCount,
        doubtfulCount: analytics.doubtfulCount,
        analyticsJson: JSON.stringify(analytics),
      },
    });

    await prisma.user.update({
      where: { id: user.id },
      data: {
        xpPoints: { increment: 50 + analytics.correctCount * 8 },
      },
    });

    return NextResponse.json({ ok: true, attempt: updated });
  } catch (error) {
    console.error("POST submit attempt error:", error);
    return NextResponse.json({ error: "خطا در ثبت و تصحیح آزمون" }, { status: 500 });
  }
}
