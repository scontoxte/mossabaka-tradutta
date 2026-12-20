import type { Metadata } from "next";
import { ResultsView } from "@/components/results-view";

export const metadata: Metadata = {
  title: "النتيجة",
  description: "نتيجتك المفصلة ومراجعة إجاباتك.",
  robots: { index: false, follow: false },
};

export default function ResultsPage() {
  return <ResultsView />;
}
