export const steps = [
  "ایده و روایت",
  "فیلمنامه",
  "جهان‌سازی و سبک",
  "طراحی دارایی‌ها",
  "کارگردانی و استوری‌برد",
  "تصاویر کلیدی",
  "اصلاح و یکدستی",
  "صدا و موسیقی",
  "تدوین و آنیماتیک",
  "تصویر به ویدئو",
  "تدوین نهایی",
  "نقد و اکران",
];
export const gates = [4, 8, 10, 14, 18];
export const gateNames = [
  "فیلمنامه",
  "شیت‌های طراحی",
  "استوری‌برد",
  "تصاویر نهایی",
  "آنیماتیک صدادار",
];
export const axes = [
  "روایت و فیلمنامه",
  "طراحی بصری",
  "کارگردانی و قاب‌بندی",
  "کار با هوش مصنوعی",
  "تدوین و صدا",
  "خلاقیت و حل مسئله",
  "همکاری تیمی",
  "مسئولیت‌پذیری",
  "تقوای دیجیتال",
];
export const talents = [
  "محتوا و سناریو",
  "گرافیک",
  "انیمیشن",
  "هوش مصنوعی",
  "تدوین",
  "صوت",
  "فضای مجازی",
  "میدانی",
];
export const folders = [
  "Assets",
  "Shots_Final",
  "Needs_Edit",
  "Audio",
  "Videos_Raw",
  "Project_Edit",
  "First_Cut",
  "Final_Export",
];
export const phases = [
  "صف تولید",
  "در حال تولید",
  "ادیت سبز",
  "کراپ مربعی",
  "نهایی",
];
export const formNames: Record<string, string> = {
  test: "سنجش ورودی",
  weekly: "گزارش هفتگی",
  peer: "نقد همتایی",
  growth: "مسیر رشد",
};
export const fields: Record<string, string> = {
  before: "۱۰ ثانیه قبل چه اتفاقی افتاده؟",
  want: "شخصیت چه می‌خواهد؟",
  after: "۱۰ ثانیه بعد چه می‌شود؟",
  frame1: "قاب اول",
  frame2: "قاب دوم",
  frame3: "قاب سوم",
  week: "هفته",
  work: "کارهای انجام‌شده",
  share: "درصد سهم من",
  challenge: "چالش فنی",
  ethics: "آداب جست‌وجو",
  idea: "پیشنهاد به مدرس",
  good1: "نقطه قوت اول",
  good2: "نقطه قوت دوم",
  better: "یک پیشنهاد مشخص",
  then: "من در جلسهٔ ۱",
  now: "من در جلسهٔ ۲۴",
  next: "مسیر آینده",
};
export const statusNames: Record<string, string> = {
  approved: "تأیید شده",
  pending: "در انتظار بررسی",
  revision: "نیاز به اصلاح",
  rejected: "رد شده",
  locked: "قفل",
  open: "آماده",
  auto: "طبق گیت‌ها",
};
export const fa = (x: string | number) =>
  String(x).replace(/[0-9]/g, (n) => "۰۱۲۳۴۵۶۷۸۹"[+n]);
export const latin = (s: string) =>
  s.replace(/[۰-۹٠-٩]/g, (n) =>
    String(
      "۰۱۲۳۴۵۶۷۸۹".indexOf(n) >= 0
        ? "۰۱۲۳۴۵۶۷۸۹".indexOf(n)
        : "٠١٢٣٤٥٦٧٨٩".indexOf(n),
    ),
  );
export { date } from "./persian";
export const topic = [
  "نقشهٔ راه و سنجش ورودی",
  "از یک کلمه تا لاگ‌لاین",
  "داستان و دیالوگ با هوش مصنوعی",
  "کارگاه فیلمنامهٔ ۱۰۰ ثانیه‌ای",
  "شخصیت‌پردازی و سبک بصری",
  "شناسنامهٔ جهان و کانسپت",
  "طراحی شیت‌های مرجع",
  "تکمیل و مقایسهٔ شیت‌ها",
  "زاویهٔ دوربین و ترکیب‌بندی",
  "شات‌لیست و استوری‌برد",
  "تولید تصویر با مرجع",
  "تصاویر نیمهٔ اول",
  "اصلاح هوشمند جزئیات",
  "تکمیل تصاویر نهایی",
  "نریشن، دیالوگ و موسیقی",
  "کارگاه ضبط و تولید صدا",
  "مبانی پریمیر و آنیماتیک",
  "آنیماتیک صدادار",
  "مدل‌های ویدئو و حرکت",
  "تولید نیمهٔ اول ویدئو",
  "رفع خطا و میکس صدا",
  "نسخهٔ کامل اول",
  "نقد همتایی و اصلاح اثر",
  "جشنوارهٔ اکران",
];
export function accessible(
  lesson: { mode: string; number: number },
  overrides: { lesson: number; mode: string }[],
  passes: { number: number; status: string }[],
) {
  const mode =
    overrides.find((a) => a.lesson === lesson.number)?.mode ?? lesson.mode;
  return (
    mode === "open" ||
    (mode === "auto" &&
      gates.every(
        (n, i) =>
          n >= lesson.number ||
          passes.some((g) => g.number === i + 1 && g.status === "approved"),
      ))
  );
}
