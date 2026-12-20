import Link from "next/link";
import { APP_NAME } from "@/lib/constants";
import { BrandMark } from "./brand-mark";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div className="footer-brand">
          <BrandMark className="brand-mark brand-mark--footer" />
          <div>
            <p className="footer-title">{APP_NAME}</p>
            <p className="footer-note">
              منصة مسابقات تعليمية تفاعلية — 197 سؤالًا موثّقًا في 14 قسمًا، مع مفتاح إجابات
              كامل ومراجعة تفصيلية.
            </p>
          </div>
        </div>
        <nav className="footer-links" aria-label="روابط التذييل">
          <Link href="/play">ابدأ التحدي</Link>
          <Link href="/review">مراجعة الأسئلة</Link>
          <Link href="/#categories">الأقسام</Link>
          <Link href="/#how">كيف يعمل؟</Link>
        </nav>
        <p className="footer-credit">
          صُنع بعناية لخدمة العلم والمعرفة
          <span className="footer-ornament" aria-hidden="true">
            ✦
          </span>
          البيانات مستخرجة من ملف «أسئلة المسابقة الإسلامية»
        </p>
      </div>
    </footer>
  );
}
