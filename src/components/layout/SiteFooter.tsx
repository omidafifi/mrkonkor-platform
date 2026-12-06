import Link from "next/link";
import { BookOpenCheck, ShieldCheck, PhoneCall, Mail } from "lucide-react";

export function SiteFooter() {
  return (
    <footer className="border-t border-slate-200 bg-slate-950 text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-4">
          <div className="space-y-4 md:col-span-2">
            <div className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-600 text-white">
                <BookOpenCheck className="h-5 w-5" />
              </div>
              <div>
                <div className="text-lg font-extrabold text-white">آقای کنکور</div>
                <div className="text-xs text-slate-400">
                  پلتفرم هوشمند بانک سوال، آزمون‌ساز و تمرین امتحان نهایی
                </div>
              </div>
            </div>
            <p className="max-w-md text-sm leading-7 text-slate-400">
              طراحی‌شده با همکاری رتبه‌های برتر و فارغ‌تحصیلان دانشگاه صنعتی شریف؛ مرجع جامع تست‌زنی هوشمند، کارنامه تحلیلی، تمرین تشریحی امتحان نهایی و ابزار تخصصی دبیران، مشاوران و مدارس سراسر کشور.
            </p>
            <div className="flex flex-wrap gap-3 pt-1 text-xs text-slate-400">
              <span className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 ring-1 ring-slate-800">
                <ShieldCheck className="h-4 w-4 text-emerald-400" />
                درگاه پرداخت امن زرین‌پال
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 ring-1 ring-slate-800">
                <PhoneCall className="h-4 w-4 text-brand-400" />
                پشتیبانی: ۰۲۱-۹۱۰۹۰۰۰۰
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 ring-1 ring-slate-800">
                <Mail className="h-4 w-4 text-indigo-400" />
                support@mrkonkor.ir
              </span>
            </div>
          </div>

          <div>
            <h3 className="mb-4 text-sm font-bold text-white">دسترسی سریع</h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link href="/dashboard/question-bank" className="hover:text-white">
                  بانک سوال و تست
                </Link>
              </li>
              <li>
                <Link href="/dashboard/exam-builder" className="hover:text-white">
                  آزمون‌ساز شخصی
                </Link>
              </li>
              <li>
                <Link href="/dashboard/smart-exam" className="hover:text-white">
                  آزمون هوشمند تطبیقی
                </Link>
              </li>
              <li>
                <Link href="/dashboard/final-exams" className="hover:text-white">
                  تمرین امتحان نهایی
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="mb-4 text-sm font-bold text-white">سامانه و پشتیبانی</h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link href="/teachers" className="hover:text-white">
                  پنل دبیر، مشاور و مدرسه
                </Link>
              </li>
              <li>
                <Link href="/pricing" className="hover:text-white">
                  تعرفه اشتراک‌ها
                </Link>
              </li>
              <li>
                <Link href="/blog" className="hover:text-white">
                  وبلاگ و بودجه‌بندی آزمون‌ها
                </Link>
              </li>
              <li>
                <Link href="/auth" className="hover:text-white">
                  ورود / تست رایگان ۲۴ ساعته
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-slate-800 pt-6 text-xs text-slate-500 sm:flex-row">
          <p>© ۱۴۰۵ پلتفرم آموزشی آقای کنکور — تمامی حقوق محفوظ است.</p>
          <p>نسخه دمو کامل (بانک سوال + آزمون هوشمند + پنل دبیر + ادمین)</p>
        </div>
      </div>
    </footer>
  );
}
