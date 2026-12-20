import type { Metadata } from "next";
import { Suspense } from "react";
import { QuizSetup } from "@/components/quiz-setup";

export const metadata: Metadata = {
  title: "ابدأ التحدي",
  description: "اضبط تحديك: اختر القسم وعدد الأسئلة والمؤقت ونمط المسابقة أو التدريب.",
};

export default function PlayPage() {
  return (
    <Suspense
      fallback={
        <div className="container page-section">
          <p className="quiz-loading">جارٍ تحميل إعدادات التحدي…</p>
        </div>
      }
    >
      <QuizSetup />
    </Suspense>
  );
}
