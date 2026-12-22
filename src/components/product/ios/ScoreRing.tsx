export type ScoreRingProps = {
  score: number;
  color: string;
  size?: number;
  /** Ring thickness in points. */
  weight?: number;
};

/** A route's score as a small ring: SwiftUI's `Gauge` in the circular-capacity style. */
export function ScoreRing({ score, color, size = 48, weight = 4.5 }: ScoreRingProps) {
  const radius = (size - weight) / 2;
  return (
    <span className="ios-ring" style={{ width: size, height: size }}>
      <svg viewBox={`0 0 ${size} ${size}`} width={size} height={size} aria-hidden="true">
        <g fill="none" strokeWidth={weight} transform={`rotate(-90 ${size / 2} ${size / 2})`}>
          <circle cx={size / 2} cy={size / 2} r={radius} stroke="var(--ios-fill-strong)" />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke={color}
            strokeLinecap="round"
            pathLength={100}
            strokeDasharray={`${score} 100`}
          />
        </g>
      </svg>
      <span className="t-figure" style={{ fontSize: size * 0.37 }}>
        <span className="sr-only">Safety score </span>
        {score}
      </span>
    </span>
  );
}
