"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Check } from "lucide-react";
import { toPersianDigits } from "@/lib/utils";

const CHAPTERS = [
  {
    id: "bank",
    num: "۰۱",
    title: "بانک سوال درختی تا سطح زیرمبحث",
    subtitle: "فیلتر ترکیبی بر اساس فصل، سال کنکور، درجه سختی و یادداشت شخصی",
    image: "/images/notebook-sheet.jpg",
    caption: "فرمول‌ها و پاسخ‌نامه‌های کاملاً تشریحی",
    overlayTitle: "زیست‌شناسی ۳ — فصل اول",
    overlayTag: "۴۸ تست کنکور + تشریحی",
    points: [
      "تفکیک دقیق سوالات کنکور سراسری ۱۴۰۳ و ۱۴۰۲ از تست‌های تألیفی",
      "نمایش فوری پاسخ‌نامه تشریحی با فرمول‌های استاندارد ریاضی و شیمی",
      "دفترچه نشان‌دارها و ثبت یادداشت شخصی روی هر سوال",
    ],
    ctaHref: "/dashboard/question-bank",
    ctaLabel: "ورود به بانک سوال",
  },
  {
    id: "exam",
    num: "۰۲",
    title: "آزمون‌ساز زمان‌دار با ردیابی سوالات شک‌دار",
    subtitle: "دقیقاً به سبک دفترچه واقعی و پاسخ‌برگ استاندارد کنکور سراسری",
    image: "/images/hero-study.jpg",
    caption: "شبیه‌سازی واقعی جلسه آزمون",
    overlayTitle: "پاسخ‌برگ دیجیتال • ۱۴:۲۸ مانده",
    overlayTag: "نمره منفی کنکور فعال",
    points: [
      "تنظیم دلخواه تعداد سوال، دفترچه‌بندی و زمان استاندارد یا سفارشی",
      "دکمه علامت‌گذاری «سوال شک‌دار» برای کشف الگوی غلط‌های بی‌دقت",
      "ذخیره خودکار پاسخ‌ها در لحظه حتی در صورت قطعی موقت اینترنت",
    ],
    ctaHref: "/dashboard/exam-builder",
    ctaLabel: "ساخت آزمون جدید",
  },
  {
    id: "final",
    num: "۰۳",
    title: "تمرین تشریحی امتحان نهایی با ریزبارم",
    subtitle: "کسب حداکثر تراز سوابق تحصیلی (۶۰٪ قطعی) در کنار مطالعه تستی",
    image: "/images/campus-dream.jpg",
    caption: "آمادگی هدفمند برای نمره ۲۰ نهایی",
    overlayTitle: "نهایی خرداد ۱۴۰۳ • بارم ۱.۵ نمره",
    overlayTag: "خودارزیابی از ۲۰",
    points: [
      "آرشیو سوالات تشریحی امتحانات نهایی تفکیک‌شده فصل به فصل",
      "مقایسه پاسخ نوشتاری شما با کلید و ریزبارم رسمی آموزش‌وپرورش",
      "محاسبه آنی نمره از ۲۰ برای شناسایی مباحث نیازمند مرور تشریحی",
    ],
    ctaHref: "/dashboard/final-exams",
    ctaLabel: "تمرین امتحان نهایی",
  },
  {
    id: "analytics",
    num: "۰۴",
    title: "کارنامه تحلیلی، تراز و آزمون هوشمند جبرانی",
    subtitle: "به‌جای تست‌زنی پراکنده، دقیقاً روی مباحثی کار کنید که بیشترین رشد تراز را دارند",
    image: "/images/mentor-desk.jpg",
    caption: "تحلیل داده‌محور عملکرد داوطلب",
    overlayTitle: "تراز آخرین آزمون: ۶,۸۴۰",
    overlayTag: "رشد +۳۴۰ واحد",
    points: [
      "کارنامه درس‌به‌درس و مبحث‌به‌مبحث با میانگین زمان پاسخ‌گویی هر تست",
      "نقشه حرارتی تسلط (Topic Mastery) برای تشخیص دقیق نقاط ضعف",
      "ساخت خودکار آزمون جبرانی هوشمند از مباحث زیر ۷۰٪ تسلط",
    ],
    ctaHref: "/dashboard/smart-exam",
    ctaLabel: "مشاهده آزمون هوشمند",
  },
];

export function EditorialStoryboard() {
  const [activeId, setActiveId] = useState(CHAPTERS[0].id);
  const current = CHAPTERS.find((c) => c.id === activeId) || CHAPTERS[0];

  return (
    <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12">
      {/* Right Column: Interactive Chapter Selector */}
      <div className="flex flex-col justify-between gap-2 lg:col-span-5">
        {CHAPTERS.map((chap) => {
          const active = chap.id === current.id;
          return (
            <button
              key={chap.id}
              type="button"
              onClick={() => setActiveId(chap.id)}
              className={`group rounded-2xl border p-5 text-right transition ${
                active
                  ? "border-brand-600 bg-white shadow-[0_12px_28px_-16px_rgba(15,92,82,0.28)]"
                  : "border-paper-200 bg-paper-50/70 hover:border-paper-300 hover:bg-white"
              }`}
            >
              <div className="flex items-center justify-between">
                <span
                  className={`text-xs font-black ${
                    active ? "text-terracotta-600" : "text-ink-400"
                  }`}
                >
                  {chap.num}
                </span>
                {active && (
                  <span className="h-2 w-2 rounded-full bg-brand-600" />
                )}
              </div>
              <h3
                className={`mt-1.5 text-sm font-extrabold ${
                  active ? "text-ink-950" : "text-ink-800"
                }`}
              >
                {chap.title}
              </h3>
              <p className="mt-1 text-xs leading-6 text-ink-600">{chap.subtitle}</p>
            </button>
          );
        })}
      </div>

      {/* Left Column: Photo-Backed Editorial Showcase Frame */}
      <div className="flex flex-col overflow-hidden rounded-3xl border border-paper-300 bg-white lg:col-span-7">
        {/* Large Editorial Image with Floating Authentic UI Pill */}
        <div className="relative h-64 w-full overflow-hidden bg-ink-950 sm:h-72">
          <img
            src={current.image}
            alt={current.title}
            className="h-full w-full object-cover transition duration-500"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-ink-950/80 via-ink-950/20 to-transparent" />

          {/* Floating Editorial Tag */}
          <div className="absolute right-5 top-5 rounded-full bg-white/95 px-3.5 py-1.5 text-[11px] font-bold text-ink-950 backdrop-blur">
            {current.caption}
          </div>

          {/* Floating Bottom Product Data Card */}
          <div className="absolute inset-x-5 bottom-5 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-white/15 bg-ink-950/80 px-4 py-3 text-white backdrop-blur-md">
            <div>
              <div className="text-[11px] text-brand-200">فصل {current.num}</div>
              <div className="text-sm font-extrabold">{current.overlayTitle}</div>
            </div>
            <span className="rounded-lg bg-terracotta-500 px-2.5 py-1 text-[11px] font-bold text-white">
              {current.overlayTag}
            </span>
          </div>
        </div>

        {/* Crisp Editorial Details & CTA */}
        <div className="flex flex-1 flex-col justify-between p-6 sm:p-7">
          <ul className="space-y-3 text-xs leading-6 text-ink-800">
            {current.points.map((pt, i) => (
              <li key={i} className="flex items-start gap-2.5">
                <span className="mt-1 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-brand-50 text-brand-700">
                  <Check className="h-3 w-3" />
                </span>
                <span>{pt}</span>
              </li>
            ))}
          </ul>

          <div className="mt-6 flex items-center justify-between border-t border-paper-200 pt-5">
            <span className="text-[11px] text-ink-400">
              {toPersianDigits(CHAPTERS.findIndex((c) => c.id === current.id) + 1)} از ۴ ابزار اصلی
            </span>
            <Link
              href={current.ctaHref}
              className="inline-flex items-center gap-1.5 rounded-xl bg-brand-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-brand-700"
            >
              {current.ctaLabel}
              <ArrowLeft className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
