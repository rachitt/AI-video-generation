import { useCurrentFrame } from "remotion";
import { BEKAA_COLORS } from "../lib/bekaaTokens";

interface SAMSiteProps {
  cx: number;
  cy: number;
  enterFrame: number;
  destroyFrame?: number;
  renderScale?: number;
}

export const SAMSite: React.FC<SAMSiteProps> = ({
  cx,
  cy,
  enterFrame,
  destroyFrame,
  renderScale = 1,
}) => {
  const frame = useCurrentFrame();
  const elapsed = frame - enterFrame;

  if (elapsed < 0) return null;

  // Destruction: shrink + fade out over 10 frames before destroyFrame triggers Explosion
  if (destroyFrame !== undefined && frame >= destroyFrame) {
    const destroyElapsed = frame - destroyFrame;
    if (destroyElapsed > 10) return null;
    const fade = Math.max(0, 1 - destroyElapsed / 10);
    return (
      <g opacity={fade} transform={`translate(${cx}, ${cy}) scale(${fade})`}>
        <circle r={4 * renderScale} fill={BEKAA_COLORS.sam.glow} />
      </g>
    );
  }

  // Appear animation (15 frames)
  const appearT = Math.min(1, elapsed / 15);
  const scale = 0.3 + 0.7 * appearT;
  const opacity = appearT;

  // Pulse animation
  const pulsePhase = elapsed * 0.08;
  const pulseScale = 1 + 0.15 * Math.sin(pulsePhase);

  // Radar sweep rotation
  const sweepAngle = (elapsed * 4) % 360;

  const r = renderScale;

  return (
    <g transform={`translate(${cx}, ${cy})`} opacity={opacity}>
      {/* Outer pulse ring */}
      <circle
        r={12 * scale * pulseScale * r}
        fill="none"
        stroke={BEKAA_COLORS.sam.glow}
        strokeWidth={1 * r}
        opacity={0.3 + 0.15 * Math.sin(pulsePhase)}
      />

      {/* Radar range circle */}
      <circle
        r={18 * scale * r}
        fill="none"
        stroke={BEKAA_COLORS.sam.radar}
        strokeWidth={0.5 * r}
        strokeDasharray={`${3 * r} ${3 * r}`}
        opacity={0.25}
      />

      {/* Radar sweep line */}
      <line
        x1={0}
        y1={0}
        x2={Math.cos((sweepAngle * Math.PI) / 180) * 18 * scale * r}
        y2={Math.sin((sweepAngle * Math.PI) / 180) * 18 * scale * r}
        stroke={BEKAA_COLORS.sam.glow}
        strokeWidth={0.8 * r}
        opacity={0.5}
      />

      {/* Mid glow */}
      <circle
        r={7 * scale * pulseScale * r}
        fill={BEKAA_COLORS.sam.glow}
        opacity={0.25}
      />

      {/* Inner filled circle */}
      <circle
        r={4 * scale * r}
        fill={BEKAA_COLORS.sam.glow}
        opacity={0.8}
      />

      {/* Bright core */}
      <circle
        r={2 * scale * r}
        fill="#FFFFFF"
        opacity={0.6}
      />
    </g>
  );
};
