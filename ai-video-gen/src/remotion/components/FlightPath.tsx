import { useCurrentFrame } from "remotion";

interface FlightPathProps {
  startX: number;
  startY: number;
  endX: number;
  endY: number;
  flightStart?: number;
  flightEnd?: number;
  pathColor?: string;
  planeColor?: string;
  /** Uniform scale for all visual elements (plane icon, stroke width). Default 1. */
  renderScale?: number;
}

function smoothStep(t: number): number {
  return t * t * (3 - 2 * t);
}

export const FlightPath: React.FC<FlightPathProps> = ({
  startX,
  startY,
  endX,
  endY,
  flightStart = 0,
  flightEnd = 100,
  pathColor = "#F59E0B",
  planeColor = "#F59E0B",
  renderScale = 1,
}) => {
  const frame = useCurrentFrame();

  const pathD = `M ${startX} ${startY} L ${endX} ${endY}`;

  // Raw linear t, then smoothstep — identical curve to camera focus
  const rawT = Math.max(
    0,
    Math.min(
      1,
      (frame - flightStart) / (flightEnd - flightStart)
    )
  );
  const t = smoothStep(rawT);

  const planeX = startX + (endX - startX) * t;
  const planeY = startY + (endY - startY) * t;
  const planeAngle =
    (Math.atan2(endY - startY, endX - startX) * 180) / Math.PI;

  const pathLength = Math.sqrt(
    (endX - startX) ** 2 + (endY - startY) ** 2
  );
  const dashOffset = pathLength * (1 - t);

  const visible = frame >= flightStart;

  return (
    <g opacity={visible ? 1 : 0}>
      {/* Flight path — straight line, draw-in */}
      <path
        d={pathD}
        fill="none"
        stroke={pathColor}
        strokeWidth={5 * renderScale}
        strokeLinecap="round"
        strokeDasharray={pathLength}
        strokeDashoffset={dashOffset}
      />
      {/* Dashed overlay on revealed portion */}
      <path
        d={pathD}
        fill="none"
        stroke={pathColor}
        strokeWidth={5 * renderScale}
        strokeDasharray={`${16 * renderScale} ${12 * renderScale}`}
        strokeLinecap="round"
        clipPath={`inset(0 ${((1 - t) * 100).toFixed(1)}% 0 0)`}
        opacity={0.9}
      />

      {/* Aircraft icon */}
      {visible && (
        <g
          transform={`translate(${planeX}, ${planeY}) rotate(${planeAngle})`}
        >
          <circle r={36 * renderScale} fill={planeColor} opacity={0.15} />
          <g transform={`scale(${2.2 * renderScale})`}>
            <path
              d="M-14 0 C-14 -1.5, -8 -2, 10 0 C-8 2, -14 1.5, -14 0Z"
              fill={planeColor}
            />
            <path
              d="M10 0 Q14 0, 14 0 Q13 -0.5, 10 -0.8 Q13 0.5, 10 0.8Z"
              fill={planeColor}
            />
            <path
              d="M-2 0 L-6 -10 L0 -10 L4 0 L0 10 L-6 10Z"
              fill={planeColor}
              opacity={0.95}
            />
            <path
              d="M-12 0 L-14 -5 L-10 -5 L-9 0 L-10 5 L-14 5Z"
              fill={planeColor}
              opacity={0.9}
            />
            <ellipse cx={9} cy={0} rx={2} ry={1} fill="rgba(255,255,255,0.4)" />
          </g>
        </g>
      )}
    </g>
  );
};
