import Link from "next/link";
import { EmptyState } from "@/components/empty-state";
import { SparkIcon } from "@/components/icons";

export default function NotFound() {
  return (
    <section className="container page-section" style={{ minHeight: "55vh", display: "grid" }}>
      <EmptyState
        icon={<SparkIcon />}
        title="الصفحة غير موجودة"
        description="ربما تغيّر الرابط أو حُذفت الصفحة. يمكنك العودة إلى الرئيسية أو بدء تحدٍّ جديد من بنك الأسئلة."
      >
        <Link href="/" className="btn btn--primary">
          العودة إلى الرئيسية
        </Link>
        <Link href="/play" className="btn btn--ghost">
          ابدأ تحديًا جديدًا
        </Link>
      </EmptyState>
    </section>
  );
}
