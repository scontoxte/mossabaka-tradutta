import type { SVGProps } from "react";

interface CategoryGlyphProps extends SVGProps<SVGSVGElement> {
  categoryId: number;
}

/** Hand-drawn line glyph for each of the 14 quiz categories. */
export function CategoryGlyph({ categoryId, ...props }: CategoryGlyphProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.55}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      {glyphFor(categoryId)}
    </svg>
  );
}

function glyphFor(categoryId: number) {
  switch (categoryId) {
    case 1: // العقيدة والتوحيد
      return (
        <>
          <path d="M12 20s-7.3-4.5-7.3-9.6A4.1 4.1 0 0 1 12 7.7a4.1 4.1 0 0 1 7.3 2.7C19.3 15.5 12 20 12 20Z" />
          <path d="M12 3.2c.4 2 1.3 2.9 3.3 3.3-2 .4-2.9 1.3-3.3 3.3-.4-2-1.3-2.9-3.3-3.3 2-.4 2.9-1.3 3.3-3.3Z" />
        </>
      );
    case 2: // السيرة النبوية
      return (
        <>
          <path d="M3.5 21h17" />
          <path d="M5 21v-8.5a7 7 0 0 1 14 0V21" />
          <path d="M9.5 21v-4.5a2.5 2.5 0 0 1 5 0V21" />
          <path d="M12 5.5V3M5 21v-3M19 21v-3" />
        </>
      );
    case 3: // الأنبياء والرسل
      return (
        <>
          <path d="M6 3.5h11a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-13a2 2 0 0 1 2-2Z" />
          <path d="M8 7.5h7M8 11h7M8 14.5h4" />
        </>
      );
    case 4: // الصحابة والسلف الصالح
      return (
        <>
          <circle cx="12" cy="12" r="8.5" />
          <path d="m12 7 1.5 3 3.4.5-2.5 2.4.6 3.4-3-1.6-3 1.6.6-3.4-2.5-2.4 3.4-.5Z" />
        </>
      );
    case 5: // القرآن الكريم وعلومه
      return (
        <>
          <path d="M12 6.3C10 4.8 7.3 4.3 4 4.7v13.1c3.3-.4 6 .1 8 1.6 2-1.5 4.7-2 8-1.6V4.7c-3.3-.4-6 .1-8 1.6Z" />
          <path d="M12 6.3v13.1" />
        </>
      );
    case 6: // الطهارة والوضوء
      return (
        <>
          <path d="M12 3s6 6.2 6 10.4a6 6 0 0 1-12 0C6 9.2 12 3 12 3Z" />
          <path d="M9.5 13.5a2.5 2.5 0 0 0 2.5 2.5" />
        </>
      );
    case 7: // الصلاة
      return (
        <>
          <path d="M4 21V10.5a8 8 0 0 1 16 0V21" />
          <path d="M8.5 21v-7a3.5 3.5 0 0 1 7 0v7" />
          <path d="M12 2.5v2" />
        </>
      );
    case 8: // الزكاة
      return (
        <>
          <ellipse cx="12" cy="7" rx="6.5" ry="2.7" />
          <path d="M5.5 7v4c0 1.5 2.9 2.7 6.5 2.7s6.5-1.2 6.5-2.7V7" />
          <path d="M5.5 11v4c0 1.5 2.9 2.7 6.5 2.7s6.5-1.2 6.5-2.7v-4" />
        </>
      );
    case 9: // الصيام
      return (
        <>
          <path d="M19.5 14.5A8 8 0 0 1 9.5 4.5a8 8 0 1 0 10 10Z" />
          <path d="M17 4.5c.2 1.2.8 1.8 2 2-1.2.2-1.8.8-2 2-.2-1.2-.8-1.8-2-2 1.2-.2 1.8-.8 2-2Z" />
        </>
      );
    case 10: // الحج
      return (
        <>
          <path d="m4 8 8-4 8 4v9l-8 4-8-4Z" />
          <path d="M4 12h16" />
          <path d="M10 20v-4.5a2 2 0 0 1 4 0V20" />
        </>
      );
    case 11: // الآداب والأخلاق
      return (
        <>
          <path d="M4 13.5 7.5 17a2.2 2.2 0 0 0 3.1 0l5.6-5.6a3.2 3.2 0 0 0-4.5-4.5l-1.4 1.4-1.4-1.4A3.2 3.2 0 0 0 4.4 11.4Z" />
          <path d="M18.5 17.5c.5 1 1.1 1.5 2 2" />
        </>
      );
    case 12: // الملائكة
      return (
        <>
          <path d="M12 11.5c-2.2-4-6-5.3-9-4.2 1 4 4 6.2 7 7.2" />
          <path d="M12 11.5c2.2-4 6-5.3 9-4.2-1 4-4 6.2-7 7.2" />
          <path d="M12 8v9M9.5 19.5c.8-.8 1.6-1.2 2.5-1.2s1.7.4 2.5 1.2" />
        </>
      );
    case 13: // اليوم الآخر
      return (
        <>
          <path d="M3 21h18" />
          <path d="M5 21v-9a7 7 0 0 1 14 0v9" />
          <circle cx="12" cy="10" r="2.6" />
          <path d="M12 4.5V3" />
        </>
      );
    case 14: // الحديث الشريف
      return (
        <>
          <path d="M20 4c-6.5 1-11.4 5.1-13.2 11.1L5 20l4.9-1.8C15.9 16.4 20 11.5 20 4Z" />
          <path d="M7.5 16.5 13 11" />
        </>
      );
    default:
      return <circle cx="12" cy="12" r="7" />;
  }
}
