import { redirect } from "next/navigation";
import { Trophy, Flame, Award, Sparkles, Medal, Star } from "lucide-react";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { toPersianDigits } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function ProgressClubPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/auth");

  const leaderboard = await prisma.user.findMany({
    where: { role: "STUDENT" },
    include: { major: true },
    orderBy: { xpPoints: "desc" },
    take: 10,
  });

  const level = Math.floor(user.xpPoints / 250) + 1;
  const nextLevelXp = level * 250;
  const progressPct = Math.min(100, Math.round(((user.xpPoints % 250) / 250) * 100));

  const badges = [
    {
      title: "شروع قدرتمند",
      desc: "ثبت اولین آزمون زمان‌دار",
      unlocked: user.xpPoints >= 100,
      icon: Star,
    },
    {
      title: "استریک ۵ روزه",
      desc: "۵ روز تست‌زنی مستمر بدون وقفه",
      unlocked: user.streakDays >= 5,
      icon: Flame,
    },
    {
      title: "جنگجوی تراز ۶۵۰۰+",
      desc: "کسب بیش از ۵۰۰ امتیاز پیشرفت",
      unlocked: user.xpPoints >= 500,
      icon: Award,
    },
    {
      title: "نخبه لیگ برتر",
      desc: "عبور از ۱۰۰۰ امتیاز XP",
      unlocked: user.xpPoints >= 1000,
      icon: Medal,
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-black text-slate-900">باشگاه پیشرفت و لیگ هفتگی</h1>
        <p className="mt-1 text-xs text-slate-500">
          با هر تست آموزشی، آزمون زمان‌دار و حفظ استریک روزانه امتیاز (XP) بگیرید و در لیگ کشوری بالا بروید.
        </p>
      </div>

      {/* Level Card */}
      <div className="rounded-3xl bg-gradient-to-l from-amber-500 via-orange-500 to-rose-500 p-6 text-white shadow-lg">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white/20 backdrop-blur">
              <Trophy className="h-9 w-9" />
            </div>
            <div>
              <div className="text-xs font-bold text-amber-100">سطح فعلی شما</div>
              <div className="text-2xl font-black">سطح {toPersianDigits(level)} — داوطلب پرتلاش</div>
              <div className="mt-1 text-xs text-amber-100">
                {toPersianDigits(user.xpPoints)} امتیاز • استریک {toPersianDigits(user.streakDays)} روزه
              </div>
            </div>
          </div>
          <div className="w-full sm:w-64 rounded-2xl bg-white/15 p-4 backdrop-blur">
            <div className="flex justify-between text-xs font-bold">
              <span>پیشرفت تا سطح {toPersianDigits(level + 1)}</span>
              <span>{toPersianDigits(progressPct)}٪</span>
            </div>
            <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-white/25">
              <div
                className="h-full rounded-full bg-white"
                style={{ width: `${progressPct}%` }}
              />
            </div>
            <div className="mt-1.5 text-[11px] text-amber-100">
              {toPersianDigits(nextLevelXp - user.xpPoints)} امتیاز تا سطح بعدی
            </div>
          </div>
        </div>
      </div>

      {/* Badges */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {badges.map((b) => {
          const Icon = b.icon;
          return (
            <div
              key={b.title}
              className={`rounded-3xl border p-5 ${
                b.unlocked
                  ? "border-amber-200 bg-white shadow-sm"
                  : "border-slate-200 bg-slate-50 opacity-60"
              }`}
            >
              <div
                className={`mb-3 inline-flex h-11 w-11 items-center justify-center rounded-2xl ${
                  b.unlocked ? "bg-amber-100 text-amber-600" : "bg-slate-200 text-slate-400"
                }`}
              >
                <Icon className="h-5 w-5" />
              </div>
              <div className="text-sm font-extrabold text-slate-900">{b.title}</div>
              <p className="mt-1 text-xs text-slate-500">{b.desc}</p>
              <div className="mt-3 text-[11px] font-bold">
                {b.unlocked ? (
                  <span className="text-emerald-600">کسب‌شده ✓</span>
                ) : (
                  <span className="text-slate-400">قفل</span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Weekly Leaderboard */}
      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-4 flex items-center gap-2 text-base font-extrabold text-slate-900">
          <Sparkles className="h-5 w-5 text-amber-500" />
          جدول برترین‌های باشگاه پیشرفت
        </div>
        <div className="space-y-2.5">
          {leaderboard.map((u, idx) => {
            const isMe = u.id === user.id;
            return (
              <div
                key={u.id}
                className={`flex items-center justify-between rounded-2xl px-4 py-3 ${
                  isMe
                    ? "bg-brand-50 ring-1 ring-brand-300"
                    : "bg-slate-50"
                }`}
              >
                <div className="flex items-center gap-3">
                  <span
                    className={`flex h-8 w-8 items-center justify-center rounded-xl text-xs font-black ${
                      idx === 0
                        ? "bg-amber-400 text-white"
                        : idx === 1
                        ? "bg-slate-400 text-white"
                        : idx === 2
                        ? "bg-orange-400 text-white"
                        : "bg-white text-slate-600"
                    }`}
                  >
                    {toPersianDigits(idx + 1)}
                  </span>
                  <div>
                    <div className="text-sm font-bold text-slate-900">
                      {u.fullName} {isMe && <span className="text-xs text-brand-600">(شما)</span>}
                    </div>
                    <div className="text-[11px] text-slate-500">
                      {u.major?.name || "تجربی"} • استریک {toPersianDigits(u.streakDays)} روزه
                    </div>
                  </div>
                </div>
                <div className="text-sm font-black text-brand-700">
                  {toPersianDigits(u.xpPoints)} XP
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
