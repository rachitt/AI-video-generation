import { useCurrentFrame } from "remotion";
import React from "react";

interface FloodWaterProps {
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

export const FloodWater: React.FC<FloodWaterProps> = ({
  cx,
  cy,
  enterFrame = 1250,
  renderScale = 1,
}) => {
  const frame = useCurrentFrame();
  const rs = renderScale;

  const elapsed = frame - enterFrame;
  if (elapsed < 0) return null;

  // Rise over 120 frames: starts 100px below city, rises to 30px above
  const riseDuration = 120;
  const riseProgress = smoothStep(clamp01(elapsed / riseDuration));

  // Water surface Y — starts below city, rises above
  const startY = cy + 100 * rs;
  const endY = cy - 30 * rs;
  const waterSurfaceY = startY + (endY - startY) * riseProgress;

  // Wavy top edge — sine-based path with 4 wave peaks
  const waveWidth = 800 * rs;
  const waveAmplitude = 8 * rs;
  const leftX = cx - waveWidth / 2;
  const segments = 80;

  // Animate wave phase for undulation
  const wavePhase = elapsed * 0.06;

  let wavePath = `M ${leftX} ${waterSurfaceY}`;
  for (let i = 1; i <= segments; i++) {
    const t = i / segments;
    const px = leftX + t * waveWidth;
    const sineOffset =
      Math.sin(t * Math.PI * 4 + wavePhase) * waveAmplitude +
      Math.sin(t * Math.PI * 6 + wavePhase * 1.3) * waveAmplitude * 0.4;
    const py = waterSurfaceY + sineOffset;
    wavePath += ` L ${px} ${py}`;
  }

  // Close path downward to form the flood rectangle
  const bottomY = cy + 400 * rs;
  wavePath += ` L ${leftX + waveWidth} ${bottomY}`;
  wavePath += ` L ${leftX} ${bottomY}`;
  wavePath += ` Z`;

  // Highlight line along top edge
  let highlightPath = `M ${leftX} ${waterSurfaceY}`;
  for (let i = 1; i <= segments; i++) {
    const t = i / segments;
    const px = leftX + t * waveWidth;
    const sineOffset =
      Math.sin(t * Math.PI * 4 + wavePhase) * waveAmplitude +
      Math.sin(t * Math.PI * 6 + wavePhase * 1.3) * waveAmplitude * 0.4;
    const py = waterSurfaceY + sineOffset;
    highlightPath += ` L ${px} ${py}`;
  }

  // Fade in over first 15 frames
  const fadeIn = clamp01(elapsed / 15);
  const opacity = smoothStep(fadeIn);

  const filterId = `flood-shimmer-${enterFrame}`;

  return (
    <g opacity={opacity}>
      <defs>
        <filter
          id={filterId}
          x="-20%"
          y="-20%"
          width="140%"
          height="140%"
          colorInterpolationFilters="sRGB"
        >
          <feTurbulence
            type="turbulence"
            baseFrequency={`${0.015 / rs} ${0.03 / rs}`}
            numOctaves={2}
            seed={77}
            result="noise"
          />
          <feOffset
            in="noise"
            dx={elapsed * 0.3}
            dy={elapsed * -0.15}
            result="shifted"
          />
          <feColorMatrix
            in="shifted"
            type="matrix"
            values="0 0 0 0 0.12
                    0 0 0 0 0.25
                    0 0 0 0 0.47
                    0 0 0 0.15 0"
            result="colored"
          />
          <feGaussianBlur in="colored" stdDeviation={4 * rs} />
        </filter>
      </defs>

      {/* Main flood water body */}
      <path
        d={wavePath}
        fill="rgba(30, 64, 120, 0.6)"
      />

      {/* Surface shimmer overlay */}
      <path
        d={wavePath}
        filter={`url(#${filterId})`}
        fill="transparent"
      />

      {/* Highlight line along wave top */}
      <path
        d={highlightPath}
        fill="none"
        stroke="rgba(96, 165, 250, 0.5)"
        strokeWidth={2 * rs}
        strokeLinecap="round"
      />
    </g>
  );
};
