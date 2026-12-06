import Link from "next/link";
import { Check, X, AlertCircle, ArrowLeft, Receipt } from "lucide-react";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { prisma } from "@/lib/db";
import { formatToman } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function PaymentResultPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; orderId?: string; reason?: string }>;
}) {
  const { status = "failed", orderId, reason } = await searchParams;

  const payment = orderId
    ? await prisma.payment.findUnique({
        where: { id: orderId },
        include: { plan: true },
      })
    : null;

  const isSuccess = status === "success" && payment?.status === "PAID";
  const isCanceled = status === "canceled" || payment?.status === "CANCELED";

  return (
    <div className="flex min-h-screen flex-col bg-paper-50">
      <SiteHeader />

      <main className="mx-auto flex w-full max-w-lg flex-1 items-center px-4 py-14 sm:px-6">
        <div className="w-full rounded-2xl border border-paper-200 bg-white p-6 sm:p-8">
          <div className="text-center">
            <div
              className={`mx-auto flex h-14 w-14 items-center justify-center rounded-2xl ${
                isSuccess
                  ? "bg-brand-50 text-brand-600"
                  : isCanceled
                  ? "bg-terracotta-50 text-terracotta-600"
                  : "bg-[#FDEFEF] text-[#B83232]"
              }`}
            >
              {isSuccess ? (
                <Check className="h-7 w-7" />
              ) : isCanceled ? (
                <AlertCircle className="h-7 w-7" />
              ) : (
                <X className="h-7 w-7" />
              )}
            </div>

            <h1 className="mt-4 text-xl font-black text-ink-950">
              {isSuccess
                ? "پرداخت با موفقیت تایید شد"
                : isCanceled
                ? "پرداخت توسط شما لغو شد"
                : "تراکنش ناموفق بود"}
            </h1>

            <p className="mt-1.5 text-xs leading-6 text-ink-600">
              {isSuccess
                ? "اشتراک شما بلافاصله فعال شد و ۱۰۰ امتیاز باشگاه پیشرفت به حسابتان اضافه گردید."
                : reason ||
                  payment?.errorMessage ||
                  "در صورت کسر وجه از حساب بانکی، مبلغ حداکثر تا ۷۲ ساعت توسط بانک به حساب شما برمی‌گردد."}
            </p>
          </div>

          {payment && (
            <div className="mt-6 rounded-xl border border-paper-200 bg-paper-50 p-4 text-xs space-y-2.5">
              <div className="flex items-center gap-1.5 border-b border-paper-200 pb-2 font-extrabold text-ink-950">
                <Receipt className="h-4 w-4 text-brand-600" />
                جزئیات رسید زرین‌پال
              </div>
              <div className="flex justify-between">
                <span className="text-ink-600">طرح اشتراک:</span>
                <span className="font-bold text-ink-950">{payment.plan.title}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-ink-600">مبلغ:</span>
                <span className="font-bold text-ink-950 tabular-nums-fa">
                  {formatToman(payment.amountToman)}
                </span>
              </div>
              {payment.refId && (
                <div className="flex justify-between">
                  <span className="text-ink-600">کد پیگیری (RefID):</span>
                  <span dir="ltr" className="font-mono font-black text-brand-700">
                    {payment.refId}
                  </span>
                </div>
              )}
              {payment.cardPan && (
                <div className="flex justify-between">
                  <span className="text-ink-600">شماره کارت:</span>
                  <span dir="ltr" className="font-mono text-ink-800">
                    {payment.cardPan}
                  </span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-ink-600">شماره سفارش:</span>
                <span dir="ltr" className="font-mono text-[11px] text-ink-600">
                  {payment.id}
                </span>
              </div>
            </div>
          )}

          <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
            {isSuccess ? (
              <>
                <Link
                  href={payment?.plan.audience === "TEACHER" ? "/panel" : "/dashboard"}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-brand-600 py-3 text-xs font-bold text-white hover:bg-brand-700"
                >
                  ورود به پنل کاربری
                  <ArrowLeft className="h-3.5 w-3.5" />
                </Link>
                <Link
                  href="/dashboard/billing"
                  className="inline-flex items-center justify-center rounded-xl border border-paper-300 bg-white px-4 py-3 text-xs font-bold text-ink-800 hover:border-ink-950"
                >
                  سوابق پرداخت
                </Link>
              </>
            ) : (
              <>
                <Link
                  href="/pricing"
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-brand-600 py-3 text-xs font-bold text-white hover:bg-brand-700"
                >
                  تلاش مجدد برای پرداخت
                </Link>
                <Link
                  href="/dashboard"
                  className="inline-flex items-center justify-center rounded-xl border border-paper-300 bg-white px-4 py-3 text-xs font-bold text-ink-800"
                >
                  بازگشت به پنل
                </Link>
              </>
            )}
          </div>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
