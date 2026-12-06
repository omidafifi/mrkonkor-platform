import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "پرداخت و رسید تراکنش",
  robots: { index: false, follow: false },
};

export default function PaymentLayout({ children }: { children: React.ReactNode }) {
  return children;
}
