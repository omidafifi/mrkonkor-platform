"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BookOpenCheck,
  LayoutDashboard,
  Database,
  SlidersHorizontal,
  BrainCircuit,
  FileText,
  BarChart3,
  Trophy,
  Users,
  Shield,
  LogOut,
  Menu,
  X,
  CreditCard,
  Flame,
  Sparkles,
} from "lucide-react";
import { cn, roleLabel, toPersianDigits } from "@/lib/utils";

export interface ShellUser {
  id: string;
  fullName: string;
  phone: string;
  role: string;
  xpPoints: number;
  streakDays: number;
  planType: string;
  grade: number;
  majorName?: string;
}

const STUDENT_NAV = [
  { href: "/dashboard", label: "داشبورد من", icon: LayoutDashboard },
  { href: "/dashboard/question-bank", label: "بانک سوال و تست", icon: Database },
  { href: "/dashboard/exam-builder", label: "آزمون‌ساز شخصی", icon: SlidersHorizontal },
  { href: "/dashboard/smart-exam", label: "آزمون هوشمند", icon: BrainCircuit },
  { href: "/dashboard/final-exams", label: "تمرین امتحان نهایی", icon: FileText },
  { href: "/dashboard/reports", label: "کارنامه‌ها و تحلیل", icon: BarChart3 },
  { href: "/dashboard/club", label: "باشگاه پیشرفت", icon: Trophy },
  { href: "/pricing", label: "اشتراک و ارتقا", icon: CreditCard },
];

const TEACHER_NAV = [
  { href: "/panel", label: "پنل دبیر و مشاور", icon: Users },
  { href: "/dashboard/question-bank", label: "بانک سوال", icon: Database },
  { href: "/dashboard/exam-builder", label: "ساخت آزمون", icon: SlidersHorizontal },
  { href: "/dashboard/reports", label: "کارنامه‌ها", icon: BarChart3 },
];

const ADMIN_NAV = [
  { href: "/admin", label: "مدیریت و بانک سوال", icon: Shield },
  { href: "/panel", label: "نمای پنل دبیر", icon: Users },
  { href: "/dashboard", label: "نمای پنل دانش‌آموز", icon: LayoutDashboard },
];

export function DashboardShell({
  user,
  section = "student",
  children,
}: {
  user: ShellUser;
  section?: "student" | "teacher" | "admin";
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems =
    section === "admin"
      ? ADMIN_NAV
      : section === "teacher"
      ? TEACHER_NAV
      : STUDENT_NAV;

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  }

  return (
    <div className="min-h-screen bg-slate-50 lg:flex">
      {/* Desktop Sidebar */}
      <aside className="hidden w-72 shrink-0 flex-col border-l border-slate-200 bg-white lg:flex">
        <div className="flex h-16 items-center gap-2.5 border-b border-slate-100 px-5">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-600 text-white">
              <BookOpenCheck className="h-5 w-5" />
            </div>
            <div>
              <div className="text-sm font-extrabold text-slate-900">آقای کنکور</div>
              <div className="text-[11px] text-slate-500">{roleLabel(user.role)}</div>
            </div>
          </Link>
        </div>

        {/* User summary card */}
        <div className="m-4 rounded-2xl bg-gradient-to-br from-brand-50 to-indigo-50 p-4 ring-1 ring-brand-100">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm font-bold text-slate-900">{user.fullName}</div>
              <div className="text-xs text-slate-500">
                {user.majorName ? `${user.majorName} • ` : ""}
                پایه {toPersianDigits(user.grade)}
              </div>
            </div>
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-xs font-bold text-amber-800">
              <Flame className="h-3.5 w-3.5 text-amber-600" />
              {toPersianDigits(user.streakDays)}
            </span>
          </div>
          <div className="mt-3 flex items-center justify-between border-t border-brand-100 pt-2.5 text-xs">
            <span className="inline-flex items-center gap-1 font-semibold text-brand-700">
              <Sparkles className="h-3.5 w-3.5" />
              {toPersianDigits(user.xpPoints)} امتیاز
            </span>
            <span className="rounded-md bg-white px-2 py-0.5 font-medium text-emerald-700 shadow-sm">
              {user.planType === "FREE_TRIAL" ? "تست رایگان ۲۴h" : "اشتراک فعال"}
            </span>
          </div>
        </div>

        <nav className="flex-1 space-y-1 px-3 py-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active =
              pathname === item.href ||
              (item.href !== "/dashboard" &&
                item.href !== "/panel" &&
                item.href !== "/admin" &&
                pathname.startsWith(item.href));
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition",
                  active
                    ? "bg-brand-600 text-white shadow-sm shadow-brand-600/20"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                )}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-slate-100 p-4 space-y-2">
          {user.role === "ADMIN" && section !== "admin" && (
            <Link
              href="/admin"
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-3 py-2 text-xs font-semibold text-white hover:bg-slate-800"
            >
              <Shield className="h-3.5 w-3.5" />
              ورود به پنل ادمین
            </Link>
          )}
          {(user.role === "TEACHER" || user.role === "ADVISOR" || user.role === "ADMIN") &&
            section === "student" && (
              <Link
                href="/panel"
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-50 px-3 py-2 text-xs font-semibold text-indigo-700 hover:bg-indigo-100"
              >
                <Users className="h-3.5 w-3.5" />
                رفتن به پنل دبیر و مشاور
              </Link>
            )}
          <button
            onClick={handleLogout}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 transition hover:bg-rose-50 hover:text-rose-600 hover:border-rose-200"
          >
            <LogOut className="h-4 w-4" />
            خروج از حساب کاربری
          </button>
        </div>
      </aside>

      {/* Mobile top bar */}
      <div className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-slate-200 bg-white px-4 lg:hidden">
        <Link href="/" className="flex items-center gap-2 font-extrabold text-slate-900">
          <BookOpenCheck className="h-5 w-5 text-brand-600" />
          آقای کنکور
        </Link>
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="rounded-lg border border-slate-200 p-1.5 text-slate-700"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 bg-slate-900/50 lg:hidden" onClick={() => setMobileOpen(false)}>
          <div
            className="h-full w-72 bg-white p-4 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between border-b pb-3">
              <div className="font-bold text-slate-900">{user.fullName}</div>
              <button onClick={() => setMobileOpen(false)}>
                <X className="h-5 w-5 text-slate-500" />
              </button>
            </div>
            <nav className="space-y-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
                  >
                    <Icon className="h-4 w-4" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
              <button
                onClick={handleLogout}
                className="mt-4 flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-medium text-rose-600 hover:bg-rose-50"
              >
                <LogOut className="h-4 w-4" />
                خروج
              </button>
            </nav>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1 overflow-x-hidden p-4 sm:p-6 lg:p-8">
        <div className="mx-auto max-w-6xl">{children}</div>
      </main>
    </div>
  );
}
