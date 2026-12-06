import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const PERSIAN_DIGITS = ["۰", "۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹"];

export function toPersianDigits(input: string | number): string {
  return String(input).replace(/\d/g, (d) => PERSIAN_DIGITS[Number(d)] ?? d);
}

export function formatToman(amount: number): string {
  return `${toPersianDigits(amount.toLocaleString("en-US"))} تومان`;
}

export function formatDuration(seconds: number): string {
  const hrs = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;
  const pad = (n: number) => toPersianDigits(String(n).padStart(2, "0"));
  if (hrs > 0) return `${pad(hrs)}:${pad(mins)}:${pad(secs)}`;
  return `${pad(mins)}:${pad(secs)}`;
}

export function difficultyLabel(level: number): { label: string; color: string } {
  if (level <= 1) return { label: "خیلی آسان", color: "bg-emerald-50 text-emerald-700 border-emerald-200" };
  if (level === 2) return { label: "آسان", color: "bg-teal-50 text-teal-700 border-teal-200" };
  if (level === 3) return { label: "متوسط", color: "bg-amber-50 text-amber-700 border-amber-200" };
  if (level === 4) return { label: "سخت", color: "bg-orange-50 text-orange-700 border-orange-200" };
  return { label: "چالشی", color: "bg-rose-50 text-rose-700 border-rose-200" };
}

export function gradeLabel(grade: number): string {
  if (grade === 10) return "پایه دهم";
  if (grade === 11) return "پایه یازدهم";
  if (grade === 12) return "پایه دوازدهم";
  return "فارغ‌التحصیل (پشت کنکور)";
}

export function roleLabel(role: string): string {
  switch (role) {
    case "STUDENT":
      return "دانش‌آموز";
    case "TEACHER":
      return "دبیر";
    case "ADVISOR":
      return "مشاور تحصیلی";
    case "SCHOOL_ADMIN":
      return "مدیر مدرسه";
    case "ADMIN":
      return "مدیر سیستم";
    default:
      return role;
  }
}

export function sourceTypeLabel(sourceType: string): string {
  switch (sourceType) {
    case "KONKOOR":
      return "کنکور سراسری";
    case "FINAL_EXAM":
      return "امتحان نهایی";
    case "AUTHORED":
      return "تألیفی آقای کنکور";
    default:
      return sourceType;
  }
}
