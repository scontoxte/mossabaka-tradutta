interface ScoreRingProps {
  percentage: number;
  label: string;
  tone: string;
  size?: "lg" | "md";
}

export function ScoreRing({ percentage, label, tone, size = "lg" }: ScoreRingProps) {
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - Math.max(0, Math.min(100, percentage)) / 100);
  return (
    <div className={`score-ring score-ring--${size} score-tone--${tone}`}>
      <svg viewBox="0 0 120 120" aria-hidden="true">
        <circle className="score-track" cx="60" cy="60" r={radius} />
        <circle
          className="score-value"
          cx="60"
          cy="60"
          r={radius}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
        />
      </svg>
      <div className="score-label">
        <strong>{percentage}%</strong>
        <span>{label}</span>
      </div>
    </div>
  );
}
