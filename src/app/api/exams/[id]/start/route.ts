import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

export async function POST(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: "لطفاً وارد شوید" }, { status: 401 });

    const { id } = await params;
    const exam = await prisma.exam.findUnique({
      where: { id },
      include: { questions: true },
    });

    if (!exam) {
      return NextResponse.json({ error: "آزمون یافت نشد" }, { status: 404 });
    }

    const existingOpen = await prisma.examAttempt.findFirst({
      where: { examId: exam.id, userId: user.id, status: "IN_PROGRESS" },
    });

    if (existingOpen) {
      return NextResponse.json({ ok: true, attemptId: existingOpen.id });
    }

    const totalQuestions =
      exam.mode === "PDF_BASED"
        ? (JSON.parse(exam.answerKeyJson || "[]") as number[]).length
        : exam.questions.length;

    const attempt = await prisma.examAttempt.create({
      data: {
        examId: exam.id,
        userId: user.id,
        status: "IN_PROGRESS",
        totalQuestions,
      },
    });

    return NextResponse.json({ ok: true, attemptId: attempt.id });
  } catch (error) {
    console.error("start exam error:", error);
    return NextResponse.json({ error: "خطا در شروع آزمون" }, { status: 500 });
  }
}
