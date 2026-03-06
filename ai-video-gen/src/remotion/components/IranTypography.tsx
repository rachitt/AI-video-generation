import { useCurrentFrame } from "remotion";
import { IR_TIMING as T } from "../lib/iranTokens";

function smoothStep(t: number): number {
  return t * t * (3 - 2 * t);
}

function fadeInOut(
  frame: number,
  inStart: number,
  inEnd: number,
  outStart: number,
  outEnd: number,
): number {
  if (frame < inStart) return 0;
  if (frame < inEnd) return smoothStep((frame - inStart) / (inEnd - inStart));
  if (frame < outStart) return 1;
  if (frame < outEnd) return 1 - smoothStep((frame - outStart) / (outEnd - outStart));
  return 0;
}

function slideUp(frame: number, start: number, end: number): number {
  if (frame < start) return 40;
  if (frame > end) return 0;
  return 40 * (1 - smoothStep((frame - start) / (end - start)));
}

export const IranTypography: React.FC = () => {
  const frame = useCurrentFrame();

  const baseStyle: React.CSSProperties = {
    position: "absolute",
    left: 0,
    right: 0,
    textAlign: "center",
    fontFamily: "Inter, system-ui, sans-serif",
    fontWeight: 800,
    letterSpacing: "0.12em",
    textTransform: "uppercase",
    pointerEvents: "none",
  };

  // ── Scene 1: "ESCALATION CONTINUES" ──
  const s1Opacity = fadeInOut(frame, T.s1TextIn, T.s1TextIn + 15, T.s1TextOut - 15, T.s1TextOut);
  const s1Y = slideUp(frame, T.s1TextIn, T.s1TextIn + 15);

  return (
    <>
      {/* Scene 1: Main title */}
      <div
        style={{
          ...baseStyle,
          bottom: 520,
          opacity: s1Opacity,
          transform: `translateY(${s1Y}px)`,
          fontSize: 52,
          color: "#EF4444",
          textShadow:
            "0 0 40px rgba(239, 68, 68, 0.6), 0 0 80px rgba(239, 68, 68, 0.3), 0 2px 8px rgba(0,0,0,0.8)",
        }}
      >
        ESCALATION CONTINUES
      </div>
    </>
  );
};
