import { useCurrentFrame } from "remotion";
import React, { useMemo } from "react";

interface FaultLineProps {
  cx: number;
  cy: number;
  enterFrame?: number;
  renderScale?: number;
}

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function smoothStep(t: number): number {
  return t * t * (3 - 2 * t);
}

// Build a jagged zigzag path from start to end (NW → SE direction)
function buildJaggedPath(
  cx: number,
  cy: number,
  rs: number,
  seed: number,
): string {
  const length = 400 * rs;
  const segments = 20;
  const jitter = 12 * rs;

  // Direction: NW → SE (roughly simulating San Andreas fault)
  const startX = cx - length * 0.5 * 0.7;
  const startY = cy - length * 0.5 * 0.7;
  const endX = cx + length * 0.5 * 0.7;
  const endY = cy + length * 0.5 * 0.7;

  const parts: string[] = [`M${startX},${startY}`];

  // Simple seeded pseudo-random
  let s = seed;
  const rand = () => {
    s = (s * 1103515245 + 12345) & 0x7fffffff;
    return (s / 0x7fffffff) * 2 - 1;
  };

  for (let i = 1; i <= segments; i++) {
    const t = i / segments;
    const baseX = startX + (endX - startX) * t;
    const baseY = startY + (endY - startY) * t;
    // Perpendicular jitter
    const px = baseX + rand() * jitter;
    const py = baseY + rand() * jitter;
    parts.push(`L${px},${py}`);
  }

  return parts.join(" ");
}

export const FaultLine: React.FC<FaultLineProps> = ({
  cx,
  cy,
  enterFrame = 1100,
  renderScale = 1,
}) => {
  const frame = useCurrentFrame();
  const rs = renderScale;
  const drawDuration = 40;

  const mainPath = useMemo(() => buildJaggedPath(cx, cy, rs, 12345), [cx, cy, rs]);

  if (frame < enterFrame) return null;

  const elapsed = frame - enterFrame;
  const drawProgress = clamp01(elapsed / drawDuration);
  const easedDraw = smoothStep(drawProgress);

  // Approximate path length for dashoffset animation
  const totalLen = 800 * rs;
  const dashOffset = totalLen * (1 - easedDraw);

  const filterId = `fault-glow-${enterFrame}`;

  return (
    <g>
      <defs>
        <filter id={filterId} x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation={6 * rs} />
        </filter>
      </defs>

      {/* Glow layer */}
      <path
        d={mainPath}
        fill="none"
        stroke="#F87171"
        strokeWidth={8 * rs}
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity={0.35}
        strokeDasharray={totalLen}
        strokeDashoffset={dashOffset}
        filter={`url(#${filterId})`}
      />

      {/* Main crack line */}
      <path
        d={mainPath}
        fill="none"
        stroke="#EF4444"
        strokeWidth={3 * rs}
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity={0.9}
        strokeDasharray={totalLen}
        strokeDashoffset={dashOffset}
      />
    </g>
  );
};
