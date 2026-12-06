"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { User, Menu, X } from "lucide-react";
import { ThemeToggle } from "@/components/ui/ThemeToggle";

interface NavUser {
  fullName: string;
  roleLabelText: string;
  panelHref: string;
}

export function FloatingNavClient({ user }: { user: NavUser | null }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const links = [
    { href: "/#konkoor-lab", label: "شبیه‌ساز تراز" },
    { href: "/teachers", label: "پنل دبیر و مشاور" },
    { href: "/pricing", label: "تعرفه‌ها" },
    { href: "/blog", label: "مجله و بودجه‌بندی" },
  ];

  return (
    <header className="sticky top-0 z-40 px-4 pt-4 pb-2 sm:px-6">
      <div className="mx-auto max-w-5xl">
        {/* Botostart-inspired Floating Capsule Navbar */}
        <div className="flex h-[62px] items-center justify-between gap-3 rounded-full border border-paper-200 bg-white/95 px-3 shadow-[0_14px_38px_-16px_rgba(20,24,31,0.2)] backdrop-blur-xl dark:border-[#2c3645] dark:bg-[#161c23]/95 sm:px-4">
          {/* Right Side: Circular Glossy Brand Emblem + Featured Outlined Pill Link */}
          <div className="flex items-center gap-2.5 sm:gap-3.5">
            <Link
              href="/"
              className="group flex items-center gap-2.5 pr-0.5"
              aria-label="صفحه اصلی آقای کنکور"
            >
              <span className="btn-glossy flex h-10 w-10 items-center justify-center rounded-full text-white">
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 36 36"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  aria-hidden="true"
                >
                  <path
                    d="M9.5 25L15.4 10.5H20.1L26 25H21.9L20.7 21.7H14.8L13.6 25H9.5ZM15.9 18.4H19.6L17.75 13.4L15.9 18.4Z"
                    fill="#FAF9F6"
                  />
                  <circle cx="28" cy="9" r="3.2" fill="#F9E2D7" />
                </svg>
              </span>
              <span className="hidden text-sm font-black tracking-tight text-ink-950 lg:inline">
                آقای کنکور
              </span>
            </Link>

            {/* Outlined Featured Pill Link (like "دوره‌ها" in Botostart) */}
            <Link
              href="/dashboard/question-bank"
              className="rounded-xl border-2 border-brand-600/85 bg-brand-50/40 px-3.5 py-1.5 text-xs font-extrabold text-brand-700 transition hover:bg-brand-600 hover:text-white"
            >
              بانک سوال
            </Link>
          </div>

          {/* Center Clean Navigation Links */}
          <nav className="hidden items-center gap-6 text-[13px] font-bold text-ink-800 md:flex">
            {links.map((item) => {
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`transition hover:text-brand-600 ${
                    active ? "text-brand-700" : "text-ink-800"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Left Side: Theme Toggle + Glossy Pill Auth CTA + Mobile Trigger */}
          <div className="flex items-center gap-2">
            <ThemeToggle compact />
            {user ? (
              <Link
                href={user.panelHref}
                className="btn-glossy inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-extrabold text-white"
              >
                <User className="h-3.5 w-3.5" />
                <span className="max-w-[110px] truncate">{user.fullName}</span>
                <span className="hidden rounded-full bg-white/15 px-2 py-0.5 text-[10px] sm:inline">
                  {user.roleLabelText}
                </span>
              </Link>
            ) : (
              <Link
                href="/auth"
                className="btn-glossy inline-flex items-center gap-1.5 rounded-full px-5 py-2.5 text-xs font-extrabold text-white"
              >
                <span>ورود</span>
                <span className="opacity-50">|</span>
                <span>ثبت‌نام</span>
              </Link>
            )}

            <button
              type="button"
              onClick={() => setOpen(!open)}
              aria-label="باز کردن منو"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-paper-200 bg-paper-50 text-ink-800 md:hidden"
            >
              {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Pill Panel */}
        {open && (
          <div className="mt-2 rounded-2xl border border-paper-200 bg-white/95 p-3 shadow-xl backdrop-blur-xl md:hidden">
            <nav className="flex flex-col gap-1 text-xs font-bold text-ink-800">
              {links.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className="rounded-xl px-3.5 py-2.5 transition hover:bg-paper-100 hover:text-brand-700"
                >
                  {item.label}
                </Link>
              ))}
              <Link
                href="/dashboard/exam-builder"
                onClick={() => setOpen(false)}
                className="rounded-xl px-3.5 py-2.5 text-brand-700 hover:bg-brand-50"
              >
                آزمون‌ساز شخصی
              </Link>
            </nav>
          </div>
        )}
      </div>
    </header>
  );
}
