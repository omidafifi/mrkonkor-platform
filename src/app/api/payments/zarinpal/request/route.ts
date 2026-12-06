import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { applyCouponDiscount, requestZarinpalPayment } from "@/lib/zarinpal";

export async function POST(req: NextRequest) {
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

    const { finalAmount, discountPercent, normalizedCoupon } = applyCouponDiscount(
      plan.priceToman,
      body.couponCode
    );

    // Create PENDING order first so we have a unique orderId
    const payment = await prisma.payment.create({
      data: {
        userId: user.id,
        planId: plan.id,
        amountToman: finalAmount,
        couponCode: normalizedCoupon,
        gateway: "ZARINPAL",
        status: "PENDING",
      },
    });

    const origin = req.nextUrl.origin;
    const callbackUrl = `${origin}/api/payments/zarinpal/verify`;

    const zp = await requestZarinpalPayment({
      amountToman: finalAmount,
      callbackUrl,
      description: `خرید ${plan.title} — آقای کنکور`,
      mobile: user.phone,
      orderId: payment.id,
      origin,
    });

    if (!zp.ok || !zp.authority || !zp.paymentUrl) {
      await prisma.payment.update({
        where: { id: payment.id },
        data: { status: "FAILED", errorMessage: zp.error || "خطای درگاه" },
      });
      return NextResponse.json(
        { error: zp.error || "خطا در اتصال به درگاه زرین‌پال" },
        { status: 502 }
      );
    }

    await prisma.payment.update({
      where: { id: payment.id },
      data: { authority: zp.authority },
    });

    return NextResponse.json({
      ok: true,
      orderId: payment.id,
      authority: zp.authority,
      paymentUrl: zp.paymentUrl,
      mode: zp.mode,
      finalAmount,
      discountPercent,
    });
  } catch (error) {
    console.error("zarinpal request error:", error);
    return NextResponse.json(
      { error: "خطای داخلی در ایجاد درخواست پرداخت" },
      { status: 500 }
    );
  }
}
