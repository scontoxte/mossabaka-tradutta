import { formatCountdown } from "@/lib/format";

interface TimerRingProps {
  remaining: number;
  total: number;
}

export function TimerRing({ remaining, total }: TimerRingProps) {
  const radius = 26;
  const circumference = 2 * Math.PI * radius;
  const ratio = total > 0 ? Math.max(0, Math.min(1, remaining / total)) : 0;
  const offset = circumference * (1 - ratio);
  const tone = remaining <= 5 ? "is-critical" : remaining <= Math.max(10, total * 0.3) ? "is-warning" : "";

  return (
    <div className={`timer-ring ${tone}`.trim()} role="timer" aria-label={`الوقت المتبقي ${remaining} ثانية`}>
      <svg viewBox="0 0 64 64" aria-hidden="true">
        <circle className="timer-track" cx="32" cy="32" r={radius} />
        <circle
          className="timer-value"
          cx="32"
          cy="32"
          r={radius}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
        />
      </svg>
      <span className="timer-text">{formatCountdown(remaining)}</span>
    </div>
  );
}
