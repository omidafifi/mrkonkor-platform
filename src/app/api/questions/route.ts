import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

export async function GET(req: Request) {
  try {
    const user = await getCurrentUser();
    const { searchParams } = new URL(req.url);
    const subjectId = searchParams.get("subjectId") || undefined;
    const topicId = searchParams.get("topicId") || undefined;
    const difficulty = searchParams.get("difficulty")
      ? Number(searchParams.get("difficulty"))
      : undefined;
    const sourceType = searchParams.get("sourceType") || undefined;
    const type = searchParams.get("type") || undefined;
    const bookmarkedOnly = searchParams.get("bookmarked") === "true";
    const search = searchParams.get("q")?.trim() || undefined;

    const where: Record<string, unknown> = {
      status: "PUBLISHED",
    };

    if (topicId) where.topicId = topicId;
    if (subjectId) where.topic = { subjectId };
    if (difficulty) where.difficulty = difficulty;
    if (sourceType) where.sourceType = sourceType;
    if (type) where.type = type;
    if (search) {
      where.OR = [
        { bodyMarkdown: { contains: search } },
        { sourceLabel: { contains: search } },
      ];
    }
    if (bookmarkedOnly && user) {
      where.bookmarks = { some: { userId: user.id } };
    }

    const questions = await prisma.question.findMany({
      where,
      include: {
        topic: { include: { subject: { include: { major: true } } } },
        bookmarks: user ? { where: { userId: user.id } } : false,
      },
      orderBy: [{ createdAt: "desc" }],
      take: 100,
    });

    const formatted = questions.map((q) => {
      const bm = Array.isArray(q.bookmarks) ? q.bookmarks[0] : undefined;
      return {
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
        rubricScore: q.rubricScore,
        avgTimeSec: q.avgTimeSec,
        isBookmarked: Boolean(bm),
        note: bm?.note || "",
      };
    });

    return NextResponse.json({ questions: formatted });
  } catch (error) {
    console.error("GET /api/questions error:", error);
    return NextResponse.json({ error: "خطا در دریافت سوالات" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user || !["ADMIN", "TEACHER"].includes(user.role)) {
      return NextResponse.json({ error: "دسترسی غیرمجاز" }, { status: 403 });
    }

    const body = await req.json();
    const {
      topicId,
      type = "MCQ",
      difficulty = 3,
      sourceType = "AUTHORED",
      sourceYear = 1404,
      sourceLabel = "تألیفی آقای کنکور ۱۴۰۴",
      bodyMarkdown,
      options = [],
      correctOption = 0,
      solutionMarkdown,
      rubricScore = 1.0,
      avgTimeSec = 65,
    } = body;

    if (!topicId || !bodyMarkdown || !solutionMarkdown) {
      return NextResponse.json(
        { error: "مبحث، متن سوال و پاسخ تشریحی الزامی است." },
        { status: 400 }
      );
    }

    const created = await prisma.question.create({
      data: {
        topicId,
        type,
        difficulty: Number(difficulty),
        sourceType,
        sourceYear: Number(sourceYear),
        sourceLabel,
        bodyMarkdown,
        optionsJson: JSON.stringify(options),
        correctOption: Number(correctOption),
        solutionMarkdown,
        rubricScore: Number(rubricScore) || 1.0,
        avgTimeSec: Number(avgTimeSec) || 65,
        status: "PUBLISHED",
      },
    });

    return NextResponse.json({ ok: true, question: created }, { status: 201 });
  } catch (error) {
    console.error("POST /api/questions error:", error);
    return NextResponse.json({ error: "خطا در ثبت سوال" }, { status: 500 });
  }
}
