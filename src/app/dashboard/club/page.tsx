import { redirect } from "next/navigation";
import { Trophy, Flame, Award, Medal, Star } from "lucide-react";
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
    { title: "شروع پیوسته", desc: "ثبت اولین آزمون زمان‌دار", unlocked: user.xpPoints >= 100, icon: Star },
    { title: "۵ روز مستمر", desc: "۵ روز تمرین بدون وقفه", unlocked: user.streakDays >= 5, icon: Flame },
    { title: "تراز ۶۵۰۰+", desc: "عبور از ۵۰۰ امتیاز", unlocked: user.xpPoints >= 500, icon: Award },
    { title: "رتبه برتر هفته", desc: "عبور از ۱۰۰۰ امتیاز", unlocked: user.xpPoints >= 1000, icon: Medal },
  ];

  return (
    <div className="space-y-6">
      <div className="border-b border-paper-200 pb-4">
        <h1 className="text-2xl font-black text-ink-950">باشگاه پیشرفت و جدول رده‌بندی</h1>
        <p className="mt-1 text-xs text-ink-600">
          امتیاز هر تست آموزشی، آزمون زمان‌دار و استریک روزانه در سطح و جایگاه هفتگی شما لحاظ می‌شود.
        </p>
      </div>

      {/* Grounded Charcoal & Teal Level Card */}
      <div className="rounded-2xl border border-ink-950 bg-ink-950 p-6 text-white">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-brand-600 text-white">
              <Trophy className="h-7 w-7" />
            </div>
            <div>
              <div className="text-[11px] font-bold text-brand-300">سطح فعلی</div>
              <div className="text-xl font-black">سطح {toPersianDigits(level)}</div>
              <div className="mt-0.5 text-xs text-paper-300/80 tabular-nums-fa">
                {toPersianDigits(user.xpPoints)} امتیاز • پیوستگی {toPersianDigits(user.streakDays)} روزه
              </div>
            </div>
          </div>

          <div className="w-full rounded-xl border border-white/10 bg-white/5 p-4 sm:w-64">
            <div className="flex justify-between text-xs font-bold">
              <span>تا سطح {toPersianDigits(level + 1)}</span>
              <span className="tabular-nums-fa">{toPersianDigits(progressPct)}٪</span>
            </div>
            <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-white/15">
              <div className="h-full rounded-full bg-terracotta-500" style={{ width: `${progressPct}%` }} />
            </div>
            <div className="mt-1.5 text-[11px] text-paper-300/70 tabular-nums-fa">
              {toPersianDigits(nextLevelXp - user.xpPoints)} امتیاز باقی‌مانده
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {badges.map((b) => {
          const Icon = b.icon;
          return (
            <div
              key={b.title}
              className={`rounded-2xl border p-4 ${
                b.unlocked
                  ? "border-paper-200 bg-white"
                  : "border-paper-200 bg-paper-100/60 opacity-60"
              }`}
            >
              <div
                className={`mb-3 inline-flex h-9 w-9 items-center justify-center rounded-lg ${
                  b.unlocked ? "bg-brand-50 text-brand-700" : "bg-paper-200 text-ink-400"
                }`}
              >
                <Icon className="h-4 w-4" />
              </div>
              <div className="text-xs font-extrabold text-ink-950">{b.title}</div>
              <p className="mt-0.5 text-[11px] text-ink-600">{b.desc}</p>
            </div>
          );
        })}
      </div>

      <div className="rounded-2xl border border-paper-200 bg-white p-6">
        <h2 className="mb-4 text-sm font-extrabold text-ink-950">برترین داوطلبان هفته</h2>
        <div className="divide-y divide-paper-200 border-t border-paper-200">
          {leaderboard.map((u, idx) => {
            const isMe = u.id === user.id;
            return (
              <div
                key={u.id}
                className={`flex items-center justify-between px-3 py-3 ${
                  isMe ? "bg-brand-50/60" : ""
                }`}
              >
                <div className="flex items-center gap-3">
                  <span
                    className={`flex h-7 w-7 items-center justify-center rounded-lg text-xs font-black tabular-nums-fa ${
                      idx === 0
                        ? "bg-terracotta-500 text-white"
                        : "bg-paper-100 text-ink-800"
                    }`}
                  >
                    {toPersianDigits(idx + 1)}
                  </span>
                  <div>
                    <div className="text-xs font-bold text-ink-950">
                      {u.fullName} {isMe && <span className="text-brand-600">(شما)</span>}
                    </div>
                    <div className="text-[11px] text-ink-600">
                      {u.major?.name || "تجربی"} • {toPersianDigits(u.streakDays)} روز پیوسته
                    </div>
                  </div>
                </div>
                <div className="text-xs font-black text-brand-700 tabular-nums-fa">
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
