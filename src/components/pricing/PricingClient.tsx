"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, ShieldCheck, Tag, X } from "lucide-react";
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
      <div className="flex justify-center">
        <div className="inline-flex rounded-xl border border-paper-300 bg-white p-1">
          <button
            onClick={() => setAudience("STUDENT")}
            className={`rounded-lg px-5 py-2 text-xs font-bold transition ${
              audience === "STUDENT"
                ? "bg-brand-600 text-white"
                : "text-ink-600 hover:text-ink-950"
            }`}
          >
            اشتراک دانش‌آموزی
          </button>
          <button
            onClick={() => setAudience("TEACHER")}
            className={`rounded-lg px-5 py-2 text-xs font-bold transition ${
              audience === "TEACHER"
                ? "bg-brand-600 text-white"
                : "text-ink-600 hover:text-ink-950"
            }`}
          >
            پنل دبیر، مشاور و مدرسه
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
        {filtered.map((plan) => (
          <div
            key={plan.id}
            className={`flex flex-col rounded-2xl border p-6 ${
              plan.isPopular
                ? "border-brand-600 bg-white ring-1 ring-brand-600/20"
                : "border-paper-200 bg-white"
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-base font-extrabold text-ink-950">{plan.title}</h3>
              {plan.isPopular && (
                <span className="rounded-md bg-terracotta-500 px-2 py-0.5 text-[10px] font-bold text-white">
                  پیشنهادی
                </span>
              )}
            </div>

            <div className="mt-4 flex items-baseline gap-2 border-b border-paper-200 pb-4">
              <span className="text-2xl font-black text-ink-950 tabular-nums-fa">
                {formatToman(plan.priceToman)}
              </span>
              {plan.originalPriceToman && (
                <span className="text-xs text-ink-400 line-through tabular-nums-fa">
                  {formatToman(plan.originalPriceToman)}
                </span>
              )}
            </div>

            <ul className="mt-5 flex-1 space-y-2.5 text-xs leading-6 text-ink-600">
              {plan.features.map((f, i) => (
                <li key={i} className="flex items-start gap-2">
                  <Check className="mt-1 h-3.5 w-3.5 shrink-0 text-brand-600" />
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
              className={`mt-6 w-full rounded-xl py-2.5 text-xs font-bold transition ${
                plan.isPopular
                  ? "bg-brand-600 text-white hover:bg-brand-700"
                  : "border border-paper-300 bg-paper-50 text-ink-950 hover:border-ink-950 hover:bg-white"
              }`}
            >
              انتخاب و پرداخت
            </button>
          </div>
        ))}
      </div>

      {/* Checkout Modal */}
      {selectedPlan && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink-950/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-paper-200 bg-white p-6">
            <div className="mb-4 flex items-center justify-between border-b border-paper-200 pb-3">
              <div className="text-sm font-extrabold text-ink-950">تکمیل خرید اشتراک</div>
              <button
                onClick={() => setSelectedPlan(null)}
                className="rounded-lg p-1 text-ink-400 hover:bg-paper-100 hover:text-ink-950"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {receipt ? (
              <div className="space-y-4 py-3 text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-brand-50 text-brand-600">
                  <Check className="h-6 w-6" />
                </div>
                <h4 className="text-base font-black text-ink-950">اشتراک شما فعال شد</h4>
                <div className="rounded-xl border border-paper-200 bg-paper-50 p-3.5 text-xs space-y-1.5">
                  <div className="flex justify-between">
                    <span className="text-ink-600">کد پیگیری:</span>
                    <span dir="ltr" className="font-mono font-bold text-ink-950">
                      {receipt.refId}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-ink-600">مبلغ پرداختی:</span>
                    <span className="font-bold text-brand-700">{formatToman(receipt.amount)}</span>
                  </div>
                </div>
                <button
                  onClick={() => {
                    setSelectedPlan(null);
                    router.push(audience === "TEACHER" ? "/panel" : "/dashboard");
                  }}
                  className="w-full rounded-xl bg-brand-600 py-2.5 text-xs font-bold text-white hover:bg-brand-700"
                >
                  ورود به پنل
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="rounded-xl border border-paper-200 bg-paper-50 p-4 text-xs space-y-1.5">
                  <div className="font-extrabold text-ink-950">{selectedPlan.title}</div>
                  <div className="flex justify-between text-ink-600">
                    <span>مبلغ پایه:</span>
                    <span className="tabular-nums-fa">{formatToman(selectedPlan.priceToman)}</span>
                  </div>
                  {discountFactor < 1 && (
                    <div className="flex justify-between font-semibold text-terracotta-600">
                      <span>تخفیف:</span>
                      <span className="tabular-nums-fa">
                        {formatToman(Math.round(selectedPlan.priceToman * (1 - discountFactor)))}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between border-t border-paper-200 pt-2 text-sm font-black text-ink-950">
                    <span>قابل پرداخت:</span>
                    <span className="text-brand-600 tabular-nums-fa">
                      {formatToman(Math.round(selectedPlan.priceToman * discountFactor))}
                    </span>
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 flex items-center gap-1 text-xs font-bold text-ink-800">
                    <Tag className="h-3.5 w-3.5 text-brand-600" />
                    کد تخفیف (کد فعال: KONKOOR20)
                  </label>
                  <input
                    type="text"
                    dir="ltr"
                    value={coupon}
                    onChange={(e) => setCoupon(e.target.value)}
                    className="w-full rounded-xl border border-paper-300 px-3.5 py-2 text-left font-mono text-xs uppercase outline-none focus:border-brand-600"
                  />
                </div>

                {error && (
                  <div className="rounded-xl bg-[#FDEFEF] px-3 py-2 text-xs text-[#7D1D1D]">
                    {error}
                  </div>
                )}

                <button
                  onClick={handleCheckout}
                  disabled={loading}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand-600 py-3 text-xs font-bold text-white transition hover:bg-brand-700 disabled:opacity-60"
                >
                  <ShieldCheck className="h-4 w-4" />
                  {loading
                    ? "در حال تایید..."
                    : isLoggedIn
                    ? "پرداخت از طریق درگاه (نسخه تست)"
                    : "ورود به حساب و پرداخت"}
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
