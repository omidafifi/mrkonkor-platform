"use client";

import React, { useState } from "react";
import Link from "next/link";
import { X, ArrowLeft, Check, Copy, PhoneCall } from "lucide-react";

const QUICK_ANSWERS = [
  {
    q: "تست رایگان ۲۴ ساعته چطور فعال میشه؟",
    a: "کافیه با شماره موبایل وارد بشید؛ بدون نیاز به کارت بانکی، ۲۴ ساعت کامل تمام امکانات بانک سوال و آزمون‌ساز براتون باز میشه.",
    cta: { label: "شروع تست رایگان", href: "/auth" },
  },
  {
    q: "کد تخفیف خرید اشتراک چیه؟",
    a: "با کد KONKOOR20 در صفحه تعرفه‌ها ۲۰٪ تخفیف آنی روی اشتراک‌های دانش‌آموزی و پنل دبیران می‌گیرید.",
    cta: { label: "رفتن به تعرفه‌ها", href: "/pricing" },
    coupon: "KONKOOR20",
  },
  {
    q: "دبیرم؛ چطور آزمون PDF برگزار کنم؟",
    a: "در پنل دبیر کلاس بسازید، لینک دفترچه PDF و کلید سوالات رو وارد کنید تا برای کل کلاس پاسخ‌برگ دیجیتال و کارنامه تراز صادر بشه.",
    cta: { label: "ورود به پنل دبیر", href: "/teachers" },
  },
];

export function FloatingHelperOrb() {
  const [open, setOpen] = useState(false);
  const [showBubble, setShowBubble] = useState(true);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [copied, setCopied] = useState(false);

  function copyCoupon(code: string) {
    navigator.clipboard?.writeText(code).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  return (
    <div className="fixed bottom-5 left-5 z-40 flex flex-col items-start gap-3">
      {/* Interactive Mini Advisor Drawer */}
      {open && (
        <div className="w-[320px] max-w-[calc(100vw-2.5rem)] overflow-hidden rounded-3xl border border-paper-300 bg-white shadow-[0_24px_60px_-18px_rgba(20,24,31,0.28)]">
          <div className="flex items-center justify-between border-b border-paper-200 bg-ink-950 px-5 py-3.5 text-white">
            <div>
              <div className="text-xs font-black">راهنمای سریع آقای کنکور</div>
              <div className="text-[10.5px] text-brand-200">
                پاسخ فوری و دسترسی به بخش‌های مهم
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="rounded-full p-1 text-paper-300 hover:bg-white/10 hover:text-white"
              aria-label="بستن راهنما"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="p-4 space-y-2.5">
            {QUICK_ANSWERS.map((item, idx) => {
              const active = selectedIdx === idx;
              return (
                <div
                  key={item.q}
                  className="overflow-hidden rounded-2xl border border-paper-200 bg-paper-50/70"
                >
                  <button
                    type="button"
                    onClick={() => setSelectedIdx(active ? null : idx)}
                    className="flex w-full items-center justify-between px-3.5 py-2.5 text-right text-xs font-bold text-ink-950 hover:bg-paper-100"
                  >
                    <span>{item.q}</span>
                    <span className="text-brand-600 text-sm">{active ? "−" : "+"}</span>
                  </button>

                  {active && (
                    <div className="border-t border-paper-200 bg-white px-3.5 py-3 space-y-2.5 text-[11.5px] leading-6 text-ink-600">
                      <p>{item.a}</p>
                      <div className="flex flex-wrap items-center gap-2">
                        <Link
                          href={item.cta.href}
                          onClick={() => setOpen(false)}
                          className="inline-flex items-center gap-1 rounded-lg bg-brand-600 px-3 py-1.5 text-[11px] font-bold text-white hover:bg-brand-700"
                        >
                          {item.cta.label}
                          <ArrowLeft className="h-3 w-3" />
                        </Link>
                        {item.coupon && (
                          <button
                            type="button"
                            onClick={() => copyCoupon(item.coupon!)}
                            className="inline-flex items-center gap-1 rounded-lg border border-paper-300 bg-paper-50 px-2.5 py-1.5 font-mono text-[11px] font-bold text-ink-800 hover:border-brand-600"
                          >
                            {copied ? (
                              <>
                                <Check className="h-3 w-3 text-brand-600" />
                                کپی شد
                              </>
                            ) : (
                              <>
                                <Copy className="h-3 w-3" />
                                {item.coupon}
                              </>
                            )}
                          </button>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}

            <div className="flex items-center justify-between border-t border-paper-200 pt-3 text-[11px] text-ink-600">
              <span className="inline-flex items-center gap-1.5">
                <PhoneCall className="h-3.5 w-3.5 text-brand-600" />
                پشتیبانی: ۰۲۱-۹۱۰۹۰۰۰۰
              </span>
              <Link
                href="/#konkoor-lab"
                onClick={() => setOpen(false)}
                className="font-bold text-terracotta-600 hover:underline"
              >
                شبیه‌ساز تراز
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Botostart-inspired Luminous Orb + Friendly Persian Speech Pill */}
      <div className="flex items-center gap-2.5">
        <button
          type="button"
          onClick={() => {
            setOpen(!open);
            setShowBubble(false);
          }}
          aria-label="راهنمای سریع آقای کنکور"
          className="helper-orb relative flex h-13 w-13 h-[52px] w-[52px] items-center justify-center rounded-full border-2 border-white/80 transition hover:scale-105"
        >
          <span className="h-2.5 w-2.5 rounded-full bg-white/90 shadow-[0_0_12px_rgba(255,255,255,0.95)]" />
        </button>

        {showBubble && !open && (
          <div className="relative flex items-center gap-2 rounded-full border border-terracotta-500/20 bg-ink-950 px-4 py-2 text-xs font-bold text-white shadow-lg">
            <button
              type="button"
              onClick={() => {
                setOpen(true);
                setShowBubble(false);
              }}
              className="hover:text-brand-200"
            >
              اگه سوالی داری من هستم
            </button>
            <button
              type="button"
              onClick={() => setShowBubble(false)}
              aria-label="بستن پیام"
              className="text-paper-300/70 hover:text-white"
            >
              <X className="h-3 w-3" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
