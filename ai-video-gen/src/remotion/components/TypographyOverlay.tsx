import { interpolate, useCurrentFrame } from "remotion";
import { TIMING } from "../lib/designTokens";

export const TypographyOverlay: React.FC = () => {
  const frame = useCurrentFrame();

  // ── Scene 1 texts ──

  // "WORST LOCATION?" — fades in 45–60, fades out 90–110
  const hookOpacity = interpolate(
    frame,
    [TIMING.textStart, TIMING.textEnd, TIMING.textSwapStart, TIMING.textSwapStart + 20],
    [0, 1, 1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const hookY = interpolate(
    frame,
    [TIMING.textStart, TIMING.textEnd],
    [40, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  // "AMERICAN CITIES" — fades in 100–120, fades out at transition
  const citiesOpacity = interpolate(
    frame,
    [TIMING.textSwapStart + 10, TIMING.textSwapEnd, TIMING.s2TransitionStart, TIMING.s2TransitionStart + 15],
    [0, 1, 1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const citiesY = interpolate(
    frame,
    [TIMING.textSwapStart + 10, TIMING.textSwapEnd],
    [40, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  // Scene 1 subtitle — "Which city shouldn't even exist here?"
  const s1SubOpacity = interpolate(
    frame,
    [TIMING.subtitleStart, TIMING.subtitleEnd, TIMING.s2TransitionStart, TIMING.s2TransitionStart + 15],
    [0, 1, 1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const s1SubY = interpolate(
    frame,
    [TIMING.subtitleStart, TIMING.subtitleEnd],
    [30, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  // ── Scene 2 texts ──

  // "PHOENIX, ARIZONA" — fades in 340–355, fades out 370–390
  const phoenixOpacity = interpolate(
    frame,
    [TIMING.s2TextStart, TIMING.s2TextEnd, TIMING.s2TextSwapStart, TIMING.s2TextSwapEnd],
    [0, 1, 1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const phoenixY = interpolate(
    frame,
    [TIMING.s2TextStart, TIMING.s2TextEnd],
    [40, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  // "115°F SUMMERS" — fades in 380–395, fades out at s3 transition
  const heatOpacity = interpolate(
    frame,
    [TIMING.s2TextSwapStart + 10, TIMING.s2TextSwapEnd + 5, TIMING.s3TransitionStart, TIMING.s3TransitionStart + 15],
    [0, 1, 1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const heatY = interpolate(
    frame,
    [TIMING.s2TextSwapStart + 10, TIMING.s2TextSwapEnd + 5],
    [40, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  // Scene 2 subtitle — "Record: 122°F (50°C)"
  const s2SubOpacity = interpolate(
    frame,
    [TIMING.s2SubtitleStart, TIMING.s2SubtitleEnd, TIMING.s3TransitionStart, TIMING.s3TransitionStart + 15],
    [0, 1, 1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const s2SubY = interpolate(
    frame,
    [TIMING.s2SubtitleStart, TIMING.s2SubtitleEnd],
    [30, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  // ── Scene 3 texts ──

  // "MIAMI, FLORIDA" — fades in 640–655, fades out 670–690
  const miamiOpacity = interpolate(
    frame,
    [TIMING.s3TextStart, TIMING.s3TextEnd, TIMING.s3TextSwapStart, TIMING.s3TextSwapEnd],
    [0, 1, 1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const miamiY = interpolate(
    frame,
    [TIMING.s3TextStart, TIMING.s3TextEnd],
    [40, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  // "HURRICANE ALLEY" — fades in 680–695, fades out at s4 transition
  const hurricaneOpacity = interpolate(
    frame,
    [TIMING.s3TextSwapStart + 10, TIMING.s3TextSwapEnd + 5, TIMING.s4TransitionStart, TIMING.s4TransitionStart + 15],
    [0, 1, 1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const hurricaneY = interpolate(
    frame,
    [TIMING.s3TextSwapStart + 10, TIMING.s3TextSwapEnd + 5],
    [40, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  // Scene 3 subtitle
  const s3SubOpacity = interpolate(
    frame,
    [TIMING.s3SubtitleStart, TIMING.s3SubtitleEnd, TIMING.s4TransitionStart, TIMING.s4TransitionStart + 15],
    [0, 1, 1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const s3SubY = interpolate(
    frame,
    [TIMING.s3SubtitleStart, TIMING.s3SubtitleEnd],
    [30, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  // ── Scene 4 texts ──

  // "SAN FRANCISCO, CA" — fades in 940–955, fades out 970–990
  const sfOpacity = interpolate(
    frame,
    [TIMING.s4TextStart, TIMING.s4TextEnd, TIMING.s4TextSwapStart, TIMING.s4TextSwapEnd],
    [0, 1, 1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const sfY = interpolate(
    frame,
    [TIMING.s4TextStart, TIMING.s4TextEnd],
    [40, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  // "EARTHQUAKE ZONE" — fades in 990–1005, fades out at s5 transition
  const quakeOpacity = interpolate(
    frame,
    [TIMING.s4TextSwapStart + 20, TIMING.s4TextSwapEnd + 15, TIMING.s5TransitionStart, TIMING.s5TransitionStart + 15],
    [0, 1, 1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const quakeY = interpolate(
    frame,
    [TIMING.s4TextSwapStart + 20, TIMING.s4TextSwapEnd + 15],
    [40, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  // Scene 4 subtitle
  const s4SubOpacity = interpolate(
    frame,
    [TIMING.s4SubtitleStart, TIMING.s4SubtitleEnd, TIMING.s5TransitionStart, TIMING.s5TransitionStart + 15],
    [0, 1, 1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const s4SubY = interpolate(
    frame,
    [TIMING.s4SubtitleStart, TIMING.s4SubtitleEnd],
    [30, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  // ── Scene 5 texts ──

  // "NEW ORLEANS, LA" — fades in 1240–1255, fades out 1270–1290
  const noOpacity = interpolate(
    frame,
    [TIMING.s5TextStart, TIMING.s5TextEnd, TIMING.s5TextSwapStart, TIMING.s5TextSwapEnd],
    [0, 1, 1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const noY = interpolate(
    frame,
    [TIMING.s5TextStart, TIMING.s5TextEnd],
    [40, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  // "BELOW SEA LEVEL" — fades in 1290–1305
  const floodOpacity = interpolate(
    frame,
    [TIMING.s5TextSwapStart + 20, TIMING.s5TextSwapEnd + 15],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const floodY = interpolate(
    frame,
    [TIMING.s5TextSwapStart + 20, TIMING.s5TextSwapEnd + 15],
    [40, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  // Scene 5 subtitle
  const s5SubOpacity = interpolate(
    frame,
    [TIMING.s5SubtitleStart, TIMING.s5SubtitleEnd],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const s5SubY = interpolate(
    frame,
    [TIMING.s5SubtitleStart, TIMING.s5SubtitleEnd],
    [30, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  const baseStyle: React.CSSProperties = {
    position: "absolute",
    bottom: 200,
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

      {/* WORST LOCATION? */}
      <div
        style={{
          ...baseStyle,
          opacity: hookOpacity,
          transform: `translateY(${hookY}px)`,
          fontSize: 96,
          color: "white",
        }}
      >
        WORST LOCATION?
      </div>

      {/* AMERICAN CITIES */}
      <div
        style={{
          ...baseStyle,
          opacity: citiesOpacity,
          transform: `translateY(${citiesY}px)`,
          fontSize: 112,
          background: "linear-gradient(135deg, #60A5FA, #3B82F6, #60A5FA)",
          WebkitBackgroundClip: "text",
          WebkitTextFillColor: "transparent",
          backgroundClip: "text",
        }}
      >
        AMERICAN CITIES
      </div>

      {/* Scene 1 Subtitle */}
      <div
        style={{
          ...baseStyle,
          bottom: 110,
          opacity: s1SubOpacity,
          transform: `translateY(${s1SubY}px)`,
          fontSize: 48,
          fontWeight: 400,
          letterSpacing: "0.05em",
          color: "rgba(255, 255, 255, 0.7)",
          textTransform: "none" as const,
        }}
      >
        Which city shouldn't even exist here?
      </div>

      {/* ── Scene 2 ── */}

      {/* PHOENIX, ARIZONA */}
      <div
        style={{
          ...baseStyle,
          opacity: phoenixOpacity,
          transform: `translateY(${phoenixY}px)`,
          fontSize: 96,
          color: "white",
        }}
      >
        PHOENIX, ARIZONA
      </div>

      {/* 115°F SUMMERS */}
      <div
        style={{
          ...baseStyle,
          opacity: heatOpacity,
          transform: `translateY(${heatY}px)`,
          fontSize: 112,
          background: "linear-gradient(135deg, #FB923C, #EF4444, #FB923C)",
          WebkitBackgroundClip: "text",
          WebkitTextFillColor: "transparent",
          backgroundClip: "text",
        }}
      >
        115°F SUMMERS
      </div>

      {/* Scene 2 Subtitle */}
      <div
        style={{
          ...baseStyle,
          bottom: 110,
          opacity: s2SubOpacity,
          transform: `translateY(${s2SubY}px)`,
          fontSize: 48,
          fontWeight: 400,
          letterSpacing: "0.05em",
          color: "rgba(255, 255, 255, 0.7)",
          textTransform: "none" as const,
        }}
      >
        Record: 122°F (50°C)
      </div>

      {/* ── Scene 3 ── */}

      {/* MIAMI, FLORIDA */}
      <div
        style={{
          ...baseStyle,
          opacity: miamiOpacity,
          transform: `translateY(${miamiY}px)`,
          fontSize: 96,
          color: "white",
        }}
      >
        MIAMI, FLORIDA
      </div>

      {/* HURRICANE ALLEY */}
      <div
        style={{
          ...baseStyle,
          opacity: hurricaneOpacity,
          transform: `translateY(${hurricaneY}px)`,
          fontSize: 112,
          background: "linear-gradient(135deg, #06B6D4, #0891B2, #06B6D4)",
          WebkitBackgroundClip: "text",
          WebkitTextFillColor: "transparent",
          backgroundClip: "text",
        }}
      >
        HURRICANE ALLEY
      </div>

      {/* Scene 3 Subtitle */}
      <div
        style={{
          ...baseStyle,
          bottom: 110,
          opacity: s3SubOpacity,
          transform: `translateY(${s3SubY}px)`,
          fontSize: 48,
          fontWeight: 400,
          letterSpacing: "0.05em",
          color: "rgba(255, 255, 255, 0.7)",
          textTransform: "none" as const,
        }}
      >
        Most hurricane-vulnerable major US city
      </div>

      {/* ── Scene 4 ── */}

      {/* SAN FRANCISCO, CA */}
      <div
        style={{
          ...baseStyle,
          opacity: sfOpacity,
          transform: `translateY(${sfY}px)`,
          fontSize: 96,
          color: "white",
        }}
      >
        SAN FRANCISCO, CA
      </div>

      {/* EARTHQUAKE ZONE */}
      <div
        style={{
          ...baseStyle,
          opacity: quakeOpacity,
          transform: `translateY(${quakeY}px)`,
          fontSize: 112,
          background: "linear-gradient(135deg, #F87171, #EF4444, #F87171)",
          WebkitBackgroundClip: "text",
          WebkitTextFillColor: "transparent",
          backgroundClip: "text",
        }}
      >
        EARTHQUAKE ZONE
      </div>

      {/* Scene 4 Subtitle */}
      <div
        style={{
          ...baseStyle,
          bottom: 110,
          opacity: s4SubOpacity,
          transform: `translateY(${s4SubY}px)`,
          fontSize: 48,
          fontWeight: 400,
          letterSpacing: "0.05em",
          color: "rgba(255, 255, 255, 0.7)",
          textTransform: "none" as const,
        }}
      >
        7.9 magnitude earthquake struck in 1906
      </div>

      {/* ── Scene 5 ── */}

      {/* NEW ORLEANS, LA */}
      <div
        style={{
          ...baseStyle,
          opacity: noOpacity,
          transform: `translateY(${noY}px)`,
          fontSize: 96,
          color: "white",
        }}
      >
        NEW ORLEANS, LA
      </div>

      {/* BELOW SEA LEVEL */}
      <div
        style={{
          ...baseStyle,
          opacity: floodOpacity,
          transform: `translateY(${floodY}px)`,
          fontSize: 112,
          background: "linear-gradient(135deg, #60A5FA, #2563EB, #60A5FA)",
          WebkitBackgroundClip: "text",
          WebkitTextFillColor: "transparent",
          backgroundClip: "text",
        }}
      >
        BELOW SEA LEVEL
      </div>

      {/* Scene 5 Subtitle */}
      <div
        style={{
          ...baseStyle,
          bottom: 110,
          opacity: s5SubOpacity,
          transform: `translateY(${s5SubY}px)`,
          fontSize: 48,
          fontWeight: 400,
          letterSpacing: "0.05em",
          color: "rgba(255, 255, 255, 0.7)",
          textTransform: "none" as const,
        }}
      >
        8 feet below sea level, sinking 1 inch per year
      </div>
    </>
  );
};
