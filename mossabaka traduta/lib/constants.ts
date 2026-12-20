export const APP_NAME = "المسابقة السنوية لعام 2026 — مدرسة السلام ميتزاكو";
export const APP_SHORT_NAME = "المسابقة السنوية 2026";
export const APP_TAGLINE = "مسابقة إسلامية تفاعلية من 197 سؤالًا في 14 قسمًا";
export const APP_DESCRIPTION =
  "منصة مسابقات إسلامية تعليمية تفاعلية: 197 سؤالًا في 14 قسمًا تشمل العقيدة والسيرة والأنبياء والصحابة والقرآن والفقه والآداب، مع وضع تدريب فوري ووضع مسابقة مؤقت وإحصاءات مفصلة.";
export const APP_URL =
  process.env.NEXT_PUBLIC_SITE_URL ??
  process.env.CF_PAGES_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : process.env.VERCEL_URL
      ? `https://${process.env.VERCEL_URL}`
      : "https://islamic-knowledge-quiz.vercel.app");
