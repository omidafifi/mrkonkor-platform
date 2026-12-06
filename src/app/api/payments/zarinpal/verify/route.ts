import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { verifyZarinpalPayment } from "@/lib/zarinpal";

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl;
  const authority = searchParams.get("Authority") || "";
  const status = searchParams.get("Status") || "";
  const origin = req.nextUrl.origin;

  if (!authority) {
    return NextResponse.redirect(
      `${origin}/payment/result?status=failed&reason=${encodeURIComponent("کد تراکنش (Authority) یافت نشد.")}`
    );
  }

  const payment = await prisma.payment.findUnique({
    where: { authority },
    include: { plan: true, user: true },
  });

  if (!payment) {
    return NextResponse.redirect(
      `${origin}/payment/result?status=failed&reason=${encodeURIComponent("سفارش مرتبط با این تراکنش یافت نشد.")}`
    );
  }

  // Idempotent guard: if already verified & paid, just show success receipt!
  if (payment.status === "PAID") {
    return NextResponse.redirect(
      `${origin}/payment/result?status=success&orderId=${payment.id}`
    );
  }

  // User canceled at Zarinpal gateway
  if (status !== "OK") {
    await prisma.payment.update({
      where: { id: payment.id },
      data: {
        status: "CANCELED",
        errorMessage: "پرداخت توسط کاربر در درگاه لغو شد.",
      },
    });
    return NextResponse.redirect(
      `${origin}/payment/result?status=canceled&orderId=${payment.id}`
    );
  }

  // Server-to-server verification with Zarinpal v4 using DB-stored amountToman
  const verify = await verifyZarinpalPayment({
    authority,
    amountToman: payment.amountToman,
  });

  if (!verify.ok) {
    await prisma.payment.update({
      where: { id: payment.id },
      data: {
        status: "FAILED",
        errorMessage: verify.error || "تایید پرداخت ناموفق بود.",
      },
    });
    return NextResponse.redirect(
      `${origin}/payment/result?status=failed&orderId=${payment.id}&reason=${encodeURIComponent(
        verify.error || "تایید پرداخت ناموفق بود."
      )}`
    );
  }

  // Extend existing active subscription or start from today
  const baseDate =
    payment.user.planExpiresAt && payment.user.planExpiresAt > new Date()
      ? payment.user.planExpiresAt
      : new Date();
  const newExpiry = new Date(
    baseDate.getTime() + payment.plan.durationDays * 24 * 60 * 60 * 1000
  );

  const planType =
    payment.plan.audience === "TEACHER"
      ? "ORG"
      : payment.plan.durationDays >= 300
      ? "ANNUAL"
      : payment.plan.durationDays >= 80
      ? "SEASONAL"
      : "MONTHLY";

  await prisma.$transaction([
    prisma.payment.update({
      where: { id: payment.id },
      data: {
        status: "PAID",
        refId: verify.refId || `ZP-${Date.now().toString().slice(-8)}`,
        cardPan: verify.cardPan || null,
        verifiedAt: new Date(),
        errorMessage: null,
      },
    }),
    prisma.user.update({
      where: { id: payment.userId },
      data: {
        planType,
        planExpiresAt: newExpiry,
        xpPoints: { increment: 100 },
      },
    }),
  ]);

  return NextResponse.redirect(
    `${origin}/payment/result?status=success&orderId=${payment.id}`
  );
}
