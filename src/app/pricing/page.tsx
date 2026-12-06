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
    <div className="flex min-h-screen flex-col bg-slate-50">
      <SiteHeader />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-14 sm:px-6 lg:px-8">
        <div className="mx-auto mb-12 max-w-2xl text-center">
          <h1 className="text-3xl font-black text-slate-900">
            تعرفه اشتراک‌های آقای کنکور
          </h1>
          <p className="mt-3 text-sm leading-7 text-slate-600">
            پلن مناسب خود را انتخاب کنید؛ تمامی کاربران جدید از ۲۴ ساعت تست رایگان بهره‌مند هستند. کد تخفیف ۲۰ درصدی:{" "}
            <code className="rounded bg-brand-100 px-2 py-0.5 font-mono font-bold text-brand-800">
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
