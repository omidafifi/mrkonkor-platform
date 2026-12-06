import type { Metadata } from "next";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { PricingClient } from "@/components/pricing/PricingClient";
import { NotebookBackdrop } from "@/components/ui/NotebookBackdrop";
import { JsonLd } from "@/components/seo/JsonLd";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { SITE_URL, SITE_NAME } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "تعرفه و اشتراک بانک سوال و آزمون‌ساز",
  description:
    "مقایسه تعرفه اشتراک‌های دانش‌آموزی (ماهانه، فصلی، سالانه) و پنل دبیران، مشاوران و مدارس همراه با ۲۴ ساعت تست رایگان.",
  alternates: { canonical: "/pricing" },
};

export default async function PricingPage() {
  const [plans, user] = await Promise.all([
    prisma.subscriptionPlan.findMany({ orderBy: { priceToman: "asc" } }),
    getCurrentUser(),
  ]);

  const serialized = plans.map((p) => ({
    ...p,
    features: JSON.parse(p.featuresJson || "[]") as string[],
  }));

  const offerSchema = {
    "@context": "https://schema.org",
    "@type": "OfferCatalog",
    name: `تعرفه اشتراک ${SITE_NAME}`,
    url: `${SITE_URL}/pricing`,
    itemListElement: serialized.map((p) => ({
      "@type": "Offer",
      name: p.title,
      price: p.priceToman * 10,
      priceCurrency: "IRR",
      availability: "https://schema.org/InStock",
    })),
  };

  return (
    <div className="flex min-h-screen flex-col bg-paper-50">
      <JsonLd data={offerSchema} />
      <SiteHeader />
      <main className="relative mx-auto w-full max-w-6xl flex-1 px-4 py-14 sm:px-6">
        <div className="relative mb-10 overflow-hidden rounded-3xl border border-paper-200 bg-white px-6 py-10 text-center">
          <NotebookBackdrop opacityClass="opacity-[0.14]" fade="soft" />
          <div className="relative z-10 mx-auto max-w-2xl">
            <div className="text-xs font-bold text-terracotta-600">اشتراک‌های بدون محدودیت</div>
            <h1 className="mt-1.5 text-3xl font-black text-ink-950">تعرفه اشتراک آقای کنکور</h1>
            <p className="mt-2.5 text-xs leading-7 text-ink-600">
              پیش از خرید می‌توانید ۲۴ ساعت رایگان تمام امکانات را امتحان کنید. کد تخفیف ۲۰ درصدی:{" "}
              <code className="rounded bg-paper-200 px-1.5 py-0.5 font-mono font-bold text-ink-950">
                KONKOOR20
              </code>
            </p>
          </div>
        </div>
        <PricingClient plans={serialized} isLoggedIn={Boolean(user)} />
      </main>
      <SiteFooter />
    </div>
  );
}
