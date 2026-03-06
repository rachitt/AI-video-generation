import { interpolate, useCurrentFrame } from "remotion";
import { COLORS } from "../lib/designTokens";

const DIMS = { width: 1080, height: 1920 } as const;

export const GlowBackgroundVertical: React.FC = () => {
  const frame = useCurrentFrame();
  const opacity = interpolate(frame, [0, 30], [0, 1], {
    extrapolateRight: "clamp",
  });

  return (
    <div
      style={{
        position: "absolute",
        width: DIMS.width,
        height: DIMS.height,
        background: COLORS.background,
        opacity,
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: `radial-gradient(ellipse 80% 60% at 50% 50%, rgba(59, 130, 246, 0.08) 0%, transparent 70%)`,
        }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: `radial-gradient(ellipse 40% 40% at 30% 40%, rgba(59, 130, 246, 0.05) 0%, transparent 60%)`,
        }}
      />
    </div>
  );
};
