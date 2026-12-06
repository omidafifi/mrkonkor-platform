import Link from "next/link";
import { BookOpenCheck, Sparkles, UserCheck, Menu } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { roleLabel } from "@/lib/utils";

export async function SiteHeader() {
  const user = await getCurrentUser();

  const panelHref =
    user?.role === "ADMIN"
      ? "/admin"
      : user?.role === "TEACHER" || user?.role === "ADVISOR" || user?.role === "SCHOOL_ADMIN"
      ? "/panel"
      : "/dashboard";

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-8">
          <Link href="/" className="flex items-center gap-2.5 group">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-brand-600 to-indigo-600 text-white shadow-md shadow-brand-500/20 transition group-hover:scale-105">
              <BookOpenCheck className="h-5 w-5" />
            </div>
            <div>
              <div className="text-base font-extrabold tracking-tight text-slate-900">
                آقای کنکور
              </div>
              <div className="text-[11px] font-medium text-slate-500">
                بانک سوال و آزمون هوشمند
              </div>
            </div>
          </Link>

          <nav className="hidden items-center gap-6 text-sm font-medium text-slate-600 md:flex">
            <Link href="/#features" className="transition hover:text-brand-600">
              امکانات سامانه
            </Link>
            <Link href="/pricing" className="transition hover:text-brand-600">
              تعرفه و اشتراک
            </Link>
            <Link href="/teachers" className="transition hover:text-brand-600">
              پنل دبیر و مشاور
            </Link>
            <Link href="/blog" className="transition hover:text-brand-600">
              وبلاگ و بودجه‌بندی
            </Link>
          </nav>
        </div>

        <div className="flex items-center gap-3">
          {user ? (
            <Link
              href={panelHref}
              className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-700"
            >
              <UserCheck className="h-4 w-4" />
              <span>پنل {user.fullName}</span>
              <span className="hidden rounded-md bg-white/20 px-1.5 py-0.5 text-[11px] sm:inline">
                {roleLabel(user.role)}
              </span>
            </Link>
          ) : (
            <>
              <Link
                href="/auth"
                className="hidden rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 sm:inline-flex"
              >
                ورود
              </Link>
              <Link
                href="/auth"
                className="inline-flex items-center gap-1.5 rounded-xl bg-brand-600 px-4 py-2 text-sm font-semibold text-white shadow-md shadow-brand-600/20 transition hover:bg-brand-700"
              >
                <Sparkles className="h-4 w-4" />
                <span>تست رایگان ۲۴ ساعته</span>
              </Link>
            </>
          )}
          <Link
            href="/pricing"
            aria-label="منو"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 md:hidden"
          >
            <Menu className="h-5 w-5" />
          </Link>
        </div>
      </div>
    </header>
  );
}
