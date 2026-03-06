import { useCurrentFrame } from "remotion";

interface MissileTrailProps {
  startX: number;
  startY: number;
  endX: number;
  endY: number;
  launchFrame: number;
  impactFrame: number;
  renderScale?: number;
}

export const MissileTrail: React.FC<MissileTrailProps> = ({
  startX,
  startY,
  endX,
  endY,
  launchFrame,
  impactFrame,
  renderScale = 1,
}) => {
  const frame = useCurrentFrame();
  if (frame < launchFrame || frame > impactFrame + 5) return null;

  const duration = impactFrame - launchFrame;
  const elapsed = frame - launchFrame;
  const t = Math.min(1, elapsed / duration);

  const headX = startX + (endX - startX) * t;
  const headY = startY + (endY - startY) * t;
  // Trail starts a bit behind the head
  const tailT = Math.max(0, t - 0.3);
  const tailX = startX + (endX - startX) * tailT;
  const tailY = startY + (endY - startY) * tailT;

  const r = renderScale;
  const fadeOut = frame > impactFrame ? Math.max(0, 1 - (frame - impactFrame) / 5) : 1;

  return (
    <g opacity={fadeOut}>
      {/* Glow trail */}
      <line
        x1={tailX} y1={tailY}
        x2={headX} y2={headY}
        stroke="#F97316"
        strokeWidth={0.6 * r}
        opacity={0.5}
      />
      {/* Core trail */}
      <line
        x1={tailX} y1={tailY}
        x2={headX} y2={headY}
        stroke="#FDE047"
        strokeWidth={0.3 * r}
      />
      {/* Missile head */}
      <circle cx={headX} cy={headY} r={0.8 * r} fill="#FDE047" opacity={0.95} />
      <circle cx={headX} cy={headY} r={1.4 * r} fill="#F97316" opacity={0.3} />
    </g>
  );
};
