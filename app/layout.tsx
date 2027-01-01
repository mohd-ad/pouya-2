import "@fontsource/vazirmatn/arabic-400.css";
import "@fontsource/vazirmatn/arabic-600.css";
import "@fontsource/vazirmatn/arabic-800.css";
import "./globals.css";
export const metadata = {
  title: "پویا+نو ۲ | استودیوی انیمیشن متمم",
  description: "مسیر ساخت انیمیشن کوتاه از ایده تا اکران",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fa" dir="rtl">
      <body>{children}</body>
    </html>
  );
}
