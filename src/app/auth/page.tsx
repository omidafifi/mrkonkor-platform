"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  BookOpenCheck,
  Smartphone,
  ShieldCheck,
  Sparkles,
  ArrowRight,
  GraduationCap,
  Users,
  Shield,
} from "lucide-react";

export default function AuthPage() {
  const router = useRouter();
  const [step, setStep] = useState<"phone" | "otp">("phone");
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const [devOtp, setDevOtp] = useState<string | null>(null);
  const [isNewUser, setIsNewUser] = useState(false);
  const [fullName, setFullName] = useState("");
  const [role, setRole] = useState<"STUDENT" | "TEACHER" | "ADVISOR">("STUDENT");
  const [majorSlug, setMajorSlug] = useState("tajrobi");
  const [grade, setGrade] = useState(12);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleRequestOtp(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/request-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "خطا در ارسال کد");
      } else {
        setDevOtp(data.devOtp);
        setCode(data.devOtp);
        setIsNewUser(data.isNewUser);
        setStep("otp");
      }
    } catch {
      setError("خطا در ارتباط با سرور");
    } finally {
      setLoading(false);
    }
  }

  async function handleVerifyOtp(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone, code, fullName, role, majorSlug, grade }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "کد نامعتبر است");
      } else {
        router.push(data.redirectTo || "/dashboard");
        router.refresh();
      }
    } catch {
      setError("خطا در تایید ورود");
    } finally {
      setLoading(false);
    }
  }

  async function quickDemoLogin(demoPhone: string) {
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone: demoPhone, demoQuickLogin: true }),
      });
      const data = await res.json();
      if (res.ok) {
        router.push(data.redirectTo || "/dashboard");
        router.refresh();
      } else {
        setError(data.error || "خطا در ورود دمو");
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-br from-slate-50 via-brand-50/40 to-indigo-50/40 p-4">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center">
          <Link href="/" className="inline-flex items-center gap-2.5">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-600 text-white shadow-lg shadow-brand-600/25">
              <BookOpenCheck className="h-6 w-6" />
            </div>
            <div className="text-right">
              <div className="text-xl font-extrabold text-slate-900">آقای کنکور</div>
              <div className="text-xs text-slate-500">ورود و شروع تست رایگان ۲۴ ساعته</div>
            </div>
          </Link>
        </div>

        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xl shadow-slate-200/50 sm:p-8">
          {step === "phone" ? (
            <form onSubmit={handleRequestOtp} className="space-y-5">
              <div>
                <h1 className="text-lg font-bold text-slate-900">ورود یا ثبت‌نام سریع</h1>
                <p className="mt-1 text-xs leading-6 text-slate-500">
                  شماره موبایل خود را وارد کنید؛ برای کاربران جدید تست رایگان ۲۴ ساعته به‌صورت خودکار فعال می‌شود.
                </p>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  شماره موبایل
                </label>
                <div className="relative">
                  <Smartphone className="pointer-events-none absolute right-3.5 top-3 h-5 w-5 text-slate-400" />
                  <input
                    type="tel"
                    dir="ltr"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="09123456789"
                    className="w-full rounded-xl border border-slate-300 bg-slate-50 py-2.5 pl-4 pr-11 text-left text-sm font-medium text-slate-900 outline-none transition focus:border-brand-500 focus:bg-white focus:ring-2 focus:ring-brand-500/20"
                  />
                </div>
              </div>

              {error && (
                <div className="rounded-xl bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand-600 py-3 text-sm font-bold text-white shadow-md shadow-brand-600/20 transition hover:bg-brand-700 disabled:opacity-60"
              >
                <Sparkles className="h-4 w-4" />
                {loading ? "در حال ارسال کد..." : "دریافت کد تایید پیامکی"}
              </button>
            </form>
          ) : (
            <form onSubmit={handleVerifyOtp} className="space-y-4">
              <button
                type="button"
                onClick={() => setStep("phone")}
                className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-brand-600"
              >
                <ArrowRight className="h-3.5 w-3.5" />
                ویرایش شماره ({phone})
              </button>

              {devOtp && (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-800">
                  <span className="font-bold">حالت دمو:</span> کد تایید شما{" "}
                  <span dir="ltr" className="rounded bg-white px-2 py-0.5 font-mono font-bold">
                    {devOtp}
                  </span>{" "}
                  است (به‌صورت خودکار پر شد).
                </div>
              )}

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  کد تایید ۵ رقمی
                </label>
                <input
                  type="text"
                  dir="ltr"
                  required
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-slate-50 py-2.5 text-center font-mono text-lg font-bold tracking-[0.4em] text-slate-900 outline-none focus:border-brand-500 focus:bg-white"
                />
              </div>

              {isNewUser && (
                <div className="space-y-3 rounded-2xl bg-slate-50 p-4 border border-slate-200/70">
                  <div className="text-xs font-bold text-slate-700">تکمیل پروفایل اولیه</div>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="نام و نام خانوادگی"
                    className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm outline-none focus:border-brand-500"
                  />
                  <div className="grid grid-cols-3 gap-2">
                    <select
                      value={role}
                      onChange={(e) => setRole(e.target.value as "STUDENT" | "TEACHER" | "ADVISOR")}
                      className="rounded-xl border border-slate-300 bg-white px-2.5 py-2 text-xs font-medium"
                    >
                      <option value="STUDENT">دانش‌آموز</option>
                      <option value="TEACHER">دبیر</option>
                      <option value="ADVISOR">مشاور</option>
                    </select>
                    <select
                      value={majorSlug}
                      onChange={(e) => setMajorSlug(e.target.value)}
                      className="rounded-xl border border-slate-300 bg-white px-2.5 py-2 text-xs font-medium"
                    >
                      <option value="tajrobi">تجربی</option>
                      <option value="riyazi">ریاضی</option>
                      <option value="ensani">انسانی</option>
                    </select>
                    <select
                      value={grade}
                      onChange={(e) => setGrade(Number(e.target.value))}
                      className="rounded-xl border border-slate-300 bg-white px-2.5 py-2 text-xs font-medium"
                    >
                      <option value={10}>دهم</option>
                      <option value={11}>یازدهم</option>
                      <option value={12}>دوازدهم</option>
                      <option value={13}>پشت کنکور</option>
                    </select>
                  </div>
                </div>
              )}

              {error && (
                <div className="rounded-xl bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand-600 py-3 text-sm font-bold text-white shadow-md transition hover:bg-brand-700 disabled:opacity-60"
              >
                <ShieldCheck className="h-4 w-4" />
                {loading ? "در حال ورود..." : "تایید و ورود به سامانه"}
              </button>
            </form>
          )}

          {/* Instant Demo Role Switcher */}
          <div className="mt-6 border-t border-slate-100 pt-5">
            <div className="mb-3 text-center text-xs font-semibold text-slate-500">
              ورود سریع با حساب‌های دمو (برای بررسی کامل پنل‌ها)
            </div>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
              <button
                type="button"
                disabled={loading}
                onClick={() => quickDemoLogin("09120000001")}
                className="flex items-center justify-center gap-1.5 rounded-xl border border-brand-200 bg-brand-50 px-3 py-2 text-xs font-bold text-brand-700 transition hover:bg-brand-100"
              >
                <GraduationCap className="h-4 w-4" />
                دانش‌آموز
              </button>
              <button
                type="button"
                disabled={loading}
                onClick={() => quickDemoLogin("09120000002")}
                className="flex items-center justify-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50 px-3 py-2 text-xs font-bold text-indigo-700 transition hover:bg-indigo-100"
              >
                <Users className="h-4 w-4" />
                دبیر / مشاور
              </button>
              <button
                type="button"
                disabled={loading}
                onClick={() => quickDemoLogin("09120000003")}
                className="flex items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-slate-100 px-3 py-2 text-xs font-bold text-slate-800 transition hover:bg-slate-200"
              >
                <Shield className="h-4 w-4" />
                ادمین CMS
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
