import { useCurrentFrame } from "remotion";

const EXPLOSION_COLORS = {
  core: "#FDE047",
  mid: "#F97316",
  outer: "#EF4444",
} as const;

interface ExplosionProps {
  cx: number;
  cy: number;
  triggerFrame: number;
  label?: string;
  labelSide?: "left" | "right" | "below";
  renderScale?: number;
}

export const Explosion: React.FC<ExplosionProps> = ({
  cx,
  cy,
  triggerFrame,
  label,
  labelSide = "right",
  renderScale = 1,
}) => {
  const frame = useCurrentFrame();
  const elapsed = frame - triggerFrame;

  if (elapsed < 0) return null;

  // Explosion lasts ~40 frames (1.3s)
  const duration = 40;
  const explosionActive = elapsed <= duration;

  const t = Math.min(1, elapsed / duration);

  // Burst expands fast then fades
  const expandT = Math.min(1, t * 3); // reaches full size in first third
  const radius = (6 + expandT * 18) * renderScale;
  const fadeOut = Math.max(0, 1 - t);

  // Secondary ring expands slower
  const ringRadius = expandT * 28 * renderScale;
  const ringOpacity = Math.max(0, (1 - t * 1.2)) * 0.5;

  // Debris particles — small circles that fly outward
  const particles = [0, 60, 120, 180, 240, 300].map((angleDeg) => {
    const a = (angleDeg + elapsed * 3) * (Math.PI / 180);
    const dist = expandT * (12 + Math.sin(angleDeg) * 6) * renderScale;
    return {
      x: cx + Math.cos(a) * dist,
      y: cy + Math.sin(a) * dist,
      r: Math.max(0.5, 2 * (1 - t)) * renderScale,
    };
  });

  return (
    <g>
      {explosionActive && (<>
        {/* Shockwave ring */}
        <circle
          cx={cx}
          cy={cy}
          r={ringRadius}
          fill="none"
          stroke={EXPLOSION_COLORS.outer}
          strokeWidth={1.5}
          opacity={ringOpacity}
        />

        {/* Outer glow */}
        <circle
          cx={cx}
          cy={cy}
          r={radius * 1.3}
          fill={EXPLOSION_COLORS.outer}
          opacity={fadeOut * 0.25}
        />

        {/* Mid fire */}
        <circle
          cx={cx}
          cy={cy}
          r={radius}
          fill={EXPLOSION_COLORS.mid}
          opacity={fadeOut * 0.6}
        />

        {/* Hot core */}
        <circle
          cx={cx}
          cy={cy}
          r={radius * 0.5}
          fill={EXPLOSION_COLORS.core}
          opacity={fadeOut * 0.9}
        />
      </>)}

      {/* Debris particles */}
      {explosionActive && particles.map((p, i) => (
        <circle
          key={i}
          cx={p.x}
          cy={p.y}
          r={p.r}
          fill={i % 2 === 0 ? EXPLOSION_COLORS.core : EXPLOSION_COLORS.mid}
          opacity={fadeOut * 0.7}
        />
      ))}

      {/* Location label — fades in as explosion starts, persists */}
      {label && (() => {
        let lx = cx, ly = cy, anch: "middle" | "start" | "end" = "middle";
        if (labelSide === "right") { lx = cx + 16; ly = cy + 2.5; anch = "start"; }
        else if (labelSide === "left") { lx = cx - 16; ly = cy + 2.5; anch = "end"; }
        else { ly = cy + 22; }
        return (
          <text
            x={lx}
            y={ly}
            textAnchor={anch}
            fill="rgba(255, 255, 255, 0.9)"
            fontSize={7}
            fontFamily="Inter, system-ui, sans-serif"
            fontWeight={600}
            letterSpacing="0.08em"
            opacity={Math.min(1, elapsed / 15)}
            textRendering="geometricPrecision"
          >
            {label}
          </text>
        );
      })()}
    </g>
  );
};
