import { useCurrentFrame } from "remotion";

interface StatCounterProps {
  x: number;
  y: number;
  value: number;
  startValue?: number;
  unit?: string;
  prefix?: string;
  label?: string;
  labelPosition?: "above" | "below";
  countStart: number;
  countEnd: number;
  fadeInStart?: number;
  fadeOutStart?: number;
  fadeOutEnd?: number;
  color?: string;
  accentColor?: string;
  renderScale?: number;
  decimals?: number;
  showPill?: boolean;
  /** Extra upward offset for the label text (in renderScale units). Default 0. */
  labelGap?: number;
}

function smoothStep(t: number): number {
  return t * t * (3 - 2 * t);
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

export const StatCounter: React.FC<StatCounterProps> = ({
  x,
  y,
  value,
  startValue = 0,
  unit = "",
  prefix = "",
  label,
  labelPosition = "above",
  countStart,
  countEnd,
  fadeInStart,
  fadeOutStart,
  fadeOutEnd,
  color = "#FFFFFF",
  accentColor = "#F59E0B",
  renderScale = 1,
  decimals = 0,
  showPill = true,
  labelGap = 0,
}) => {
  const frame = useCurrentFrame();

  const effectiveFadeInStart = fadeInStart ?? countStart - 10;

  // Fade animation
  const fadeIn = clamp((frame - effectiveFadeInStart) / 10, 0, 1);
  const fadeOut =
    fadeOutStart != null && fadeOutEnd != null
      ? clamp((fadeOutEnd - frame) / (fadeOutEnd - fadeOutStart), 0, 1)
      : 1;
  const opacity = fadeIn * fadeOut;

  if (opacity <= 0) return null;

  // Pop-in scale animation (0.5 → 1.0 over 15 frames, eased)
  const popRaw = clamp((frame - effectiveFadeInStart) / 15, 0, 1);
  const popScale = 0.5 + 0.5 * smoothStep(popRaw);

  // Counting animation
  const rawT = clamp((frame - countStart) / (countEnd - countStart), 0, 1);
  const t = smoothStep(rawT);
  const current = startValue + (value - startValue) * t;
  const display = Number(current.toFixed(decimals)).toLocaleString(undefined, {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });

  const valueText = `${prefix}${display}${unit}`;

  // Font sizes
  const valueFontSize = 36 * renderScale;
  const labelFontSize = 20 * renderScale;

  // Layout positions
  let labelY: number;
  let valueY: number;

  if (labelPosition === "above") {
    labelY = Math.round(y - (8 + labelGap) * renderScale);
    valueY = Math.round(y + 24 * renderScale);
  } else {
    valueY = Math.round(y - 10 * renderScale);
    labelY = Math.round(y + (22 + labelGap) * renderScale);
  }

  // Pill dimensions
  const pillWidth = 240 * renderScale;
  const pillHeight = 72 * renderScale;
  const pillRadius = 16 * renderScale;
  const pillX = x - pillWidth / 2;
  const pillY = y - pillHeight / 2;

  return (
    <g opacity={opacity} transform={`translate(${x}, ${y}) scale(${popScale}) translate(${-x}, ${-y})`}>
      {showPill && (
        <rect
          x={pillX}
          y={pillY}
          width={pillWidth}
          height={pillHeight}
          rx={pillRadius}
          fill="rgba(0, 0, 0, 0.65)"
          stroke={accentColor}
          strokeOpacity={0.5}
          strokeWidth={2 * renderScale}
        />
      )}

      {label && (
        <text
          x={x}
          y={labelY}
          textAnchor="middle"
          fill={accentColor}
          fontSize={labelFontSize}
          fontFamily="Inter, system-ui, sans-serif"
          fontWeight={500}
          textRendering="geometricPrecision"
        >
          {label}
        </text>
      )}

      <text
        x={x}
        y={valueY}
        textAnchor="middle"
        fill={color}
        fontSize={valueFontSize}
        fontFamily="Inter, system-ui, sans-serif"
        fontWeight={700}
        textRendering="geometricPrecision"
      >
        {valueText}
      </text>
    </g>
  );
};
