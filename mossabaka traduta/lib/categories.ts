import type { CategoryMeta } from "./types";

/**
 * Presentation metadata for the 14 extracted categories.
 * The category names and question counts themselves live in data/categories.json.
 */
export const CATEGORY_META: Record<number, CategoryMeta> = {
  1: {
    slug: "aqeedah",
    description: "أركان الإيمان، والتوحيد، وأسماء الله وصفاته، ومراتب الدين.",
    accent: "#0f766e",
  },
  2: {
    slug: "seerah",
    description: "من المولد الشريف والنشأة إلى البعثة والهجرة والوفاة.",
    accent: "#b45309",
  },
  3: {
    slug: "prophets",
    description: "قصص الأنبياء والرسل، ومنازلهم، وفضائلهم، وكتبهم.",
    accent: "#7c3aed",
  },
  4: {
    slug: "companions",
    description: "أعلام الأمة من الصحابة والصحابيات ومواقفهم الخالدة.",
    accent: "#be123c",
  },
  5: {
    slug: "quran",
    description: "السور والآيات، وأول ما نزل، وعلوم المصحف الشريف.",
    accent: "#0369a1",
  },
  6: {
    slug: "purification",
    description: "أحكام الطهارة والوضوء والغسل والتيمم.",
    accent: "#0891b2",
  },
  7: {
    slug: "prayer",
    description: "الصلوات المفروضة، وأحكامها، وفضائلها، والسنن.",
    accent: "#15803d",
  },
  8: {
    slug: "zakat",
    description: "الأنصبة، والأصناف المستحقة، وطهارة المال.",
    accent: "#a16207",
  },
  9: {
    slug: "fasting",
    description: "أحكام الصيام، وفضائل رمضان، والأيام المستحبة.",
    accent: "#4338ca",
  },
  10: {
    slug: "hajj",
    description: "المناسك، والمواقيت، وأيام الحج والعمرة.",
    accent: "#9f1239",
  },
  11: {
    slug: "manners",
    description: "آداب المسلم في حياته اليومية وأخلاقه مع الناس.",
    accent: "#047857",
  },
  12: {
    slug: "angels",
    description: "خلق الملائكة، ووظائفهم، وأسماؤهم.",
    accent: "#4f46e5",
  },
  13: {
    slug: "afterlife",
    description: "مراحل الآخرة، والجنة، والنار، والجزاء.",
    accent: "#0e7490",
  },
  14: {
    slug: "hadith",
    description: "أشهر كتب السنة، ومصطلحات الحديث وعلومه.",
    accent: "#854d0e",
  },
};
