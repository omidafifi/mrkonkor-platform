"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, ShieldCheck, Tag, Sparkles, X } from "lucide-react";
import { formatToman } from "@/lib/utils";

interface PlanItem {
  id: string;
  slug: string;
  title: string;
  audience: string;
  durationDays: number;
  priceToman: number;
  originalPriceToman: number | null;
  features: string[];
  isPopular: boolean;
}

export function PricingClient({
  plans,
  isLoggedIn,
}: {
  plans: PlanItem[];
  isLoggedIn: boolean;
}) {
  const router = useRouter();
  const [audience, setAudience] = useState<"STUDENT" | "TEACHER">("STUDENT");
  const [selectedPlan, setSelectedPlan] = useState<PlanItem | null>(null);
  const [coupon, setCoupon] = useState("KONKOOR20");
  const [loading, setLoading] = useState(false);
  const [receipt, setReceipt] = useState<{ refId: string; amount: number } | null>(null);
  const [error, setError] = useState("");

  const filtered = plans.filter((p) => p.audience === audience);

  const discountFactor =
    coupon.trim().toUpperCase() === "KONKOOR20" || coupon.trim().toUpperCase() === "SHARIF20"
      ? 0.8
      : coupon.trim().toUpperCase() === "WELCOME10"
      ? 0.9
      : 1;

  async function handleCheckout() {
    if (!selectedPlan) return;
    if (!isLoggedIn) {
      router.push("/auth");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/payments/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ planId: selectedPlan.id, couponCode: coupon }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "خطا در پرداخت");
      } else {
        setReceipt({ refId: data.refId, amount: data.finalAmount });
        router.refresh();
      }
    } catch {
      setError("خطا در اتصال به درگاه");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-8">
      {/* Toggle */}
      <div className="flex justify-center">
        <div className="inline-flex rounded-2xl border border-slate-200 bg-white p-1.5 shadow-sm">
          <button
            onClick={() => setAudience("STUDENT")}
            className={`rounded-xl px-5 py-2.5 text-sm font-bold transition ${
              audience === "STUDENT"
                ? "bg-brand-600 text-white shadow-sm"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            اشتراک دانش‌آموزی
          </button>
          <button
            onClick={() => setAudience("TEACHER")}
            className={`rounded-xl px-5 py-2.5 text-sm font-bold transition ${
              audience === "TEACHER"
                ? "bg-brand-600 text-white shadow-sm"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            پنل دبیر، مشاور و مدرسه
          </button>
        </div>
      </div>

      {/* Plans Grid */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        {filtered.map((plan) => (
          <div
            key={plan.id}
            className={`relative flex flex-col rounded-3xl border p-6 transition ${
              plan.isPopular
                ? "border-brand-500 bg-white shadow-xl shadow-brand-500/10 ring-1 ring-brand-500/20"
                : "border-slate-200 bg-white"
            }`}
          >
            {plan.isPopular && (
              <span className="absolute -top-3 left-6 rounded-full bg-brand-600 px-3 py-1 text-xs font-bold text-white">
                پیشنهاد ویژه
              </span>
            )}
            <h3 className="text-lg font-extrabold text-slate-900">{plan.title}</h3>
            <div className="mt-4 flex items-baseline gap-2">
              <span className="text-2xl font-black text-slate-900">
                {formatToman(plan.priceToman)}
              </span>
              {plan.originalPriceToman && (
                <span className="text-xs text-slate-400 line-through">
                  {formatToman(plan.originalPriceToman)}
                </span>
              )}
            </div>
            <ul className="mt-6 flex-1 space-y-3 text-xs leading-6 text-slate-600">
              {plan.features.map((f, i) => (
                <li key={i} className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                  <span>{f}</span>
                </li>
              ))}
            </ul>
            <button
              onClick={() => {
                setSelectedPlan(plan);
                setReceipt(null);
                setError("");
              }}
              className={`mt-6 w-full rounded-xl py-3 text-sm font-bold transition ${
                plan.isPopular
                  ? "bg-brand-600 text-white hover:bg-brand-700"
                  : "bg-slate-900 text-white hover:bg-slate-800"
              }`}
            >
              خرید و فعال‌سازی آنی
            </button>
          </div>
        ))}
      </div>

      {/* Simulated Zarinpal Checkout Modal */}
      {selectedPlan && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl">
            <div className="mb-4 flex items-center justify-between border-b pb-3">
              <div className="font-extrabold text-slate-900">تکمیل خرید اشتراک</div>
              <button
                onClick={() => setSelectedPlan(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {receipt ? (
              <div className="space-y-4 text-center py-4">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
                  <CheckCircle2 className="h-8 w-8" />
                </div>
                <h4 className="text-lg font-extrabold text-slate-900">
                  پرداخت با موفقیت انجام شد!
                </h4>
                <p className="text-xs leading-6 text-slate-600">
                  اشتراک شما فعال شد و ۱۰۰ امتیاز باشگاه پیشرفت به حساب شما اضافه گردید.
                </p>
                <div className="rounded-2xl bg-slate-50 p-3 text-xs space-y-1">
                  <div className="flex justify-between">
                    <span className="text-slate-500">کد پیگیری زرین‌پال:</span>
                    <span dir="ltr" className="font-mono font-bold text-slate-900">
                      {receipt.refId}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">مبلغ پرداخت‌شده:</span>
                    <span className="font-bold text-emerald-700">
                      {formatToman(receipt.amount)}
                    </span>
                  </div>
                </div>
                <button
                  onClick={() => {
                    setSelectedPlan(null);
                    router.push(audience === "TEACHER" ? "/panel" : "/dashboard");
                  }}
                  className="w-full rounded-xl bg-brand-600 py-3 text-sm font-bold text-white hover:bg-brand-700"
                >
                  ورود به پنل کاربری
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="rounded-2xl bg-slate-50 p-4">
                  <div className="text-sm font-bold text-slate-900">{selectedPlan.title}</div>
                  <div className="mt-1 flex items-center justify-between text-xs text-slate-500">
                    <span>مبلغ پایه:</span>
                    <span>{formatToman(selectedPlan.priceToman)}</span>
                  </div>
                  {discountFactor < 1 && (
                    <div className="mt-1 flex items-center justify-between text-xs font-semibold text-emerald-600">
                      <span>تخفیف اعمال‌شده:</span>
                      <span>
                        {formatToman(Math.round(selectedPlan.priceToman * (1 - discountFactor)))}
                      </span>
                    </div>
                  )}
                  <div className="mt-2 flex items-center justify-between border-t border-slate-200 pt-2 text-sm font-black text-slate-900">
                    <span>مبلغ قابل پرداخت:</span>
                    <span className="text-brand-600">
                      {formatToman(Math.round(selectedPlan.priceToman * discountFactor))}
                    </span>
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 flex items-center gap-1 text-xs font-semibold text-slate-700">
                    <Tag className="h-3.5 w-3.5 text-brand-600" />
                    کد تخفیف (کد تست: KONKOOR20)
                  </label>
                  <input
                    type="text"
                    dir="ltr"
                    value={coupon}
                    onChange={(e) => setCoupon(e.target.value)}
                    placeholder="KONKOOR20"
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-left font-mono text-sm uppercase outline-none focus:border-brand-500"
                  />
                </div>

                {error && (
                  <div className="rounded-xl bg-rose-50 px-3 py-2 text-xs text-rose-700">
                    {error}
                  </div>
                )}

                <button
                  onClick={handleCheckout}
                  disabled={loading}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 py-3 text-sm font-bold text-white shadow-md transition hover:bg-emerald-700 disabled:opacity-60"
                >
                  <ShieldCheck className="h-4 w-4" />
                  {loading
                    ? "در حال اتصال به درگاه..."
                    : isLoggedIn
                    ? "پرداخت امن (درگاه شبیه‌سازی‌شده زرین‌پال)"
                    : "ورود به حساب و ادامه خرید"}
                </button>
                <p className="flex items-center justify-center gap-1 text-[11px] text-slate-400">
                  <Sparkles className="h-3.5 w-3.5" />
                  در این نسخه دمو پرداخت بدون کسر وجه و به‌صورت آنی تایید می‌شود.
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
