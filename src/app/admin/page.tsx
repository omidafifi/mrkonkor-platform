import { redirect } from "next/navigation";
import { Users, Database, FileCheck2, Wallet } from "lucide-react";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { formatToman, toPersianDigits } from "@/lib/utils";
import { AdminCmsClient } from "@/components/admin/AdminCmsClient";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") redirect("/auth");

  const [userCount, questionCount, attemptCount, payments, topics, questions, reports] =
    await Promise.all([
      prisma.user.count(),
      prisma.question.count(),
      prisma.examAttempt.count({ where: { status: "SUBMITTED" } }),
      prisma.payment.aggregate({ _sum: { amountToman: true } }),
      prisma.topic.findMany({
        include: { subject: true },
        orderBy: [{ subjectId: "asc" }, { orderIndex: "asc" }],
      }),
      prisma.question.findMany({
        include: { topic: { include: { subject: true } } },
        orderBy: { createdAt: "desc" },
        take: 40,
      }),
      prisma.questionReport.findMany({
        where: { status: "OPEN" },
        include: { user: true, question: true },
        orderBy: { createdAt: "desc" },
        take: 10,
      }),
    ]);

  const totalRevenue = payments._sum.amountToman || 0;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-black text-slate-900">
          پنل مدیریت سامانه و CMS بانک سوال
        </h1>
        <p className="mt-1 text-xs text-slate-500">
          مدیریت سوالات تستی و تشریحی با پیش‌نمایش زنده فرمول‌های علمی، نظارت بر گزارش خطاها و آمار کل سامانه.
        </p>
      </div>

      {/* System KPIs */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-3xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>کل کاربران</span>
            <Users className="h-4 w-4 text-brand-600" />
          </div>
          <div className="mt-2 text-2xl font-black text-slate-900">
            {toPersianDigits(userCount)}
          </div>
        </div>
        <div className="rounded-3xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>سوالات بانک</span>
            <Database className="h-4 w-4 text-indigo-600" />
          </div>
          <div className="mt-2 text-2xl font-black text-slate-900">
            {toPersianDigits(questionCount)}
          </div>
        </div>
        <div className="rounded-3xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>آزمون‌های ثبت‌شده</span>
            <FileCheck2 className="h-4 w-4 text-emerald-600" />
          </div>
          <div className="mt-2 text-2xl font-black text-slate-900">
            {toPersianDigits(attemptCount)}
          </div>
        </div>
        <div className="rounded-3xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>درآمد ثبت‌شده</span>
            <Wallet className="h-4 w-4 text-amber-500" />
          </div>
          <div className="mt-2 text-lg font-black text-slate-900">
            {formatToman(totalRevenue)}
          </div>
        </div>
      </div>

      <AdminCmsClient
        topics={topics.map((t) => ({
          id: t.id,
          label: `${t.subject.name} — ${t.title}`,
        }))}
        questions={questions.map((q) => ({
          id: q.id,
          subjectName: q.topic.subject.name,
          topicTitle: q.topic.title,
          type: q.type,
          difficulty: q.difficulty,
          sourceLabel: q.sourceLabel,
          bodyMarkdown: q.bodyMarkdown,
        }))}
        reports={reports.map((r) => ({
          id: r.id,
          reason: r.reason,
          userName: r.user.fullName,
          questionSnippet: r.question.bodyMarkdown.slice(0, 80),
        }))}
      />
    </div>
  );
}
