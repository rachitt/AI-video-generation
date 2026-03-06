import { useCurrentFrame } from "remotion";
import { MS_TIMING as T } from "../lib/mississippiTokens";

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

function slideUp(frame: number, start: number, end: number, dist = 40): number {
  if (frame < start) return dist;
  if (frame > end) return 0;
  return dist * (1 - smoothStep((frame - start) / (end - start)));
}

export const MississippiTypography: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <>

      {/* ── Scene 2: Stat counter — counts to 2,320 miles ── */}
      {frame >= T.s2TextIn && frame <= T.s2End && (() => {
        const countDur = 80; // frames to count up
        const elapsed = frame - T.s2TextIn;
        const countProgress = Math.min(1, elapsed / countDur);
        const t = countProgress * countProgress * (3 - 2 * countProgress); // smoothStep
        const value = Math.round(t * 2320);
        const formatted = value.toLocaleString();
        const op = fadeInOut(frame, T.s2TextIn, T.s2TextIn + 15, T.s2TextOut - 15, T.s2TextOut);
        return (
          <div
            style={{
              position: "absolute",
              right: 80,
              top: "42%",
              transform: `translateY(-50%) translateY(${slideUp(frame, T.s2TextIn, T.s2TextIn + 15)}px)`,
              pointerEvents: "none",
              opacity: op,
            }}
          >
            <div style={{ textAlign: "center" }}>
              <div style={{
                fontSize: 90,
                fontFamily: "Inter, system-ui, sans-serif",
                fontWeight: 800,
                color: "#FFFFFF",
                lineHeight: 1,
                letterSpacing: "-0.02em",
                textShadow: "0 0 40px rgba(165, 243, 252, 0.5), 0 0 80px rgba(56, 189, 248, 0.3), 0 4px 15px rgba(0,0,0,0.9)",
              }}>
                {formatted}+
              </div>
              <div style={{
                fontSize: 28,
                fontFamily: "Inter, system-ui, sans-serif",
                fontWeight: 600,
                color: "rgba(255,255,255,0.8)",
                letterSpacing: "0.2em",
                marginTop: 6,
                textShadow: "0 2px 10px rgba(0,0,0,0.8)",
              }}>
                MILES LONG
              </div>
            </div>
          </div>
        );
      })()}

      {/* ── Scene 2: River name reveal — "MISSISSIPPI RIVER" ── */}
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
          flexDirection: "column",
          pointerEvents: "none",
          opacity: fadeInOut(frame, T.s2RevealIn, T.s2RevealIn + 15, T.s2RevealOut - 10, T.s2RevealOut),
          transform: `scale(${1 + 0.08 * (1 - smoothStep(Math.min(1, Math.max(0, (frame - T.s2RevealIn) / 20))))})`,
        }}
      >
        <div style={{
          fontSize: 82,
          fontFamily: "Inter, system-ui, sans-serif",
          fontWeight: 900,
          color: "#FFFFFF",
          textAlign: "center",
          letterSpacing: "0.18em",
          textTransform: "uppercase",
          textShadow: "0 0 50px rgba(103, 232, 249, 0.6), 0 0 100px rgba(56, 189, 248, 0.3), 0 0 160px rgba(30, 64, 175, 0.2), 0 4px 20px rgba(0,0,0,0.9)",
          lineHeight: 1.2,
        }}>
          MISSISSIPPI<br />RIVER
        </div>
      </div>

      {/* ── Scene 3: Rain collection text ── */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 280,
          display: "flex",
          justifyContent: "center",
          pointerEvents: "none",
          opacity: fadeInOut(frame, T.s3TextIn, T.s3TextIn + 15, T.s3TextOut - 15, T.s3TextOut),
          transform: `translateY(${slideUp(frame, T.s3TextIn, T.s3TextIn + 15)}px)`,
        }}
      >
        <div style={{
          fontSize: 64,
          fontFamily: "Inter, system-ui, sans-serif",
          fontWeight: 700,
          color: "#FFFFFF",
          textAlign: "center",
          letterSpacing: "0.03em",
          textShadow: "0 0 30px rgba(0,0,0,0.9), 0 4px 15px rgba(0,0,0,0.8)",
          lineHeight: 1.35,
          padding: "0 50px",
        }}>
          Every drop of rain on<br />
          <span style={{ color: "#60A5FA" }}>nearly half</span> of America<br />
          ends up in this river
        </div>
      </div>

      {/* ── Scene 3: "31 STATES" stat ── */}
      {frame >= T.s3Start + 40 && frame <= T.s3End && (() => {
        const countDur = 50;
        const elapsed = frame - (T.s3Start + 40);
        const t = smoothStep(Math.min(1, elapsed / countDur));
        const value = Math.round(t * 31);
        const op = fadeInOut(frame, T.s3Start + 40, T.s3Start + 55, T.s3TextOut - 15, T.s3TextOut);
        return (
          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              top: 180,
              display: "flex",
              justifyContent: "center",
              pointerEvents: "none",
              opacity: op,
              transform: `translateY(${slideUp(frame, T.s3Start + 40, T.s3Start + 55)}px)`,
            }}
          >
            <div style={{ textAlign: "center" }}>
              <div style={{
                fontSize: 120,
                fontFamily: "Inter, system-ui, sans-serif",
                fontWeight: 800,
                color: "#FFFFFF",
                lineHeight: 1,
                letterSpacing: "-0.02em",
                textShadow: "0 0 40px rgba(96, 165, 250, 0.5), 0 0 80px rgba(59, 130, 246, 0.3), 0 4px 15px rgba(0,0,0,0.9)",
              }}>
                {value}
              </div>
              <div style={{
                fontSize: 38,
                fontFamily: "Inter, system-ui, sans-serif",
                fontWeight: 600,
                color: "rgba(255,255,255,0.8)",
                letterSpacing: "0.2em",
                marginTop: 6,
                textShadow: "0 2px 10px rgba(0,0,0,0.8)",
              }}>
                STATES
              </div>
            </div>
          </div>
        );
      })()}

      {/* ── Scene 6: "92% OF U.S. GRAIN EXPORTS" stat counter — red, pop-out ── */}
      {frame >= T.s6TextIn && frame <= T.s6End && (() => {
        const countDur = 70;
        const elapsed = frame - T.s6TextIn;
        const countProgress = Math.min(1, elapsed / countDur);
        const t = smoothStep(countProgress);
        const value = Math.round(t * 92);
        const op = fadeInOut(frame, T.s6TextIn, T.s6TextIn + 15, T.s6TextOut - 15, T.s6TextOut);
        // Pop-out scale: overshoots to 1.15 then settles to 1.0
        const popIn = Math.min(1, elapsed / 18);
        const popT = smoothStep(popIn);
        const popScale = popIn < 1 ? 1 + 0.2 * Math.sin(popT * Math.PI) : 1.0;
        return (
          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              top: 180,
              display: "flex",
              justifyContent: "center",
              pointerEvents: "none",
              opacity: op,
              transform: `translateY(${slideUp(frame, T.s6TextIn, T.s6TextIn + 15)}px) scale(${popScale})`,
            }}
          >
            <div style={{ textAlign: "center" }}>
              <div style={{
                fontSize: 130,
                fontFamily: "Inter, system-ui, sans-serif",
                fontWeight: 900,
                color: "#FF3B3B",
                lineHeight: 1,
                letterSpacing: "-0.02em",
                textShadow: "0 0 40px rgba(255, 59, 59, 0.6), 0 0 80px rgba(255, 59, 59, 0.35), 0 0 120px rgba(255, 30, 30, 0.2), 0 4px 15px rgba(0,0,0,0.9)",
              }}>
                {value}%
              </div>
              <div style={{
                fontSize: 32,
                fontFamily: "Inter, system-ui, sans-serif",
                fontWeight: 600,
                color: "rgba(255,255,255,0.85)",
                letterSpacing: "0.2em",
                marginTop: 8,
                textShadow: "0 2px 10px rgba(0,0,0,0.8)",
              }}>
                OF U.S. GRAIN EXPORTS
              </div>
            </div>
          </div>
        );
      })()}

      {/* ── Scene 5: "500M+ TONS / YEAR" stat counter ── */}
      {frame >= T.s5TextIn && frame <= T.s5End && (() => {
        const countDur = 70;
        const elapsed = frame - T.s5TextIn;
        const countProgress = Math.min(1, elapsed / countDur);
        const t = smoothStep(countProgress);
        const value = Math.round(t * 500);
        const op = fadeInOut(frame, T.s5TextIn, T.s5TextIn + 15, T.s5TextOut - 15, T.s5TextOut);
        return (
          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              top: 180,
              display: "flex",
              justifyContent: "center",
              pointerEvents: "none",
              opacity: op,
              transform: `translateY(${slideUp(frame, T.s5TextIn, T.s5TextIn + 15)}px)`,
            }}
          >
            <div style={{ textAlign: "center" }}>
              <div style={{
                fontSize: 100,
                fontFamily: "Inter, system-ui, sans-serif",
                fontWeight: 800,
                color: "#FFFFFF",
                lineHeight: 1,
                letterSpacing: "-0.02em",
                textShadow: "0 0 40px rgba(251, 191, 36, 0.5), 0 0 80px rgba(251, 191, 36, 0.3), 0 4px 15px rgba(0,0,0,0.9)",
              }}>
                {value}M+
              </div>
              <div style={{
                fontSize: 32,
                fontFamily: "Inter, system-ui, sans-serif",
                fontWeight: 600,
                color: "rgba(255,255,255,0.8)",
                letterSpacing: "0.2em",
                marginTop: 6,
                textShadow: "0 2px 10px rgba(0,0,0,0.8)",
              }}>
                TONS / YEAR
              </div>
            </div>
          </div>
        );
      })()}


    </>
  );
};
