import { useCurrentFrame } from "remotion";
import { BEKAA_TIMING as T } from "../lib/bekaaTokens";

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

export const BekaaTypography: React.FC = () => {
  const frame = useCurrentFrame();

  const baseStyle: React.CSSProperties = {
    position: "absolute",
    left: 0,
    right: 0,
    textAlign: "center",
    fontFamily: "Inter, system-ui, sans-serif",
    fontWeight: 700,
    letterSpacing: "0.12em",
    textTransform: "uppercase",
    pointerEvents: "none",
  };

  // ── Scene 1: "The Wall" ──
  // Text appears after dome forms (~frame 170+)
  const s1YearOpacity = fadeInOut(frame, 170, 182, 220, 240);
  const s1YearY = slideUp(frame, 170, 182);

  const s1TitleOpacity = fadeInOut(frame, 176, 188, 220, 240);
  const s1TitleY = slideUp(frame, 176, 188);

  return (
    <>
      {/* Scene 1: Year */}
      <div
        style={{
          ...baseStyle,
          top: 180,
          opacity: s1YearOpacity,
          transform: `translateY(${s1YearY}px)`,
          fontSize: 42,
          color: "rgba(255, 255, 255, 0.6)",
          fontWeight: 500,
          letterSpacing: "0.3em",
        }}
      >
        1982
      </div>

      {/* Scene 1: Main title */}
      <div
        style={{
          ...baseStyle,
          top: 240,
          opacity: s1TitleOpacity,
          transform: `translateY(${s1TitleY}px)`,
          fontSize: 56,
          background: "linear-gradient(135deg, #F87171, #EF4444, #F87171)",
          WebkitBackgroundClip: "text",
          WebkitTextFillColor: "transparent",
          backgroundClip: "text",
        }}
      >
        THE BEKAA VALLEY
      </div>

      {/* ── Scene 2: "The Bait" ──  */}
      <div
        style={{
          ...baseStyle,
          top: 180,
          opacity: fadeInOut(frame, T.s2TextIn, T.s2TextIn + 15, T.s2TextOut - 15, T.s2TextOut),
          transform: `translateY(${slideUp(frame, T.s2TextIn, T.s2TextIn + 15)}px)`,
          fontSize: 58,
          background: "linear-gradient(135deg, #60A5FA, #3B82F6, #60A5FA)",
          WebkitBackgroundClip: "text",
          WebkitTextFillColor: "transparent",
          backgroundClip: "text",
        }}
      >
        THE BAIT
      </div>
      {/* ── Scene 3: "The Strike" ── */}
      <div
        style={{
          ...baseStyle,
          top: 180,
          opacity: fadeInOut(frame, T.s3TextIn, T.s3TextIn + 15, T.s3TextOut - 15, T.s3TextOut),
          transform: `translateY(${slideUp(frame, T.s3TextIn, T.s3TextIn + 15)}px)`,
          fontSize: 58,
          background: "linear-gradient(135deg, #FDE047, #F97316, #FDE047)",
          WebkitBackgroundClip: "text",
          WebkitTextFillColor: "transparent",
          backgroundClip: "text",
        }}
      >
        THE STRIKE
      </div>
      {/* Scene 4: no typography — kill counter handles it */}

      {/* ── Scene 5: "The Result" ── */}
      <div
        style={{
          ...baseStyle,
          top: 120,
          opacity: fadeInOut(frame, T.s5TextStart, T.s5TextStart + 15, T.s5TextEnd - 15, T.s5TextEnd),
          transform: `translateY(${slideUp(frame, T.s5TextStart, T.s5TextStart + 15)}px)`,
          fontSize: 52,
          background: "linear-gradient(135deg, #F5E6C8, #D4AF37, #F5E6C8)",
          WebkitBackgroundClip: "text",
          WebkitTextFillColor: "transparent",
          backgroundClip: "text",
        }}
      >
        THE RESULT
      </div>

      {/* ── Scene 6: "The Legacy" ── */}
      <div
        style={{
          ...baseStyle,
          top: 180,
          opacity: fadeInOut(frame, T.s6TextStart, T.s6TextStart + 15, T.s6TextEnd - 15, T.s6TextEnd),
          transform: `translateY(${slideUp(frame, T.s6TextStart, T.s6TextStart + 15)}px)`,
          fontSize: 58,
          color: "#F87171",
          textShadow: "0 0 30px rgba(239, 68, 68, 0.4), 0 2px 8px rgba(0,0,0,0.6)",
        }}
      >
        THE LEGACY
      </div>
    </>
  );
};
