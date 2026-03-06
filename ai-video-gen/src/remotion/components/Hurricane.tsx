import { useCurrentFrame } from "remotion";
import React, { useMemo } from "react";

interface HurricaneProps {
  cx: number;
  cy: number;
  enterFrame?: number;
  exitFrame?: number;
  radius?: number;
  color?: string;
  colorLight?: string;
  maxOpacity?: number;
  renderScale?: number;
}

function smoothStep(t: number): number {
  return t * t * (3 - 2 * t);
}

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

// ── Build a single spiral arm as one continuous polyline path ──
function buildSpiralPath(
  innerR: number,
  outerR: number,
  points: number,
  angleOffset: number,
  turns: number,
): string {
  const parts: string[] = [];
  for (let i = 0; i <= points; i++) {
    const t = i / points;
    const r = innerR + (outerR - innerR) * t;
    const theta = t * turns + angleOffset;
    const px = Math.cos(theta) * r;
    const py = Math.sin(theta) * r;
    parts.push(i === 0 ? `M${px},${py}` : `L${px},${py}`);
  }
  return parts.join(" ");
}

export const Hurricane: React.FC<HurricaneProps> = ({
  cx,
  cy,
  enterFrame = 650,
  exitFrame = 880,
  radius = 180,
  color = "#06B6D4",
  colorLight = "#22D3EE",
  maxOpacity = 0.55,
  renderScale = 1,
}) => {
  const frame = useCurrentFrame();
  const rs = renderScale;
  const scaledRadius = radius * rs;

  // ── All hooks before early return ──
  const spiralData = useMemo(() => {
    const armCount = 6;
    const layers = [
      // inner dense arms — tight spiral, thick
      { innerR: scaledRadius * 0.06, outerR: scaledRadius * 0.7, points: 120, turns: 6 * Math.PI, count: armCount },
      // main arms — full reach
      { innerR: scaledRadius * 0.04, outerR: scaledRadius, points: 140, turns: 5 * Math.PI, count: armCount },
      // outer rain bands — loose, wispy
      { innerR: scaledRadius * 0.5, outerR: scaledRadius * 1.3, points: 100, turns: 3 * Math.PI, count: armCount },
    ];

    return layers.map((layer, li) => ({
      layerIndex: li,
      arms: Array.from({ length: layer.count }, (_, a) => ({
        armIndex: a,
        path: buildSpiralPath(
          layer.innerR,
          layer.outerR,
          layer.points,
          (a * 2 * Math.PI) / layer.count + li * 0.3,
          layer.turns,
        ),
      })),
    }));
  }, [scaledRadius]);

  // ── Fade in / out ──
  const fadeFrames = 25;
  const fadeIn = clamp01((frame - enterFrame) / fadeFrames);
  const fadeOut = clamp01((exitFrame - frame) / fadeFrames);
  const opacity = maxOpacity * smoothStep(fadeIn) * smoothStep(fadeOut);

  if (opacity <= 0) return null;

  const elapsed = frame - enterFrame;
  const duration = exitFrame - enterFrame;
  const progress = clamp01(elapsed / duration);

  // ── Translation: right-to-left ──
  const travelX = smoothStep(progress);
  const offsetX = (1 - travelX) * 500 * rs - travelX * 500 * rs;
  const offsetY = -50 * rs * Math.sin(progress * Math.PI);

  const centerX = cx + offsetX;
  const centerY = cy + offsetY;

  // ── Rotation — fast spin ──
  const rotationDeg = elapsed * 2.8; // ~2.8 deg/frame = very aggressive spin

  // ── Pulsing intensity — the hurricane "breathes" ──
  const pulsePhase = elapsed * 0.08;
  const pulse = 1 + 0.12 * Math.sin(pulsePhase);

  const filterId = `hurricane-cloud-${enterFrame}`;
  const maskId = `hurricane-mask-${enterFrame}`;
  const gradId = `hurricane-grad-${enterFrame}`;
  const eyeGlowId = `hurricane-eyeglow-${enterFrame}`;
  const outerGlowId = `hurricane-outerglow-${enterFrame}`;

  // Parse color channels for the filter matrix
  const cR = parseInt(color.slice(1, 3), 16) / 255;
  const cG = parseInt(color.slice(3, 5), 16) / 255;
  const cB = parseInt(color.slice(5, 7), 16) / 255;

  // Layer style configs
  const layerStyles = [
    // inner dense — thick bright strokes
    { baseWidth: 6, widthTaper: 3, baseOpacity: 1, opacityTaper: 0.3, color: colorLight },
    // main arms — medium, color gradient
    { baseWidth: 5, widthTaper: 3.5, baseOpacity: 0.9, opacityTaper: 0.4, color: color },
    // outer rain bands — thin wispy
    { baseWidth: 3, widthTaper: 2.5, baseOpacity: 0.4, opacityTaper: 0.35, color: color },
  ];

  return (
    <g opacity={opacity}>
      <defs>
        {/* Cloud turbulence filter */}
        <filter id={filterId} x="-60%" y="-60%" width="220%" height="220%">
          <feTurbulence
            type="fractalNoise"
            baseFrequency={0.012 / rs}
            numOctaves={5}
            seed={42}
            result="noise"
          />
          <feOffset
            in="noise"
            dx={elapsed * 0.5}
            dy={elapsed * -0.25}
            result="shifted"
          />
          <feColorMatrix
            in="shifted"
            type="matrix"
            values={`0 0 0 0 ${cR}
                     0 0 0 0 ${cG}
                     0 0 0 0 ${cB}
                     0 0 0 0.7 0`}
            result="colored"
          />
          <feGaussianBlur in="colored" stdDeviation={10 * rs} />
        </filter>

        {/* Radial mask for soft cloud edges */}
        <radialGradient id={gradId} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="white" stopOpacity={0.9} />
          <stop offset="40%" stopColor="white" stopOpacity={0.7} />
          <stop offset="75%" stopColor="white" stopOpacity={0.3} />
          <stop offset="100%" stopColor="white" stopOpacity={0} />
        </radialGradient>

        <mask id={maskId}>
          <circle
            cx={centerX}
            cy={centerY}
            r={scaledRadius * 1.4 * pulse}
            fill={`url(#${gradId})`}
          />
        </mask>

        {/* Eye wall glow */}
        <radialGradient id={eyeGlowId} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={colorLight} stopOpacity={0} />
          <stop offset="60%" stopColor={colorLight} stopOpacity={0.6} />
          <stop offset="80%" stopColor={color} stopOpacity={0.3} />
          <stop offset="100%" stopColor={color} stopOpacity={0} />
        </radialGradient>

        {/* Outer atmospheric glow */}
        <radialGradient id={outerGlowId} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={color} stopOpacity={0.15} />
          <stop offset="50%" stopColor={color} stopOpacity={0.08} />
          <stop offset="100%" stopColor={color} stopOpacity={0} />
        </radialGradient>
      </defs>

      {/* ── Outer atmospheric haze ── */}
      <circle
        cx={centerX}
        cy={centerY}
        r={scaledRadius * 1.8 * pulse}
        fill={`url(#${outerGlowId})`}
      />

      {/* ── Cloud texture layer ── */}
      <circle
        cx={centerX}
        cy={centerY}
        r={scaledRadius * 1.4 * pulse}
        fill={color}
        opacity={0.45}
        filter={`url(#${filterId})`}
        mask={`url(#${maskId})`}
      />

      {/* ── Spiral arm layers (rotating) ── */}
      <g transform={`translate(${centerX}, ${centerY}) rotate(${rotationDeg})`}>
        {spiralData.map((layer) => {
          const style = layerStyles[layer.layerIndex];
          return layer.arms.map((arm) => (
            <path
              key={`L${layer.layerIndex}-A${arm.armIndex}`}
              d={arm.path}
              stroke={style.color}
              strokeWidth={style.baseWidth * rs * pulse}
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
              opacity={style.baseOpacity}
              strokeDasharray="none"
            />
          ));
        })}

        {/* Secondary pass — thinner bright highlights on inner arms */}
        {spiralData[0].arms.map((arm) => (
          <path
            key={`highlight-${arm.armIndex}`}
            d={arm.path}
            stroke="white"
            strokeWidth={1.5 * rs}
            strokeLinecap="round"
            fill="none"
            opacity={0.25}
          />
        ))}
      </g>

      {/* ── Eye wall — bright glowing ring ── */}
      <circle
        cx={centerX}
        cy={centerY}
        r={scaledRadius * 0.13 * pulse}
        fill={`url(#${eyeGlowId})`}
      />
      <circle
        cx={centerX}
        cy={centerY}
        r={scaledRadius * 0.1 * pulse}
        fill="none"
        stroke={colorLight}
        strokeWidth={4 * rs}
        opacity={0.85}
      />
      <circle
        cx={centerX}
        cy={centerY}
        r={scaledRadius * 0.12 * pulse}
        fill="none"
        stroke={color}
        strokeWidth={2 * rs}
        opacity={0.5}
      />

      {/* ── Eye — dark void ── */}
      <circle
        cx={centerX}
        cy={centerY}
        r={scaledRadius * 0.06}
        fill="#0A0F16"
        opacity={0.95}
      />
    </g>
  );
};
