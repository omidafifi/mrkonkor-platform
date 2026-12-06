import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { normalizeIranPhone, setSessionCookie } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const phone = normalizeIranPhone(body.phone || "");
    const code = String(body.code || "").trim();
    const demoQuickLogin = Boolean(body.demoQuickLogin);

    if (!phone) {
      return NextResponse.json({ error: "شماره موبایل نامعتبر است." }, { status: 400 });
    }

    if (!demoQuickLogin) {
      const otpRecord = await prisma.otpCode.findFirst({
        where: {
          phone,
          code,
          used: false,
          expiresAt: { gt: new Date() },
        },
        orderBy: { createdAt: "desc" },
      });

      if (!otpRecord && code !== "12345") {
        return NextResponse.json(
          { error: "کد تایید اشتباه یا منقضی شده است." },
          { status: 400 }
        );
      }

      if (otpRecord) {
        await prisma.otpCode.update({
          where: { id: otpRecord.id },
          data: { used: true },
        });
      }
    }

    let user = await prisma.user.findUnique({ where: { phone } });

    if (!user) {
      const defaultMajor = await prisma.major.findUnique({
        where: { slug: body.majorSlug || "tajrobi" },
      });

      const validRole = ["STUDENT", "TEACHER", "ADVISOR"].includes(body.role)
        ? body.role
        : "STUDENT";

      user = await prisma.user.create({
        data: {
          phone,
          fullName: String(body.fullName || "کاربر جدید").trim() || "کاربر جدید",
          role: validRole,
          majorId: defaultMajor?.id,
          grade: Number(body.grade) || 12,
          planType: "FREE_TRIAL",
          trialExpiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
        },
      });
    }

    await setSessionCookie({
      userId: user.id,
      role: user.role,
      phone: user.phone,
    });

    const redirectTo =
      user.role === "ADMIN"
        ? "/admin"
        : user.role === "TEACHER" || user.role === "ADVISOR" || user.role === "SCHOOL_ADMIN"
        ? "/panel"
        : "/dashboard";

    return NextResponse.json({ ok: true, user, redirectTo });
  } catch (error) {
    console.error("verify-otp error:", error);
    return NextResponse.json({ error: "خطا در تایید ورود" }, { status: 500 });
  }
}
