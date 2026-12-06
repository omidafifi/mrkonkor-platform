import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { PricingClient } from "@/components/pricing/PricingClient";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function PricingPage() {
  const [plans, user] = await Promise.all([
    prisma.subscriptionPlan.findMany({ orderBy: { priceToman: "asc" } }),
    getCurrentUser(),
  ]);

  const serialized = plans.map((p) => ({
    ...p,
    features: JSON.parse(p.featuresJson || "[]") as string[],
  }));

  return (
    <div className="flex min-h-screen flex-col bg-paper-50">
      <SiteHeader />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-14 sm:px-6">
        <div className="mx-auto mb-10 max-w-2xl text-center">
          <div className="text-xs font-bold text-terracotta-600">اشتراک‌های بدون محدودیت</div>
          <h1 className="mt-1.5 text-3xl font-black text-ink-950">تعرفه اشتراک آقای کنکور</h1>
          <p className="mt-2.5 text-xs leading-7 text-ink-600">
            پیش از خرید می‌توانید ۲۴ ساعت رایگان تمام امکانات را امتحان کنید. کد تخفیف ۲۰ درصدی:{" "}
            <code className="rounded bg-paper-200 px-1.5 py-0.5 font-mono font-bold text-ink-950">
              KONKOOR20
            </code>
          </p>
        </div>
        <PricingClient plans={serialized} isLoggedIn={Boolean(user)} />
      </main>
      <SiteFooter />
    </div>
  );
}
