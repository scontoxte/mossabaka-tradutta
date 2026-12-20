import type { Metadata } from "next";
import { ReviewBrowser } from "@/components/review-browser";

export const metadata: Metadata = {
  title: "مراجعة الأسئلة",
  description: "تصفح 197 سؤالًا في 14 قسمًا، ابحث فيها، وأظهر الإجابات الصحيحة عند الحاجة.",
};

export default function ReviewPage() {
  return <ReviewBrowser />;
}
