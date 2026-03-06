import { interpolate, useCurrentFrame } from "remotion";
import { COLORS, TIMING } from "../lib/designTokens";

/** Compute label offset & anchor for a given labelSide + renderScale. */
export function cityLabelLayout(
  labelSide: "above" | "below" | "left" | "right",
  renderScale: number,
) {
  let labelX = 0;
  let labelY = -40 * renderScale;
  let anchor: "middle" | "start" | "end" = "middle";
  let connectorEndX = 0;
  let connectorEndY = 0;
  const showConnector = labelSide === "left" || labelSide === "right";

  if (labelSide === "below") {
    labelY = 70 * renderScale;
    connectorEndY = 55 * renderScale;
  } else if (labelSide === "right") {
    labelX = 60 * renderScale;
    labelY = 8 * renderScale;
    anchor = "start";
    connectorEndX = 50 * renderScale;
    connectorEndY = 4 * renderScale;
  } else if (labelSide === "left") {
    labelX = -60 * renderScale;
    labelY = 8 * renderScale;
    anchor = "end";
    connectorEndX = -50 * renderScale;
    connectorEndY = 4 * renderScale;
  }

  return { labelX, labelY, anchor, connectorEndX, connectorEndY, showConnector };
}

interface CityNodeProps {
  x: number;
  y: number;
  label: string;
  delay?: number;
  nodesStart?: number;
  outroEnd?: number;
  /** Uniform scale for all visual elements (dots, label). Default 1. */
  renderScale?: number;
  /** Label placement relative to the dot. Default "above". */
  labelSide?: "above" | "below" | "left" | "right";
  /** Hide the text label (rendered separately to avoid SVG re-rasterization). */
  hideLabel?: boolean;
  /** Extra scale factor applied only to label font size. Default 1. */
  labelScale?: number;
  /** Override the Y offset for the label (in renderScale units). */
  labelOffsetY?: number;
}

export const CityNode: React.FC<CityNodeProps> = ({
  x,
  y,
  label,
  delay = 0,
  nodesStart = TIMING.nodesStart,
  outroEnd = TIMING.outroEnd,
  renderScale = 1,
  labelSide = "above",
  hideLabel = false,
  labelScale = 1,
  labelOffsetY,
}) => {
  const frame = useCurrentFrame();
  const appearStart = nodesStart + delay;

  const opacity = interpolate(frame, [appearStart, appearStart + 15], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const scale = interpolate(
    frame,
    [appearStart, appearStart + 15],
    [0.3, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  // Subtle pulse after appearance
  const pulsePhase = interpolate(
    frame,
    [appearStart + 15, outroEnd],
    [0, Math.PI * 8],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const pulseScale = 1 + 0.1 * Math.sin(pulsePhase);

  const layout = cityLabelLayout(labelSide, renderScale);
  const { labelX, anchor, connectorEndX, connectorEndY, showConnector } = layout;
  const labelY = labelOffsetY !== undefined ? labelOffsetY * renderScale : layout.labelY;

  const tx = Math.round(x);
  const ty = Math.round(y);

  return (
    <>
      {/* Animated dots — separate group so pulse doesn't re-rasterize text */}
      <g
        transform={`translate(${tx}, ${ty})`}
        opacity={opacity}
      >
        {/* Outer glow */}
        <circle r={14 * scale * pulseScale * renderScale} fill={COLORS.cityNode} opacity={0.2} />
        {/* Mid ring */}
        <circle r={8 * scale * pulseScale * renderScale} fill={COLORS.cityNode} opacity={0.4} />
        {/* Core dot */}
        <circle r={4 * scale * renderScale} fill="#FFFFFF" />
        {/* Connector line from dot to label */}
        {showConnector && (
          <line
            x1={0}
            y1={0}
            x2={connectorEndX}
            y2={connectorEndY}
            stroke="rgba(255, 255, 255, 0.35)"
            strokeWidth={1.5 * renderScale}
          />
        )}
      </g>
      {/* Static label — own group to avoid re-rasterization from animated siblings */}
      {!hideLabel && (
        <g
          transform={`translate(${tx}, ${ty})`}
          opacity={opacity}
        >
          {/* Label */}
          <text
            x={Math.round(labelX)}
            y={Math.round(labelY)}
            textAnchor={anchor}
            fill="white"
            fontSize={Math.round(28 * renderScale * labelScale)}
            fontFamily="Inter, system-ui, sans-serif"
            fontWeight={600}
            opacity={opacity}
            textRendering="geometricPrecision"
          >
            {label.includes("\n") ? (
              label.split("\n").map((line, i) => (
                <tspan
                  key={i}
                  x={Math.round(labelX)}
                  dy={i === 0 ? 0 : Math.round(30 * renderScale * labelScale)}
                >
                  {line}
                </tspan>
              ))
            ) : (
              label
            )}
          </text>
        </g>
      )}
    </>
  );
};
