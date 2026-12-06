import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: "لطفاً وارد شوید" }, { status: 401 });

    const body = await req.json();
    const {
      mode = "CUSTOM",
      title,
      description = "",
      subjectIds = [],
      topicIds = [],
      difficultyMin = 1,
      difficultyMax = 5,
      sourceType = "",
      questionCount = 8,
      durationMinutes = 15,
      negativeMarking = true,
      classroomId = null,
      pdfQuestionUrl = null,
      pdfAnswerUrl = null,
      answerKey = [],
      startNow = true,
      targetStudentId = null,
    } = body;

    let selectedQuestions: Array<{ id: string }> = [];

    if (mode === "PDF_BASED") {
      // Teacher uploads/links a PDF exam with an answer key (no DB MCQ questions required)
      const exam = await prisma.exam.create({
        data: {
          creatorId: user.id,
          classroomId: classroomId || null,
          mode: "PDF_BASED",
          title: title || "آزمون دفترچه‌ای PDF",
          description,
          durationSec: Math.max(300, Number(durationMinutes) * 60),
          negativeMarking: Boolean(negativeMarking),
          pdfQuestionUrl: pdfQuestionUrl || "/sample-exam.pdf",
          pdfAnswerUrl: pdfAnswerUrl || null,
          answerKeyJson: JSON.stringify(answerKey),
          isPublished: true,
        },
      });
      return NextResponse.json({ ok: true, exam });
    }

    if (mode === "SMART_ADAPTIVE") {
      const targetUserId = targetStudentId || user.id;
      const masteries = await prisma.userTopicMastery.findMany({
        where: { userId: targetUserId },
        orderBy: { masteryScore: "asc" },
      });

      const weakTopicIds = masteries
        .filter((m) => m.masteryScore < 70)
        .map((m) => m.topicId);

      // First grab questions from weak topics, then fill from general pool
      if (weakTopicIds.length > 0) {
        const weakQs = await prisma.question.findMany({
          where: {
            status: "PUBLISHED",
            type: "MCQ",
            topicId: { in: weakTopicIds },
          },
          select: { id: true, difficulty: true },
          take: Number(questionCount),
        });
        selectedQuestions.push(...weakQs);
      }

      if (selectedQuestions.length < Number(questionCount)) {
        const needed = Number(questionCount) - selectedQuestions.length;
        const excludeIds = selectedQuestions.map((q) => q.id);
        const extra = await prisma.question.findMany({
          where: {
            status: "PUBLISHED",
            type: "MCQ",
            id: { notIn: excludeIds },
            ...(subjectIds.length > 0 ? { topic: { subjectId: { in: subjectIds } } } : {}),
          },
          select: { id: true },
          take: needed,
        });
        selectedQuestions.push(...extra);
      }
    } else {
      const where: Record<string, unknown> = {
        status: "PUBLISHED",
        type: "MCQ",
        difficulty: { gte: Number(difficultyMin), lte: Number(difficultyMax) },
      };
      if (topicIds.length > 0) {
        where.topicId = { in: topicIds };
      } else if (subjectIds.length > 0) {
        where.topic = { subjectId: { in: subjectIds } };
      }
      if (sourceType) where.sourceType = sourceType;

      const pool = await prisma.question.findMany({
        where,
        select: { id: true },
      });

      // Shuffle pool
      const shuffled = [...pool].sort(() => Math.random() - 0.5);
      selectedQuestions = shuffled.slice(0, Math.min(Number(questionCount), shuffled.length));

      // Fallback if strict filter returned 0
      if (selectedQuestions.length === 0) {
        const fallback = await prisma.question.findMany({
          where: { status: "PUBLISHED", type: "MCQ" },
          select: { id: true },
          take: Math.min(Number(questionCount), 10),
        });
        selectedQuestions = fallback;
      }
    }

    if (selectedQuestions.length === 0) {
      return NextResponse.json(
        { error: "هیچ سوالی در بانک برای ساخت آزمون یافت نشد." },
        { status: 400 }
      );
    }

    const exam = await prisma.exam.create({
      data: {
        creatorId: user.id,
        classroomId: classroomId || null,
        mode,
        title:
          title ||
          (mode === "SMART_ADAPTIVE"
            ? "آزمون هوشمند جبرانی مباحث ضعیف"
            : "آزمون شخصی‌سازی‌شده"),
        description,
        durationSec: Math.max(120, Number(durationMinutes) * 60),
        negativeMarking: Boolean(negativeMarking),
        isPublished: true,
        questions: {
          create: selectedQuestions.map((q, idx) => ({
            questionId: q.id,
            orderIndex: idx + 1,
            bookletName: "دفترچه اختصاصی",
          })),
        },
      },
    });

    if (startNow) {
      const attempt = await prisma.examAttempt.create({
        data: {
          examId: exam.id,
          userId: user.id,
          status: "IN_PROGRESS",
          totalQuestions: selectedQuestions.length,
        },
      });
      return NextResponse.json({ ok: true, exam, attemptId: attempt.id });
    }

    return NextResponse.json({ ok: true, exam });
  } catch (error) {
    console.error("POST /api/exams error:", error);
    return NextResponse.json({ error: "خطا در ساخت آزمون" }, { status: 500 });
  }
}
