"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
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
} from "lucide-react";
import { cn, roleLabel, toPersianDigits } from "@/lib/utils";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { ThemeToggle } from "@/components/ui/ThemeToggle";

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
  { href: "/dashboard", label: "میز کار من", icon: LayoutDashboard },
  { href: "/dashboard/question-bank", label: "بانک سوال و تست", icon: Database },
  { href: "/dashboard/exam-builder", label: "آزمون‌ساز شخصی", icon: SlidersHorizontal },
  { href: "/dashboard/smart-exam", label: "آزمون هوشمند", icon: BrainCircuit },
  { href: "/dashboard/final-exams", label: "تمرین امتحان نهایی", icon: FileText },
  { href: "/dashboard/reports", label: "کارنامه‌ها و تحلیل", icon: BarChart3 },
  { href: "/dashboard/club", label: "باشگاه پیشرفت", icon: Trophy },
  { href: "/dashboard/billing", label: "اشتراک و تراکنش‌ها", icon: CreditCard },
];

const TEACHER_NAV = [
  { href: "/panel", label: "کلاس‌ها و آزمون‌ها", icon: Users },
  { href: "/dashboard/question-bank", label: "بانک سوال", icon: Database },
  { href: "/dashboard/exam-builder", label: "آزمون‌ساز", icon: SlidersHorizontal },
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
    <div className="min-h-screen bg-paper-50 lg:flex">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col border-l border-paper-200 bg-white lg:flex">
        <div className="flex h-16 items-center justify-between border-b border-paper-200 px-5">
          <Link href="/">
            <BrandLogo />
          </Link>
          <ThemeToggle compact />
        </div>

        {/* Grounded User Summary Strip */}
        <div className="border-b border-paper-200 bg-paper-50/70 px-5 py-4">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <div className="truncate text-xs font-extrabold text-ink-950">
                {user.fullName}
              </div>
              <div className="text-[11px] text-ink-600">
                {roleLabel(user.role)} • پایه {toPersianDigits(user.grade)}
              </div>
            </div>
            <span className="inline-flex shrink-0 items-center gap-1 rounded-md border border-paper-200 bg-white px-2 py-0.5 text-[11px] font-bold text-terracotta-600 tabular-nums-fa">
              <Flame className="h-3 w-3" />
              {toPersianDigits(user.streakDays)}
            </span>
          </div>
          <div className="mt-2.5 flex items-center justify-between text-[11px]">
            <span className="font-bold text-brand-700 tabular-nums-fa">
              {toPersianDigits(user.xpPoints)} امتیاز
            </span>
            <span className="rounded bg-brand-50 px-1.5 py-0.5 font-semibold text-brand-700">
              {user.planType === "FREE_TRIAL" ? "تست ۲۴ ساعته" : "اشتراک فعال"}
            </span>
          </div>
        </div>

        <nav className="flex-1 space-y-0.5 px-3 py-3">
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
                  "flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-[13px] font-semibold transition",
                  active
                    ? "bg-brand-50 text-brand-700 ring-1 ring-brand-200/80"
                    : "text-ink-600 hover:bg-paper-100 hover:text-ink-950"
                )}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-paper-200 p-3.5 space-y-2">
          {user.role === "ADMIN" && section !== "admin" && (
            <Link
              href="/admin"
              className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-ink-950 px-3 py-2 text-xs font-bold text-white hover:bg-ink-800"
            >
              <Shield className="h-3.5 w-3.5" />
              پنل ادمین
            </Link>
          )}
          {(user.role === "TEACHER" || user.role === "ADVISOR" || user.role === "ADMIN") &&
            section === "student" && (
              <Link
                href="/panel"
                className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-paper-300 bg-paper-50 px-3 py-2 text-xs font-bold text-ink-800 hover:bg-paper-100"
              >
                <Users className="h-3.5 w-3.5" />
                پنل دبیر و مشاور
              </Link>
            )}
          <button
            onClick={handleLogout}
            className="flex w-full items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold text-ink-600 transition hover:bg-[#FDEFEF] hover:text-[#B83232]"
          >
            <LogOut className="h-3.5 w-3.5" />
            خروج از حساب
          </button>
        </div>
      </aside>

      {/* Mobile Top Bar */}
      <div className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-paper-200 bg-white px-4 lg:hidden">
        <Link href="/">
          <BrandLogo compact />
        </Link>
        <div className="flex items-center gap-2">
          <ThemeToggle compact />
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="rounded-lg border border-paper-200 p-1.5 text-ink-800"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-ink-950/50 lg:hidden"
          onClick={() => setMobileOpen(false)}
        >
          <div
            className="h-full w-64 bg-white p-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between border-b border-paper-200 pb-3">
              <div className="text-sm font-extrabold text-ink-950">{user.fullName}</div>
              <button onClick={() => setMobileOpen(false)}>
                <X className="h-4 w-4 text-ink-600" />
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
                    className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-semibold text-ink-800 hover:bg-paper-100"
                  >
                    <Icon className="h-4 w-4" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
              <button
                onClick={handleLogout}
                className="mt-4 flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold text-[#B83232] hover:bg-[#FDEFEF]"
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
        <div className="mx-auto max-w-5xl">{children}</div>
      </main>
    </div>
  );
}
