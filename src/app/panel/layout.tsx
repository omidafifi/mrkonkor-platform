import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { DashboardShell } from "@/components/layout/DashboardShell";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "پنل دبیر و مشاور",
  robots: { index: false, follow: false },
};

export default async function TeacherPanelLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/auth");
  if (!["TEACHER", "ADVISOR", "SCHOOL_ADMIN", "ADMIN"].includes(user.role)) {
    redirect("/dashboard");
  }

  return (
    <DashboardShell
      user={{
        id: user.id,
        fullName: user.fullName,
        phone: user.phone,
        role: user.role,
        xpPoints: user.xpPoints,
        streakDays: user.streakDays,
        planType: user.planType,
        grade: user.grade,
        majorName: user.major?.name,
      }}
      section="teacher"
    >
      {children}
    </DashboardShell>
  );
}
