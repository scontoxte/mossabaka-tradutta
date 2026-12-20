import type { Metadata } from "next";
import { QuizPlayer } from "@/components/quiz-player";

export const metadata: Metadata = {
  title: "التحدي",
  description: "أجب على أسئلة المسابقة وتابع تقدمك.",
  robots: { index: false, follow: false },
};

export default function QuizPage() {
  return <QuizPlayer />;
}
