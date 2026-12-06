import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding MrKonkor database...");

  // 1. Majors
  const tajrobi = await prisma.major.upsert({
    where: { slug: "tajrobi" },
    update: {},
    create: { slug: "tajrobi", name: "علوم تجربی" },
  });
  const riyazi = await prisma.major.upsert({
    where: { slug: "riyazi" },
    update: {},
    create: { slug: "riyazi", name: "ریاضی و فیزیک" },
  });
  const ensani = await prisma.major.upsert({
    where: { slug: "ensani" },
    update: {},
    create: { slug: "ensani", name: "علوم انسانی" },
  });

  // 2. Subjects
  const subjectDefs = [
    { slug: "bio-12", name: "زیست‌شناسی ۳", majorId: tajrobi.id, grade: 12, weight: 12, color: "#10b981" },
    { slug: "chem-12", name: "شیمی ۳", majorId: tajrobi.id, grade: 12, weight: 9, color: "#8b5cf6" },
    { slug: "phys-12", name: "فیزیک ۳", majorId: tajrobi.id, grade: 12, weight: 7, color: "#2b7fff" },
    { slug: "math-12", name: "ریاضی ۳ (تجربی)", majorId: tajrobi.id, grade: 12, weight: 7, color: "#f59e0b" },
    { slug: "calc-12", name: "حسابان ۲", majorId: riyazi.id, grade: 12, weight: 12, color: "#ef4444" },
    { slug: "phys-12-r", name: "فیزیک ۳ (ریاضی)", majorId: riyazi.id, grade: 12, weight: 9, color: "#0ea5e9" },
    { slug: "bio-11", name: "زیست‌شناسی ۲", majorId: tajrobi.id, grade: 11, weight: 10, color: "#14b8a6" },
    { slug: "bio-10", name: "زیست‌شناسی ۱", majorId: tajrobi.id, grade: 10, weight: 8, color: "#22c55e" },
    { slug: "lit-12", name: "علوم و فنون ادبی ۳", majorId: ensani.id, grade: 12, weight: 8, color: "#ec4899" },
  ];

  const subjects: Record<string, { id: string; name: string }> = {};
  for (const s of subjectDefs) {
    const rec = await prisma.subject.upsert({
      where: { slug: s.slug },
      update: s,
      create: s,
    });
    subjects[s.slug] = rec;
  }

  // 3. Topics (idempotent reset by checking existing count)
  const existingTopics = await prisma.topic.count();
  let topicsMap: Record<string, string> = {};

  if (existingTopics === 0) {
    const topicDefs = [
      { key: "bio12-dna", subject: "bio-12", chapterTitle: "فصل ۱: مولکول‌های اطلاعاتی", title: "ساختار DNA و همانندسازی", orderIndex: 1 },
      { key: "bio12-rna", subject: "bio-12", chapterTitle: "فصل ۲: جریان اطلاعات در یاخته", title: "رونویسی و ترجمه", orderIndex: 2 },
      { key: "bio12-gen", subject: "bio-12", chapterTitle: "فصل ۳: انتقال اطلاعات در نسل‌ها", title: "ژنتیک مندلی و شجره‌نامه", orderIndex: 3 },
      { key: "chem12-acid", subject: "chem-12", chapterTitle: "فصل ۱: مولکول‌ها در خدمت تندرستی", title: "اسیدها، بازها و pH", orderIndex: 1 },
      { key: "chem12-electro", subject: "chem-12", chapterTitle: "فصل ۲: آسایش و رفاه در سایه شیمی", title: "سلول‌های گالوانی و الکترولیتی", orderIndex: 2 },
      { key: "phys12-kin", subject: "phys-12", chapterTitle: "فصل ۱: حرکت بر خط راست", title: "نمودارهای مکان-زمان و سرعت-زمان", orderIndex: 1 },
      { key: "phys12-dyn", subject: "phys-12", chapterTitle: "فصل ۲: دینامیک و حرکت دایره‌ای", title: "قوانین نیوتون و اصطکاک", orderIndex: 2 },
      { key: "phys12-wave", subject: "phys-12", chapterTitle: "فصل ۳: نوسان و موج", title: "حرکت هماهنگ ساده (SHM)", orderIndex: 3 },
      { key: "math12-limit", subject: "math-12", chapterTitle: "فصل ۲: حد و پیوستگی", title: "حدهای بی‌نهایت و رفع ابهام", orderIndex: 1 },
      { key: "math12-deriv", subject: "math-12", chapterTitle: "فصل ۳: مشتق و کاربردها", title: "اکسترمم نسبی و بهینه‌سازی", orderIndex: 2 },
      { key: "calc12-deriv", subject: "calc-12", chapterTitle: "فصل ۳: مشتق", title: "قضیه رول و مقدار میانگین", orderIndex: 1 },
      { key: "phys12r-dyn", subject: "phys-12-r", chapterTitle: "فصل ۲: دینامیک", title: "نیروی مرکزگرا و حرکت دایره‌ای", orderIndex: 1 },
      { key: "bio11-nerve", subject: "bio-11", chapterTitle: "فصل ۱: تنظیم عصبی", title: "پتانسیل عمل و سیناپس", orderIndex: 1 },
      { key: "bio10-heart", subject: "bio-10", chapterTitle: "فصل ۴: گردش مواد در بدن", title: "چرخه قلبی و نوار قلب", orderIndex: 1 },
      { key: "lit12-arooz", subject: "lit-12", chapterTitle: "فصل ۲: زیبایی‌شناسی", title: "عروض سماعی و اختیارات شاعری", orderIndex: 1 },
    ];

    for (const t of topicDefs) {
      const created = await prisma.topic.create({
        data: {
          subjectId: subjects[t.subject].id,
          chapterTitle: t.chapterTitle,
          title: t.title,
          orderIndex: t.orderIndex,
        },
      });
      topicsMap[t.key] = created.id;
    }
  } else {
    const allTopics = await prisma.topic.findMany();
    topicsMap = Object.fromEntries(allTopics.map((t, i) => [`t${i}`, t.id]));
  }

  // 4. Questions (only seed if empty)
  const existingQuestions = await prisma.question.count();
  if (existingQuestions === 0) {
    const questionsData = [
      // BIO 12
      {
        topicId: topicsMap["bio12-dna"],
        type: "MCQ",
        difficulty: 3,
        sourceType: "KONKOOR",
        sourceYear: 1403,
        sourceLabel: "کنکور سراسری تیر ۱۴۰۳",
        bodyMarkdown: "در یک قطعه مولکول DNA خطی دو رشته‌ای با $200$ نوکلئوتید، تعداد پیوندهای هیدروژنی برابر $260$ عدد است. تعداد بازهای آلی **گوانین** در این قطعه چقدر است؟",
        optionsJson: JSON.stringify(["$40$", "$60$", "$80$", "$120$"]),
        correctOption: 1,
        solutionMarkdown: "تعداد کل جفت‌بازها برابر $\\frac{200}{2} = 100$ است. فرض کنیم تعداد جفت‌های $A-T$ برابر $x$ و تعداد جفت‌های $G-C$ برابر $y$ باشد:\n$$x + y = 100$$\n$$2x + 3y = 260$$\nبا حل دستگاه، $y = 60$ به دست می‌آید؛ بنابراین تعداد بازهای گوانین برابر **$60$** است.",
        avgTimeSec: 65,
      },
      {
        topicId: topicsMap["bio12-dna"],
        type: "MCQ",
        difficulty: 4,
        sourceType: "KONKOOR",
        sourceYear: 1402,
        sourceLabel: "کنکور سراسری دی ۱۴۰۲",
        bodyMarkdown: "در جریان همانندسازی DNA در یاخته‌های یوکاریوتی، کدام آنزیم مسئول شکستن پیوندهای هیدروژنی بین دو رشته الگو در دوراهی همانندسازی است؟",
        optionsJson: JSON.stringify([
          "DNA پلیمراز",
          "هلیکاز",
          "لیگاز",
          "RNA پلیمراز",
        ]),
        correctOption: 1,
        solutionMarkdown: "آنزیم **هلیکاز** با شکستن پیوندهای هیدروژنی بین جفت‌بازهای مکمل، دو رشته DNA را از یکدیگر باز کرده و دوراهی همانندسازی را پیش می‌برد.",
        avgTimeSec: 45,
      },
      {
        topicId: topicsMap["bio12-rna"],
        type: "MCQ",
        difficulty: 3,
        sourceType: "AUTHORED",
        sourceYear: 1404,
        sourceLabel: "تألیفی آقای کنکور ۱۴۰۴",
        bodyMarkdown: "در مرحله طویل‌شدن ترجمه در ریبوزوم، پیوند پپتیدی جدید بین آمینواسید جایگاه **P** و آمینواسید جایگاه **A** به کمک کدام مولکول برقرار می‌شود؟",
        optionsJson: JSON.stringify([
          "پروتئین موجود در زیرواحد کوچک ریبوزوم",
          "rRNA موجود در زیرواحد بزرگ ریبوزوم",
          "آنزیم آمینواسیل tRNA سنتتاز",
          "عامل آزادکننده در جایگاه A",
        ]),
        correctOption: 1,
        solutionMarkdown: "فعالیت پپتیدیل ترانسفرازی ریبوزوم بر عهده **rRNA موجود در زیرواحد بزرگ ریبوزوم** (به‌عنوان ریبوزیم) است که پیوند پپتیدی را تشکیل می‌دهد.",
        avgTimeSec: 55,
      },
      {
        topicId: topicsMap["bio12-gen"],
        type: "MCQ",
        difficulty: 4,
        sourceType: "KONKOOR",
        sourceYear: 1403,
        sourceLabel: "کنکور سراسری اردیبهشت ۱۴۰۳",
        bodyMarkdown: "پدر و مادری که هر دو دارای گروه خونی $A^+$ هستند، فرزندی با گروه خونی $O^-$ دارند. احتمال اینکه فرزند بعدی آن‌ها دختری با گروه خونی $A^+$ باشد چقدر است؟",
        optionsJson: JSON.stringify([
          "$\\frac{9}{32}$",
          "$\\frac{9}{16}$",
          "$\\frac{3}{16}$",
          "$\\frac{3}{32}$",
        ]),
        correctOption: 0,
        solutionMarkdown: "چون فرزند $O^-$ دارند، ژنوتیپ هر دو والد $I^A i Dd$ است. احتمال گروه خونی $A$ برابر $\\frac{3}{4}$، احتمال $Rh^+$ برابر $\\frac{3}{4}$ و احتمال دختر بودن $\\frac{1}{2}$ است:\n$$P = \\frac{3}{4} \\times \\frac{3}{4} \\times \\frac{1}{2} = \\frac{9}{32}$$",
        avgTimeSec: 80,
      },
      {
        topicId: topicsMap["bio12-dna"],
        type: "DESCRIPTIVE",
        difficulty: 2,
        sourceType: "FINAL_EXAM",
        sourceYear: 1403,
        sourceLabel: "امتحان نهایی خرداد ۱۴۰۳",
        bodyMarkdown: "تفاوت **فعالیت ویرایش** در آنزیم DNA پلیمراز را توضیح دهید و بنویسید چرا این مکانیسم برای پایداری ژنوم حیاتی است؟",
        optionsJson: JSON.stringify([]),
        correctOption: 0,
        solutionMarkdown: "**پاسخ استاندارد (بارم ۱.۵ نمره):**\n۱. آنزیم DNA پلیمراز حین همانندسازی، در صورت قرار دادن نوکلئوتید اشتباه، به عقب برمی‌گردد، پیوند فسفودی‌استر نوکلئوتید غلط را می‌شکند (فعالیت اگزونوکلئازی) و نوکلئوتید صحیح را جایگزین می‌کند. (۱ نمره)\n۲. این فرآیند نرخ جهش‌های ناخواسته را به‌شدت کاهش داده و صحت انتقال اطلاعات وراثتی به یاخته‌های دختر را تضمین می‌کند. (۰.۵ نمره)",
        rubricScore: 1.5,
        avgTimeSec: 120,
      },

      // CHEM 12
      {
        topicId: topicsMap["chem12-acid"],
        type: "MCQ",
        difficulty: 3,
        sourceType: "KONKOOR",
        sourceYear: 1403,
        sourceLabel: "کنکور سراسری تیر ۱۴۰۳",
        bodyMarkdown: "در دمای $25^\\circ\\text{C}$، مقدار $\\text{pH}$ محلول آبی $0.005$ مولار باریم هیدروکسید ($\\text{Ba(OH)}_2$) کدام است؟",
        optionsJson: JSON.stringify(["$12$", "$11$", "$11.7$", "$2$"]),
        correctOption: 0,
        solutionMarkdown: "باریم هیدروکسید باز قوی است و به ازای هر مول، ۲ مول یون $\\text{OH}^-$ تولید می‌کند:\n$$[\\text{OH}^-] = 2 \\times 0.005 = 10^{-2}\\ \\text{M} \\implies \\text{pOH} = 2$$\n$$\\text{pH} = 14 - 2 = 12$$",
        avgTimeSec: 60,
      },
      {
        topicId: topicsMap["chem12-acid"],
        type: "MCQ",
        difficulty: 4,
        sourceType: "KONKOOR",
        sourceYear: 1402,
        sourceLabel: "کنکور سراسری تیر ۱۴۰۲",
        bodyMarkdown: "اگر ثابت یونش یک اسید ضعیف تک‌پروتونی ($\\text{HA}$) برابر $K_a = 4 \\times 10^{-6}$ و غلظت اولیه آن $0.1\\ \\text{M}$ باشد، درجه یونش ($\\alpha$) آن تقریباً چقدر است؟",
        optionsJson: JSON.stringify([
          "$0.0063$",
          "$0.02$",
          "$0.004$",
          "$0.063$",
        ]),
        correctOption: 0,
        solutionMarkdown: "برای اسید ضعیف با درجه یونش ناچیز داریم:\n$$K_a \\approx M \\cdot \\alpha^2 \\implies \\alpha = \\sqrt{\\frac{4 \\times 10^{-6}}{0.1}} = \\sqrt{4 \\times 10^{-5}} \\approx 6.32 \\times 10^{-3} = 0.0063$$",
        avgTimeSec: 75,
      },
      {
        topicId: topicsMap["chem12-electro"],
        type: "MCQ",
        difficulty: 3,
        sourceType: "KONKOOR",
        sourceYear: 1403,
        sourceLabel: "کنکور سراسری اردیبهشت ۱۴۰۳",
        bodyMarkdown: "با توجه به پتانسیل‌های کاهشی استاندارد $E^\\circ(\\text{Zn}^{2+}/\\text{Zn}) = -0.76\\ \\text{V}$ و $E^\\circ(\\text{Cu}^{2+}/\\text{Cu}) = +0.34\\ \\text{V}$، نیروی محرکه استاندارد سلول گالوانی روی-مس چقدر است؟",
        optionsJson: JSON.stringify([
          "$1.10\\ \\text{V}$",
          "$0.42\\ \\text{V}$",
          "$-1.10\\ \\text{V}$",
          "$1.44\\ \\text{V}$",
        ]),
        correctOption: 0,
        solutionMarkdown: "مس کاتد (پتانسیل بیشتر) و روی آند است:\n$$E^\\circ_{\\text{cell}} = E^\\circ_{\\text{cathode}} - E^\\circ_{\\text{anode}} = (+0.34) - (-0.76) = 1.10\\ \\text{V}$$",
        avgTimeSec: 50,
      },
      {
        topicId: topicsMap["chem12-electro"],
        type: "DESCRIPTIVE",
        difficulty: 3,
        sourceType: "FINAL_EXAM",
        sourceYear: 1403,
        sourceLabel: "امتحان نهایی خرداد ۱۴۰۳",
        bodyMarkdown: "در یک سلول گالوانی آهن-نقره ($E^\\circ(\\text{Fe}^{2+}/\\text{Fe})=-0.44\\ \\text{V}$ و $E^\\circ(\\text{Ag}^+/\\text{Ag})=+0.80\\ \\text{V}$):\nالف) نیم‌واکنش آندی و کاتدی را بنویسید.\nب) جهت حرکت الکترون‌ها در مدار بیرونی و کاتیون‌ها در دیواره متخلخل را مشخص کنید.",
        optionsJson: JSON.stringify([]),
        correctOption: 0,
        solutionMarkdown: "**پاسخ استاندارد (بارم ۲ نمره):**\nالف) آند (اکسایش): $\\text{Fe}(s) \\to \\text{Fe}^{2+}(aq) + 2e^-$ (۰.۵ نمره)\nکاتد (کاهش): $\\text{Ag}^+(aq) + e^- \\to \\text{Ag}(s)$ (۰.۵ نمره)\nب) الکترون‌ها در مدار بیرونی از تیغه آهن (آند) به تیغه نقره (کاتد) می‌روند (۰.۵ نمره). کاتیون‌ها در دیواره متخلخل به سمت نیم‌سلول کاتد (نقره) حرکت می‌کنند (۰.۵ نمره).",
        rubricScore: 2.0,
        avgTimeSec: 150,
      },

      // PHYSICS 12
      {
        topicId: topicsMap["phys12-kin"],
        type: "MCQ",
        difficulty: 2,
        sourceType: "KONKOOR",
        sourceYear: 1403,
        sourceLabel: "کنکور سراسری تیر ۱۴۰۳",
        bodyMarkdown: "متحرکی از حال سکون با شتاب ثابت $a = 4\\ \\text{m/s}^2$ روی محور $x$ شروع به حرکت می‌کند. جابه‌جایی متحرک در **ثانیه پنجم** حرکت چند متر است؟",
        optionsJson: JSON.stringify(["$18\\ \\text{m}$", "$20\\ \\text{m}$", "$32\\ \\text{m}$", "$50\\ \\text{m}$"]),
        correctOption: 0,
        solutionMarkdown: "جابه‌جایی در ثانیه $n$-ام از حال سکون برابر است با:\n$$\\Delta x_n = \\frac{1}{2}a(2n - 1) = \\frac{1}{2}(4)(2 \\times 5 - 1) = 2 \\times 9 = 18\\ \\text{m}$$",
        avgTimeSec: 55,
      },
      {
        topicId: topicsMap["phys12-kin"],
        type: "MCQ",
        difficulty: 4,
        sourceType: "AUTHORED",
        sourceYear: 1404,
        sourceLabel: "تألیفی آقای کنکور ۱۴۰۴",
        bodyMarkdown: "معادله مکان-زمان متحرکی در SI به‌صورت $x = 2t^2 - 12t + 10$ است. مسافت طی‌شده توسط متحرک در $5$ ثانیه اول حرکت چند متر است؟",
        optionsJson: JSON.stringify(["$26\\ \\text{m}$", "$10\\ \\text{m}$", "$18\\ \\text{m}$", "$34\\ \\text{m}$"]),
        correctOption: 0,
        solutionMarkdown: "سرعت برابر $v = 4t - 12$ است؛ پس در $t = 3\\ \\text{s}$ متحرک تغییر جهت می‌دهد:\n$$x(0)=10,\\quad x(3)=2(9)-36+10=-8,\\quad x(5)=50-60+10=0$$\nمسافت کل:\n$$L = |-8 - 10| + |0 - (-8)| = 18 + 8 = 26\\ \\text{m}$$",
        avgTimeSec: 85,
      },
      {
        topicId: topicsMap["phys12-dyn"],
        type: "MCQ",
        difficulty: 3,
        sourceType: "KONKOOR",
        sourceYear: 1402,
        sourceLabel: "کنکور سراسری تیر ۱۴۰۲",
        bodyMarkdown: "جسمی به جرم $5\\ \\text{kg}$ روی سطح افقی با ضریب اصطکاک جنبشی $\\mu_k = 0.2$ تحت تأثیر نیروی افقی $F = 30\\ \\text{N}$ حرکت می‌کند. شتاب جسم چند $\\text{m/s}^2$ است؟ ($g = 10\\ \\text{m/s}^2$)",
        optionsJson: JSON.stringify(["$4$", "$6$", "$2$", "$5$"]),
        correctOption: 0,
        solutionMarkdown: "نیروی اصطکاک جنبشی برابر $f_k = \\mu_k mg = 0.2 \\times 5 \\times 10 = 10\\ \\text{N}$ است.\nطبق قانون دوم نیوتون:\n$$a = \\frac{F - f_k}{m} = \\frac{30 - 10}{5} = 4\\ \\text{m/s}^2$$",
        avgTimeSec: 50,
      },
      {
        topicId: topicsMap["phys12-wave"],
        type: "MCQ",
        difficulty: 5,
        sourceType: "KONKOOR",
        sourceYear: 1403,
        sourceLabel: "کنکور سراسری اردیبهشت ۱۴۰۳",
        bodyMarkdown: "در یک حرکت هماهنگ ساده با دامنه $A = 10\\ \\text{cm}$ و بسامد زاویه‌ای $\\omega = 4\\ \\text{rad/s}$، تندی نوسان‌گر در فاصله $x = 6\\ \\text{cm}$ از وضع تعادل چند $\\text{cm/s}$ است؟",
        optionsJson: JSON.stringify(["$32$", "$24$", "$40$", "$16$"]),
        correctOption: 0,
        solutionMarkdown: "از رابطه مستقل از زمان در حرکت هماهنگ ساده:\n$$v = \\omega\\sqrt{A^2 - x^2} = 4\\sqrt{10^2 - 6^2} = 4 \\times 8 = 32\\ \\text{cm/s}$$",
        avgTimeSec: 70,
      },
      {
        topicId: topicsMap["phys12-dyn"],
        type: "DESCRIPTIVE",
        difficulty: 2,
        sourceType: "FINAL_EXAM",
        sourceYear: 1403,
        sourceLabel: "امتحان نهایی خرداد ۱۴۰۳",
        bodyMarkdown: "نیروی اصطکاک ایستایی بیشینه به چه عواملی بستگی دارد؟ فرمول آن را بنویسید و بیان کنید آیا به مساحت سطح تماس بستگی دارد یا خیر؟",
        optionsJson: JSON.stringify([]),
        correctOption: 0,
        solutionMarkdown: "**پاسخ استاندارد (بارم ۱.۲۵ نمره):**\n۱. به جنس دو سطح در تماس ($\\mu_s$) و بزرگی نیروی عمودی سطح ($F_N$) بستگی دارد. (۰.۵ نمره)\n۲. رابطه: $f_{s,\\max} = \\mu_s F_N$ (۰.۵ نمره)\n۳. خیر، در تقریب فیزیک دبیرستان به مساحت سطح تماس وابسته نیست. (۰.۲۵ نمره)",
        rubricScore: 1.25,
        avgTimeSec: 90,
      },

      // MATH 12 & CALC 12
      {
        topicId: topicsMap["math12-limit"],
        type: "MCQ",
        difficulty: 2,
        sourceType: "KONKOOR",
        sourceYear: 1403,
        sourceLabel: "کنکور سراسری تیر ۱۴۰۳",
        bodyMarkdown: "حاصل حد زیر کدام است؟\n$$\\lim_{x \\to 2} \\frac{x^2 - 5x + 6}{x^2 - 4}$$",
        optionsJson: JSON.stringify([
          "$-\\frac{1}{4}$",
          "$\\frac{1}{4}$",
          "$-\\frac{1}{2}$",
          "$\\frac{1}{2}$",
        ]),
        correctOption: 0,
        solutionMarkdown: "با تجزیه صورت و مخرج برای رفع ابهام $\\frac{0}{0}$:\n$$\\lim_{x \\to 2} \\frac{(x - 2)(x - 3)}{(x - 2)(x + 2)} = \\lim_{x \\to 2} \\frac{x - 3}{x + 2} = \\frac{-1}{4}$$",
        avgTimeSec: 50,
      },
      {
        topicId: topicsMap["math12-deriv"],
        type: "MCQ",
        difficulty: 4,
        sourceType: "KONKOOR",
        sourceYear: 1402,
        sourceLabel: "کنکور سراسری دی ۱۴۰۲",
        bodyMarkdown: "مقدار مینیمم نسبی تابع $f(x) = x^3 - 3x^2 - 9x + 5$ در کدام نقطه رخ می‌دهد و مقدار آن چقدر است؟",
        optionsJson: JSON.stringify([
          "$x = 3$ با مقدار $-22$",
          "$x = -1$ با مقدار $10$",
          "$x = 3$ با مقدار $-10$",
          "$x = 1$ با مقدار $-6$",
        ]),
        correctOption: 0,
        solutionMarkdown: "مشتق اول را برابر صفر قرار می‌دهیم:\n$$f'(x) = 3x^2 - 6x - 9 = 3(x - 3)(x + 1) = 0$$\nمشتق دوم $f''(x) = 6x - 6$ در $x = 3$ مثبت ($12 > 0$) است؛ پس $x = 3$ مینیمم نسبی و مقدار آن:\n$$f(3) = 27 - 27 - 27 + 5 = -22$$",
        avgTimeSec: 80,
      },
      {
        topicId: topicsMap["calc12-deriv"],
        type: "MCQ",
        difficulty: 5,
        sourceType: "KONKOOR",
        sourceYear: 1403,
        sourceLabel: "کنکور سراسری ریاضی ۱۴۰۳",
        bodyMarkdown: "در تابع $f(x) = x^3 - 6x$ روی بازه $[0, 2]$، مقدار $c$ در قضیه مقدار میانگین لاگرانژ کدام است؟",
        optionsJson: JSON.stringify([
          "$\\frac{2}{\\sqrt{3}}$",
          "$1$",
          "$\\sqrt{2}$",
          "$\\frac{4}{3}$",
        ]),
        correctOption: 0,
        solutionMarkdown: "طبق قضیه مقدار میانگین:\n$$f'(c) = \\frac{f(2) - f(0)}{2 - 0} = \\frac{(8 - 12) - 0}{2} = -2$$\nاز طرفی $f'(c) = 3c^2 - 6 = -2 \\implies 3c^2 = 4 \\implies c = \\frac{2}{\\sqrt{3}} \\in (0, 2)$.",
        avgTimeSec: 90,
      },
      {
        topicId: topicsMap["phys12r-dyn"],
        type: "MCQ",
        difficulty: 4,
        sourceType: "KONKOOR",
        sourceYear: 1403,
        sourceLabel: "کنکور سراسری ریاضی ۱۴۰۳",
        bodyMarkdown: "خودرویی در پیچ افقی به شعاع $R = 50\\ \\text{m}$ با ضریب اصطکاک ایستایی $\\mu_s = 0.5$ حرکت می‌کند. بیشینه تندی مجاز بدون لغزش چند $\\text{m/s}$ است؟ ($g = 10\\ \\text{m/s}^2$)",
        optionsJson: JSON.stringify([
          "$5\\sqrt{10}$",
          "$25$",
          "$10\\sqrt{5}$",
          "$15$",
        ]),
        correctOption: 0,
        solutionMarkdown: "نیروی اصطکاک ایستایی بیشینه نقش نیروی مرکزگرا را ایفا می‌کند:\n$$\\frac{mv^2}{R} = \\mu_s mg \\implies v_{\\max} = \\sqrt{\\mu_s g R} = \\sqrt{0.5 \\times 10 \\times 50} = \\sqrt{250} = 5\\sqrt{10}\\ \\text{m/s}$$",
        avgTimeSec: 65,
      },

      // BIO 11, BIO 10, LIT 12
      {
        topicId: topicsMap["bio11-nerve"],
        type: "MCQ",
        difficulty: 3,
        sourceType: "KONKOOR",
        sourceYear: 1402,
        sourceLabel: "کنکور سراسری تیر ۱۴۰۲",
        bodyMarkdown: "در مرحله بالا رفتن منحنی پتانسیل عمل در یک نورون، کدام کانال‌ها باز شده و یون‌ها در چه جهتی جابه‌جا می‌شوند؟",
        optionsJson: JSON.stringify([
          "کانال‌های دریچه‌دار سدیمی باز و یون $Na^+$ به درون یاخته وارد می‌شود",
          "کانال‌های دریچه‌دار پتاسیمی باز و یون $K^+$ به بیرون یاخته خارج می‌شود",
          "پمپ سدیم-پتاسیم متوقف شده و یون $Cl^-$ وارد می‌شود",
          "کانال‌های نشتی بسته شده و یون $Na^+$ خارج می‌شود",
        ]),
        correctOption: 0,
        solutionMarkdown: "در فاز دپلاریزاسیون (بالا رفتن نمودار پتانسیل عمل)، کانال‌های دریچه‌دار سدیمی باز شده و هجوم سریع یون‌های $Na^+$ به داخل نورون، پتانسیل غشا را تا حدود $+30\\ \\text{mV}$ بالا می‌برد.",
        avgTimeSec: 45,
      },
      {
        topicId: topicsMap["bio10-heart"],
        type: "MCQ",
        difficulty: 3,
        sourceType: "AUTHORED",
        sourceYear: 1404,
        sourceLabel: "تألیفی آقای کنکور ۱۴۰۴",
        bodyMarkdown: "در یک چرخه قلبی طبیعی انسان با مدت زمان $0.8$ ثانیه، در لحظه شنیده شدن **صدای دوم قلب** کدام رویداد رخ می‌دهد؟",
        optionsJson: JSON.stringify([
          "بسته شدن دریچه‌های سینی آئورتی و سرخرگ ششی در آغاز استراحت عمومی",
          "بسته شدن دریچه‌های دولختی و سه‌لختی در آغاز انقباض بطن‌ها",
          "باز شدن دریچه‌های دهلیزی-بطنی همزمان با موج QRS",
          "شروع انقباض دهلیزها همزمان با موج P",
        ]),
        correctOption: 0,
        solutionMarkdown: "صدای دوم قلب (کوتاه‌تر و زیرتر) ناشی از **بسته شدن دریچه‌های سینی** در پایان انقباض بطن‌ها و آغاز استراحت عمومی است.",
        avgTimeSec: 50,
      },
      {
        topicId: topicsMap["lit12-arooz"],
        type: "MCQ",
        difficulty: 3,
        sourceType: "KONKOOR",
        sourceYear: 1403,
        sourceLabel: "کنکور سراسری انسانی ۱۴۰۳",
        bodyMarkdown: "وزن مصراع «بوی جوی مولیان آید همی» کدام است؟",
        optionsJson: JSON.stringify([
          "فاعلاتن فاعلاتن فاعلن",
          "مفاعیلن مفاعیلن فعولن",
          "مفتعلن مفتعلن فاعلن",
          "فعلاتن فعلاتن فعلن",
        ]),
        correctOption: 0,
        solutionMarkdown: "تقطیع هجایی مصراع: بو یِ جو یِ / مو لِ یا ن / یَ د هَ می ← `— U — — / — U — — / — U —` که منطبق بر وزن **فاعلاتن فاعلاتن فاعلن** (رمل مسدس محذوف) است.",
        avgTimeSec: 55,
      },
    ];

    await prisma.question.createMany({ data: questionsData });
  }

  // 5. Subscription Plans
  const plansData = [
    {
      slug: "student-monthly",
      title: "اشتراک ۱ ماهه دانش‌آموزی",
      audience: "STUDENT",
      durationDays: 30,
      priceToman: 290000,
      originalPriceToman: 350000,
      isPopular: false,
      featuresJson: JSON.stringify([
        "دسترسی نامحدود به بانک تست پایه‌های ۱۰، ۱۱ و ۱۲",
        "آزمون‌ساز شخصی‌سازی‌شده بدون محدودیت",
        "پاسخ‌نامه تشریحی کامل با فرمول‌های استاندارد",
        "کارنامه تحلیلی درس‌به‌درس و زمان‌سنجی",
      ]),
    },
    {
      slug: "student-seasonal",
      title: "اشتراک فصلی (۳ ماهه) هوشمند",
      audience: "STUDENT",
      durationDays: 90,
      priceToman: 690000,
      originalPriceToman: 870000,
      isPopular: true,
      featuresJson: JSON.stringify([
        "تمامی امکانات پلن ماهانه + آزمون هوشمند تطبیقی",
        "آزمون جبرانی خودکار از مباحث ضعیف شما",
        "بانک تمرین امتحان نهایی با بارم‌بندی رسمی",
        "باشگاه پیشرفت، نمودار تراز و مقایسه کشوری",
      ]),
    },
    {
      slug: "student-annual",
      title: "اشتراک جامع تا روز کنکور",
      audience: "STUDENT",
      durationDays: 365,
      priceToman: 1690000,
      originalPriceToman: 2490000,
      isPopular: false,
      featuresJson: JSON.stringify([
        "دسترسی کامل ۱۲ ماهه به تمام رشته‌ها و پایه‌ها",
        "آرشیو ۱۰ سال کنکور سراسری و امتحانات نهایی",
        "خروجی PDF اختصاصی از آزمون‌های ساخته‌شده",
        "پشتیبانی اولویت‌دار و تحلیل مستمر تسلط مباحث",
      ]),
    },
    {
      slug: "teacher-pro",
      title: "پنل دبیر و مشاور حرفه‌ای",
      audience: "TEACHER",
      durationDays: 90,
      priceToman: 1290000,
      originalPriceToman: 1590000,
      isPopular: true,
      featuresJson: JSON.stringify([
        "ساخت کلاس و مدیریت تا ۱۰۰ دانش‌آموز",
        "طراحی آزمون کلاسی از بانک سوال یا آپلود PDF",
        "محاسبه خودکار تراز و رتبه کلاسی و کارنامه تجمیعی",
        "ساخت آزمون اختصاصی از مباحث ضعیف هر دانش‌آموز",
      ]),
    },
    {
      slug: "school-org",
      title: "پنل مدرسه و آموزشگاه",
      audience: "TEACHER",
      durationDays: 365,
      priceToman: 4900000,
      originalPriceToman: 6200000,
      isPopular: false,
      featuresJson: JSON.stringify([
        "دانش‌آموز و کلاس نامحدود + همکاری چند دبیر در یک آزمون",
        "برگزاری آزمون‌های هماهنگ با دفترچه‌بندی کامل",
        "تعریف برنامه راهبردی اختصاصی و گزارش برای اولیا",
        "پشتیبانی اختصاصی و انتقال دیتای کلاس‌ها",
      ]),
    },
  ];

  for (const p of plansData) {
    await prisma.subscriptionPlan.upsert({
      where: { slug: p.slug },
      update: p,
      create: p,
    });
  }

  // 6. Demo Users (Student, Teacher, Admin)
  const trialExpiry = new Date(Date.now() + 24 * 60 * 60 * 1000);
  const annualExpiry = new Date(Date.now() + 180 * 24 * 60 * 60 * 1000);

  const demoStudent = await prisma.user.upsert({
    where: { phone: "09120000001" },
    update: {},
    create: {
      phone: "09120000001",
      fullName: "علی رضایی",
      role: "STUDENT",
      majorId: tajrobi.id,
      grade: 12,
      xpPoints: 840,
      streakDays: 6,
      planType: "SEASONAL",
      planExpiresAt: annualExpiry,
      trialExpiresAt: trialExpiry,
    },
  });

  const demoStudent2 = await prisma.user.upsert({
    where: { phone: "09120000004" },
    update: {},
    create: {
      phone: "09120000004",
      fullName: "سارا محمدی",
      role: "STUDENT",
      majorId: tajrobi.id,
      grade: 12,
      xpPoints: 1120,
      streakDays: 11,
      planType: "ANNUAL",
      planExpiresAt: annualExpiry,
    },
  });

  const demoTeacher = await prisma.user.upsert({
    where: { phone: "09120000002" },
    update: {},
    create: {
      phone: "09120000002",
      fullName: "استاد امیرحسین کریمی",
      role: "TEACHER",
      majorId: tajrobi.id,
      grade: 12,
      xpPoints: 2500,
      streakDays: 14,
      planType: "ORG",
      planExpiresAt: annualExpiry,
    },
  });

  await prisma.user.upsert({
    where: { phone: "09120000003" },
    update: {},
    create: {
      phone: "09120000003",
      fullName: "مدیر سامانه آقای کنکور",
      role: "ADMIN",
      majorId: tajrobi.id,
      grade: 12,
      planType: "ORG",
      planExpiresAt: annualExpiry,
    },
  });

  // 7. Demo Classroom & Strategic Plan & Sample Exams/Attempts
  const existingClassroom = await prisma.classroom.findUnique({
    where: { code: "SHARIF-1405" },
  });

  if (!existingClassroom) {
    const classroom = await prisma.classroom.create({
      data: {
        teacherId: demoTeacher.id,
        title: "کلاس جامع دوازدهم تجربی (ویژه کنکور ۱۴۰۵)",
        code: "SHARIF-1405",
        description: "آزمون‌های هفتگی هماهنگ زیست، شیمی، فیزیک و ریاضی با تحلیل کارنامه و رفع اشکال مباحث ضعیف.",
        majorId: tajrobi.id,
        grade: 12,
        strategicPlanJson: JSON.stringify([
          { week: "هفته اول", date: "۱۵ مهر", topics: "زیست ف۱ + فیزیک حرکت + شیمی اسید و باز", examTitle: "آزمون مرحله ۱" },
          { week: "هفته دوم", date: "۲۹ مهر", topics: "زیست ف۲ + فیزیک دینامیک + ریاضی حد", examTitle: "آزمون مرحله ۲" },
          { week: "هفته سوم", date: "۱۳ آبان", topics: "زیست ف۳ + شیمی الکتروشیمی + مشتق", examTitle: "آزمون جامع نیم‌سال اول" },
        ]),
      },
    });

    await prisma.classMember.createMany({
      data: [
        { classroomId: classroom.id, studentId: demoStudent.id },
        { classroomId: classroom.id, studentId: demoStudent2.id },
      ],
    });

    const mcqQuestions = await prisma.question.findMany({
      where: { type: "MCQ" },
      include: { topic: { include: { subject: true } } },
      take: 10,
    });

    if (mcqQuestions.length >= 6) {
      const syncExam = await prisma.exam.create({
        data: {
          creatorId: demoTeacher.id,
          classroomId: classroom.id,
          mode: "CLASS_SYNC",
          title: "آزمون هماهنگ جامع مرحله اول (تجربی)",
          description: "شامل سوالات منتخب کنکور سراسری ۱۴۰۲ و ۱۴۰۳ از دروس زیست، شیمی، فیزیک و ریاضی.",
          durationSec: 1200,
          negativeMarking: true,
          isPublished: true,
          questions: {
            create: mcqQuestions.slice(0, 8).map((q, idx) => ({
              questionId: q.id,
              orderIndex: idx + 1,
              bookletName: idx < 4 ? "دفترچه اول (زیست و شیمی)" : "دفترچه دوم (فیزیک و ریاضی)",
            })),
          },
        },
      });

      // Seed 2 historical submitted attempts for demoStudent so dashboard charts look rich
      const sampleQuestions = mcqQuestions.slice(0, 8);
      const attempt1 = await prisma.examAttempt.create({
        data: {
          examId: syncExam.id,
          userId: demoStudent.id,
          status: "SUBMITTED",
          startedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
          submittedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000 + 900 * 1000),
          scorePercent: 58.3,
          taraz: 6420,
          rank: 2,
          totalQuestions: sampleQuestions.length,
          correctCount: 5,
          wrongCount: 1,
          blankCount: 2,
          doubtfulCount: 2,
          analyticsJson: JSON.stringify({
            avgTimeSec: 64,
            subjects: [
              { subjectName: "زیست‌شناسی ۳", total: 2, correct: 2, wrong: 0, blank: 0, percent: 100, avgTimeSec: 55 },
              { subjectName: "شیمی ۳", total: 2, correct: 1, wrong: 1, blank: 0, percent: 33.3, avgTimeSec: 72 },
              { subjectName: "فیزیک ۳", total: 2, correct: 1, wrong: 0, blank: 1, percent: 50, avgTimeSec: 68 },
              { subjectName: "ریاضی ۳ (تجربی)", total: 2, correct: 1, wrong: 0, blank: 1, percent: 50, avgTimeSec: 61 },
            ],
            weakTopics: [
              { topicTitle: "اسیدها، بازها و pH", subjectName: "شیمی ۳", percent: 33.3 },
              { topicTitle: "حرکت هماهنگ ساده (SHM)", subjectName: "فیزیک ۳", percent: 25 },
            ],
          }),
        },
      });

      await prisma.attemptAnswer.createMany({
        data: sampleQuestions.map((q, idx) => {
          const isCorrect = idx < 5;
          const isWrong = idx === 5;
          return {
            attemptId: attempt1.id,
            questionId: q.id,
            selectedOption: isCorrect ? q.correctOption : isWrong ? (q.correctOption + 1) % 4 : null,
            isCorrect: isCorrect ? true : isWrong ? false : null,
            isDoubtful: idx === 4 || idx === 5,
            timeSpentSec: 45 + idx * 7,
          };
        }),
      });

      // Second student attempt for ranking comparison
      await prisma.examAttempt.create({
        data: {
          examId: syncExam.id,
          userId: demoStudent2.id,
          status: "SUBMITTED",
          startedAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000),
          submittedAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000 + 820 * 1000),
          scorePercent: 75.0,
          taraz: 7180,
          rank: 1,
          totalQuestions: sampleQuestions.length,
          correctCount: 6,
          wrongCount: 0,
          blankCount: 2,
          doubtfulCount: 1,
          analyticsJson: JSON.stringify({ avgTimeSec: 52, subjects: [], weakTopics: [] }),
        },
      });

      // Seed topic mastery for demoStudent so Smart Exam has real weak/strong topics
      const uniqueTopicIds = Array.from(new Set(sampleQuestions.map((q) => q.topicId)));
      for (let i = 0; i < uniqueTopicIds.length; i++) {
        const masteryScore = i % 3 === 0 ? 35 : i % 3 === 1 ? 62 : 84;
        await prisma.userTopicMastery.upsert({
          where: {
            userId_topicId: { userId: demoStudent.id, topicId: uniqueTopicIds[i] },
          },
          update: { masteryScore },
          create: {
            userId: demoStudent.id,
            topicId: uniqueTopicIds[i],
            totalAnswered: 8 + i * 2,
            correctCount: Math.round(((8 + i * 2) * masteryScore) / 100),
            masteryScore,
          },
        });
      }
    }
  }

  // 8. Blog Posts & Exam Budgets (SEO)
  const blogPosts = [
    {
      slug: "konkoor-1405-budgeting-guide",
      title: "بودجه‌بندی جامع آزمون‌های آزمایشی کنکور ۱۴۰۵ (قلم‌چی، ماز و گزینه دو)",
      category: "بودجه‌بندی آزمون‌ها",
      readingTimeMin: 6,
      excerpt: "مقایسه دقیق مباحث هر مرحله از آزمون‌های آزمایشی و نحوه تنظیم آزمون‌های زمان‌دار شخصی در آزمون‌ساز آقای کنکور.",
      contentMarkdown: `## چرا هماهنگی با بودجه‌بندی مهم است؟
یکی از مهم‌ترین عوامل رشد تراز در سال کنکور، **تست‌زنی هدفمند دقیقاً منطبق بر بودجه‌بندی آزمون پیش‌رو** است.

### گام‌های اجرای برنامه دوهفته‌ای
1. **هفته اول (آموزش و تست آموزشی):** پس از مطالعه هر فصل، در بخش **بانک سوال** فیلتر فصل مورد نظر را انتخاب کرده و تست‌های سطح آسان و متوسط را در حالت آموزشی حل کنید.
2. **ابتدای هفته دوم (تثبیت و رفع اشکال):** سراغ تست‌های نشان‌دار و غلط‌های هفته اول بروید و با **آزمون هوشمند جبرانی**، نقاط ضعف خود را پوشش دهید.
3. **چهارشنبه قبل از آزمون (شبیه‌سازی):** با **آزمون‌ساز شخصی** یک آزمون زمان‌دار با نمره منفی از کل بودجه‌بندی بسازید و کارنامه زمان‌سنجی آن را تحلیل کنید.`,
    },
    {
      slug: "final-exam-12th-strategy",
      title: "راهنمای کسب نمره ۲۰ در امتحانات نهایی دوازدهم (تاثیر قطعی ۶۰٪ معدل)",
      category: "امتحان نهایی",
      readingTimeMin: 5,
      excerpt: "چگونه بدون لطمه زدن به برنامه تستی کنکور، با تمرین هدفمند سوالات تشریحی و بارم‌بندی رسمی، تراز سوابق تحصیلی را به حداکثر برسانیم؟",
      contentMarkdown: `## تراز سوابق تحصیلی؛ برگ برنده کنکور جدید
با تاثیر قطعی معدل در کنکور سراسری، حتی نیم نمره در دروس تخصصی مثل **زیست، شیمی، فیزیک و ریاضی** می‌تواند تراز کل شما را چندصد واحد جابه‌جا کند.

### سه اشتباه رایج در مطالعه تشریحی
- خواندن سطحی پاسخ‌نامه بدون نوشتن کلمات کلیدی بارم‌بندی
- بی‌توجهی به فعالیت‌ها، شکل‌ها و تمرین‌های متن کتاب درسی
- موکول کردن تمرین تشریحی به شب امتحان

در بخش **تمرین امتحان نهایی** سامانه، می‌توانید فصل‌به‌فصل سوالات تشریحی سال‌های گذشته را ببینید، پاسخ خود را بنویسید و بر اساس بارم‌بندی رسمی خودارزیابی کنید.`,
    },
    {
      slug: "adaptive-testing-science",
      title: "آزمون هوشمند (تطبیقی) چیست و چگونه سرعت پیشرفت شما را ۲ برابر می‌کند؟",
      category: "مشاوره و روش مطالعه",
      readingTimeMin: 4,
      excerpt: "آشنایی با مکانیسم انتخاب هوشمند سوال بر اساس سطح تسلط مبحثی و حذف اتلاف وقت روی تست‌های خیلی ساده یا بیش‌ازحد دشوار.",
      contentMarkdown: `## پایان تست‌زنی کورکورانه!
بسیاری از داوطلبان ساعت‌ها زمان صرف حل تست‌هایی می‌کنند که یا کاملاً به آن‌ها مسلط‌اند یا هنوز پیش‌نیازشان را یاد نگرفته‌اند.

### موتور آزمون هوشمند چطور کار می‌کند؟
- پس از هر پاسخ شما، **درصد تسلط مبحثی (Topic Mastery)** به‌روزرسانی می‌شود.
- اگر به سوالی سریع و درست پاسخ دهید، سیستم سطح سختی سوال بعدی را افزایش می‌دهد.
- اگر در مبحثی (مثلاً اسید و باز یا حرکت هماهنگ ساده) ضعف داشته باشید، سیستم به صورت خودکار برای شما **آزمون جبرانی** طراحی می‌کند.`,
    },
    {
      slug: "time-management-doubtful-questions",
      title: "تکنیک ضربدر و منها و تحلیل سوالات شک‌دار در کارنامه کنکور",
      category: "مهارت آزمون",
      readingTimeMin: 5,
      excerpt: "چرا بیش از ۳۰٪ افت درصد داوطلبان ناشی از پاسخ دادن به سوالات شک‌دار است؟ روش دقیق مدیریت زمان با ابزار علامت‌گذاری آزمون.",
      contentMarkdown: `## دام بزرگ نمره منفی
در کنکور سراسری هر ۳ پاسخ غلط، ۱ پاسخ صحیح شما را خنثی می‌کند. فرمول محاسبه درصد به‌صورت زیر است:
$$\\text{Percent} = \\frac{3C - W}{3N} \\times 100$$

### چگونه در محیط آزمون تمرین کنیم؟
هنگام شرکت در آزمون‌های سامانه، هر زمان بین دو گزینه شک داشتید، به جای حدس کورکورانه دکمه **«سوال شک‌دار»** را بزنید. در کارنامه تحلیلی، سیستم دقیقاً به شما نشان می‌دهد چند درصد از سوالات شک‌دار شما درست و چند درصد غلط بوده‌اند تا تصمیم‌گیری هوشمندانه‌تری سر جلسه اصلی داشته باشید.`,
    },
  ];

  for (const post of blogPosts) {
    await prisma.blogPost.upsert({
      where: { slug: post.slug },
      update: post,
      create: post,
    });
  }

  console.log("Seeding completed successfully!");
}

main()
  .catch((e) => {
    console.error("Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
