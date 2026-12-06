import Link from "next/link";
import { User, ArrowLeft } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { roleLabel } from "@/lib/utils";
import { BrandLogo } from "@/components/ui/BrandLogo";

export async function SiteHeader() {
  const user = await getCurrentUser();

  const panelHref =
    user?.role === "ADMIN"
      ? "/admin"
      : user?.role === "TEACHER" || user?.role === "ADVISOR" || user?.role === "SCHOOL_ADMIN"
      ? "/panel"
      : "/dashboard";

  return (
    <header className="sticky top-0 z-40 border-b border-paper-200 bg-paper-50/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <div className="flex items-center gap-9">
          <Link href="/" className="transition hover:opacity-85">
            <BrandLogo />
          </Link>

          <nav className="hidden items-center gap-6 text-[13px] font-semibold text-ink-600 md:flex">
            <Link href="/#how-it-works" className="transition hover:text-ink-950">
              امکانات
            </Link>
            <Link href="/teachers" className="transition hover:text-ink-950">
              پنل دبیر و مشاور
            </Link>
            <Link href="/pricing" className="transition hover:text-ink-950">
              تعرفه‌ها
            </Link>
            <Link href="/blog" className="transition hover:text-ink-950">
              مجله و بودجه‌بندی
            </Link>
          </nav>
        </div>

        <div className="flex items-center gap-2.5">
          {user ? (
            <Link
              href={panelHref}
              className="inline-flex items-center gap-2 rounded-lg bg-brand-600 px-3.5 py-2 text-xs font-bold text-white transition hover:bg-brand-700"
            >
              <User className="h-3.5 w-3.5" />
              <span>{user.fullName}</span>
              <span className="hidden rounded bg-white/15 px-1.5 py-0.5 text-[10px] sm:inline">
                {roleLabel(user.role)}
              </span>
            </Link>
          ) : (
            <>
              <Link
                href="/auth"
                className="rounded-lg px-3.5 py-2 text-xs font-bold text-ink-800 transition hover:bg-paper-100"
              >
                ورود به حساب
              </Link>
              <Link
                href="/auth"
                className="inline-flex items-center gap-1.5 rounded-lg bg-brand-600 px-4 py-2 text-xs font-bold text-white transition hover:bg-brand-700"
              >
                <span>تست رایگان ۲۴ ساعته</span>
                <ArrowLeft className="h-3.5 w-3.5" />
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
