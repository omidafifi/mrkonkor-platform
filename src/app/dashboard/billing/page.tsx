import Link from "next/link";
import { redirect } from "next/navigation";
import { CreditCard, ArrowLeft } from "lucide-react";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { formatToman } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function BillingHistoryPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/auth");

  const payments = await prisma.payment.findMany({
    where: { userId: user.id },
    include: { plan: true },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 border-b border-paper-200 pb-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-black text-ink-950">اشتراک و سوابق پرداخت زرین‌پال</h1>
          <p className="mt-1 text-xs text-ink-600">
            وضعیت اشتراک فعلی و رسید تمامی تراکنش‌های بانکی شما.
          </p>
        </div>
        <Link
          href="/pricing"
          className="inline-flex items-center gap-1.5 rounded-xl bg-brand-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-brand-700"
        >
          تمدید یا ارتقای اشتراک
          <ArrowLeft className="h-3.5 w-3.5" />
        </Link>
      </div>

      {/* Active Subscription Status */}
      <div className="rounded-2xl border border-paper-200 bg-white p-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
            <CreditCard className="h-5 w-5" />
          </div>
          <div>
            <div className="text-xs text-ink-600">وضعیت فعلی حساب</div>
            <div className="text-base font-black text-ink-950">
              {user.planType === "FREE_TRIAL" ? "تست رایگان ۲۴ ساعته" : `اشتراک فعال (${user.planType})`}
            </div>
          </div>
        </div>
        {user.planExpiresAt && (
          <div className="text-xs text-ink-600">
            اعتبار تا:{" "}
            <strong className="text-ink-950">
              {new Intl.DateTimeFormat("fa-IR").format(user.planExpiresAt)}
            </strong>
          </div>
        )}
      </div>

      {/* Payments Table */}
      <div className="rounded-2xl border border-paper-200 bg-white p-6">
        <h2 className="mb-4 text-sm font-extrabold text-ink-950">تراکنش‌های ثبت‌شده</h2>
        {payments.length === 0 ? (
          <p className="text-xs text-ink-600">هنوز تراکنشی برای حساب شما ثبت نشده است.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-right text-xs">
              <thead>
                <tr className="border-b border-paper-200 text-ink-600">
                  <th className="py-2.5 px-2">طرح</th>
                  <th className="py-2.5 px-2">مبلغ</th>
                  <th className="py-2.5 px-2">کد پیگیری (RefID)</th>
                  <th className="py-2.5 px-2">کارت</th>
                  <th className="py-2.5 px-2">وضعیت</th>
                  <th className="py-2.5 px-2">تاریخ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-paper-200">
                {payments.map((p) => (
                  <tr key={p.id}>
                    <td className="py-3 px-2 font-bold text-ink-950">{p.plan.title}</td>
                    <td className="py-3 px-2 tabular-nums-fa">{formatToman(p.amountToman)}</td>
                    <td dir="ltr" className="py-3 px-2 text-right font-mono text-ink-800">
                      {p.refId || "—"}
                    </td>
                    <td dir="ltr" className="py-3 px-2 text-right font-mono text-ink-600">
                      {p.cardPan || "—"}
                    </td>
                    <td className="py-3 px-2">
                      <span
                        className={`rounded-md px-2 py-0.5 text-[11px] font-bold ${
                          p.status === "PAID"
                            ? "bg-brand-50 text-brand-700"
                            : p.status === "CANCELED"
                            ? "bg-terracotta-50 text-terracotta-700"
                            : "bg-[#FDEFEF] text-[#B83232]"
                        }`}
                      >
                        {p.status === "PAID"
                          ? "موفق"
                          : p.status === "CANCELED"
                          ? "لغوشده"
                          : p.status === "PENDING"
                          ? "در انتظار"
                          : "ناموفق"}
                      </span>
                    </td>
                    <td className="py-3 px-2 text-ink-600">
                      {new Intl.DateTimeFormat("fa-IR").format(p.createdAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
