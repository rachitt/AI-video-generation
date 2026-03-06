import { interpolate, useCurrentFrame } from "remotion";
import { geoMercator, geoPath } from "d3-geo";
import type { FeatureCollection, Geometry } from "geojson";
import { COLORS, DIMENSIONS, TIMING } from "../lib/designTokens";

interface WorldMapProps {
  worldData: FeatureCollection<Geometry, { name: string }>;
  statesData?: FeatureCollection;
  cameraViewBox?: string;
  width?: number;
  height?: number;
}

const US_NAMES = new Set([
  "USA",
  "United States",
  "United States of America",
]);

export const WorldMap: React.FC<WorldMapProps> = ({
  worldData,
  statesData,
  cameraViewBox,
  width = DIMENSIONS.width,
  height = DIMENSIONS.height,
}) => {
  const frame = useCurrentFrame();

  const projection = geoMercator().fitSize(
    [width, height],
    worldData
  );
  const pathGenerator = geoPath(projection);

  // Draw-in animation
  const drawProgress = interpolate(frame, [0, TIMING.introEnd], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // US highlight — fades in during Scene 1 zoom, fades out during s1→s2 transition
  const usHighlightRaw = interpolate(
    frame,
    [TIMING.zoomStart, TIMING.textSwapStart],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const usFadeOut = interpolate(
    frame,
    [TIMING.s2TransitionStart, TIMING.s2TransitionEnd],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const usHighlight = usHighlightRaw * usFadeOut;

  // Outro pulse on US (Scene 1 outro)
  const pulsePhase = interpolate(
    frame,
    [TIMING.outroStart, TIMING.outroEnd],
    [0, Math.PI * 3],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const pulse =
    frame >= TIMING.outroStart && frame <= TIMING.outroEnd
      ? 0.15 * Math.sin(pulsePhase)
      : 0;

  // State boundaries — fade in during Scene 2 zoom
  const statesOpacity = interpolate(
    frame,
    [TIMING.s2StatesFadeStart, TIMING.s2StatesFadeEnd],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  return (
    <svg
      width={width}
      height={height}
      viewBox={cameraViewBox || `0 0 ${width} ${height}`}
    >
      <defs>
        <filter id="us-glow">
          <feGaussianBlur stdDeviation="16" result="blur" />
          <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
      </defs>

      {/* Land */}
      {worldData.features.map((feature, i) => {
        const d = pathGenerator(feature);
        if (!d) return null;

        const isUS = US_NAMES.has(feature.properties.name);

        const pathLength = 5000;
        const dashOffset = pathLength * (1 - drawProgress);

        let fill: string = COLORS.land.fill;
        let stroke: string = COLORS.land.stroke;
        let strokeWidth = 1;
        let filter: string | undefined;

        if (isUS) {
          const a = 0.5 * usHighlight + pulse;
          fill = `rgba(59, 130, 246, ${Math.max(0, a).toFixed(3)})`;
          stroke = usHighlight > 0 ? COLORS.usHighlight.stroke : COLORS.land.stroke;
          strokeWidth = usHighlight > 0 ? 3 : 1;
          filter = usHighlight > 0.5 ? "url(#us-glow)" : undefined;
        }

        return (
          <path
            key={i}
            d={d}
            fill={fill}
            stroke={stroke}
            strokeWidth={strokeWidth}
            strokeDasharray={pathLength}
            strokeDashoffset={dashOffset}
            filter={filter}
          />
        );
      })}

      {/* US state boundaries — visible during Scene 2 */}
      {statesData && statesOpacity > 0 && (
        <g opacity={statesOpacity}>
          {statesData.features.map((feature, i) => {
            const d = pathGenerator(feature);
            if (!d) return null;
            return (
              <path
                key={`state-${i}`}
                d={d}
                fill={COLORS.stateBoundary.fill}
                stroke={COLORS.stateBoundary.stroke}
                strokeWidth={1.5}
              />
            );
          })}
        </g>
      )}
    </svg>
  );
};
