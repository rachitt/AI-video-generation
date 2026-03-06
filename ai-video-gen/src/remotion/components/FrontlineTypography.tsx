import { useCurrentFrame } from "remotion";
import { FL_TIMING as T } from "../lib/frontlineTokens";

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

export const FrontlineTypography: React.FC = () => {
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

  return (
    <>
      {/* ── Scene 6: Stat counter — "21 MILLION BARRELS/DAY" ── */}
      {frame >= T.s6TankersStart && frame <= T.s6End && (() => {
        const countDur = 60; // frames to count to 21
        const elapsed = frame - T.s6TankersStart;
        const countProgress = Math.min(1, elapsed / countDur);
        const value = Math.min(21, Math.round(countProgress * 21));
        const op = fadeInOut(frame, T.s6TankersStart, T.s6TankersStart + 12, T.s6End - 20, T.s6End);
        return (
          <div
            style={{
              ...baseStyle,
              top: 220,
              opacity: op,
              transform: `translateY(${slideUp(frame, T.s6TankersStart, T.s6TankersStart + 12)}px)`,
            }}
          >
            <div style={{
              fontSize: 140,
              color: "#FBBF24",
              textShadow: "0 0 40px rgba(251, 191, 36, 0.5), 0 2px 10px rgba(0,0,0,0.9)",
              letterSpacing: "0.05em",
              lineHeight: 1,
            }}>
              {value}M
            </div>
            <div style={{
              fontSize: 38,
              color: "rgba(255,255,255,0.8)",
              letterSpacing: "0.2em",
              marginTop: 8,
              textShadow: "0 2px 8px rgba(0,0,0,0.8)",
            }}>
              BARRELS / DAY
            </div>
          </div>
        );
      })()}

      {/* ── Scene 6: Big "STRAIT OF HORMUZ" intro text (before zoom) ── */}
      <div
        style={{
          ...baseStyle,
          top: 0,
          bottom: 0,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          opacity: fadeInOut(frame, T.s6Start + 5, T.s6Start + 15, T.s6Start + 40, T.s6Start + 55),
          transform: `scale(${1 + 0.05 * smoothStep(Math.max(0, Math.min(1, (frame - T.s6Start + 5) / 50)))})`,
        }}
      >
        <div style={{
          fontSize: 82,
          color: "white",
          letterSpacing: "0.18em",
          textShadow: "0 0 60px rgba(255,255,255,0.4), 0 0 120px rgba(255,255,255,0.15), 0 4px 20px rgba(0,0,0,0.9)",
          lineHeight: 1.2,
        }}>
          STRAIT OF<br />HORMUZ
        </div>
      </div>

      {/* ── Scene 7: Big diagonal "DANGER" during zoom-out ── */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          pointerEvents: "none",
          opacity: fadeInOut(frame, T.s7Start + 60, T.s7Start + 75, T.s7Start + 180, T.s7Start + 210),
        }}
      >
        <div style={{
          fontSize: 200,
          fontFamily: "Inter, system-ui, sans-serif",
          fontWeight: 900,
          color: "rgba(34, 211, 238, 0.85)",
          letterSpacing: "0.25em",
          textTransform: "uppercase",
          transform: "rotate(-35deg)",
          textShadow: "0 0 60px rgba(34, 211, 238, 0.7), 0 0 120px rgba(34, 211, 238, 0.4), 0 0 200px rgba(34, 211, 238, 0.2)",
          whiteSpace: "nowrap",
        }}>
          DANGER
        </div>
      </div>
    </>
  );
};
