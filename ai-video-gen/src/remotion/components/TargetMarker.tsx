import { useCurrentFrame } from "remotion";

interface TargetMarkerProps {
  cx: number;
  cy: number;
  label: string;
  /** Frame when marker first appears */
  appearFrame: number;
  /** Frame when explosion replaces it — marker hides */
  hideFrame: number;
  /** Offset label: "left" | "right" | "below" */
  labelSide?: "left" | "right" | "below";
}

export const TargetMarker: React.FC<TargetMarkerProps> = ({
  cx,
  cy,
  label,
  appearFrame,
  hideFrame,
  labelSide = "right",
}) => {
  const frame = useCurrentFrame();

  if (frame < appearFrame || frame >= hideFrame) return null;

  const elapsed = frame - appearFrame;

  // Fade in over 20 frames
  const opacity = Math.min(1, elapsed / 20);

  // Pulsing ring
  const pulsePhase = (elapsed * 0.15) % (Math.PI * 2);
  const pulseScale = 1 + 0.3 * Math.sin(pulsePhase);

  // Label positioning based on side
  let labelX = cx;
  let labelY = cy;
  let anchor: "middle" | "start" | "end" = "middle";
  if (labelSide === "right") {
    labelX = cx + 16;
    labelY = cy + 2.5;
    anchor = "start";
  } else if (labelSide === "left") {
    labelX = cx - 16;
    labelY = cy + 2.5;
    anchor = "end";
  } else {
    labelY = cy + 18;
  }

  return (
    <g opacity={opacity}>
      {/* Outer pulse ring */}
      <circle
        cx={cx}
        cy={cy}
        r={10 * pulseScale}
        fill="none"
        stroke="rgba(239, 68, 68, 0.5)"
        strokeWidth={1}
      />
      {/* Inner ring */}
      <circle
        cx={cx}
        cy={cy}
        r={5}
        fill="none"
        stroke="rgba(239, 68, 68, 0.8)"
        strokeWidth={1}
      />
      {/* Center dot */}
      <circle
        cx={cx}
        cy={cy}
        r={2.5}
        fill="rgba(239, 68, 68, 0.9)"
      />
      {/* Crosshair lines */}
      <line x1={cx - 8} y1={cy} x2={cx - 4} y2={cy} stroke="rgba(239, 68, 68, 0.6)" strokeWidth={0.5} />
      <line x1={cx + 4} y1={cy} x2={cx + 8} y2={cy} stroke="rgba(239, 68, 68, 0.6)" strokeWidth={0.5} />
      <line x1={cx} y1={cy - 8} x2={cx} y2={cy - 4} stroke="rgba(239, 68, 68, 0.6)" strokeWidth={0.5} />
      <line x1={cx} y1={cy + 4} x2={cx} y2={cy + 8} stroke="rgba(239, 68, 68, 0.6)" strokeWidth={0.5} />
      {/* Connector line from dot to label */}
      {labelSide !== "below" && (
        <line
          x1={cx + (labelSide === "right" ? 8 : -8)}
          y1={cy}
          x2={cx + (labelSide === "right" ? 14 : -14)}
          y2={cy}
          stroke="rgba(255, 255, 255, 0.4)"
          strokeWidth={0.4}
        />
      )}
      {/* Label */}
      <text
        x={labelX}
        y={labelY}
        textAnchor={anchor}
        fill="rgba(255, 255, 255, 0.9)"
        fontSize={7}
        fontFamily="Inter, system-ui, sans-serif"
        fontWeight={600}
        letterSpacing="0.08em"
        textRendering="geometricPrecision"
      >
        {label}
      </text>
    </g>
  );
};
