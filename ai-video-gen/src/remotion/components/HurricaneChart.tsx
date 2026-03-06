import { useCurrentFrame } from "remotion";
import React from "react";

interface HurricaneChartProps {
  /** Center X of the chart in viewBox coordinates */
  cx: number;
  /** Center Y of the chart in viewBox coordinates */
  cy: number;
  enterFrame: number;
  outroEnd: number;
  renderScale?: number;
}

function smoothStep(t: number): number {
  return t * t * (3 - 2 * t);
}

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

const BARS = [
  { label: "Cat 1", value: 39, color: "#22D3EE" },
  { label: "Cat 2", value: 28, color: "#06B6D4" },
  { label: "Cat 3", value: 20, color: "#0891B2" },
  { label: "Cat 4", value: 7, color: "#3B82F6" },
  { label: "Cat 5", value: 2, color: "#6366F1" },
];

const MAX_VALUE = 39;

export const HurricaneChart: React.FC<HurricaneChartProps> = ({
  cx,
  cy,
  enterFrame,
  outroEnd,
  renderScale = 1,
}) => {
  const frame = useCurrentFrame();
  const rs = renderScale;

  // Overall fade in
  const fadeIn = smoothStep(clamp01((frame - enterFrame) / 15));
  if (fadeIn <= 0) return null;

  // ── Layout constants ──
  const barHeight = 22 * rs;
  const barGap = 14 * rs;
  const maxBarWidth = 260 * rs;
  const labelWidth = 70 * rs;
  const valueWidth = 50 * rs;
  const valueGap = 12 * rs;
  const titleFontSize = 22 * rs;
  const titleGap = 30 * rs;

  const chartInnerWidth = labelWidth + maxBarWidth + valueGap + valueWidth;
  const totalHeight = BARS.length * (barHeight + barGap) - barGap;
  const chartTotalHeight = titleFontSize + titleGap + totalHeight;

  // ── Derive top-left from center ──
  const panelPadX = 24 * rs;
  const panelPadTop = 20 * rs;
  const panelPadBottom = 24 * rs;

  const chartLeft = cx - chartInnerWidth / 2;
  const chartTop = cy - chartTotalHeight / 2;

  const titleY = chartTop + titleFontSize;
  const barsStartY = titleY + titleGap;

  // Scale-up entrance
  const scaleIn = 0.85 + 0.15 * smoothStep(clamp01((frame - enterFrame) / 20));

  return (
    <g
      opacity={fadeIn}
      transform={`translate(${cx}, ${cy}) scale(${scaleIn}) translate(${-cx}, ${-cy})`}
    >
      {/* Background panel */}
      <rect
        x={chartLeft - panelPadX}
        y={chartTop - panelPadTop}
        width={chartInnerWidth + panelPadX * 2}
        height={chartTotalHeight + panelPadTop + panelPadBottom}
        rx={12 * rs}
        fill="rgba(0, 0, 0, 0.6)"
        stroke="rgba(6, 182, 212, 0.25)"
        strokeWidth={1.5 * rs}
      />

      {/* Title — centered */}
      <text
        x={cx}
        y={titleY}
        textAnchor="middle"
        fill="#06B6D4"
        fontSize={titleFontSize}
        fontFamily="Inter, system-ui, sans-serif"
        fontWeight={600}
        textRendering="geometricPrecision"
      >
        Florida Hurricanes Since 1851
      </text>

      {BARS.map((bar, i) => {
        const barEnter = enterFrame + 10 + i * 8;
        const barProgress = smoothStep(clamp01((frame - barEnter) / 20));
        const barWidth = (bar.value / MAX_VALUE) * maxBarWidth * barProgress;

        const barY = barsStartY + i * (barHeight + barGap);
        const barX = chartLeft + labelWidth;

        const displayVal = Math.round(bar.value * barProgress);

        return (
          <g key={bar.label} opacity={barProgress > 0 ? 1 : 0}>
            {/* Category label */}
            <text
              x={barX - 10 * rs}
              y={barY + barHeight * 0.72}
              textAnchor="end"
              fill="rgba(255, 255, 255, 0.8)"
              fontSize={16 * rs}
              fontFamily="Inter, system-ui, sans-serif"
              fontWeight={500}
              textRendering="geometricPrecision"
            >
              {bar.label}
            </text>

            {/* Bar track */}
            <rect
              x={barX}
              y={barY}
              width={maxBarWidth}
              height={barHeight}
              rx={barHeight / 2}
              fill="rgba(255, 255, 255, 0.06)"
            />

            {/* Filled bar */}
            <rect
              x={barX}
              y={barY}
              width={Math.max(barWidth, barHeight)}
              height={barHeight}
              rx={barHeight / 2}
              fill={bar.color}
              opacity={0.85}
            />

            {/* Bright edge highlight */}
            <rect
              x={barX}
              y={barY}
              width={Math.max(barWidth, barHeight)}
              height={barHeight * 0.4}
              rx={barHeight / 2}
              fill="white"
              opacity={0.12}
            />

            {/* Value label */}
            <text
              x={barX + maxBarWidth + valueGap}
              y={barY + barHeight * 0.75}
              textAnchor="start"
              fill="white"
              fontSize={18 * rs}
              fontFamily="Inter, system-ui, sans-serif"
              fontWeight={700}
              textRendering="geometricPrecision"
            >
              {displayVal}
            </text>
          </g>
        );
      })}
    </g>
  );
};
