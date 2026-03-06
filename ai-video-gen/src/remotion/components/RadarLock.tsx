import { useCurrentFrame } from "remotion";

interface RadarLockProps {
  fromX: number;
  fromY: number;
  toX: number;
  toY: number;
  enterFrame: number;
  exitFrame: number;
  renderScale?: number;
}

export const RadarLock: React.FC<RadarLockProps> = ({
  fromX,
  fromY,
  toX,
  toY,
  enterFrame,
  exitFrame,
  renderScale = 1,
}) => {
  const frame = useCurrentFrame();
  if (frame < enterFrame || frame > exitFrame) return null;

  const elapsed = frame - enterFrame;
  const duration = exitFrame - enterFrame;
  const fadeIn = Math.min(1, elapsed / 8);
  const fadeOut = Math.max(0, 1 - (frame - (exitFrame - 10)) / 10);
  const opacity = fadeIn * Math.max(fadeOut, 0);

  // Pulsing dash animation
  const dashOffset = -elapsed * 0.5;
  const pulse = 0.6 + 0.4 * Math.sin(elapsed * 0.25);
  const r = renderScale;

  return (
    <g opacity={opacity * pulse}>
      {/* Main lock line */}
      <line
        x1={fromX}
        y1={fromY}
        x2={toX}
        y2={toY}
        stroke="#EF4444"
        strokeWidth={0.3 * r}
        strokeDasharray={`${1.5 * r} ${1 * r}`}
        strokeDashoffset={dashOffset * r}
        opacity={0.7}
      />
      {/* Lock indicator at SAM end */}
      {elapsed > 10 && (
        <g>
          <circle
            cx={fromX}
            cy={fromY}
            r={2 * r * pulse}
            fill="none"
            stroke="#EF4444"
            strokeWidth={0.3 * r}
            opacity={0.6}
          />
        </g>
      )}
    </g>
  );
};
