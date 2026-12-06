import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json(
        { error: "برای خرید اشتراک ابتدا وارد حساب کاربری شوید." },
        { status: 401 }
      );
    }

    const body = await req.json();
    const plan = await prisma.subscriptionPlan.findUnique({
      where: { id: body.planId },
    });

    if (!plan) {
      return NextResponse.json({ error: "پلن انتخابی یافت نشد." }, { status: 404 });
    }

    const couponCode = String(body.couponCode || "").trim().toUpperCase();
    let finalAmount = plan.priceToman;
    let discountPercent = 0;

    if (couponCode === "KONKOOR20" || couponCode === "SHARIF20") {
      discountPercent = 20;
      finalAmount = Math.round(plan.priceToman * 0.8);
    } else if (couponCode === "WELCOME10") {
      discountPercent = 10;
      finalAmount = Math.round(plan.priceToman * 0.9);
    }

    const refId = `ZP-${Date.now().toString().slice(-8)}`;
    const newExpiry = new Date(Date.now() + plan.durationDays * 24 * 60 * 60 * 1000);

    const planType =
      plan.audience === "TEACHER"
        ? "ORG"
        : plan.durationDays >= 300
        ? "ANNUAL"
        : plan.durationDays >= 80
        ? "SEASONAL"
        : "MONTHLY";

    await prisma.$transaction([
      prisma.payment.create({
        data: {
          userId: user.id,
          planId: plan.id,
          amountToman: finalAmount,
          couponCode: discountPercent > 0 ? couponCode : null,
          status: "PAID",
          refId,
        },
      }),
      prisma.user.update({
        where: { id: user.id },
        data: {
          planType,
          planExpiresAt: newExpiry,
          xpPoints: { increment: 100 },
        },
      }),
    ]);

    return NextResponse.json({
      ok: true,
      refId,
      finalAmount,
      discountPercent,
      planExpiresAt: newExpiry,
    });
  } catch (error) {
    console.error("checkout error:", error);
    return NextResponse.json({ error: "خطا در پردازش پرداخت" }, { status: 500 });
  }
}
