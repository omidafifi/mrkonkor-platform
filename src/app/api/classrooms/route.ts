import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user || !["TEACHER", "ADVISOR", "SCHOOL_ADMIN", "ADMIN"].includes(user.role)) {
      return NextResponse.json({ error: "دسترسی غیرمجاز" }, { status: 403 });
    }

    const { title, description = "", grade = 12, majorSlug = "tajrobi" } = await req.json();
    if (!title?.trim()) {
      return NextResponse.json({ error: "عنوان کلاس الزامی است" }, { status: 400 });
    }

    const major = await prisma.major.findUnique({ where: { slug: majorSlug } });
    const code = `CLS-${Math.floor(1000 + Math.random() * 9000)}`;

    const classroom = await prisma.classroom.create({
      data: {
        teacherId: user.id,
        title: title.trim(),
        description: description.trim(),
        code,
        majorId: major?.id,
        grade: Number(grade) || 12,
        strategicPlanJson: JSON.stringify([
          { week: "هفته اول", date: "شروع دوره", topics: "مباحث فصل ۱", examTitle: "آزمون سنجش اولیه" },
        ]),
      },
    });

    return NextResponse.json({ ok: true, classroom }, { status: 201 });
  } catch (error) {
    console.error("POST classroom error:", error);
    return NextResponse.json({ error: "خطا در ایجاد کلاس" }, { status: 500 });
  }
}

// Student joins a classroom using invite code
export async function PATCH(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: "لطفاً وارد شوید" }, { status: 401 });

    const { code } = await req.json();
    const classroom = await prisma.classroom.findUnique({
      where: { code: String(code || "").trim().toUpperCase() },
    });

    if (!classroom) {
      return NextResponse.json({ error: "کلاسی با این کد یافت نشد." }, { status: 404 });
    }

    await prisma.classMember.upsert({
      where: {
        classroomId_studentId: { classroomId: classroom.id, studentId: user.id },
      },
      update: {},
      create: { classroomId: classroom.id, studentId: user.id },
    });

    return NextResponse.json({ ok: true, classroom });
  } catch (error) {
    console.error("PATCH join classroom error:", error);
    return NextResponse.json({ error: "خطا در عضویت در کلاس" }, { status: 500 });
  }
}
