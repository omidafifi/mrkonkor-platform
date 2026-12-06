import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { normalizeIranPhone } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const phone = normalizeIranPhone(body.phone || "");
    if (!phone) {
      return NextResponse.json(
        { error: "شماره موبایل معتبر نیست (مثال: 09123456789)" },
        { status: 400 }
      );
    }

    const code = String(Math.floor(10000 + Math.random() * 90000));
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000);

    await prisma.otpCode.create({
      data: { phone, code, expiresAt },
    });

    const existingUser = await prisma.user.findUnique({ where: { phone } });

    return NextResponse.json({
      ok: true,
      isNewUser: !existingUser,
      // Displayed in demo mode so testing works without an external SMS gateway
      devOtp: code,
      message: "کد تایید ارسال شد.",
    });
  } catch (error) {
    console.error("request-otp error:", error);
    return NextResponse.json({ error: "خطا در ارسال کد تایید" }, { status: 500 });
  }
}
