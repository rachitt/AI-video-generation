import { interpolate, useCurrentFrame } from "remotion";
import { TIMING } from "../lib/designTokens";

export const TypographyOverlayVertical: React.FC = () => {
  const frame = useCurrentFrame();

  // ── Scene 1 texts ──
  const hookOpacity = interpolate(
    frame,
    [TIMING.textStart, TIMING.textEnd, TIMING.textSwapStart, TIMING.textSwapStart + 20],
    [0, 1, 1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const hookY = interpolate(frame, [TIMING.textStart, TIMING.textEnd], [40, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const citiesOpacity = interpolate(
    frame,
    [TIMING.textSwapStart + 10, TIMING.textSwapEnd, TIMING.s2TransitionStart, TIMING.s2TransitionStart + 15],
    [0, 1, 1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const citiesY = interpolate(frame, [TIMING.textSwapStart + 10, TIMING.textSwapEnd], [40, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const s1SubOpacity = interpolate(
    frame,
    [TIMING.subtitleStart, TIMING.subtitleEnd, TIMING.s2TransitionStart, TIMING.s2TransitionStart + 15],
    [0, 1, 1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const s1SubY = interpolate(frame, [TIMING.subtitleStart, TIMING.subtitleEnd], [30, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // ── Scene 2 texts ──
  const phoenixOpacity = interpolate(
    frame,
    [TIMING.s2TextStart, TIMING.s2TextEnd, TIMING.s2TextSwapStart, TIMING.s2TextSwapEnd],
    [0, 1, 1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const phoenixY = interpolate(frame, [TIMING.s2TextStart, TIMING.s2TextEnd], [40, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const heatOpacity = interpolate(
    frame,
    [TIMING.s2TextSwapStart + 10, TIMING.s2TextSwapEnd + 5, TIMING.s3TransitionStart, TIMING.s3TransitionStart + 15],
    [0, 1, 1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const heatY = interpolate(frame, [TIMING.s2TextSwapStart + 10, TIMING.s2TextSwapEnd + 5], [40, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const s2SubOpacity = interpolate(
    frame,
    [TIMING.s2SubtitleStart, TIMING.s2SubtitleEnd, TIMING.s3TransitionStart, TIMING.s3TransitionStart + 15],
    [0, 1, 1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const s2SubY = interpolate(frame, [TIMING.s2SubtitleStart, TIMING.s2SubtitleEnd], [30, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // ── Scene 3 texts ──
  const miamiOpacity = interpolate(
    frame,
    [TIMING.s3TextStart, TIMING.s3TextEnd, TIMING.s3TextSwapStart, TIMING.s3TextSwapEnd],
    [0, 1, 1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const miamiY = interpolate(frame, [TIMING.s3TextStart, TIMING.s3TextEnd], [40, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const hurricaneOpacity = interpolate(
    frame,
    [TIMING.s3TextSwapStart + 10, TIMING.s3TextSwapEnd + 5, TIMING.s4TransitionStart, TIMING.s4TransitionStart + 15],
    [0, 1, 1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const hurricaneY = interpolate(frame, [TIMING.s3TextSwapStart + 10, TIMING.s3TextSwapEnd + 5], [40, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const s3SubOpacity = interpolate(
    frame,
    [TIMING.s3SubtitleStart, TIMING.s3SubtitleEnd, TIMING.s4TransitionStart, TIMING.s4TransitionStart + 15],
    [0, 1, 1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const s3SubY = interpolate(frame, [TIMING.s3SubtitleStart, TIMING.s3SubtitleEnd], [30, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // ── Scene 4 texts ──
  const sfOpacity = interpolate(
    frame,
    [TIMING.s4TextStart, TIMING.s4TextEnd, TIMING.s4TextSwapStart, TIMING.s4TextSwapEnd],
    [0, 1, 1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const sfY = interpolate(frame, [TIMING.s4TextStart, TIMING.s4TextEnd], [40, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const quakeOpacity = interpolate(
    frame,
    [TIMING.s4TextSwapStart + 20, TIMING.s4TextSwapEnd + 15, TIMING.s5TransitionStart, TIMING.s5TransitionStart + 15],
    [0, 1, 1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const quakeY = interpolate(frame, [TIMING.s4TextSwapStart + 20, TIMING.s4TextSwapEnd + 15], [40, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const s4SubOpacity = interpolate(
    frame,
    [TIMING.s4SubtitleStart, TIMING.s4SubtitleEnd, TIMING.s5TransitionStart, TIMING.s5TransitionStart + 15],
    [0, 1, 1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const s4SubY = interpolate(frame, [TIMING.s4SubtitleStart, TIMING.s4SubtitleEnd], [30, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // ── Scene 5 texts ──
  const noOpacity = interpolate(
    frame,
    [TIMING.s5TextStart, TIMING.s5TextEnd, TIMING.s5TextSwapStart, TIMING.s5TextSwapEnd],
    [0, 1, 1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const noY = interpolate(frame, [TIMING.s5TextStart, TIMING.s5TextEnd], [40, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const floodOpacity = interpolate(
    frame,
    [TIMING.s5TextSwapStart + 20, TIMING.s5TextSwapEnd + 15],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const floodY = interpolate(frame, [TIMING.s5TextSwapStart + 20, TIMING.s5TextSwapEnd + 15], [40, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const s5SubOpacity = interpolate(
    frame,
    [TIMING.s5SubtitleStart, TIMING.s5SubtitleEnd],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const s5SubY = interpolate(frame, [TIMING.s5SubtitleStart, TIMING.s5SubtitleEnd], [30, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const baseStyle: React.CSSProperties = {
    position: "absolute",
    bottom: 350,
    left: 0,
    right: 0,
    textAlign: "center",
    fontFamily: "Inter, system-ui, sans-serif",
    fontWeight: 700,
    letterSpacing: "0.15em",
    textTransform: "uppercase" as const,
  };

  return (
    <>
      {/* ── Scene 1 ── */}
      <div style={{ ...baseStyle, opacity: hookOpacity, transform: `translateY(${hookY}px)`, fontSize: 54, color: "white" }}>
        WORST LOCATION?
      </div>
      <div
        style={{
          ...baseStyle,
          opacity: citiesOpacity,
          transform: `translateY(${citiesY}px)`,
          fontSize: 64,
          background: "linear-gradient(135deg, #60A5FA, #3B82F6, #60A5FA)",
          WebkitBackgroundClip: "text",
          WebkitTextFillColor: "transparent",
          backgroundClip: "text",
        }}
      >
        AMERICAN CITIES
      </div>
      {/* ── Scene 2 ── */}
      <div style={{ ...baseStyle, opacity: phoenixOpacity, transform: `translateY(${phoenixY}px)`, fontSize: 54, color: "white" }}>
        PHOENIX, ARIZONA
      </div>
      {/* ── Scene 3 ── */}
      <div style={{ ...baseStyle, opacity: miamiOpacity, transform: `translateY(${miamiY}px)`, fontSize: 54, color: "white" }}>
        MIAMI, FLORIDA
      </div>
      <div
        style={{
          ...baseStyle,
          opacity: hurricaneOpacity,
          transform: `translateY(${hurricaneY}px)`,
          fontSize: 64,
          background: "linear-gradient(135deg, #06B6D4, #0891B2, #06B6D4)",
          WebkitBackgroundClip: "text",
          WebkitTextFillColor: "transparent",
          backgroundClip: "text",
        }}
      >
        HURRICANE ALLEY
      </div>

      {/* ── Scene 4 ── */}
      <div style={{ ...baseStyle, opacity: sfOpacity, transform: `translateY(${sfY}px)`, fontSize: 54, color: "white" }}>
        SAN FRANCISCO, CA
      </div>
      <div
        style={{
          ...baseStyle,
          opacity: quakeOpacity,
          transform: `translateY(${quakeY}px)`,
          fontSize: 64,
          background: "linear-gradient(135deg, #F87171, #EF4444, #F87171)",
          WebkitBackgroundClip: "text",
          WebkitTextFillColor: "transparent",
          backgroundClip: "text",
        }}
      >
        EARTHQUAKE ZONE
      </div>

      {/* ── Scene 5 ── */}
      <div style={{ ...baseStyle, opacity: noOpacity, transform: `translateY(${noY}px)`, fontSize: 54, color: "white" }}>
        NEW ORLEANS, LA
      </div>
      <div
        style={{
          ...baseStyle,
          opacity: floodOpacity,
          transform: `translateY(${floodY}px)`,
          fontSize: 64,
          background: "linear-gradient(135deg, #60A5FA, #2563EB, #60A5FA)",
          WebkitBackgroundClip: "text",
          WebkitTextFillColor: "transparent",
          backgroundClip: "text",
        }}
      >
        BELOW SEA LEVEL
      </div>
    </>
  );
};
