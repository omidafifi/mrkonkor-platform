import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: "لطفاً وارد شوید" }, { status: 401 });

    const { questionId, reason } = await req.json();
    if (!questionId || !reason?.trim()) {
      return NextResponse.json({ error: "توضیح گزارش الزامی است" }, { status: 400 });
    }

    await prisma.questionReport.create({
      data: { userId: user.id, questionId, reason: reason.trim() },
    });

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("report error:", error);
    return NextResponse.json({ error: "خطا در ثبت گزارش" }, { status: 500 });
  }
}
