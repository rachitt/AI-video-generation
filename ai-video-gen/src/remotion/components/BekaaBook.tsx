import { useCurrentFrame } from "remotion";
import { BEKAA_TIMING as T } from "../lib/bekaaTokens";

function smoothStep(t: number): number {
  return t * t * (3 - 2 * t);
}

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

// Ease-out-back: overshoots slightly then settles — feels like a real cover swinging open
function easeOutBack(t: number): number {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
}

// Left page — what happened
const LEFT_LINES = [
  { text: "THE OPERATION", isHeader: true },
  { text: "June 9, 1982 — Bekaa Valley" },
  { text: "First drone + EW strike in history" },
  { text: "Decoys exposed SAM positions" },
  { text: "19 Soviet batteries destroyed" },
  { text: "Zero Israeli aircraft lost" },
];

// Right page — why it matters
const RIGHT_LINES = [
  { text: "THE LEGACY", isHeader: true },
  { text: "Pioneered modern SEAD doctrine" },
  { text: "Proved drones as combat tools" },
  { text: "Exposed Soviet defense flaws" },
  { text: "Reshaped air warfare strategy" },
  { text: "Most decisive air battle since WWII" },
];

const LINE_GAP = 12;
const LINE_FADE_DURATION = 12;

const PAGE_W = 480;
const PAGE_H = 680;
const BOOK_W = PAGE_W * 2;

export const BekaaBook: React.FC = () => {
  const frame = useCurrentFrame();

  // ── Book fade in (1350–1390) ──
  const bookFadeIn = smoothStep(clamp01((frame - T.s5BookFadeIn) / 40));

  // ── Cover flip (1390–1440): ease-out-back for natural swing ──
  const flipRaw = clamp01((frame - T.s5CoverFlipStart) / (T.s5CoverFlipEnd - T.s5CoverFlipStart));
  const flipT = easeOutBack(flipRaw);
  const coverRotateY = -180 * flipT;

  // Dynamic shadow shifts as cover rotates — light comes from the right
  const shadowX = Math.round(4 + 12 * flipRaw);
  const shadowBlur = Math.round(20 + 20 * flipRaw);
  const coverShadow = `inset 0 0 80px rgba(0,0,0,0.5), ${shadowX}px 0 ${shadowBlur}px rgba(0,0,0,${(0.4 - 0.2 * flipRaw).toFixed(2)})`;

  // Subtle scale breath as cover opens (1.0 → 1.03 → 1.0)
  const scaleBreath = 1 + 0.03 * Math.sin(flipRaw * Math.PI);

  // ── Book fade out (1600–1650) ──
  const bookFadeOut = 1 - smoothStep(clamp01((frame - T.s5BookFadeOut) / (T.s5End - T.s5BookFadeOut)));

  const bookOpacity = Math.min(bookFadeIn, bookFadeOut);

  if (bookOpacity <= 0) return null;

  // ── Ink writing: each line staggers by LINE_GAP frames ──
  const getLineOpacity = (lineIndex: number): number => {
    const lineStart = T.s5InkStart + lineIndex * LINE_GAP;
    const progress = clamp01((frame - lineStart) / LINE_FADE_DURATION);
    return smoothStep(progress);
  };

  const getLineTranslateY = (lineIndex: number): number => {
    const lineStart = T.s5InkStart + lineIndex * LINE_GAP;
    const progress = clamp01((frame - lineStart) / LINE_FADE_DURATION);
    return 6 * (1 - smoothStep(progress));
  };

  const pageStyle: React.CSSProperties = {
    width: PAGE_W,
    height: PAGE_H,
    backgroundColor: "#F5E6C8",
    padding: "48px 36px",
    position: "relative",
    overflow: "hidden",
  };

  const vignetteOverlay: React.CSSProperties = {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    pointerEvents: "none",
    boxShadow: "inset 0 0 70px rgba(80, 50, 20, 0.3)",
  };

  const headerStyle: React.CSSProperties = {
    fontFamily: "Georgia, 'Times New Roman', serif",
    fontSize: 34,
    fontWeight: 700,
    color: "#2C1810",
    letterSpacing: "0.15em",
    marginBottom: 4,
    textAlign: "center",
  };

  const underlineStyle = (color: string): React.CSSProperties => ({
    width: 130,
    height: 3,
    backgroundColor: color,
    margin: "0 auto 30px",
    borderRadius: 2,
  });

  const lineStyle: React.CSSProperties = {
    fontFamily: "Georgia, 'Times New Roman', serif",
    fontSize: 21,
    color: "#2C1810",
    lineHeight: 2.4,
    textAlign: "center",
    whiteSpace: "nowrap",
  };

  const renderPage = (
    lines: { text: string; isHeader?: boolean }[],
    globalOffset: number,
    accentColor: string,
  ) =>
    lines.map((line, i) => {
      const idx = globalOffset + i;
      const opacity = getLineOpacity(idx);
      const ty = getLineTranslateY(idx);
      if (line.isHeader) {
        return (
          <div key={i} style={{ opacity, transform: `translateY(${ty}px)` }}>
            <div style={headerStyle}>{line.text}</div>
            <div style={underlineStyle(accentColor)} />
          </div>
        );
      }
      return (
        <div
          key={i}
          style={{ ...lineStyle, opacity, transform: `translateY(${ty}px)` }}
        >
          {line.text}
        </div>
      );
    });

  return (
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
        opacity: bookOpacity,
        pointerEvents: "none",
      }}
    >
      {/* Book container with 3D perspective */}
      <div
        style={{
          perspective: 1400,
          transform: `rotateX(2deg) scale(${scaleBreath})`,
        }}
      >
        <div
          style={{
            position: "relative",
            width: BOOK_W,
            height: PAGE_H,
            transformStyle: "preserve-3d",
          }}
        >
          {/* ── Left page ── */}
          <div style={{ ...pageStyle, position: "absolute", left: 0, top: 0 }}>
            <div style={vignetteOverlay} />
            {renderPage(LEFT_LINES, 0, "#C62828")}
          </div>

          {/* ── Right page ── */}
          <div style={{ ...pageStyle, position: "absolute", left: PAGE_W, top: 0 }}>
            <div style={vignetteOverlay} />
            {renderPage(RIGHT_LINES, LEFT_LINES.length, "#1565C0")}
          </div>

          {/* ── Spine ── */}
          <div
            style={{
              position: "absolute",
              left: PAGE_W - 1,
              top: 0,
              width: 2,
              height: PAGE_H,
              background: "linear-gradient(180deg, #8B7355, #5D4E37, #8B7355)",
              zIndex: 5,
            }}
          />

          {/* ── Front cover (flips open) ── */}
          <div
            style={{
              position: "absolute",
              left: 0,
              top: 0,
              width: BOOK_W,
              height: PAGE_H,
              transformOrigin: "left center",
              transform: `rotateY(${coverRotateY}deg)`,
              backfaceVisibility: "hidden",
              zIndex: 10,
              backgroundColor: "#3E2723",
              borderRadius: "0 6px 6px 0",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              boxShadow: coverShadow,
            }}
          >
            {/* Embossed border */}
            <div
              style={{
                position: "absolute",
                top: 18,
                left: 18,
                right: 18,
                bottom: 18,
                border: "2px solid rgba(212, 175, 55, 0.3)",
                borderRadius: 4,
                pointerEvents: "none",
              }}
            />
            {/* Inner border */}
            <div
              style={{
                position: "absolute",
                top: 28,
                left: 28,
                right: 28,
                bottom: 28,
                border: "1px solid rgba(212, 175, 55, 0.15)",
                borderRadius: 2,
                pointerEvents: "none",
              }}
            />
            {/* Gold embossed title */}
            <div
              style={{
                fontFamily: "Georgia, 'Times New Roman', serif",
                fontSize: 36,
                fontWeight: 700,
                color: "#D4AF37",
                textAlign: "center",
                letterSpacing: "0.12em",
                textShadow:
                  "0 2px 4px rgba(0,0,0,0.6), 0 0 20px rgba(212, 175, 55, 0.2)",
                lineHeight: 1.4,
                padding: "0 80px",
              }}
            >
              OPERATION
              <br />
              MOLE CRICKET 19
            </div>
            {/* Decorative gold line */}
            <div
              style={{
                width: 220,
                height: 2,
                background:
                  "linear-gradient(90deg, transparent, #D4AF37, transparent)",
                marginTop: 28,
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
};
