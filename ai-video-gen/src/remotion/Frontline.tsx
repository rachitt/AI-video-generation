import { AbsoluteFill, useCurrentFrame } from "remotion";
import { geoMercator, geoPath, geoCentroid } from "d3-geo";
import type { FeatureCollection, Geometry } from "geojson";
import { GlowBackgroundVertical } from "./components/GlowBackgroundVertical";
import { WorldMap } from "./components/WorldMap";
import { FrontlineTypography } from "./components/FrontlineTypography";
import { AircraftCarrier } from "./components/AircraftCarrier";
import { OilTanker } from "./components/OilTanker";
import { FL_TIMING as T, FL_GEO, US_BASES } from "./lib/frontlineTokens";
import worldDataRaw from "../data/world.json";

const DIMS = { width: 1080, height: 1920 } as const;

const worldData = worldDataRaw as unknown as FeatureCollection<
  Geometry,
  { name: string }
>;

const projection = geoMercator().fitSize(
  [DIMS.width, DIMS.height],
  worldData,
);
const pathGenerator = geoPath(projection);

// ── Project key positions ──
const iranFeature = worldData.features.find((f) => f.properties.name === "Iran");
const iranCentroid: [number, number] = iranFeature
  ? (geoCentroid(iranFeature) as [number, number])
  : [FL_GEO.iran.lng, FL_GEO.iran.lat];
const iranCenter = projection(iranCentroid) || [0, 0];
const iranPath = iranFeature ? pathGenerator(iranFeature) : null;

const israelFeature = worldData.features.find((f) => f.properties.name === "Israel");
const israelCenter = projection(
  israelFeature
    ? (geoCentroid(israelFeature) as [number, number])
    : [FL_GEO.israel.lng, FL_GEO.israel.lat],
) || [0, 0];

const israelPath = israelFeature ? pathGenerator(israelFeature) : null;

const middleEastCenter = projection([FL_GEO.middleEastCenter.lng, FL_GEO.middleEastCenter.lat]) || [0, 0];

// Project US base positions
const usBasePositions = US_BASES.map((b) => {
  const pos = projection([b.lng, b.lat]) || [0, 0];
  return { x: pos[0], y: pos[1], name: b.name };
});

// US aircraft carriers
const carriers = [
  { lat: 20, lng: 62, name: "USS Abraham Lincoln" },  // Arabian Sea, south of Oman
  { lat: 33, lng: 22, name: "USS Gerald R. Ford" },  // Central Mediterranean, off Libya coast
].map((c) => {
  const pos = projection([c.lng, c.lat]) || [0, 0];
  return { x: pos[0], y: pos[1], name: c.name };
});

// Iranian military target sites (approximate positions within Iran)
const iranTargets = [
  { lat: 35.7, lng: 51.4, name: "Tehran" },
  { lat: 32.7, lng: 51.7, name: "Isfahan" },
  { lat: 30.3, lng: 56.3, name: "Kerman" },
  { lat: 36.3, lng: 59.6, name: "Mashhad" },
].map((t) => {
  const pos = projection([t.lng, t.lat]) || [0, 0];
  return { x: pos[0], y: pos[1], name: t.name };
});

// Iranian military bases (for Scene 3 alert)
const iranBases = [
  { lat: 35.7, lng: 51.4, name: "Tehran" },        // Command HQ
  { lat: 32.7, lng: 51.7, name: "Isfahan" },        // Nuclear facility
  { lat: 27.2, lng: 56.2, name: "Bandar Abbas" },   // Naval base
  { lat: 36.3, lng: 59.6, name: "Mashhad" },        // Air base
  { lat: 29.5, lng: 52.5, name: "Shiraz" },         // Air base
].map((b) => {
  const pos = projection([b.lng, b.lat]) || [0, 0];
  return { x: pos[0], y: pos[1], name: b.name };
});

// Midpoint between Israel and Iran for camera
const israelIranMidX = (israelCenter[0] + iranCenter[0]) / 2;
const israelIranMidY = (israelCenter[1] + iranCenter[1]) / 2;

// Gulf region focus — shifted toward Iran/Gulf, away from Israel
const gulfCenter = projection([49, 25]) || [0, 0]; // centered lower to include Saudi Arabia
const hormuzCenter = projection([FL_GEO.hormuz.lng, FL_GEO.hormuz.lat]) || [0, 0];

// ── Ballistic arc helper: quadratic bezier point ──
// Arcs upward (negative Y in SVG = up) to simulate ballistic trajectory
function ballisticArc(
  sx: number, sy: number, ex: number, ey: number, t: number,
): { x: number; y: number } {
  const dist = Math.hypot(ex - sx, ey - sy);
  const arcHeight = dist * 0.3; // arc height proportional to distance
  const mx = (sx + ex) / 2;
  const my = Math.min(sy, ey) - arcHeight; // control point above midpoint
  const u = 1 - t;
  return {
    x: u * u * sx + 2 * u * t * mx + t * t * ex,
    y: u * u * sy + 2 * u * t * my + t * t * ey,
  };
}

const CX = DIMS.width / 2;
const CY = DIMS.height / 2;

// ── Smooth interpolation helpers ──
function smoothStep(t: number): number {
  return t * t * (3 - 2 * t);
}

function smooth(frame: number, frames: number[], values: number[]): number {
  if (frame <= frames[0]) return values[0];
  if (frame >= frames[frames.length - 1]) return values[values.length - 1];
  for (let i = 0; i < frames.length - 1; i++) {
    if (frame <= frames[i + 1]) {
      const t = (frame - frames[i]) / (frames[i + 1] - frames[i]);
      return values[i] + (values[i + 1] - values[i]) * smoothStep(t);
    }
  }
  return values[values.length - 1];
}

export const Frontline: React.FC = () => {
  const frame = useCurrentFrame();

  // ── Camera ──
  // S1: Zoom into Iran
  // S2: Smooth zoom-out to show full strike theater, then gentle drift toward Iran

  // S3: Zoom back into Iran (alert mode)
  // S4: Phase 1 — wide shot for intercepts, Phase 2 — zoom into Gulf
  const s4Phase2 = T.s4MissileStart + 90; // after intercept pause, camera shifts to Gulf
  const scale = smooth(
    frame,
    [0, 15, T.s1End, T.s2Start+30, T.s2End, T.s3Start+30, T.s3End, T.s4Start+30, s4Phase2, s4Phase2+40, T.s4End, T.s5Start+30, T.s5End-30, T.s6Start+25, T.s6Start+85, T.s6End-30, T.s7Start+30, T.s7Start+100, T.s7Start+200, T.s7End],
    [6, 6,  12,      5,            5.5,     14,            14,      8,             8,        16,          16,      15,           15,         8,            45,             45,         6,             3.5,            1.8,           1.8],
  );

  const focusX = smooth(
    frame,
    [0, 15, T.s1End, T.s2Start+30, T.s2End, T.s3Start+30, T.s3End, T.s4Start+30, s4Phase2, s4Phase2+40, T.s4End, T.s5Start+30, T.s5End-30, T.s6Start+25, T.s6Start+85, T.s6End-30, T.s7Start+30, T.s7Start+100, T.s7Start+200, T.s7End],
    [
      iranCenter[0], iranCenter[0], iranCenter[0],
      israelCenter[0] * 0.35 + iranCenter[0] * 0.65,
      israelCenter[0] * 0.3 + iranCenter[0] * 0.7,
      iranCenter[0],
      iranCenter[0],
      israelIranMidX,
      israelIranMidX,
      gulfCenter[0],
      gulfCenter[0],
      gulfCenter[0],
      gulfCenter[0],
      hormuzCenter[0],
      hormuzCenter[0],
      hormuzCenter[0],
      iranCenter[0],
      iranCenter[0] * 0.7 + CX * 0.3,
      CX,
      CX,
    ],
  );

  const focusY = smooth(
    frame,
    [0, 15, T.s1End, T.s2Start+30, T.s2End, T.s3Start+30, T.s3End, T.s4Start+30, s4Phase2, s4Phase2+40, T.s4End, T.s5Start+30, T.s5End-30, T.s6Start+25, T.s6Start+85, T.s6End-30, T.s7Start+30, T.s7Start+100, T.s7Start+200, T.s7End],
    [
      iranCenter[1], iranCenter[1], iranCenter[1],
      israelCenter[1] * 0.35 + iranCenter[1] * 0.65,
      israelCenter[1] * 0.3 + iranCenter[1] * 0.7,
      iranCenter[1],
      iranCenter[1],
      israelIranMidY,
      israelIranMidY,
      gulfCenter[1],
      gulfCenter[1],
      gulfCenter[1],
      gulfCenter[1],
      hormuzCenter[1],
      hormuzCenter[1],
      hormuzCenter[1],
      iranCenter[1],
      iranCenter[1] * 0.7 + CY * 0.3,
      CY,
      CY,
    ],
  );

  // ── SVG viewBox camera ──
  const vbW = DIMS.width / scale;
  const vbH = DIMS.height / scale;
  const vbX = focusX - vbW / 2;
  const vbY = focusY - vbH / 2;
  const cameraViewBox = `${vbX} ${vbY} ${vbW} ${vbH}`;

  const renderScale = Math.min(1, 3 / scale);

  // ── Scene 1: Iran flash red ──
  const iranFlashActive = frame >= T.s1IranFlash && frame <= T.s1End;
  // Pulsing alarm effect: rapid flash between bright and dim
  const iranFlashOpacity = iranFlashActive
    ? 0.3 + 0.35 * Math.sin(frame * 0.5)
    : 0;
  const iranStrokeOpacity = iranFlashActive
    ? 0.6 + 0.4 * Math.sin(frame * 0.5)
    : 0;

  return (
    <AbsoluteFill>
      <GlowBackgroundVertical />

      <div
        style={{
          position: "absolute",
          width: DIMS.width,
          height: DIMS.height,
        }}
      >
        {/* Base world map */}
        <WorldMap
          worldData={worldData}
          cameraViewBox={cameraViewBox}
          width={DIMS.width}
          height={DIMS.height}
        />

        {/* Scene 1: Iran flashing red */}
        {iranFlashOpacity > 0 && iranPath && (
          <svg
            width={DIMS.width}
            height={DIMS.height}
            viewBox={cameraViewBox}
            style={{ position: "absolute", top: 0, left: 0 }}
          >
            <defs>
              <filter id="iran-glow">
                <feGaussianBlur stdDeviation={6 / scale} result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>
            {/* Red fill pulse */}
            <path
              d={iranPath}
              fill={`rgba(239, 68, 68, ${iranFlashOpacity.toFixed(3)})`}
              stroke={`rgba(248, 113, 113, ${iranStrokeOpacity.toFixed(3)})`}
              strokeWidth={1.5 / scale}
              filter="url(#iran-glow)"
              strokeLinejoin="round"
            />
          </svg>
        )}

        {/* Scene 1: Iran label */}
        {iranFlashActive && (() => {
          const labelX = ((iranCenter[0] - vbX) / vbW) * DIMS.width;
          const labelY = ((iranCenter[1] - vbY) / vbH) * DIMS.height;
          const labelOpacity = smooth(frame, [T.s1IranFlash, T.s1IranFlash + 10, T.s1TextOut - 10, T.s1TextOut], [0, 1, 1, 0]);
          return (
            <div
              style={{
                position: "absolute",
                left: labelX,
                top: labelY,
                transform: "translate(-50%, -50%)",
                opacity: labelOpacity,
                pointerEvents: "none",
                textAlign: "center",
              }}
            >
              <div
                style={{
                  fontSize: 56,
                  fontWeight: 700,
                  fontFamily: "Inter, system-ui, sans-serif",
                  letterSpacing: "0.35em",
                  color: "white",
                  textShadow: "0 0 30px rgba(239, 68, 68, 0.6), 0 2px 8px rgba(0,0,0,0.8)",
                }}
              >
                IRAN
              </div>
              <div
                style={{
                  width: 60 * labelOpacity,
                  height: 3,
                  margin: "8px auto 0",
                  background: "linear-gradient(90deg, transparent, #EF4444, transparent)",
                  borderRadius: 2,
                }}
              />
            </div>
          );
        })()}

        {/* Scene 2: Israel highlight */}
        {frame >= T.s2Start && frame <= T.s2End && israelPath && (() => {
          const hlOpacity = smooth(frame, [T.s2Start, T.s2Start + 15, T.s2End - 15, T.s2End], [0, 1, 1, 0]);
          return (
            <svg
              width={DIMS.width} height={DIMS.height}
              viewBox={cameraViewBox}
              style={{ position: "absolute", top: 0, left: 0 }}
            >
              <defs>
                <filter id="israel-glow-fl">
                  <feGaussianBlur stdDeviation={4 / scale} result="blur" />
                  <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
                </filter>
              </defs>
              <path
                d={israelPath}
                fill={`rgba(59, 130, 246, ${(0.3 * hlOpacity).toFixed(3)})`}
                stroke={`rgba(96, 165, 250, ${(0.9 * hlOpacity).toFixed(3)})`}
                strokeWidth={1.2 / scale}
                filter="url(#israel-glow-fl)"
              />
            </svg>
          );
        })()}

        {/* Scene 2: Israel label */}
        {frame >= T.s2Start && frame <= T.s2End && (() => {
          const labelX = ((israelCenter[0] - vbX) / vbW) * DIMS.width;
          const labelY = ((israelCenter[1] - vbY) / vbH) * DIMS.height;
          const labelOpacity = smooth(frame, [T.s2Start + 10, T.s2Start + 20, T.s2End - 15, T.s2End], [0, 1, 1, 0]);
          return (
            <div style={{
              position: "absolute", left: labelX, top: labelY + 40,
              transform: "translate(-50%, -50%)", opacity: labelOpacity,
              pointerEvents: "none", textAlign: "center",
            }}>
              <div style={{
                fontSize: 42, fontWeight: 700, fontFamily: "Inter, system-ui, sans-serif",
                letterSpacing: "0.3em", color: "white",
                textShadow: "0 0 25px rgba(59, 130, 246, 0.5), 0 2px 6px rgba(0,0,0,0.8)",
              }}>ISRAEL</div>
              <div style={{
                width: 50 * labelOpacity, height: 3, margin: "6px auto 0",
                background: "linear-gradient(90deg, transparent, #3B82F6, transparent)", borderRadius: 2,
              }} />
            </div>
          );
        })()}

        {/* Scene 2: Iran still highlighted (dimmer, steady) */}
        {frame >= T.s2Start && frame <= T.s2End && iranPath && (() => {
          const hlOpacity = smooth(frame, [T.s2Start, T.s2Start + 10, T.s2End - 10, T.s2End], [0, 0.4, 0.4, 0]);
          return (
            <svg
              width={DIMS.width} height={DIMS.height}
              viewBox={cameraViewBox}
              style={{ position: "absolute", top: 0, left: 0 }}
            >
              <path
                d={iranPath}
                fill={`rgba(239, 68, 68, ${(hlOpacity * 0.5).toFixed(3)})`}
                stroke={`rgba(248, 113, 113, ${(hlOpacity * 0.8).toFixed(3)})`}
                strokeWidth={1 / scale}
                strokeLinejoin="round"
              />
            </svg>
          );
        })()}

        {/* Main SVG layer for animated elements */}
        <svg
          width={DIMS.width}
          height={DIMS.height}
          viewBox={cameraViewBox}
          style={{ position: "absolute", top: 0, left: 0 }}
        >
          {/* Scene 2: Ballistic missile strikes from Israel, carriers, US bases → Iran */}
          {frame >= T.s2ArrowsStart && frame <= T.s2End && (() => {
            const elements: React.ReactNode[] = [];
            const sceneFade = smooth(frame, [T.s2ArrowsStart, T.s2ArrowsStart + 10, T.s2End - 15, T.s2End], [0, 1, 1, 0]);

            // Strike sources: Israel, Ford carrier, Lincoln carrier, Qatar base, UAE base
            const strikeSources = [
              { x: israelCenter[0], y: israelCenter[1], delay: 0, label: "" },
              { x: carriers[1].x, y: carriers[1].y, delay: 10, label: "" },   // Ford
              { x: carriers[0].x, y: carriers[0].y, delay: 25, label: "" },   // Lincoln
              { x: usBasePositions[0].x, y: usBasePositions[0].y, delay: 40, label: "" }, // Qatar
              { x: usBasePositions[2].x, y: usBasePositions[2].y, delay: 55, label: "" }, // UAE
            ];

            // ── Aircraft Carriers ──
            carriers.forEach((c, ci) => {
              const carrierFade = smooth(frame, [T.s2Start + 5, T.s2Start + 15, T.s2End - 15, T.s2End], [0, 1, 1, 0]);
              elements.push(
                <AircraftCarrier
                  key={`carrier-${ci}`}
                  x={c.x} y={c.y}
                  scale={scale}
                  rotation={ci === 0 ? -25 : -35}
                  opacity={carrierFade}
                  id={ci === 0 ? "lincoln" : "ford"}
                />,
              );
            });

            // ── US base markers ──
            [usBasePositions[0], usBasePositions[2]].forEach((b, i) => {
              elements.push(
                <g key={`base-${i}`} opacity={sceneFade}>
                  <circle cx={b.x} cy={b.y} r={1.8 / scale} fill="#60A5FA" opacity={0.8} />
                  <circle cx={b.x} cy={b.y} r={3.5 / scale}
                    fill="none" stroke="#60A5FA" strokeWidth={0.4 / scale} opacity={0.3} />
                </g>,
              );
            });

            // ── Ballistic arc missiles ──
            const FLIGHT_DURATION = 80; // frames per missile (slow dramatic arcs)
            const TRAIL_STEPS = 28;     // smoother trail
            const u = 1 / scale;        // base unit

            strikeSources.forEach((src, si) => {
              // Each source fires at 2 targets (not all 4) to reduce clutter
              const targetIdxs = [si % 4, (si + 2) % 4];
              targetIdxs.forEach((ti, tii) => {
                const tgt = iranTargets[ti];
                const launchFrame = T.s2ArrowsStart + src.delay + tii * 20;
                if (frame < launchFrame) return;
                const elapsed = frame - launchFrame;
                const progress = Math.min(1, elapsed / FLIGHT_DURATION);

                // Arc trajectory — current warhead position
                const head = ballisticArc(src.x, src.y, tgt.x, tgt.y, progress);
                const trailFade = progress > 0.88 ? (1 - progress) / 0.12 : 1;

                // ── Smoke trail: series of fading circles along the arc ──
                const SMOKE_COUNT = 20;
                const smokeStart = Math.max(0, progress - 0.5);
                for (let si2 = 0; si2 < SMOKE_COUNT; si2++) {
                  const st = smokeStart + (progress - smokeStart) * (si2 / SMOKE_COUNT);
                  const sp = ballisticArc(src.x, src.y, tgt.x, tgt.y, st);
                  const age = (progress - st) / 0.5; // 0=fresh, 1=old
                  const smokeR = (1.5 + age * 4) * u;
                  const smokeOp = Math.max(0, 0.35 * (1 - age * age));
                  elements.push(
                    <circle key={`smoke-${si}-${ti}-${si2}`}
                      cx={sp.x} cy={sp.y} r={smokeR}
                      fill="#94A3B8" opacity={sceneFade * trailFade * smokeOp} />,
                  );
                }

                // ── Bright engine exhaust trail (recent path) ──
                const trailPoints: string[] = [];
                const trailBegin = Math.max(0, progress - 0.2);
                for (let s2 = 0; s2 <= TRAIL_STEPS; s2++) {
                  const tt = trailBegin + (progress - trailBegin) * (s2 / TRAIL_STEPS);
                  const pt = ballisticArc(src.x, src.y, tgt.x, tgt.y, tt);
                  trailPoints.push(`${s2 === 0 ? "M" : "L"}${pt.x.toFixed(2)},${pt.y.toFixed(2)}`);
                }
                const trailPath = trailPoints.join(" ");

                const gradId = `missile-grad-${si}-${ti}`;
                const glowId = `missile-glow-${si}-${ti}`;

                elements.push(
                  <g key={`missile-${si}-${ti}`} opacity={sceneFade * trailFade}>
                    <defs>
                      <linearGradient id={gradId} gradientUnits="userSpaceOnUse"
                        x1={ballisticArc(src.x, src.y, tgt.x, tgt.y, trailBegin).x.toString()}
                        y1={ballisticArc(src.x, src.y, tgt.x, tgt.y, trailBegin).y.toString()}
                        x2={head.x.toString()} y2={head.y.toString()}>
                        <stop offset="0%" stopColor="#F97316" stopOpacity="0" />
                        <stop offset="50%" stopColor="#F97316" stopOpacity="0.6" />
                        <stop offset="100%" stopColor="#FDE047" stopOpacity="1" />
                      </linearGradient>
                      <filter id={glowId}>
                        <feGaussianBlur stdDeviation={3 * u} result="blur" />
                        <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
                      </filter>
                    </defs>
                    {/* Wide outer glow trail */}
                    <path d={trailPath} fill="none"
                      stroke="#F97316" strokeWidth={6 * u} opacity={0.15}
                      strokeLinecap="round" />
                    {/* Medium exhaust trail */}
                    <path d={trailPath} fill="none"
                      stroke={`url(#${gradId})`} strokeWidth={3 * u}
                      strokeLinecap="round" />
                    {/* Hot core trail */}
                    <path d={trailPath} fill="none"
                      stroke="#FDE047" strokeWidth={1.2 * u} opacity={0.8}
                      strokeLinecap="round" />

                    {/* Warhead outer glow */}
                    <circle cx={head.x} cy={head.y} r={8 * u}
                      fill="#F97316" opacity={0.15} filter={`url(#${glowId})`} />
                    {/* Warhead fire ring */}
                    <circle cx={head.x} cy={head.y} r={4 * u}
                      fill="#F97316" opacity={0.5} />
                    {/* Warhead bright core */}
                    <circle cx={head.x} cy={head.y} r={2 * u}
                      fill="#FDE047" opacity={0.95} />
                    {/* Warhead hot center */}
                    <circle cx={head.x} cy={head.y} r={0.8 * u}
                      fill="white" opacity={1} />
                  </g>,
                );

                // ── Impact explosion at target ──
                if (progress >= 0.9) {
                  const impactElapsed = elapsed - FLIGHT_DURATION * 0.9;
                  const impactFade = Math.max(0, 1 - impactElapsed / 25);
                  const impactR = (4 + impactElapsed * 0.8) * u;
                  const ringR = (8 + impactElapsed * 1.5) * u;
                  elements.push(
                    <g key={`impact-${si}-${ti}`} opacity={sceneFade * impactFade}>
                      {/* Expanding shockwave ring */}
                      <circle cx={tgt.x} cy={tgt.y} r={ringR * 2}
                        fill="none" stroke="#FDE047" strokeWidth={1 * u}
                        opacity={0.2 * impactFade} />
                      {/* Outer fire */}
                      <circle cx={tgt.x} cy={tgt.y} r={ringR}
                        fill="none" stroke="#F97316" strokeWidth={1.5 * u}
                        opacity={0.4 * impactFade} />
                      {/* Fire ball */}
                      <circle cx={tgt.x} cy={tgt.y} r={impactR}
                        fill="#F97316" opacity={0.7} />
                      {/* Hot core */}
                      <circle cx={tgt.x} cy={tgt.y} r={impactR * 0.5}
                        fill="#FDE047" opacity={0.9} />
                      {/* White flash center */}
                      <circle cx={tgt.x} cy={tgt.y} r={impactR * 0.2}
                        fill="white" opacity={impactFade} />
                    </g>,
                  );
                }
              });
            });

            // ── Iran target cities (staggered reveal) ──
            iranTargets.forEach((tgt, ti) => {
              // Each city appears 25 frames apart, starting after first missiles land
              const cityRevealFrame = T.s2ArrowsStart + 80 + ti * 25;
              if (frame < cityRevealFrame) return;

              const cityElapsed = frame - cityRevealFrame;
              const cityFadeIn = Math.min(1, cityElapsed / 12); // fade in over 12 frames
              const cityFadeOut = smooth(frame, [T.s2End - 20, T.s2End], [1, 0]);
              const cityOp = sceneFade * cityFadeIn * cityFadeOut;

              const cs = 5 / scale; // city marker scale
              const r = 4 * cs;

              elements.push(
                <g key={`tgt-${ti}`} opacity={cityOp}>
                  {/* Outer pulsing ring */}
                  <circle cx={tgt.x} cy={tgt.y} r={r}
                    fill="none" stroke="#EF4444" strokeWidth={0.8 * cs} opacity={0.5} />
                  {/* Inner ring */}
                  <circle cx={tgt.x} cy={tgt.y} r={r * 0.5}
                    fill="none" stroke="#EF4444" strokeWidth={0.5 * cs} opacity={0.7} />
                  {/* Crosshair lines */}
                  <line x1={tgt.x - r * 1.3} y1={tgt.y} x2={tgt.x - r * 0.6} y2={tgt.y}
                    stroke="#EF4444" strokeWidth={0.5 * cs} opacity={0.6} />
                  <line x1={tgt.x + r * 0.6} y1={tgt.y} x2={tgt.x + r * 1.3} y2={tgt.y}
                    stroke="#EF4444" strokeWidth={0.5 * cs} opacity={0.6} />
                  <line x1={tgt.x} y1={tgt.y - r * 1.3} x2={tgt.x} y2={tgt.y - r * 0.6}
                    stroke="#EF4444" strokeWidth={0.5 * cs} opacity={0.6} />
                  <line x1={tgt.x} y1={tgt.y + r * 0.6} x2={tgt.x} y2={tgt.y + r * 1.3}
                    stroke="#EF4444" strokeWidth={0.5 * cs} opacity={0.6} />
                  {/* Center dot */}
                  <circle cx={tgt.x} cy={tgt.y} r={1.2 * cs}
                    fill="#EF4444" opacity={0.8} />
                  {/* City name label */}
                  <text x={tgt.x + r * 1.5} y={tgt.y + 1 * cs}
                    fill="white" fontSize={3.5 * cs} fontFamily="Inter, sans-serif"
                    fontWeight={700} opacity={0.9}
                    stroke="rgba(0,0,0,0.7)" strokeWidth={0.5 * cs} paintOrder="stroke">
                    {tgt.name.toUpperCase()}
                  </text>
                </g>,
              );
            });

            return <>{elements}</>;
          })()}

          {/* ── Scene 3: Iran Responds — alert flash + radar + bases ── */}
          {frame >= T.s3Start && frame <= T.s3End && (() => {
            const els: React.ReactNode[] = [];
            const s3Fade = smooth(frame, [T.s3Start, T.s3Start + 15, T.s3End - 15, T.s3End], [0, 1, 1, 0]);
            const u3 = 1 / scale;

            // ── Iran subtle red alert ──
            if (iranPath) {
              els.push(
                <path key="iran-alert" d={iranPath}
                  fill={`rgba(34, 197, 94, ${(0.45 * s3Fade).toFixed(3)})`}
                  stroke="none" />,
              );
            }

            // ── Radar sweep ──
            if (frame >= T.s3RadarStart) {
              const radarElapsed = frame - T.s3RadarStart;
              const radarAngle = radarElapsed * 3; // faster rotation
              const radarFade = smooth(frame, [T.s3RadarStart, T.s3RadarStart + 10, T.s3End - 20, T.s3End], [0, 1, 1, 0]);
              const radarLen = 280 * u3;
              const cx0 = iranCenter[0];
              const cy0 = iranCenter[1];
              const rad = (a: number) => (a * Math.PI) / 180;

              // Fixed concentric range rings (static, thin, military style)
              const rangeRings = [55, 110, 165, 220, 270];
              rangeRings.forEach((rr, ri) => {
                els.push(
                  <circle key={`range-ring-${ri}`}
                    cx={cx0} cy={cy0} r={rr * u3}
                    fill="none" stroke="#FBBF24" strokeWidth={0.4 * u3}
                    opacity={radarFade * 0.25}
                    strokeDasharray={`${2 * u3} ${4 * u3}`} />,
                );
              });

              // Cross-hair grid lines (4 cardinal directions)
              for (let gi = 0; gi < 4; gi++) {
                const ga = gi * 90;
                const gx = cx0 + Math.cos(rad(ga)) * radarLen;
                const gy = cy0 + Math.sin(rad(ga)) * radarLen;
                els.push(
                  <line key={`grid-${gi}`}
                    x1={cx0} y1={cy0} x2={gx} y2={gy}
                    stroke="#FBBF24" strokeWidth={0.3 * u3}
                    opacity={radarFade * 0.15}
                    strokeDasharray={`${1.5 * u3} ${3 * u3}`} />,
                );
              }

              // Sweep trail wedge (smooth gradient, 60 degrees)
              const trailSteps = 16;
              for (let ti2 = 0; ti2 < trailSteps; ti2++) {
                const a1 = radarAngle - (ti2 + 1) * 3.75;
                const a2 = radarAngle - ti2 * 3.75;
                const x1 = cx0 + Math.cos(rad(a2)) * radarLen;
                const y1 = cy0 + Math.sin(rad(a2)) * radarLen;
                const x2 = cx0 + Math.cos(rad(a1)) * radarLen;
                const y2 = cy0 + Math.sin(rad(a1)) * radarLen;
                const tOp = 0.35 * Math.pow(1 - ti2 / trailSteps, 2);
                els.push(
                  <path key={`radar-trail-${ti2}`}
                    d={`M${cx0},${cy0} L${x1},${y1} A${radarLen},${radarLen} 0 0,0 ${x2},${y2} Z`}
                    fill={`rgba(251, 191, 36, ${tOp})`} opacity={radarFade} />,
                );
              }

              // Sweep line (bright amber)
              const sweepX = cx0 + Math.cos(rad(radarAngle)) * radarLen;
              const sweepY = cy0 + Math.sin(rad(radarAngle)) * radarLen;
              // Glow
              els.push(
                <line key="radar-sweep-glow"
                  x1={cx0} y1={cy0} x2={sweepX} y2={sweepY}
                  stroke="#FBBF24" strokeWidth={7 * u3}
                  opacity={radarFade * 0.4} strokeLinecap="round" />,
              );
              // Core line
              els.push(
                <line key="radar-sweep"
                  x1={cx0} y1={cy0} x2={sweepX} y2={sweepY}
                  stroke="#FDE68A" strokeWidth={1.8 * u3}
                  opacity={radarFade} strokeLinecap="round" />,
              );

              // Blip pings — when sweep passes a base, flash a bright dot
              iranBases.forEach((base, bi) => {
                const baseAngle = (Math.atan2(base.y - cy0, base.x - cx0) * 180) / Math.PI;
                const angleDiff = ((radarAngle - baseAngle) % 360 + 360) % 360;
                if (angleDiff < 30) {
                  const blipOp = Math.pow(1 - angleDiff / 30, 2);
                  els.push(
                    <circle key={`blip-${bi}`}
                      cx={base.x} cy={base.y} r={2.5 * u3}
                      fill="#FDE68A" opacity={radarFade * blipOp * 0.8} />,
                  );
                }
              });

              // Center dot with ring
              els.push(
                <circle key="radar-center-ring"
                  cx={cx0} cy={cy0} r={4 * u3}
                  fill="none" stroke="#FBBF24" strokeWidth={0.5 * u3}
                  opacity={radarFade * 0.5} />,
              );
              els.push(
                <circle key="radar-center"
                  cx={cx0} cy={cy0} r={1.5 * u3}
                  fill="#FDE68A" opacity={radarFade * 0.9} />,
              );
            }

            // ── Iranian military bases — sharp targeting brackets ──
            if (frame >= T.s3AlertStart) {
              const bs = 14 / scale;
              iranBases.forEach((base, bi) => {
                const baseReveal = T.s3AlertStart + bi * 12;
                if (frame < baseReveal) return;
                const baseElapsed = frame - baseReveal;
                const baseFadeIn = Math.min(1, baseElapsed / 10);
                const baseFadeOut = smooth(frame, [T.s3End - 20, T.s3End], [1, 0]);
                const baseOp = s3Fade * baseFadeIn * baseFadeOut;
                const bx = base.x;
                const by = base.y;
                const s = 2.2 * bs; // bracket size
                const w = 0.35 * bs; // line width
                const cornerLen = 0.6 * s; // bracket corner length

                els.push(
                  <g key={`ibase-${bi}`} opacity={baseOp}>
                    {/* Targeting brackets (4 corners) */}
                    {/* Top-left */}
                    <path d={`M${bx - s},${by - s + cornerLen} L${bx - s},${by - s} L${bx - s + cornerLen},${by - s}`}
                      fill="none" stroke="#EF4444" strokeWidth={w} strokeLinecap="square" />
                    {/* Top-right */}
                    <path d={`M${bx + s - cornerLen},${by - s} L${bx + s},${by - s} L${bx + s},${by - s + cornerLen}`}
                      fill="none" stroke="#EF4444" strokeWidth={w} strokeLinecap="square" />
                    {/* Bottom-right */}
                    <path d={`M${bx + s},${by + s - cornerLen} L${bx + s},${by + s} L${bx + s - cornerLen},${by + s}`}
                      fill="none" stroke="#EF4444" strokeWidth={w} strokeLinecap="square" />
                    {/* Bottom-left */}
                    <path d={`M${bx - s + cornerLen},${by + s} L${bx - s},${by + s} L${bx - s},${by + s - cornerLen}`}
                      fill="none" stroke="#EF4444" strokeWidth={w} strokeLinecap="square" />

                    {/* Thin crosshair */}
                    <line x1={bx - s * 0.4} y1={by} x2={bx + s * 0.4} y2={by}
                      stroke="#EF4444" strokeWidth={w * 0.6} opacity={0.7} />
                    <line x1={bx} y1={by - s * 0.4} x2={bx} y2={by + s * 0.4}
                      stroke="#EF4444" strokeWidth={w * 0.6} opacity={0.7} />

                    {/* Sharp center diamond */}
                    <path d={`M${bx},${by - 0.6 * bs} L${bx + 0.6 * bs},${by} L${bx},${by + 0.6 * bs} L${bx - 0.6 * bs},${by} Z`}
                      fill="#EF4444" opacity={0.85} />

                    {/* Base name — sharp, bold */}
                    <text x={bx + s + 1.2 * bs} y={by + 0.6 * bs}
                      fill="white" fontSize={2.5 * bs} fontFamily="Inter, sans-serif"
                      fontWeight={700} letterSpacing="0.08em" opacity={0.9}
                      stroke="rgba(0,0,0,0.7)" strokeWidth={0.4 * bs} paintOrder="stroke">
                      {base.name.toUpperCase()}
                    </text>
                  </g>,
                );
              });
            }

            return <>{els}</>;
          })()}

          {/* ── Scene 4: Iran Retaliation — Phase 1: Israel intercepts, Phase 2: Gulf impacts ── */}
          {frame >= T.s4Start && frame <= T.s4End && (() => {
            const els4: React.ReactNode[] = [];
            const s4Fade = smooth(frame, [T.s4Start, T.s4Start + 15, T.s4End - 15, T.s4End], [0, 1, 1, 0]);
            const u4 = 1 / scale;
            const TRAIL_STEPS = 24;

            // Iran stays bright green
            if (iranPath) {
              els4.push(
                <path key="s4-iran" d={iranPath}
                  fill={`rgba(34, 197, 94, ${(0.45 * s4Fade).toFixed(3)})`}
                  stroke="none" />,
              );
            }
            // Israel — bright blue highlight
            if (israelPath) {
              els4.push(
                <path key="s4-israel" d={israelPath}
                  fill={`rgba(59, 130, 246, ${(0.55 * s4Fade).toFixed(3)})`}
                  stroke={`rgba(147, 197, 253, ${(0.9 * s4Fade).toFixed(3)})`}
                  strokeWidth={1.2 * u4} />,
              );
            }

            // Helper: render a BIG, BRIGHT missile with smoke + exhaust + warhead
            const mu = 4 / scale; // missile unit — 4x bigger than base u4
            const renderMissile = (
              key: string, sx: number, sy: number, ex: number, ey: number,
              progress: number, fade: number, color: string,
            ) => {
              const head = ballisticArc(sx, sy, ex, ey, progress);
              const trailFade = progress > 0.88 ? (1 - progress) / 0.12 : 1;
              const nodes: React.ReactNode[] = [];

              // Thick smoke trail
              const smokeStart = Math.max(0, progress - 0.5);
              for (let sk = 0; sk < 25; sk++) {
                const st = smokeStart + (progress - smokeStart) * (sk / 25);
                const sp = ballisticArc(sx, sy, ex, ey, st);
                const age = (progress - st) / 0.5;
                const smokeR = (2 + age * 8) * mu;
                const smokeOp = Math.max(0, 0.25 * (1 - age * age));
                nodes.push(
                  <circle key={`${key}-smoke-${sk}`}
                    cx={sp.x} cy={sp.y} r={smokeR}
                    fill="#475569" opacity={fade * trailFade * smokeOp} />,
                );
              }

              // Engine exhaust trail (long, bright)
              const trailPoints: string[] = [];
              const trailBegin = Math.max(0, progress - 0.25);
              for (let s2 = 0; s2 <= TRAIL_STEPS; s2++) {
                const tt = trailBegin + (progress - trailBegin) * (s2 / TRAIL_STEPS);
                const pt = ballisticArc(sx, sy, ex, ey, tt);
                trailPoints.push(`${s2 === 0 ? "M" : "L"}${pt.x.toFixed(2)},${pt.y.toFixed(2)}`);
              }
              const trailPath = trailPoints.join(" ");

              nodes.push(
                <g key={`${key}-trail`} opacity={fade * trailFade}>
                  {/* Massive outer glow */}
                  <path d={trailPath} fill="none"
                    stroke={color} strokeWidth={12 * mu} opacity={0.15}
                    strokeLinecap="round" />
                  {/* Bright mid trail */}
                  <path d={trailPath} fill="none"
                    stroke={color} strokeWidth={5 * mu} opacity={0.55}
                    strokeLinecap="round" />
                  {/* Hot core */}
                  <path d={trailPath} fill="none"
                    stroke="#FDE047" strokeWidth={2 * mu} opacity={0.8}
                    strokeLinecap="round" />
                  {/* White-hot inner core */}
                  <path d={trailPath} fill="none"
                    stroke="white" strokeWidth={0.6 * mu} opacity={0.5}
                    strokeLinecap="round" />

                  {/* Warhead — massive and unmissable */}
                  <circle cx={head.x} cy={head.y} r={16 * mu}
                    fill={color} opacity={0.08} />
                  <circle cx={head.x} cy={head.y} r={10 * mu}
                    fill={color} opacity={0.2} />
                  <circle cx={head.x} cy={head.y} r={5 * mu}
                    fill={color} opacity={0.55} />
                  <circle cx={head.x} cy={head.y} r={2.5 * mu}
                    fill="#FDE047" opacity={0.95} />
                  <circle cx={head.x} cy={head.y} r={1 * mu}
                    fill="white" />
                </g>,
              );

              return { nodes, head };
            };

            // ════════════════════════════════════════════
            // PHASE 1: Iran fires at Israel → Israel intercepts midway
            // Frames 650–740 (missiles), intercepts launch ~680
            // ════════════════════════════════════════════
            const P1_FLIGHT = 80; // frames for Iran→Israel missiles
            const israelMissiles = [
              { src: iranBases[0], delay: 0 },   // Tehran
              { src: iranBases[1], delay: 10 },   // Isfahan
              { src: iranBases[4], delay: 20 },   // Shiraz
            ];

            israelMissiles.forEach((m, mi) => {
              const launchFrame = T.s4MissileStart + m.delay;
              if (frame < launchFrame) return;
              const elapsed = frame - launchFrame;
              const rawProgress = Math.min(1, elapsed / P1_FLIGHT);

              // Intercept happens at ~55% of path — cap incoming missile there
              const interceptTime = P1_FLIGHT * 0.3 + P1_FLIGHT * 0.35; // when intercept completes
              const intercepted = elapsed >= interceptTime;
              const progress = intercepted ? 0.55 : Math.min(rawProgress, 0.55);
              const missileFade = intercepted
                ? Math.max(0, 1 - (elapsed - interceptTime) / 10) // fade out over 10 frames
                : 1;

              // Incoming red missile from Iran (stops + fades at intercept)
              const { nodes, head: inHead } = renderMissile(
                `p1-${mi}`, m.src.x, m.src.y, israelCenter[0], israelCenter[1],
                progress, s4Fade * missileFade, "#EF4444",
              );
              els4.push(...nodes);

              // ── Soft intercept — blue glow rises from Israel, meets missile, gentle puff ──
              const intLaunchFrame = launchFrame + P1_FLIGHT * 0.3;
              if (frame >= intLaunchFrame) {
                const intElapsed = frame - intLaunchFrame;
                const intDur = P1_FLIGHT * 0.35;
                const intProgress = Math.min(1, intElapsed / intDur);

                // Meet point at ~55% of incoming path
                const meetPoint = ballisticArc(
                  m.src.x, m.src.y, israelCenter[0], israelCenter[1], 0.55,
                );

                // Intercept trail
                const intTrailPts: string[] = [];
                const intTrailBegin = Math.max(0, intProgress - 0.3);
                for (let it = 0; it <= 18; it++) {
                  const tt = intTrailBegin + (intProgress - intTrailBegin) * (it / 18);
                  const pt = ballisticArc(
                    israelCenter[0], israelCenter[1] - 3 * u4,
                    meetPoint.x, meetPoint.y, tt,
                  );
                  intTrailPts.push(`${it === 0 ? "M" : "L"}${pt.x.toFixed(2)},${pt.y.toFixed(2)}`);
                }
                const intPath = intTrailPts.join(" ");
                const intHead = ballisticArc(
                  israelCenter[0], israelCenter[1] - 3 * u4,
                  meetPoint.x, meetPoint.y, intProgress,
                );
                const intFade = intProgress >= 0.95 ? Math.max(0, (1 - intProgress) / 0.05) : 1;

                els4.push(
                  <g key={`int-${mi}`} opacity={s4Fade * intFade}>
                    {/* Soft blue glow trail */}
                    <path d={intPath} fill="none"
                      stroke="#60A5FA" strokeWidth={6 * mu} opacity={0.1}
                      strokeLinecap="round" />
                    {/* Blue trail */}
                    <path d={intPath} fill="none"
                      stroke="#93C5FD" strokeWidth={2.5 * mu} opacity={0.4}
                      strokeLinecap="round" />
                    {/* Bright core */}
                    <path d={intPath} fill="none"
                      stroke="white" strokeWidth={0.8 * mu} opacity={0.35}
                      strokeLinecap="round" />
                    {/* Small blue warhead */}
                    <circle cx={intHead.x} cy={intHead.y} r={5 * mu}
                      fill="#60A5FA" opacity={0.12} />
                    <circle cx={intHead.x} cy={intHead.y} r={2.5 * mu}
                      fill="#93C5FD" opacity={0.5} />
                    <circle cx={intHead.x} cy={intHead.y} r={1 * mu}
                      fill="white" opacity={0.7} />
                  </g>,
                );

                // ── Soft intercept puff (gentle fade, no hard explosion) ──
                if (intProgress >= 0.9) {
                  const puffElapsed = intElapsed - intDur * 0.9;
                  const puffFade = Math.max(0, 1 - puffElapsed / 35);
                  const puffR = (3 + puffElapsed * 0.8) * mu;
                  els4.push(
                    <g key={`intpuff-${mi}`} opacity={s4Fade * puffFade}>
                      {/* Soft expanding glow */}
                      <circle cx={meetPoint.x} cy={meetPoint.y} r={puffR * 3}
                        fill="#60A5FA" opacity={0.06 * puffFade} />
                      {/* Gentle ring */}
                      <circle cx={meetPoint.x} cy={meetPoint.y} r={puffR * 2}
                        fill="none" stroke="#93C5FD" strokeWidth={0.5 * mu}
                        opacity={0.25 * puffFade} />
                      {/* Warm center */}
                      <circle cx={meetPoint.x} cy={meetPoint.y} r={puffR}
                        fill="#FDE047" opacity={0.4 * puffFade} />
                      {/* White flash */}
                      <circle cx={meetPoint.x} cy={meetPoint.y} r={puffR * 0.3}
                        fill="white" opacity={0.6 * puffFade} />
                    </g>,
                  );
                }
              }
            });

            // ── Country labels: IRAN and ISRAEL ──
            {
              const labelFade = smooth(frame, [T.s4Start + 10, T.s4Start + 25, T.s4Start + 130, T.s4Start + 145], [0, 1, 1, 0]);
              const ls = 6 * mu;
              // IRAN label
              els4.push(
                <text key="s4-iran-label"
                  x={iranCenter[0]} y={iranCenter[1] - 8 * mu}
                  textAnchor="middle" fill="white" fontSize={ls}
                  fontFamily="Inter, sans-serif" fontWeight={700}
                  letterSpacing="0.2em" opacity={s4Fade * labelFade}
                  stroke="rgba(0,0,0,0.8)" strokeWidth={0.8 * mu} paintOrder="stroke">
                  IRAN
                </text>,
              );
              // ISRAEL label
              els4.push(
                <text key="s4-israel-label"
                  x={israelCenter[0]} y={israelCenter[1] - 8 * mu}
                  textAnchor="middle" fill="white" fontSize={ls}
                  fontFamily="Inter, sans-serif" fontWeight={700}
                  letterSpacing="0.2em" opacity={s4Fade * labelFade}
                  stroke="rgba(0,0,0,0.8)" strokeWidth={0.8 * mu} paintOrder="stroke">
                  ISRAEL
                </text>,
              );
            }

            // ════════════════════════════════════════════
            // PHASE 2: Iran fires at Gulf countries (staggered)
            // Starts ~frame 720 (70 frames after s4MissileStart)
            // ════════════════════════════════════════════
            const P2_START = T.s4MissileStart + 120; // after intercept pause + camera shift
            const P2_FLIGHT = 80; // slow dramatic arcs
            const gulfTargets = [
              { lat: 33.3, lng: 44.4, name: "IRAQ", delay: 0 },
              { lat: 25.3, lng: 51.2, name: "QATAR", delay: 25 },
              { lat: 26.2, lng: 50.5, name: "BAHRAIN", delay: 40 },
              { lat: 24.2, lng: 54.6, name: "UAE", delay: 55 },
              { lat: 24.7, lng: 45.1, name: "SAUDI ARABIA", delay: 70 },
            ].map((g) => {
              const pos = projection([g.lng, g.lat]) || [0, 0];
              return { x: pos[0], y: pos[1], name: g.name, delay: g.delay };
            });

            // Pick launch sites round-robin
            const launchSites = [iranBases[0], iranBases[1], iranBases[4]];

            gulfTargets.forEach((tgt, gi) => {
              const src = launchSites[gi % launchSites.length];
              const launchFrame = P2_START + tgt.delay;
              if (frame < launchFrame) return;
              const elapsed = frame - launchFrame;
              const progress = Math.min(1, elapsed / P2_FLIGHT);

              // Red missile
              const { nodes } = renderMissile(
                `p2-${gi}`, src.x, src.y, tgt.x, tgt.y,
                progress, s4Fade, "#EF4444",
              );
              els4.push(...nodes);

              // ── Impact explosion — BIG ──
              if (progress >= 0.92) {
                const impElapsed = elapsed - P2_FLIGHT * 0.92;
                const impFade = Math.max(0, 1 - impElapsed / 30);
                const impR = (3 + impElapsed * 1.2) * mu;
                els4.push(
                  <g key={`p2imp-${gi}`} opacity={s4Fade * impFade}>
                    <circle cx={tgt.x} cy={tgt.y} r={impR * 4}
                      fill="none" stroke="#EF4444" strokeWidth={0.8 * mu}
                      opacity={0.3 * impFade} />
                    <circle cx={tgt.x} cy={tgt.y} r={impR * 2.5}
                      fill="none" stroke="#F97316" strokeWidth={1 * mu}
                      opacity={0.4 * impFade} />
                    <circle cx={tgt.x} cy={tgt.y} r={impR * 1.5}
                      fill="#F97316" opacity={0.35 * impFade} />
                    <circle cx={tgt.x} cy={tgt.y} r={impR}
                      fill="#FDE047" opacity={0.75} />
                    <circle cx={tgt.x} cy={tgt.y} r={impR * 0.35}
                      fill="white" opacity={impFade} />
                  </g>,
                );
              }

              // ── Country label (appears near impact) — bigger ──
              if (progress >= 0.8) {
                const labelFadeIn = Math.min(1, (progress - 0.8) / 0.12);
                const labelFadeOut = smooth(frame, [T.s4End - 20, T.s4End], [1, 0]);
                const cs4 = 8 / scale;
                const s4b = 2.5 * cs4;
                const cornerLen = 0.6 * s4b;
                els4.push(
                  <g key={`p2label-${gi}`} opacity={s4Fade * labelFadeIn * labelFadeOut}>
                    {/* Targeting brackets */}
                    <path d={`M${tgt.x - s4b},${tgt.y - s4b + cornerLen} L${tgt.x - s4b},${tgt.y - s4b} L${tgt.x - s4b + cornerLen},${tgt.y - s4b}`}
                      fill="none" stroke="#EF4444" strokeWidth={0.4 * cs4} strokeLinecap="square" />
                    <path d={`M${tgt.x + s4b - cornerLen},${tgt.y - s4b} L${tgt.x + s4b},${tgt.y - s4b} L${tgt.x + s4b},${tgt.y - s4b + cornerLen}`}
                      fill="none" stroke="#EF4444" strokeWidth={0.4 * cs4} strokeLinecap="square" />
                    <path d={`M${tgt.x + s4b},${tgt.y + s4b - cornerLen} L${tgt.x + s4b},${tgt.y + s4b} L${tgt.x + s4b - cornerLen},${tgt.y + s4b}`}
                      fill="none" stroke="#EF4444" strokeWidth={0.4 * cs4} strokeLinecap="square" />
                    <path d={`M${tgt.x - s4b + cornerLen},${tgt.y + s4b} L${tgt.x - s4b},${tgt.y + s4b} L${tgt.x - s4b},${tgt.y + s4b - cornerLen}`}
                      fill="none" stroke="#EF4444" strokeWidth={0.4 * cs4} strokeLinecap="square" />
                    {/* Country name */}
                    <text x={tgt.x} y={tgt.y + s4b + 3 * cs4}
                      textAnchor="middle" fill="white" fontSize={3.2 * cs4}
                      fontFamily="Inter, sans-serif" fontWeight={700}
                      letterSpacing="0.08em" opacity={0.9}
                      stroke="rgba(0,0,0,0.7)" strokeWidth={0.5 * cs4} paintOrder="stroke">
                      {tgt.name}
                    </text>
                  </g>,
                );
              }
            });

            return <>{els4}</>;
          })()}

          {/* ── Scene 5: Region on Edge — US bases + carriers + alert status ── */}
          {frame >= T.s5Start && frame <= T.s5End && (() => {
            const els5: React.ReactNode[] = [];
            const s5Fade = smooth(frame, [T.s5Start, T.s5Start + 15, T.s5End - 15, T.s5End], [0, 1, 1, 0]);
            const u5 = 1 / scale;
            const mu5 = 7 / scale;

            // Iran green + Israel blue (persistent)
            if (iranPath) {
              els5.push(<path key="s5-iran" d={iranPath}
                fill={`rgba(34, 197, 94, ${(0.35 * s5Fade).toFixed(3)})`} stroke="none" />);
            }
            if (israelPath) {
              els5.push(<path key="s5-israel" d={israelPath}
                fill={`rgba(59, 130, 246, ${(0.4 * s5Fade).toFixed(3)})`} stroke="none" />);
            }

            // ── US military bases — staggered, bright blue pulsing markers ──
            usBasePositions.forEach((base, bi) => {
              const baseReveal = T.s5BasesHighlight + bi * 18;
              if (frame < baseReveal) return;
              const baseElapsed = frame - baseReveal;
              const baseFadeIn = Math.min(1, baseElapsed / 12);
              const baseFadeOut = smooth(frame, [T.s5End - 20, T.s5End], [1, 0]);
              const baseOp = s5Fade * baseFadeIn * baseFadeOut;
              const pulse = 1 + 0.15 * Math.sin(baseElapsed * 0.15);

              els5.push(
                <g key={`s5base-${bi}`} opacity={baseOp}>
                  {/* Pulsing outer ring */}
                  <circle cx={base.x} cy={base.y} r={6 * mu5 * pulse}
                    fill="none" stroke="#60A5FA" strokeWidth={0.4 * mu5}
                    opacity={0.3} />
                  {/* Inner ring */}
                  <circle cx={base.x} cy={base.y} r={3 * mu5}
                    fill="none" stroke="#93C5FD" strokeWidth={0.3 * mu5}
                    opacity={0.5} />
                  {/* Core */}
                  <circle cx={base.x} cy={base.y} r={1.5 * mu5}
                    fill="#60A5FA" opacity={0.85} />
                  <circle cx={base.x} cy={base.y} r={0.6 * mu5}
                    fill="white" opacity={0.7} />
                  {/* Base name */}
                  <text x={base.x + 5 * mu5} y={base.y + 1.5 * mu5}
                    fill="#93C5FD" fontSize={4.5 * mu5} fontFamily="Inter, sans-serif"
                    fontWeight={700} letterSpacing="0.06em" opacity={0.9}
                    stroke="rgba(0,0,0,0.7)" strokeWidth={0.5 * mu5} paintOrder="stroke">
                    {base.name.toUpperCase()}
                  </text>
                  {/* "US BASE" subtitle (skip for Bahrain — too close to Qatar) */}
                  {bi !== 1 && (
                    <text x={base.x + 5 * mu5} y={base.y + 5 * mu5}
                      fill="rgba(147, 197, 253, 0.6)" fontSize={3 * mu5} fontFamily="Inter, sans-serif"
                      fontWeight={600} letterSpacing="0.1em"
                      stroke="rgba(0,0,0,0.5)" strokeWidth={0.4 * mu5} paintOrder="stroke">
                      US BASE
                    </text>
                  )}
                </g>,
              );
            });

            // ── Connecting lines from bases to Iran (threat lines) ──
            usBasePositions.forEach((base, bi) => {
              const lineReveal = T.s5BasesHighlight + bi * 18 + 15;
              if (frame < lineReveal) return;
              const lineOp = s5Fade * Math.min(1, (frame - lineReveal) / 15) *
                smooth(frame, [T.s5End - 20, T.s5End], [1, 0]);
              els5.push(
                <line key={`threat-${bi}`}
                  x1={base.x} y1={base.y} x2={iranCenter[0]} y2={iranCenter[1]}
                  stroke="#EF4444" strokeWidth={0.4 * u5}
                  opacity={lineOp * 0.15}
                  strokeDasharray={`${3 * u5} ${4 * u5}`} />,
              );
            });

            return <>{els5}</>;
          })()}

          {/* ── Scene 6: Critical Chokepoint — Strait of Hormuz ── */}
          {frame >= T.s6Start && frame <= T.s6End && (() => {
            const els6: React.ReactNode[] = [];
            const s6Fade = smooth(frame, [T.s6Start, T.s6Start + 15, T.s6End - 15, T.s6End], [0, 1, 1, 0]);
            const hx = hormuzCenter[0];
            const hy = hormuzCenter[1];

            // Iran green fill
            if (iranPath) {
              els6.push(<path key="s6-iran" d={iranPath}
                fill={`rgba(34, 197, 94, ${(0.3 * s6Fade).toFixed(3)})`} stroke="none" />);
            }

            // ── Oil tankers in the strait (after zoom) ──
            if (frame >= T.s6TankersStart) {
              const tElapsed = frame - T.s6TankersStart;
              const tFade = s6Fade * Math.min(1, tElapsed / 20);
              const mu6 = 6 / scale;

              // Single tanker: approaches from Gulf of Oman (SE), heading NW toward strait
              const tankerStart = projection([59, 24]) || [0, 0];
              const tankerStop = projection([57.8, 25]) || [0, 0]; // halt well before blockade

              // Blockade across the strait narrows — wider span
              const blockLeft = projection([56, 27.3]) || [0, 0];
              const blockRight = projection([57, 25.7]) || [0, 0];
              const BLOCKADE_FRAME = 55;

              // Tanker sails, then decelerates and halts at blockade
              const maxT = tElapsed >= BLOCKADE_FRAME
                ? Math.min(1, (BLOCKADE_FRAME * 0.012) + (1 - BLOCKADE_FRAME * 0.012) * (1 - Math.exp(-(tElapsed - BLOCKADE_FRAME) * 0.05)))
                : Math.min(0.95, tElapsed * 0.012);
              const tProgress = Math.min(1, maxT);
              const tx = tankerStart[0] + (tankerStop[0] - tankerStart[0]) * tProgress;
              const ty = tankerStart[1] + (tankerStop[1] - tankerStart[1]) * tProgress;

              els6.push(
                <OilTanker key="tanker-0"
                  x={tx} y={ty} scale={scale}
                  rotation={-50} opacity={tFade} />,
              );

              // ── Blockade barrier across the strait ──
              if (tElapsed >= BLOCKADE_FRAME) {
                const bElapsed = tElapsed - BLOCKADE_FRAME;
                const bFadeIn = Math.min(1, bElapsed / 15);
                const bw = 4.5 / scale;
                const pulse = 0.7 + 0.3 * Math.sin(bElapsed * 0.12);

                els6.push(
                  <g key="blockade" opacity={s6Fade * bFadeIn}>
                    {/* Wide outer glow */}
                    <line x1={blockLeft[0]} y1={blockLeft[1]}
                      x2={blockRight[0]} y2={blockRight[1]}
                      stroke="#EF4444" strokeWidth={bw * 8} opacity={0.1 * pulse}
                      strokeLinecap="round" />
                    {/* Red glow line */}
                    <line x1={blockLeft[0]} y1={blockLeft[1]}
                      x2={blockRight[0]} y2={blockRight[1]}
                      stroke="#EF4444" strokeWidth={bw * 4} opacity={0.2 * pulse}
                      strokeLinecap="round" />
                    {/* Main barrier line */}
                    <line x1={blockLeft[0]} y1={blockLeft[1]}
                      x2={blockRight[0]} y2={blockRight[1]}
                      stroke="#EF4444" strokeWidth={bw * 2} opacity={0.8 * pulse}
                      strokeLinecap="round" />
                    {/* Bright core */}
                    <line x1={blockLeft[0]} y1={blockLeft[1]}
                      x2={blockRight[0]} y2={blockRight[1]}
                      stroke="#FCA5A5" strokeWidth={bw} opacity={1}
                      strokeLinecap="round" />
                    {/* X marks along the blockade */}
                    {[0.15, 0.35, 0.55, 0.75, 0.9].map((p, xi) => {
                      const bx = blockLeft[0] + (blockRight[0] - blockLeft[0]) * p;
                      const by = blockLeft[1] + (blockRight[1] - blockLeft[1]) * p;
                      const xDelay = xi * 5;
                      if (bElapsed < xDelay) return null;
                      const xFade = Math.min(1, (bElapsed - xDelay) / 10);
                      const xs = 10 / scale;
                      return (
                        <g key={`bx-${xi}`} opacity={xFade * pulse}>
                          <line x1={bx - xs} y1={by - xs} x2={bx + xs} y2={by + xs}
                            stroke="#EF4444" strokeWidth={bw * 1.5} strokeLinecap="round" />
                          <line x1={bx + xs} y1={by - xs} x2={bx - xs} y2={by + xs}
                            stroke="#EF4444" strokeWidth={bw * 1.5} strokeLinecap="round" />
                        </g>
                      );
                    })}
                    {/* "BLOCKED" label */}
                    {bElapsed >= 20 && (() => {
                      const labelFade = Math.min(1, (bElapsed - 20) / 12);
                      const lx = (blockLeft[0] + blockRight[0]) / 2;
                      const ly = (blockLeft[1] + blockRight[1]) / 2;
                      const ls = 6 / scale;
                      return (
                        <text x={lx} y={ly - 12 / scale}
                          textAnchor="middle" fill="#FCA5A5" fontSize={ls}
                          fontFamily="Inter, sans-serif" fontWeight={700}
                          letterSpacing="0.2em" opacity={labelFade * pulse}
                          stroke="rgba(0,0,0,0.8)" strokeWidth={0.8 / scale} paintOrder="stroke">
                          BLOCKED
                        </text>
                      );
                    })()}
                  </g>,
                );
              }
            }

            return <>{els6}</>;
          })()}

          {/* ── Scene 7: Global Alert — red spreads outward from Iran ── */}
          {frame >= T.s7Start && frame <= T.s7End && (() => {
            const els7: React.ReactNode[] = [];
            const s7Fade = smooth(frame, [T.s7Start, T.s7Start + 20, T.s7End - 20, T.s7End], [0, 1, 1, 0]);

            // All countries turn red, ordered by distance from Iran
            const iranLng = FL_GEO.iran.lng;
            const iranLat = FL_GEO.iran.lat;
            const MAX_DELAY = 140; // spread over 140 frames

            // Iran always bright red
            if (iranPath) {
              els7.push(<path key="s7-iran" d={iranPath}
                fill={`rgba(239, 68, 68, ${(0.5 * s7Fade).toFixed(3)})`} stroke="none" />);
            }

            worldData.features.forEach((feature, ci) => {
              if (feature.properties.name === "Iran" || feature.properties.name === "Antarctica") return;
              const centroid = geoCentroid(feature);
              const dist = Math.hypot(centroid[0] - iranLng, centroid[1] - iranLat);
              // Max distance on earth projection ~180 degrees
              const delay = Math.round((dist / 180) * MAX_DELAY);

              const revealFrame = T.s7AlertsStart + delay;
              if (frame < revealFrame) return;
              const elapsed = frame - revealFrame;
              const fadeIn = Math.min(1, elapsed / 20);
              const fadeOut = smooth(frame, [T.s7End - 25, T.s7End], [1, 0]);
              const op = s7Fade * fadeIn * fadeOut;

              const cPath = pathGenerator(feature);
              if (cPath) {
                els7.push(
                  <path key={`s7c-${ci}`} d={cPath}
                    fill={`rgba(220, 38, 38, ${(0.5 * op).toFixed(3)})`}
                    stroke={`rgba(248, 113, 113, ${(0.6 * op).toFixed(3)})`}
                    strokeWidth={0.2 / scale} />,
                );
              }
            });

            // Expanding red shockwave ring (follows the spread)
            if (frame >= T.s7AlertsStart) {
              const ringElapsed = frame - T.s7AlertsStart;
              // Multiple rings at different speeds
              [1.5, 2.5, 4].forEach((speed, ri) => {
                const ringR = ringElapsed * speed / scale;
                const ringOp = Math.max(0, 0.2 - ringElapsed * 0.001) * s7Fade;
                if (ringOp > 0.01) {
                  els7.push(
                    <circle key={`ring-${ri}`} cx={iranCenter[0]} cy={iranCenter[1]}
                      r={ringR} fill="none" stroke="#EF4444"
                      strokeWidth={1.5 / scale} opacity={ringOp} />,
                  );
                }
              });
            }

            return <>{els7}</>;
          })()}
        </svg>
      </div>

      {/* Typography overlay */}
      <FrontlineTypography />
    </AbsoluteFill>
  );
};
