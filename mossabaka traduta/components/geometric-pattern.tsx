"use client";

import { useId } from "react";

interface GeometricPatternProps {
  className?: string;
  /** Pattern cell size in SVG units. */
  size?: number;
  opacity?: number;
}

/**
 * Subtle girih-style pattern (interlaced eight-pointed stars) used as a
 * decorative background. Rendered as a real SVG pattern so it scales crisply.
 */
export function GeometricPattern({ className, size = 96, opacity = 0.5 }: GeometricPatternProps) {
  const id = useId().replace(/:/g, "");
  const half = size / 2;
  const star = size * 0.24;
  return (
    <svg
      className={className}
      aria-hidden="true"
      focusable="false"
      style={{ opacity }}
      preserveAspectRatio="none"
    >
      <defs>
        <pattern id={`girih-${id}`} width={size} height={size} patternUnits="userSpaceOnUse">
          <g fill="none" stroke="currentColor" strokeWidth="0.8">
            <rect x={half - star} y={half - star} width={star * 2} height={star * 2} />
            <rect
              x={half - star}
              y={half - star}
              width={star * 2}
              height={star * 2}
              transform={`rotate(45 ${half} ${half})`}
            />
            <circle cx={half} cy={half} r={star * 0.42} />
            <path d={`M0 ${half} H${half - star} M${half + star} ${half} H${size}`} />
            <path d={`M${half} 0 V${half - star} M${half} ${half + star} V${size}`} />
            <path d={`M0 0 L${half - star} ${half - star} M${half + star} ${half + star} L${size} ${size}`} />
            <path d={`M${size} 0 L${half + star} ${half - star} M${half - star} ${half + star} L0 ${size}`} />
          </g>
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#girih-${id})`} />
    </svg>
  );
}
