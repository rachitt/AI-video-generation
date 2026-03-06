import { useCurrentFrame } from "remotion";

interface DistanceTrackerProps {
  startX: number;
  startY: number;
  endX: number;
  endY: number;
  flightStart?: number;
  flightEnd?: number;
  totalDistanceKm?: number;
  /** Uniform scale for pill and text. Default 1. */
  renderScale?: number;
  /** Place pill below the plane instead of above. Default false. */
  pillBelow?: boolean;
}

function smoothStep(t: number): number {
  return t * t * (3 - 2 * t);
}

export const DistanceTracker: React.FC<DistanceTrackerProps> = ({
  startX,
  startY,
  endX,
  endY,
  flightStart = 0,
  flightEnd = 100,
  totalDistanceKm = 6385,
  renderScale = 1,
  pillBelow = false,
}) => {
  const frame = useCurrentFrame();

  const rawT = Math.max(
    0,
    Math.min(
      1,
      (frame - flightStart) / (flightEnd - flightStart)
    )
  );
  const t = smoothStep(rawT);

  // Plane position (same math as FlightPath)
  const planeX = startX + (endX - startX) * t;
  const planeY = startY + (endY - startY) * t;

  // Distance covered so far
  const distanceCovered = Math.round(totalDistanceKm * t);
  const distanceText = `${distanceCovered.toLocaleString()} / ${totalDistanceKm.toLocaleString()} km`;

  // Fade in when flight starts, fade out shortly after flight ends
  const fadeIn = Math.min(1, Math.max(0, (frame - flightStart) / 10));
  const fadeOut = Math.min(
    1,
    Math.max(0, (flightEnd + 15 - frame) / 15)
  );
  const opacity = fadeIn * fadeOut;

  if (opacity <= 0) return null;

  const pillY = pillBelow
    ? planeY + 56 * renderScale
    : planeY - 96 * renderScale;
  const textY = pillBelow
    ? planeY + (56 + 32) * renderScale
    : planeY - (64 + 8) * renderScale;

  return (
    <g opacity={opacity}>
      {/* Background pill */}
      <rect
        x={planeX - 144 * renderScale}
        y={pillY}
        width={288 * renderScale}
        height={48 * renderScale}
        rx={24 * renderScale}
        fill="rgba(0, 0, 0, 0.6)"
        stroke="rgba(245, 158, 11, 0.4)"
        strokeWidth={2 * renderScale}
      />
      {/* Distance text */}
      <text
        x={planeX}
        y={textY}
        textAnchor="middle"
        fill="rgba(255, 255, 255, 0.95)"
        fontSize={26 * renderScale}
        fontFamily="Inter, system-ui, sans-serif"
        fontWeight={600}
        letterSpacing="0.03em"
        textRendering="geometricPrecision"
      >
        {distanceText}
      </text>
    </g>
  );
};
