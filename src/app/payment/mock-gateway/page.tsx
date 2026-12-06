import Link from "next/link";
import { ShieldCheck, Check, X } from "lucide-react";
import { prisma } from "@/lib/db";
import { formatToman } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function MockZarinpalGatewayPage({
  searchParams,
}: {
  searchParams: Promise<{ authority?: string }>;
}) {
  const { authority = "" } = await searchParams;

  const payment = authority
    ? await prisma.payment.findUnique({
        where: { authority },
        include: { plan: true, user: true },
      })
    : null;

  return (
    <div className="flex min-h-screen items-center justify-center bg-paper-50 p-4">
      <div className="w-full max-w-md overflow-hidden rounded-2xl border border-paper-300 bg-white shadow-lg">
        {/* Zarinpal-style golden-amber top strip */}
        <div className="flex items-center justify-between border-b border-paper-200 bg-[#FFF9E6] px-6 py-4">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-[#B8860B]" />
            <div>
              <div className="text-sm font-black text-ink-950">درگاه تست زرین‌پال (Mock)</div>
              <div className="text-[11px] text-ink-600">
                شبیه‌ساز دقیق مسیر واقعی Zarinpal v4
              </div>
            </div>
          </div>
          <span className="rounded-md bg-white px-2 py-0.5 font-mono text-[10px] font-bold text-[#9A7008] border border-[#E8D59B]">
            TEST MODE
          </span>
        </div>

        <div className="p-6 space-y-5">
          {!payment ? (
            <div className="space-y-4 text-center">
              <p className="text-sm font-bold text-[#B83232]">
                تراکنش معتبری برای این Authority پیدا نشد.
              </p>
              <Link
                href="/pricing"
                className="inline-block rounded-xl bg-brand-600 px-5 py-2.5 text-xs font-bold text-white"
              >
                بازگشت به تعرفه‌ها
              </Link>
            </div>
          ) : (
            <>
              <div className="rounded-xl border border-paper-200 bg-paper-50 p-4 text-xs space-y-2.5">
                <div className="flex justify-between">
                  <span className="text-ink-600">پذیرنده:</span>
                  <span className="font-bold text-ink-950">پلتفرم آموزشی آقای کنکور</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-ink-600">محصول:</span>
                  <span className="font-bold text-ink-950">{payment.plan.title}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-ink-600">شماره موبایل خریدار:</span>
                  <span dir="ltr" className="font-mono font-semibold text-ink-800">
                    {payment.user.phone}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-ink-600">کد Authority:</span>
                  <span dir="ltr" className="font-mono text-[11px] text-ink-600">
                    {authority}
                  </span>
                </div>
                <div className="flex justify-between border-t border-paper-200 pt-2.5 text-sm font-black">
                  <span className="text-ink-950">مبلغ قابل پرداخت:</span>
                  <span className="text-brand-700 tabular-nums-fa">
                    {formatToman(payment.amountToman)}
                  </span>
                </div>
              </div>

              <div className="space-y-2.5">
                <a
                  href={`/api/payments/zarinpal/verify?Authority=${encodeURIComponent(
                    authority
                  )}&Status=OK`}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand-600 py-3 text-xs font-extrabold text-white transition hover:bg-brand-700"
                >
                  <Check className="h-4 w-4" />
                  تایید و پرداخت موفق (ارسال به Callback واقعی)
                </a>
                <a
                  href={`/api/payments/zarinpal/verify?Authority=${encodeURIComponent(
                    authority
                  )}&Status=NOK`}
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-paper-300 bg-white py-2.5 text-xs font-bold text-[#B83232] transition hover:bg-[#FDEFEF]"
                >
                  <X className="h-4 w-4" />
                  انصراف از پرداخت
                </a>
              </div>

              <p className="text-center text-[11px] leading-5 text-ink-400">
                پس از ثبت <code>ZARINPAL_MERCHANT_ID</code> و تغییر{" "}
                <code>ZARINPAL_MODE=&quot;production&quot;</code> در فایل <code>.env</code>،
                کاربر به‌صورت خودکار به صفحه رسمی <code>payment.zarinpal.com</code> هدایت می‌شود.
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
