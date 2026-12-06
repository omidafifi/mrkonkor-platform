import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: "لطفاً وارد شوید" }, { status: 401 });

    const { questionId, selectedOption } = await req.json();
    const question = await prisma.question.findUnique({ where: { id: questionId } });
    if (!question) {
      return NextResponse.json({ error: "سوال یافت نشد" }, { status: 404 });
    }

    const isCorrect = Number(selectedOption) === question.correctOption;

    // Update topic mastery
    const existing = await prisma.userTopicMastery.findUnique({
      where: { userId_topicId: { userId: user.id, topicId: question.topicId } },
    });

    const totalAnswered = (existing?.totalAnswered ?? 0) + 1;
    const correctCount = (existing?.correctCount ?? 0) + (isCorrect ? 1 : 0);
    const masteryScore = Math.round((correctCount / totalAnswered) * 100);

    await prisma.$transaction([
      prisma.userTopicMastery.upsert({
        where: { userId_topicId: { userId: user.id, topicId: question.topicId } },
        update: { totalAnswered, correctCount, masteryScore },
        create: {
          userId: user.id,
          topicId: question.topicId,
          totalAnswered,
          correctCount,
          masteryScore,
        },
      }),
      prisma.question.update({
        where: { id: question.id },
        data: {
          statsAttempts: { increment: 1 },
          statsCorrect: isCorrect ? { increment: 1 } : undefined,
        },
      }),
      prisma.user.update({
        where: { id: user.id },
        data: { xpPoints: { increment: isCorrect ? 10 : 3 } },
      }),
    ]);

    return NextResponse.json({
      ok: true,
      isCorrect,
      correctOption: question.correctOption,
      masteryScore,
      xpEarned: isCorrect ? 10 : 3,
    });
  } catch (error) {
    console.error("practice-answer error:", error);
    return NextResponse.json({ error: "خطا در ثبت پاسخ" }, { status: 500 });
  }
}
