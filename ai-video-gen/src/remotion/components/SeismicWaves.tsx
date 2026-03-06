import { useCurrentFrame } from "remotion";
import React from "react";

interface SeismicWavesProps {
  cx: number;
  cy: number;
  enterFrame?: number;
  exitFrame?: number;
  renderScale?: number;
}

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function smoothStep(t: number): number {
  return t * t * (3 - 2 * t);
}

export const SeismicWaves: React.FC<SeismicWavesProps> = ({
  cx,
  cy,
  enterFrame = 950,
  exitFrame = 1080,
  renderScale = 1,
}) => {
  const frame = useCurrentFrame();
  const rs = renderScale;

  if (frame < enterFrame || frame > exitFrame + 30) return null;

  const ringCount = 6;
  const stagger = 15; // frames between each ring spawn
  const expandDuration = 80; // frames for a ring to fully expand
  const maxRadius = 250 * rs;

  return (
    <g>
      {Array.from({ length: ringCount }, (_, i) => {
        const ringStart = enterFrame + i * stagger;
        const elapsed = frame - ringStart;

        if (elapsed < 0) return null;

        const expandProgress = clamp01(elapsed / expandDuration);
        const easedProgress = smoothStep(expandProgress);

        const radius = easedProgress * maxRadius;
        const opacity = (1 - easedProgress) * 0.7;

        if (opacity <= 0.01) return null;

        // Stroke width decreases as ring expands
        const strokeWidth = (4 - easedProgress * 3) * rs;

        // Color interpolation: inner rings redder, outer lighter
        const ringColor = easedProgress < 0.5 ? "#EF4444" : "#F87171";

        return (
          <circle
            key={i}
            cx={cx}
            cy={cy}
            r={radius}
            fill="none"
            stroke={ringColor}
            strokeWidth={strokeWidth}
            opacity={opacity}
          />
        );
      })}
    </g>
  );
};
