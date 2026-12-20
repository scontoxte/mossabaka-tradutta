import type { SVGProps } from "react";

/** Ornamental eight-pointed star mark used as the app logo. */
export function BrandMark({ className, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      aria-hidden="true"
      focusable="false"
      className={className}
      {...props}
    >
      <rect x="1.5" y="1.5" width="45" height="45" rx="13" className="brand-mark-bg" />
      <path
        d="M24 6.5 30 18l11.5 6L30 30l-6 11.5L18 30 6.5 24 18 18Z"
        className="brand-mark-star"
      />
      <circle cx="24" cy="24" r="7.5" className="brand-mark-ring" />
      <circle cx="24" cy="24" r="2.6" className="brand-mark-dot" />
    </svg>
  );
}
