import Link from "next/link";
import { Phone, Mail, ShieldCheck } from "lucide-react";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { FloatingHelperOrb } from "@/components/ui/FloatingHelperOrb";

export function SiteFooter() {
  return (
    <footer className="border-t border-paper-200 bg-ink-950 text-paper-200">
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          <div className="space-y-4 md:col-span-5">
            <BrandLogo inverted />
            <p className="max-w-sm text-[13px] leading-7 text-paper-300/80">
              سامانه تخصصی بانک سوال، آزمون‌ساز استاندارد، کارنامه تحلیلی و تمرین تشریحی امتحان نهایی برای دانش‌آموزان دهم تا دوازدهم و دبیران و مشاوران کشور.
            </p>
            <div className="flex flex-col gap-2 pt-1 text-xs text-paper-300/80">
              <div className="inline-flex items-center gap-2">
                <Phone className="h-3.5 w-3.5 text-brand-300" />
                <span>پشتیبانی همه‌روزه ۹ تا ۲۱: ۰۲۱-۹۱۰۹۰۰۰۰</span>
              </div>
              <div className="inline-flex items-center gap-2">
                <Mail className="h-3.5 w-3.5 text-brand-300" />
                <span dir="ltr">support@mrkonkor.ir</span>
              </div>
            </div>
          </div>

          <div className="md:col-span-2">
            <h3 className="mb-3.5 text-xs font-extrabold tracking-wide text-white">
              بانک سوال دروس
            </h3>
            <ul className="space-y-2.5 text-xs text-paper-300/80">
              <li>
                <Link href="/subjects/bio-12" className="hover:text-white">
                  بانک تست زیست‌شناسی ۳
                </Link>
              </li>
              <li>
                <Link href="/subjects/chem-12" className="hover:text-white">
                  بانک تست شیمی ۳
                </Link>
              </li>
              <li>
                <Link href="/subjects/phys-12" className="hover:text-white">
                  بانک تست فیزیک ۳
                </Link>
              </li>
              <li>
                <Link href="/subjects/math-12" className="hover:text-white">
                  بانک تست ریاضی ۳
                </Link>
              </li>
              <li>
                <Link href="/subjects/calc-12" className="hover:text-white">
                  بانک تست حسابان ۲
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-2">
            <h3 className="mb-3.5 text-xs font-extrabold tracking-wide text-white">
              دبیران و مدارس
            </h3>
            <ul className="space-y-2.5 text-xs text-paper-300/80">
              <li>
                <Link href="/teachers" className="hover:text-white">
                  معرفی پنل دبیر
                </Link>
              </li>
              <li>
                <Link href="/panel" className="hover:text-white">
                  ورود به پنل کلاس‌ها
                </Link>
              </li>
              <li>
                <Link href="/pricing" className="hover:text-white">
                  تعرفه سازمانی
                </Link>
              </li>
              <li>
                <Link href="/blog" className="hover:text-white">
                  بودجه‌بندی آزمون‌ها
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-3">
            <h3 className="mb-3.5 text-xs font-extrabold tracking-wide text-white">
              اطمینان و پرداخت
            </h3>
            <div className="rounded-xl border border-white/10 bg-white/5 p-4 text-xs leading-6 text-paper-300/85">
              <div className="mb-2 flex items-center gap-1.5 font-bold text-white">
                <ShieldCheck className="h-4 w-4 text-brand-300" />
                تست رایگان قبل از خرید
              </div>
              تمامی کاربران جدید ۲۴ ساعت کامل بدون نیاز به کارت بانکی به سامانه دسترسی دارند.
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 text-[11px] text-paper-300/60 sm:flex-row">
          <p>© ۱۴۰۵ آقای کنکور — تمامی حقوق محفوظ است.</p>
          <p>توسعه‌یافته برای کنکور سراسری و امتحانات نهایی</p>
        </div>
      </div>
      <FloatingHelperOrb />
    </footer>
  );
}
