"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Check, Smartphone } from "lucide-react";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { ThemeToggle } from "@/components/ui/ThemeToggle";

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
    <div className="grid min-h-screen grid-cols-1 bg-paper-50 lg:grid-cols-12">
      {/* Right Column: Clean Login Form */}
      <div className="flex flex-col justify-between bg-white px-6 py-8 sm:px-12 lg:col-span-7 lg:px-16">
        <div className="flex items-center justify-between">
          <Link href="/">
            <BrandLogo />
          </Link>
          <div className="flex items-center gap-3">
            <ThemeToggle compact />
            <Link
              href="/"
              className="text-xs font-semibold text-ink-600 hover:text-ink-950"
            >
              بازگشت به صفحه اصلی
            </Link>
          </div>
        </div>

        <div className="mx-auto my-12 w-full max-w-md">
          {step === "phone" ? (
            <form onSubmit={handleRequestOtp} className="space-y-5">
              <div>
                <h1 className="text-2xl font-black text-ink-950">ورود یا ساخت حساب کاربری</h1>
                <p className="mt-2 text-xs leading-6 text-ink-600">
                  شماره موبایل خود را وارد کنید. برای حساب‌های جدید، تست رایگان ۲۴ ساعته به‌صورت خودکار فعال می‌شود.
                </p>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold text-ink-800">
                  شماره موبایل
                </label>
                <div className="relative">
                  <Smartphone className="pointer-events-none absolute right-3.5 top-3 h-4 w-4 text-ink-400" />
                  <input
                    type="tel"
                    dir="ltr"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="09123456789"
                    className="w-full rounded-xl border border-paper-300 bg-paper-50 py-2.5 pl-4 pr-10 text-left text-sm font-semibold text-ink-950 outline-none transition focus:border-brand-600 focus:bg-white"
                  />
                </div>
              </div>

              {error && (
                <div className="rounded-xl border border-[#B83232]/20 bg-[#FDEFEF] px-3.5 py-2.5 text-xs font-semibold text-[#7D1D1D]">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-xl bg-brand-600 py-3 text-sm font-bold text-white transition hover:bg-brand-700 disabled:opacity-60"
              >
                {loading ? "در حال ارسال کد..." : "ارسال کد تایید"}
              </button>
            </form>
          ) : (
            <form onSubmit={handleVerifyOtp} className="space-y-4">
              <button
                type="button"
                onClick={() => setStep("phone")}
                className="inline-flex items-center gap-1 text-xs font-semibold text-ink-600 hover:text-brand-600"
              >
                <ArrowRight className="h-3.5 w-3.5" />
                تغییر شماره ({phone})
              </button>

              <h1 className="text-xl font-black text-ink-950">کد تایید را وارد کنید</h1>

              {devOtp && (
                <div className="rounded-xl border border-brand-200 bg-brand-50 p-3 text-xs text-brand-900">
                  کد تست دمو:{" "}
                  <span dir="ltr" className="rounded bg-white px-2 py-0.5 font-mono font-bold">
                    {devOtp}
                  </span>
                </div>
              )}

              <div>
                <input
                  type="text"
                  dir="ltr"
                  required
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  className="w-full rounded-xl border border-paper-300 bg-paper-50 py-3 text-center font-mono text-lg font-bold tracking-[0.45em] text-ink-950 outline-none focus:border-brand-600 focus:bg-white"
                />
              </div>

              {isNewUser && (
                <div className="space-y-3 rounded-xl border border-paper-200 bg-paper-50 p-4">
                  <div className="text-xs font-bold text-ink-800">مشخصات پایه</div>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="نام و نام خانوادگی"
                    className="w-full rounded-lg border border-paper-300 bg-white px-3 py-2 text-xs outline-none focus:border-brand-600"
                  />
                  <div className="grid grid-cols-3 gap-2">
                    <select
                      value={role}
                      onChange={(e) => setRole(e.target.value as "STUDENT" | "TEACHER" | "ADVISOR")}
                      className="rounded-lg border border-paper-300 bg-white px-2 py-2 text-xs"
                    >
                      <option value="STUDENT">دانش‌آموز</option>
                      <option value="TEACHER">دبیر</option>
                      <option value="ADVISOR">مشاور</option>
                    </select>
                    <select
                      value={majorSlug}
                      onChange={(e) => setMajorSlug(e.target.value)}
                      className="rounded-lg border border-paper-300 bg-white px-2 py-2 text-xs"
                    >
                      <option value="tajrobi">تجربی</option>
                      <option value="riyazi">ریاضی</option>
                      <option value="ensani">انسانی</option>
                    </select>
                    <select
                      value={grade}
                      onChange={(e) => setGrade(Number(e.target.value))}
                      className="rounded-lg border border-paper-300 bg-white px-2 py-2 text-xs"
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
                <div className="rounded-xl border border-[#B83232]/20 bg-[#FDEFEF] px-3.5 py-2.5 text-xs font-semibold text-[#7D1D1D]">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-xl bg-brand-600 py-3 text-sm font-bold text-white transition hover:bg-brand-700 disabled:opacity-60"
              >
                {loading ? "در حال بررسی..." : "تایید و ورود"}
              </button>
            </form>
          )}

          {/* Subtle Demo Account Switcher */}
          <div className="mt-10 border-t border-paper-200 pt-6">
            <div className="mb-3 text-[11px] font-bold text-ink-400">
              ورود سریع برای بررسی پنل‌ها (حساب‌های نمونه):
            </div>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                disabled={loading}
                onClick={() => quickDemoLogin("09120000001")}
                className="rounded-lg border border-paper-300 bg-paper-50 px-3 py-2 text-xs font-bold text-ink-800 transition hover:border-brand-600 hover:bg-brand-50 hover:text-brand-700"
              >
                دانش‌آموز
              </button>
              <button
                type="button"
                disabled={loading}
                onClick={() => quickDemoLogin("09120000002")}
                className="rounded-lg border border-paper-300 bg-paper-50 px-3 py-2 text-xs font-bold text-ink-800 transition hover:border-brand-600 hover:bg-brand-50 hover:text-brand-700"
              >
                دبیر / مشاور
              </button>
              <button
                type="button"
                disabled={loading}
                onClick={() => quickDemoLogin("09120000003")}
                className="rounded-lg border border-paper-300 bg-paper-50 px-3 py-2 text-xs font-bold text-ink-800 transition hover:border-brand-600 hover:bg-brand-50 hover:text-brand-700"
              >
                ادمین CMS
              </button>
            </div>
          </div>
        </div>

        <div className="text-[11px] text-ink-400">
          ورود به معنای پذیرش قوانین استفاده از سامانه آقای کنکور است.
        </div>
      </div>

      {/* Left Column: Handwritten Notebook Photo Panel (Zero AI Faces!) */}
      <div className="relative hidden flex-col justify-between overflow-hidden bg-ink-950 p-12 text-white lg:col-span-5 lg:flex">
        <img
          src="/images/notebook-sheet.jpg"
          alt="برگه جزوه و فرمول‌های کنکوری آقای کنکور"
          className="absolute inset-0 h-full w-full object-cover opacity-25"
        />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(15,92,82,0.88)_0%,rgba(20,24,31,0.94)_100%)]" />

        <div className="relative z-10 text-xs font-bold text-brand-200">
          سامانه جامع آمادگی کنکور ۱۴۰۵ و امتحانات نهایی
        </div>

        <div className="relative z-10 space-y-6">
          <h2 className="text-2xl font-black leading-10">
            هر تست را دقیق تحلیل کنید؛ نقاط ضعف خود را قبل از جلسه اصلی بشناسید.
          </h2>
          <ul className="space-y-3.5 text-xs leading-6 text-paper-100/90">
            {[
              "بانک تست تفکیک‌شده تا زیرمبحث با پاسخ تشریحی استاندارد",
              "آزمون‌ساز زمان‌دار با نمره منفی کنکور و ردیابی سوالات شک‌دار",
              "تمرین تشریحی امتحان نهایی همراه با ریزبارم رسمی",
              "پنل مجزا برای دبیران و مشاوران جهت برگزاری آزمون کلاسی و PDF",
            ].map((item) => (
              <li key={item} className="flex items-start gap-2.5">
                <Check className="mt-1 h-4 w-4 shrink-0 text-terracotta-100" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="relative z-10 border-t border-white/15 pt-5 text-xs text-paper-200/80">
          پشتیبانی همه‌روزه از ۹ تا ۲۱ — ۰۲۱-۹۱۰۹۰۰۰۰
        </div>
      </div>
    </div>
  );
}
