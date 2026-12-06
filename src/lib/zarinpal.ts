export type ZarinpalMode = "production" | "sandbox" | "mock";

export function getZarinpalConfig() {
  const merchantId = (process.env.ZARINPAL_MERCHANT_ID || "").trim();
  const rawMode = (process.env.ZARINPAL_MODE || "mock").trim().toLowerCase();

  let mode: ZarinpalMode = "mock";
  if (rawMode === "production" && merchantId.length >= 30) {
    mode = "production";
  } else if (rawMode === "sandbox") {
    mode = "sandbox";
  }

  const baseApi =
    mode === "production"
      ? "https://payment.zarinpal.com/pg/v4/payment"
      : "https://sandbox.zarinpal.com/pg/v4/payment";

  const startPayBase =
    mode === "production"
      ? "https://payment.zarinpal.com/pg/StartPay"
      : "https://sandbox.zarinpal.com/pg/StartPay";

  // Zarinpal sandbox accepts any valid 36-char UUID if merchantId is blank
  const effectiveMerchantId =
    merchantId || "00000000-0000-0000-0000-000000000000";

  return {
    mode,
    merchantId: effectiveMerchantId,
    requestEndpoint: `${baseApi}/request.json`,
    verifyEndpoint: `${baseApi}/verify.json`,
    startPayBase,
  };
}

export function getZarinpalErrorMessage(code?: number): string {
  switch (code) {
    case -9:
      return "خطای اعتبارسنجی اطلاعات ارسال‌شده به درگاه (مبلغ یا کد مرچنت نامعتبر است).";
    case -10:
      return "کد مرچنت یا IP سرور در پنل زرین‌پال معتبر نیست.";
    case -11:
      return "کد مرچنت فعال نیست؛ با پشتیبانی زرین‌پال تماس بگیرید.";
    case -12:
      return "تعداد تلاش بیش از حد مجاز در بازه کوتاه.";
    case -15:
      return "ترمینال درگاه به حالت تعلیق درآمده است.";
    case -16:
      return "سطح تایید پذیرنده پایین‌تر از سطح نقره‌ای است.";
    case -50:
      return "مبلغ پرداخت‌شده با مبلغ سفارش مطابقت ندارد.";
    case -51:
      return "پرداخت ناموفق یا توسط کاربر لغو شده است.";
    case -52:
      return "خطای غیرمنتظره در درگاه بانکی رخ داده است.";
    case -53:
      return "تراکنش متعلق به این کد مرچنت نیست.";
    case -54:
      return "کد Authority نامعتبر است.";
    default:
      return "خطا در ارتباط با درگاه پرداخت زرین‌پال.";
  }
}

export function applyCouponDiscount(
  priceToman: number,
  rawCoupon?: string | null
): { finalAmount: number; discountPercent: number; normalizedCoupon: string | null } {
  const code = String(rawCoupon || "").trim().toUpperCase();
  if (code === "KONKOOR20" || code === "SHARIF20") {
    return {
      finalAmount: Math.round(priceToman * 0.8),
      discountPercent: 20,
      normalizedCoupon: code,
    };
  }
  if (code === "WELCOME10") {
    return {
      finalAmount: Math.round(priceToman * 0.9),
      discountPercent: 10,
      normalizedCoupon: code,
    };
  }
  return {
    finalAmount: priceToman,
    discountPercent: 0,
    normalizedCoupon: null,
  };
}

export async function requestZarinpalPayment(params: {
  amountToman: number;
  callbackUrl: string;
  description: string;
  mobile?: string;
  orderId: string;
  origin: string;
}): Promise<{
  ok: boolean;
  mode: ZarinpalMode;
  authority?: string;
  paymentUrl?: string;
  error?: string;
}> {
  const cfg = getZarinpalConfig();

  if (cfg.mode === "mock") {
    const authority = `MOCK${Date.now()}${Math.floor(1000 + Math.random() * 9000)}`;
    return {
      ok: true,
      mode: "mock",
      authority,
      paymentUrl: `${params.origin}/payment/mock-gateway?authority=${encodeURIComponent(authority)}`,
    };
  }

  try {
    const res = await fetch(cfg.requestEndpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        merchant_id: cfg.merchantId,
        amount: params.amountToman,
        currency: "IRT",
        callback_url: params.callbackUrl,
        description: params.description,
        metadata: {
          mobile: params.mobile,
          order_id: params.orderId,
        },
      }),
    });

    const json = await res.json();
    const code = json?.data?.code;
    const authority = json?.data?.authority;

    if (code === 100 && authority) {
      return {
        ok: true,
        mode: cfg.mode,
        authority,
        paymentUrl: `${cfg.startPayBase}/${authority}`,
      };
    }

    const errCode = json?.errors?.code ?? code;
    return {
      ok: false,
      mode: cfg.mode,
      error: getZarinpalErrorMessage(errCode),
    };
  } catch (err) {
    console.error("Zarinpal request error:", err);
    return {
      ok: false,
      mode: cfg.mode,
      error: "امکان اتصال به سرور زرین‌پال برقرار نشد.",
    };
  }
}

export async function verifyZarinpalPayment(params: {
  authority: string;
  amountToman: number;
}): Promise<{
  ok: boolean;
  alreadyVerified?: boolean;
  refId?: string;
  cardPan?: string;
  error?: string;
}> {
  const cfg = getZarinpalConfig();

  if (cfg.mode === "mock" || params.authority.startsWith("MOCK")) {
    const refId = String(Math.floor(100000000 + Math.random() * 900000000));
    return {
      ok: true,
      refId,
      cardPan: "6037-99**-****-4218",
    };
  }

  try {
    const res = await fetch(cfg.verifyEndpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        merchant_id: cfg.merchantId,
        amount: params.amountToman,
        authority: params.authority,
      }),
    });

    const json = await res.json();
    const code = json?.data?.code;

    if (code === 100 || code === 101) {
      return {
        ok: true,
        alreadyVerified: code === 101,
        refId: String(json.data.ref_id || ""),
        cardPan: json.data.card_pan || undefined,
      };
    }

    const errCode = json?.errors?.code ?? code;
    return {
      ok: false,
      error: getZarinpalErrorMessage(errCode),
    };
  } catch (err) {
    console.error("Zarinpal verify error:", err);
    return {
      ok: false,
      error: "خطا در تایید نهایی تراکنش با زرین‌پال.",
    };
  }
}
