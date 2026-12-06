import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: "لطفاً وارد شوید" }, { status: 401 });

    const { questionId, note, remove } = await req.json();
    if (!questionId) {
      return NextResponse.json({ error: "شناسه سوال الزامی است" }, { status: 400 });
    }

    if (remove) {
      await prisma.questionBookmark.deleteMany({
        where: { userId: user.id, questionId },
      });
      return NextResponse.json({ ok: true, isBookmarked: false });
    }

    const existing = await prisma.questionBookmark.findUnique({
      where: { userId_questionId: { userId: user.id, questionId } },
    });

    if (existing && note === undefined) {
      await prisma.questionBookmark.delete({ where: { id: existing.id } });
      return NextResponse.json({ ok: true, isBookmarked: false });
    }

    const record = await prisma.questionBookmark.upsert({
      where: { userId_questionId: { userId: user.id, questionId } },
      update: { note: note ?? existing?.note ?? "" },
      create: { userId: user.id, questionId, note: note || "" },
    });

    return NextResponse.json({ ok: true, isBookmarked: true, note: record.note });
  } catch (error) {
    console.error("bookmark error:", error);
    return NextResponse.json({ error: "خطا در نشان‌دار کردن" }, { status: 500 });
  }
}
