import type { Metadata } from "next";
import "katex/dist/katex.min.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "آقای کنکور | بانک سوال، آزمون هوشمند و آزمون‌ساز تخصصی کنکور",
  description:
    "پلتفرم هوشمند بانک تست دهم تا دوازدهم (تجربی، ریاضی، انسانی)، آزمون‌ساز شخصی، آزمون هوشمند تطبیقی، تمرین امتحان نهایی و پنل دبیران، مشاوران و مدارس.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fa" dir="rtl">
      <head>
        <link
          rel="stylesheet"
          href="https://cdn.jsdelivr.net/gh/rastikerdar/vazirmatn@v33.003/Vazirmatn-font-face.css"
        />
      </head>
      <body className="min-h-screen bg-slate-50 font-sans text-slate-900">
        {children}
      </body>
    </html>
  );
}
