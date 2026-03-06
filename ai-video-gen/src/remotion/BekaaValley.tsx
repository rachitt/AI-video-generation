import { AbsoluteFill, useCurrentFrame } from "remotion";
import { geoMercator, geoPath, geoCentroid } from "d3-geo";
import type { FeatureCollection, Geometry } from "geojson";
import { GlowBackgroundVertical } from "./components/GlowBackgroundVertical";
import { WorldMap } from "./components/WorldMap";
import { SAMSite } from "./components/SAMSite";
import { DroneSwarm } from "./components/DroneSwarm";
import { RadarLock } from "./components/RadarLock";
import { FighterJet } from "./components/FighterJet";
import { MissileTrail } from "./components/MissileTrail";
import { Explosion } from "./components/Explosion";
import { BekaaTypography } from "./components/BekaaTypography";
import { BekaaBook } from "./components/BekaaBook";
import {
  BEKAA_TIMING as T,
  BEKAA_CENTER,
  SAM_SITES,
  DRONE_PATHS,
  JET_PATHS,
  CONFLICT_ZONES,
} from "./lib/bekaaTokens";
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

// Project key positions
const bekaaCenter = projection([BEKAA_CENTER.lng, BEKAA_CENTER.lat]) || [0, 0];

// Syria feature + projected centroid for label
const syriaFeature = worldData.features.find((f) => f.properties.name === "Syria");
const syriaCentroid: [number, number] = syriaFeature ? geoCentroid(syriaFeature) as [number, number] : [38.5, 35.0];
const syriaCenter = projection(syriaCentroid) || [655, 826];
const syriaPath = syriaFeature ? pathGenerator(syriaFeature) : null;

// Israel feature
const israelFeature = worldData.features.find((f) => f.properties.name === "Israel");
const israelCentroid: [number, number] = israelFeature ? geoCentroid(israelFeature) as [number, number] : [34.8, 31.5];
const israelCenter = projection(israelCentroid) || [640, 835];
const israelPath = israelFeature ? pathGenerator(israelFeature) : null;

// Project all SAM site positions
const samPositions = SAM_SITES.map((s) => {
  const pos = projection([s.lng, s.lat]) || [0, 0];
  return { x: pos[0], y: pos[1] };
});

// Project drone paths
const dronePositions = DRONE_PATHS.map((d) => {
  const start = projection([d.startLng, d.startLat]) || [0, 0];
  const end = projection([d.endLng, d.endLat]) || [0, 0];
  return { startX: start[0], startY: start[1], endX: end[0], endY: end[1] };
});

// Project jet paths
const jetPositions = JET_PATHS.map((j) => {
  const start = projection([j.startLng, j.startLat]) || [0, 0];
  const end = projection([j.endLng, j.endLat]) || [0, 0];
  return { startX: start[0], startY: start[1], endX: end[0], endY: end[1] };
});

// Project conflict zone positions for Scene 6
const conflictPositions = CONFLICT_ZONES.map((z) => {
  const pos = projection([z.lng, z.lat]) || [0, 0];
  const jetDist = 200; // SVG units — long flight paths visible at wide zoom
  return {
    x: pos[0],
    y: pos[1],
    label: z.label,
    jetStartX: pos[0] - Math.cos(z.jetAngle) * jetDist / 2,
    jetStartY: pos[1] - Math.sin(z.jetAngle) * jetDist / 2,
    jetEndX: pos[0] + Math.cos(z.jetAngle) * jetDist / 2,
    jetEndY: pos[1] + Math.sin(z.jetAngle) * jetDist / 2,
  };
});

// Scene 6 camera target: centroid of all conflict zones
const s6CenterX = conflictPositions.reduce((s, p) => s + p.x, 0) / conflictPositions.length;
const s6CenterY = conflictPositions.reduce((s, p) => s + p.y, 0) / conflictPositions.length;

// Shield circle: center of all SAM sites + radius to cover them all with padding
const shieldCx = samPositions.reduce((s, p) => s + p.x, 0) / samPositions.length;
const shieldCy = samPositions.reduce((s, p) => s + p.y, 0) / samPositions.length;
const shieldRadius = Math.max(
  ...samPositions.map((p) => Math.hypot(p.x - shieldCx, p.y - shieldCy)),
) + 3;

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

export const BekaaValley: React.FC = () => {
  const frame = useCurrentFrame();

  // ── Camera ──
  // S1: world → Syria (25x) → SAM zone (55x)
  // S2: pull back slightly (35x) to show drones approaching from west
  // Midpoint between Israel and Syria for the flight tracking shot
  const midX = (israelCenter[0] + syriaCenter[0]) / 2;
  const midY = (israelCenter[1] + syriaCenter[1]) / 2;

  // Blue jets start ~16-20 units west of syriaCenter, red ~18-24 east
  // Camera starts wide on the western side to show blue entry, then
  // gradually pans east and zooms in as the dogfight intensifies
  const blueEntryX = syriaCenter[0] - 18; // where blue jets appear
  const battleMidX = syriaCenter[0] + 2;  // center of engagement zone

  const scale = smooth(
    frame,
    [0, 10, 55, 85, 130, T.s1End, T.s2Start+20, T.s2End,
     T.s3Start, T.s3Start+30, T.s3Start+60, T.s3JetsEnd-60, T.s3JetsEnd, T.s3End,
     T.s4Start, T.s4Start+40, T.s4BlueEnter, T.s4DogfightStart, T.s4DogfightEnd, T.s4End,
     T.s6Start, T.s6ZoomOutStart, T.s6ZoomOutEnd],
    [1, 1, 25, 25, 55, 55, 35, 35,
     35, 20, 20, 28, 40, 40,
     40, 18, 20, 26, 30, 28,
     28, 28, 1],
  );

  const focusX = smooth(
    frame,
    [0, 10, 55, 85, 130, T.s1End, T.s2Start+20, T.s2End,
     T.s3Start, T.s3Start+30, T.s3Start+60, T.s3JetsEnd-60, T.s3JetsEnd, T.s3End,
     T.s4Start, T.s4Start+40, T.s4BlueEnter, T.s4DogfightStart, T.s4DogfightEnd, T.s4End,
     T.s6Start, T.s6ZoomOutStart, T.s6ZoomOutEnd],
    [CX, CX, syriaCenter[0], syriaCenter[0], bekaaCenter[0], bekaaCenter[0], shieldCx, shieldCx,
     shieldCx, israelCenter[0], israelCenter[0], midX, shieldCx, shieldCx,
     shieldCx, blueEntryX, blueEntryX, battleMidX, syriaCenter[0], syriaCenter[0],
     syriaCenter[0], syriaCenter[0], s6CenterX],
  );

  const focusY = smooth(
    frame,
    [0, 10, 55, 85, 130, T.s1End, T.s2Start+20, T.s2End,
     T.s3Start, T.s3Start+30, T.s3Start+60, T.s3JetsEnd-60, T.s3JetsEnd, T.s3End,
     T.s4Start, T.s4Start+40, T.s4BlueEnter, T.s4DogfightStart, T.s4DogfightEnd, T.s4End,
     T.s6Start, T.s6ZoomOutStart, T.s6ZoomOutEnd],
    [CY, CY, syriaCenter[1], syriaCenter[1], bekaaCenter[1], bekaaCenter[1], shieldCy, shieldCy,
     shieldCy, israelCenter[1], israelCenter[1], midY, shieldCy, shieldCy,
     shieldCy, syriaCenter[1], syriaCenter[1], syriaCenter[1], syriaCenter[1], syriaCenter[1],
     syriaCenter[1], syriaCenter[1], s6CenterY],
  );

  // ── Camera tilt — slow rotation during Scene 4 dogfight ──
  const cameraTilt = smooth(
    frame,
    [T.s4Start, T.s4Start + 40, T.s4DogfightStart, T.s4DogfightEnd, T.s4End - 30, T.s4End],
    [0, -2, -3.5, 3, 1, 0],
  );

  // ── Syria highlight: fade in during zoom, fade out on Bekaa zoom ──
  const syriaHighlight = smooth(frame, [35, 50, 100, 120], [0, 1, 1, 0]);
  const syriaLabelOpacity = smooth(frame, [45, 58, 95, 110], [0, 1, 1, 0]);

  // ── Israel highlight (Scene 3) ──
  const israelHighlight = smooth(frame, [T.s3IsraelIn, T.s3IsraelIn + 15, T.s3IsraelOut - 15, T.s3IsraelOut], [0, 1, 1, 0]);
  const israelLabelOpacity = smooth(frame, [T.s3IsraelLabelIn, T.s3IsraelLabelIn + 12, T.s3IsraelLabelOut - 10, T.s3IsraelLabelOut], [0, 1, 1, 0]);

  // ── Red shield circle: expands after SAMs appear, fades during destruction ──
  const shieldProgress = smooth(frame, [T.s1DomeStart, T.s1DomeEnd], [0, 1]);
  const shieldFade = smooth(frame, [T.s3ExplosionStart, T.s3ExplosionStart + 19 * 8], [1, 0]);
  const shieldPulse = frame >= T.s1DomeEnd
    ? (0.7 + 0.3 * Math.sin((frame - T.s1DomeEnd) * 0.08)) * shieldFade
    : 1;

  // ── SVG viewBox camera ──
  const vbW = DIMS.width / scale;
  const vbH = DIMS.height / scale;
  const vbX = focusX - vbW / 2;
  const vbY = focusY - vbH / 2;
  const cameraViewBox = `${vbX} ${vbY} ${vbW} ${vbH}`;

  const renderScale = Math.min(1, 3 / scale);

  // ── SVG-coord → screen-pixel mapping ──
  const toScreen = (svgX: number, svgY: number) => ({
    x: ((svgX - vbX) / vbW) * DIMS.width,
    y: ((svgY - vbY) / vbH) * DIMS.height,
  });

  return (
    <AbsoluteFill>
      <GlowBackgroundVertical />

      <div
        style={{
          position: "absolute",
          width: DIMS.width,
          height: DIMS.height,
          transform: cameraTilt !== 0 ? `rotate(${cameraTilt}deg)` : undefined,
          transformOrigin: "center center",
        }}
      >
        {/* Base world map */}
        <WorldMap
          worldData={worldData}
          cameraViewBox={cameraViewBox}
          width={DIMS.width}
          height={DIMS.height}
        />

        {/* Syria highlight overlay */}
        {syriaHighlight > 0 && syriaPath && (
          <svg
            width={DIMS.width}
            height={DIMS.height}
            viewBox={cameraViewBox}
            style={{ position: "absolute", top: 0, left: 0 }}
          >
            <defs>
              <linearGradient id="syria-fill-grad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#FACC15" stopOpacity={0.12 * syriaHighlight} />
                <stop offset="50%" stopColor="#F59E0B" stopOpacity={0.2 * syriaHighlight} />
                <stop offset="100%" stopColor="#FACC15" stopOpacity={0.12 * syriaHighlight} />
              </linearGradient>
              <filter id="syria-outer-glow">
                <feGaussianBlur stdDeviation={4 / scale} result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>
            {/* Outer glow layer */}
            <path
              d={syriaPath}
              fill="none"
              stroke={`rgba(250, 204, 21, ${(0.3 * syriaHighlight).toFixed(3)})`}
              strokeWidth={4 / scale}
              filter="url(#syria-outer-glow)"
            />
            {/* Gradient fill */}
            <path
              d={syriaPath}
              fill="url(#syria-fill-grad)"
              stroke={`rgba(250, 204, 21, ${(0.9 * syriaHighlight).toFixed(3)})`}
              strokeWidth={1.2 / scale}
              strokeLinejoin="round"
            />
          </svg>
        )}

        {/* Syria label — HTML for crisp rendering */}
        {syriaLabelOpacity > 0 && (() => {
          const labelScreen = toScreen(syriaCenter[0], syriaCenter[1]);
          const lineWidth = 60 * syriaLabelOpacity;
          return (
            <div
              style={{
                position: "absolute",
                left: labelScreen.x,
                top: labelScreen.y - 30,
                transform: "translate(-50%, -50%)",
                opacity: syriaLabelOpacity,
                pointerEvents: "none",
                textAlign: "center",
              }}
            >
              <div
                style={{
                  fontSize: 52,
                  fontWeight: 700,
                  fontFamily: "Inter, system-ui, sans-serif",
                  letterSpacing: "0.35em",
                  color: "white",
                  textShadow: "0 0 30px rgba(250, 204, 21, 0.4), 0 2px 8px rgba(0,0,0,0.6)",
                }}
              >
                SYRIA
              </div>
              {/* Accent underline */}
              <div
                style={{
                  width: lineWidth,
                  height: 3,
                  margin: "8px auto 0",
                  background: "linear-gradient(90deg, transparent, #FACC15, transparent)",
                  borderRadius: 2,
                }}
              />
            </div>
          );
        })()}

        {/* Israel highlight (Scene 3) */}
        {israelHighlight > 0 && israelPath && (
          <svg
            width={DIMS.width} height={DIMS.height}
            viewBox={cameraViewBox}
            style={{ position: "absolute", top: 0, left: 0 }}
          >
            <defs>
              <filter id="israel-glow">
                <feGaussianBlur stdDeviation={4 / scale} result="blur" />
                <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
              </filter>
            </defs>
            <path d={israelPath} fill={`rgba(59, 130, 246, ${(0.25 * israelHighlight).toFixed(3)})`}
              stroke={`rgba(96, 165, 250, ${(0.9 * israelHighlight).toFixed(3)})`}
              strokeWidth={1.2 / scale} filter="url(#israel-glow)" />
          </svg>
        )}
        {israelLabelOpacity > 0 && (() => {
          const pos = toScreen(israelCenter[0], israelCenter[1]);
          return (
            <div style={{
              position: "absolute", left: pos.x, top: pos.y - 30,
              transform: "translate(-50%, -50%)", opacity: israelLabelOpacity,
              pointerEvents: "none", textAlign: "center",
            }}>
              <div style={{
                fontSize: 52, fontWeight: 700, fontFamily: "Inter, system-ui, sans-serif",
                letterSpacing: "0.35em", color: "white",
                textShadow: "0 0 30px rgba(59, 130, 246, 0.4), 0 2px 8px rgba(0,0,0,0.6)",
              }}>ISRAEL</div>
              <div style={{
                width: 60 * israelLabelOpacity, height: 3, margin: "8px auto 0",
                background: "linear-gradient(90deg, transparent, #3B82F6, transparent)", borderRadius: 2,
              }} />
            </div>
          );
        })()}

        {/* Scene 1: SAM sites + network + dome */}
        <svg
          width={DIMS.width}
          height={DIMS.height}
          viewBox={cameraViewBox}
          style={{ position: "absolute", top: 0, left: 0 }}
        >
          <defs>
            <filter id="shield-glow">
              <feGaussianBlur stdDeviation={2 / scale} result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
            <radialGradient id="shield-fill" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#EF4444" stopOpacity="0.08" />
              <stop offset="70%" stopColor="#991B1B" stopOpacity="0.15" />
              <stop offset="100%" stopColor="#7F1D1D" stopOpacity="0.25" />
            </radialGradient>
          </defs>

          {/* Red shield zone */}
          {shieldProgress > 0 && (
            <g>
              {/* Dark red fill */}
              <circle
                cx={shieldCx}
                cy={shieldCy}
                r={shieldRadius * shieldProgress}
                fill="url(#shield-fill)"
              />
              {/* Main border ring */}
              <circle
                cx={shieldCx}
                cy={shieldCy}
                r={shieldRadius * shieldProgress}
                fill="none"
                stroke="#EF4444"
                strokeWidth={0.6 / scale}
                opacity={0.8 * shieldPulse}
                filter="url(#shield-glow)"
              />
              {/* Outer subtle ring */}
              <circle
                cx={shieldCx}
                cy={shieldCy}
                r={(shieldRadius + 1.5) * shieldProgress}
                fill="none"
                stroke="#EF4444"
                strokeWidth={0.2 / scale}
                opacity={0.25 * shieldPulse}
              />
            </g>
          )}

          {/* SAM sites */}
          {samPositions.map((pos, i) => (
            <SAMSite
              key={i}
              cx={pos.x}
              cy={pos.y}
              enterFrame={T.s1SamStart + i * 2}
              destroyFrame={T.s3ExplosionStart + i * 8}
              renderScale={renderScale}
            />
          ))}

          {/* Scene 2: Drone swarm */}
          {frame >= T.s2DroneEnter && (
            <DroneSwarm
              drones={dronePositions}
              enterFrame={T.s2DroneEnter}
              exitFrame={T.s2DroneExit}
              renderScale={renderScale}
            />
          )}

          {/* Scene 2: Radar locks from nearest SAMs to drones */}
          {frame >= T.s2RadarStart && frame <= T.s2DroneExit && (() => {
            // Each drone gets a lock from the nearest SAM
            const duration = T.s2DroneExit - T.s2DroneEnter;
            return dronePositions.map((d, di) => {
              const droneEnter = T.s2DroneEnter + di * 5;
              const elapsed = frame - droneEnter;
              if (elapsed < 0) return null;
              const rawT = Math.min(1, elapsed / duration);
              const t = rawT * rawT * (3 - 2 * rawT);
              const dx = d.startX + (d.endX - d.startX) * t;
              const dy = d.startY + (d.endY - d.startY) * t;

              // Find nearest SAM
              let nearest = samPositions[0];
              let minDist = Infinity;
              for (const s of samPositions) {
                const dist = Math.hypot(s.x - dx, s.y - dy);
                if (dist < minDist) { minDist = dist; nearest = s; }
              }

              return (
                <RadarLock
                  key={`lock-${di}`}
                  fromX={nearest.x}
                  fromY={nearest.y}
                  toX={dx}
                  toY={dy}
                  enterFrame={T.s2RadarStart + di * 4}
                  exitFrame={T.s2DroneExit}
                  renderScale={renderScale}
                />
              );
            });
          })()}

          {/* Scene 2: SAM fire trails toward drones */}
          {frame >= T.s2SamFire && frame <= T.s2DroneExit + 15 && (() => {
            const duration = T.s2DroneExit - T.s2DroneEnter;
            return dronePositions.map((d, di) => {
              const fireFrame = T.s2SamFire + di * 6;
              if (frame < fireFrame) return null;
              const elapsed = frame - fireFrame;
              const missileT = Math.min(1, elapsed / 25);

              // Drone position at this moment
              const droneElapsed = frame - (T.s2DroneEnter + di * 5);
              const rawT = Math.min(1, Math.max(0, droneElapsed / duration));
              const t = rawT * rawT * (3 - 2 * rawT);
              const dx = d.startX + (d.endX - d.startX) * t;
              const dy = d.startY + (d.endY - d.startY) * t;

              // Find nearest SAM
              let nearest = samPositions[0];
              let minDist = Infinity;
              for (const s of samPositions) {
                const dist = Math.hypot(s.x - dx, s.y - dy);
                if (dist < minDist) { minDist = dist; nearest = s; }
              }

              const mx = nearest.x + (dx - nearest.x) * missileT;
              const my = nearest.y + (dy - nearest.y) * missileT;
              const fadeOut = missileT > 0.8 ? (1 - missileT) / 0.2 : 1;

              return (
                <g key={`fire-${di}`} opacity={fadeOut}>
                  <line
                    x1={nearest.x}
                    y1={nearest.y}
                    x2={mx}
                    y2={my}
                    stroke="#F97316"
                    strokeWidth={0.4 * renderScale}
                    opacity={0.8}
                  />
                  <circle
                    cx={mx}
                    cy={my}
                    r={0.6 * renderScale}
                    fill="#FDE047"
                    opacity={0.9}
                  />
                </g>
              );
            });
          })()}

          {/* Scene 3: Fighter jets (stop at scene end) */}
          {frame >= T.s3JetsEnter && frame <= T.s3End && jetPositions.map((j, i) => (
            <FighterJet
              key={`jet-${i}`}
              startX={j.startX}
              startY={j.startY}
              endX={j.endX}
              endY={j.endY}
              jetsStart={T.s3JetsEnter}
              jetsEnd={T.s3JetsEnd}
              renderScale={0.15}
            />
          ))}

          {/* Scene 3: Missiles from jets to SAM sites */}
          {frame >= T.s3MissileStart && samPositions.slice(0, 10).map((sam, i) => {
            const jet = jetPositions[i % jetPositions.length];
            // Jet position at missile launch time
            const jt = Math.min(1, (T.s3MissileStart - T.s3JetsEnter) / (T.s3JetsEnd - T.s3JetsEnter));
            const st = jt * jt * (3 - 2 * jt);
            const jx = jet.startX + (jet.endX - jet.startX) * st;
            const jy = jet.startY + (jet.endY - jet.startY) * st;
            const launchFrame = T.s3MissileStart + i * 5;
            const impactFrame = launchFrame + 40;
            return (
              <MissileTrail
                key={`missile-${i}`}
                startX={jx}
                startY={jy}
                endX={sam.x}
                endY={sam.y}
                launchFrame={launchFrame}
                impactFrame={impactFrame}
                renderScale={renderScale}
              />
            );
          })}

          {/* Scene 3: SAM explosions */}
          {frame >= T.s3ExplosionStart && samPositions.map((sam, i) => {
            const triggerFrame = T.s3ExplosionStart + i * 8;
            if (frame < triggerFrame) return null;
            return (
              <Explosion
                key={`exp-${i}`}
                cx={sam.x}
                cy={sam.y}
                triggerFrame={triggerFrame}
                renderScale={renderScale * 1.5}
              />
            );
          })}

          {/* Scene 4: Dogfight — blue hunters intercept red jets */}
          {frame >= T.s4RedScramble && frame <= T.s4End && (() => {
            const cx = syriaCenter[0];
            const cy = syriaCenter[1];
            const jetScale = 0.12;
            const dogfightDuration = T.s4DogfightEnd - T.s4DogfightStart;

            // 8 engagements: each red jet has a blue hunter
            // Spread across the airspace at different altitudes (y positions)
            const engagements = [
              { ry: -10, rAngle: -0.3, delay: 0 },
              { ry: -7,  rAngle:  0.2, delay: 15 },
              { ry: -4,  rAngle: -0.5, delay: 35 },
              { ry: -1,  rAngle:  0.1, delay: 55 },
              { ry:  2,  rAngle:  0.4, delay: 75 },
              { ry:  5,  rAngle: -0.2, delay: 100 },
              { ry:  8,  rAngle:  0.3, delay: 125 },
              { ry: 11,  rAngle: -0.4, delay: 150 },
            ];

            const elements: React.ReactNode[] = [];

            for (let i = 0; i < engagements.length; i++) {
              const e = engagements[i];
              const redEnter = T.s4RedScramble + e.delay;
              const blueEnter = T.s4BlueEnter + e.delay;
              const flightDur = 160;

              // Red jet: starts east, flies westward
              const rsx = cx + 18 + (i % 3) * 3;
              const rsy = cy + e.ry;
              const rAngle = Math.PI + e.rAngle; // generally westward
              const rDist = 25;
              const rex = rsx + Math.cos(rAngle) * rDist;
              const rey = rsy + Math.sin(rAngle) * rDist;

              // Intercept point: where blue meets red (~60% along red's path)
              const interceptT = 0.45 + (i % 3) * 0.1;
              const ix = rsx + (rex - rsx) * interceptT;
              const iy = rsy + (rey - rsy) * interceptT;

              // Destroy frame: staggered across dogfight
              const destroyFrame = T.s4DogfightStart + Math.floor((i / engagements.length) * dogfightDuration * 0.85);
              const destroyed = frame >= destroyFrame;

              // Red jet (or explosion)
              if (destroyed) {
                // Position at destruction
                const dElapsed = destroyFrame - redEnter;
                const dT = Math.min(1, dElapsed / flightDur);
                const dSt = dT * dT * (3 - 2 * dT);
                const dx = rsx + (rex - rsx) * dSt;
                const dy = rsy + (rey - rsy) * dSt;
                if (frame <= destroyFrame + 40) {
                  elements.push(
                    <Explosion key={`r-exp-${i}`} cx={dx} cy={dy}
                      triggerFrame={destroyFrame} renderScale={renderScale * 2} />
                  );
                }
              } else {
                elements.push(
                  <FighterJet key={`r-jet-${i}`}
                    startX={rsx} startY={rsy} endX={rex} endY={rey}
                    jetsStart={redEnter} jetsEnd={redEnter + flightDur}
                    renderScale={jetScale} variant="red" />
                );
              }

              // Blue hunter: starts west, flies toward intercept point then past
              const bsx = cx - 16 - (i % 2) * 4;
              const bsy = cy + e.ry + (i % 2 === 0 ? -2 : 2); // slight offset
              // Fly through intercept point and beyond
              const bAngle = Math.atan2(iy - bsy, ix - bsx);
              const bDist = 35;
              const bex = bsx + Math.cos(bAngle) * bDist;
              const bey = bsy + Math.sin(bAngle) * bDist;

              elements.push(
                <FighterJet key={`b-jet-${i}`}
                  startX={bsx} startY={bsy} endX={bex} endY={bey}
                  jetsStart={blueEnter} jetsEnd={blueEnter + 200}
                  renderScale={jetScale} variant="blue" />
              );
            }

            // 2 extra blue escorts (no target, just fly through)
            for (let i = 0; i < 2; i++) {
              const bsx = cx - 20 - i * 3;
              const bsy = cy + (i === 0 ? -5 : 6);
              const bex = cx + 14 + i * 2;
              const bey = bsy + (i === 0 ? 3 : -2);
              elements.push(
                <FighterJet key={`b-esc-${i}`}
                  startX={bsx} startY={bsy} endX={bex} endY={bey}
                  jetsStart={T.s4BlueEnter + 10 + i * 40} jetsEnd={T.s4BlueEnter + 250}
                  renderScale={jetScale} variant="blue" />
              );
            }

            return <>{elements}</>;
          })()}

          {/* Scene 6: Conflict zone highlights, jets, and explosions */}
          {frame >= T.s6ZonesStart && frame <= T.s6End && (() => {
            const zoneStagger = 25; // more time between each zone
            const elements: React.ReactNode[] = [];

            conflictPositions.forEach((zone, i) => {
              const zoneEnter = T.s6ZonesStart + i * zoneStagger;
              if (frame < zoneEnter) return;

              const elapsed = frame - zoneEnter;
              const fadeIn = Math.min(1, elapsed / 20);
              const fadeOut = frame > T.s6FadeOut ? Math.max(0, (T.s6End - frame) / (T.s6End - T.s6FadeOut)) : 1;
              const opacity = fadeIn * fadeOut;

              // Pulsing highlight circle
              const pulseR = 18 + 3 * Math.sin(frame * 0.1 + i * 2);
              elements.push(
                <g key={`zone-${i}`} opacity={opacity}>
                  {/* Outer glow ring */}
                  <circle
                    cx={zone.x} cy={zone.y} r={pulseR * 1.4}
                    fill="none" stroke="#EF4444" strokeWidth={1.2}
                    opacity={0.2}
                  />
                  {/* Main ring */}
                  <circle
                    cx={zone.x} cy={zone.y} r={pulseR}
                    fill="rgba(239, 68, 68, 0.15)"
                    stroke="#F97316" strokeWidth={1.5}
                    opacity={0.75}
                  />
                  {/* Hot center dot */}
                  <circle
                    cx={zone.x} cy={zone.y} r={4}
                    fill="#FDE047" opacity={0.9}
                  />
                </g>,
              );

              // Jet flying across the zone — each a different color
              const jetVariants = ["navy", "desert", "stealth", "arctic", "camo", "gold"] as const;
              if (frame >= T.s6JetsStart + i * zoneStagger) {
                elements.push(
                  <FighterJet
                    key={`s6-jet-${i}`}
                    startX={zone.jetStartX}
                    startY={zone.jetStartY}
                    endX={zone.jetEndX}
                    endY={zone.jetEndY}
                    jetsStart={T.s6JetsStart + i * zoneStagger}
                    jetsEnd={T.s6JetsStart + i * zoneStagger + 120}
                    renderScale={3}
                    variant={jetVariants[i % jetVariants.length]}
                  />,
                );
              }

              // Mild explosion at every zone
              const explodeTrigger = zoneEnter + 30;
              if (frame >= explodeTrigger) {
                elements.push(
                  <Explosion
                    key={`s6-exp-${i}`}
                    cx={zone.x}
                    cy={zone.y}
                    triggerFrame={explodeTrigger}
                    renderScale={1.5}
                  />,
                );
              }
            });

            return <>{elements}</>;
          })()}
        </svg>

        {/* Scene 4: Kill counter overlay */}
        {frame >= T.s4DogfightStart && frame <= T.s4End && (() => {
          const elapsed = frame - T.s4DogfightStart;
          const duration = T.s4DogfightEnd - T.s4DogfightStart;
          const rawT = Math.min(1, elapsed / duration);
          const t = rawT * rawT * (3 - 2 * rawT);
          const kills = Math.round(82 * t);
          const fadeIn = Math.min(1, elapsed / 15);
          const fadeOut = frame > T.s4TextOut - 20 ? Math.max(0, (T.s4TextOut - frame) / 20) : 1;
          return (
            <div style={{
              position: "absolute", left: 0, right: 0, top: 120,
              display: "flex", justifyContent: "center",
              opacity: fadeIn * fadeOut, pointerEvents: "none",
              fontFamily: "Inter, system-ui, sans-serif", textAlign: "center",
            }}>
              <div style={{
                background: "rgba(0,0,0,0.75)", border: "3px solid rgba(239,68,68,0.6)",
                borderRadius: 24, padding: "32px 64px",
                boxShadow: "0 0 60px rgba(239,68,68,0.3), 0 0 120px rgba(0,0,0,0.5)",
              }}>
                <div style={{ fontSize: 36, fontWeight: 600, color: "#F87171", marginBottom: 8, letterSpacing: "0.15em" }}>
                  SYRIAN LOSSES
                </div>
                <div style={{ fontSize: 110, fontWeight: 700, color: "white", lineHeight: 1 }}>
                  {kills}
                </div>
              </div>
            </div>
          );
        })()}
      </div>

      {/* Scene 5: Dark overlay dims the map behind the book */}
      {frame >= T.s5Start && frame <= T.s5End && (() => {
        const fadeIn = smooth(frame, [T.s5Start, T.s5Start + 30], [0, 1]);
        const fadeOut = smooth(frame, [T.s5End - 30, T.s5End], [1, 0]);
        const overlayOpacity = 0.7 * Math.min(fadeIn, fadeOut);
        return (
          <div style={{
            position: "absolute", top: 0, left: 0, width: DIMS.width, height: DIMS.height,
            backgroundColor: `rgba(0, 0, 0, ${overlayOpacity})`,
            pointerEvents: "none",
          }} />
        );
      })()}

      {/* Scene 5: Vintage book reveal */}
      {frame >= T.s5Start && frame <= T.s5End && <BekaaBook />}

      {/* Scene 6: Fade to black at end */}
      {frame >= T.s6FadeOut && (
        <div style={{
          position: "absolute", top: 0, left: 0, width: DIMS.width, height: DIMS.height,
          backgroundColor: `rgba(0, 0, 0, ${Math.min(1, (frame - T.s6FadeOut) / (T.s6End - T.s6FadeOut))})`,
          pointerEvents: "none",
        }} />
      )}

      {/* Typography overlay */}
      <BekaaTypography />
    </AbsoluteFill>
  );
};
