import React from "react";
import { AbsoluteFill, Img, useCurrentFrame } from "remotion";
import { geoMercator, geoPath, geoCentroid } from "d3-geo";
import type { FeatureCollection, Geometry } from "geojson";
import { FighterJet } from "./components/FighterJet";
import { DroneSwarm } from "./components/DroneSwarm";
import { Explosion } from "./components/Explosion";
import {
  IR_TIMING as T,
  IR_COLORS,
  MIDDLE_EAST_CENTER,
  MIDDLE_EAST_COUNTRIES,
  INDIAN_OCEAN,
  S1_JET_LEADER,
  S2_SUB_POS,
  S2_SHIP_POS,
  IRAN_CENTER,
  S3_DRONE_TARGETS,
  S3_DRONE_ORIGINS,
  S4_LAUNCH_SITES,
  S4_ISRAEL_TARGETS,
  LEVANT_CENTER,
  STRAIT_OF_HORMUZ,
  S5_TANKER_ROUTES,
  S5_BLOCKADE_LINE,
  S6_US_BASES,
} from "./lib/iranTokens";

const battleshipSrc = new URL("./assets/battleship.png", import.meta.url).href;
const submarineSrc = new URL("./assets/submarine.png", import.meta.url).href;
const containerShipSrc = new URL("./assets/container-ship.png", import.meta.url).href;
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
const meCenter = projection([MIDDLE_EAST_CENTER.lng, MIDDLE_EAST_CENTER.lat]) || [0, 0];

const CX = DIMS.width / 2;
const CY = DIMS.height / 2;

// Pre-compute Middle East country paths
const middleEastFeatures = worldData.features.filter((f) =>
  MIDDLE_EAST_COUNTRIES.has(f.properties.name),
);
const middleEastPaths = middleEastFeatures.map((f) => ({
  name: f.properties.name,
  d: pathGenerator(f),
}));

// Project Scene 1 jet formation — leader + wingman offset
const leaderStart = projection([S1_JET_LEADER.startLng, S1_JET_LEADER.startLat]) || [0, 0];
const leaderEnd = projection([S1_JET_LEADER.endLng, S1_JET_LEADER.endLat]) || [0, 0];
// Wingman offset: perpendicular to flight path + slightly behind
const flightAngle = Math.atan2(leaderEnd[1] - leaderStart[1], leaderEnd[0] - leaderStart[0]);
const perpX = Math.sin(flightAngle) * 25;    // offset perpendicular (right)
const perpY = -Math.cos(flightAngle) * 25;
const behindX = -Math.cos(flightAngle) * 30;  // offset behind
const behindY = -Math.sin(flightAngle) * 30;
const s1Formation = [
  { startX: leaderStart[0], startY: leaderStart[1], endX: leaderEnd[0], endY: leaderEnd[1] },
  { startX: leaderStart[0] + perpX + behindX, startY: leaderStart[1] + perpY + behindY,
    endX: leaderEnd[0] + perpX + behindX, endY: leaderEnd[1] + perpY + behindY },
];

// Pre-compute ME country centroids (projected) and explosion trigger frames
// The leader jet flies linearly from leaderStart to leaderEnd over frames [s1Start+15, s1End-10].
// For each country, find the parametric t where the jet is closest, then map to frame.
const jetsStart = T.s1Start + 15;
const jetsEnd = T.s1End - 10;
const jetDuration = jetsEnd - jetsStart;
// Evenly stagger explosions across the scene, one every few frames
const meCentroids = middleEastFeatures.map((f, i) => {
  const c = geoCentroid(f) as [number, number];
  const pos = projection(c) || [0, 0];
  const staggerGap = Math.floor(jetDuration / middleEastFeatures.length);
  const triggerFrame = jetsStart + 10 + i * staggerGap;
  return { name: f.properties.name, x: pos[0], y: pos[1], triggerFrame };
});

// Project Scene 2 positions — static
const indianOceanCenter = projection([INDIAN_OCEAN.lng, INDIAN_OCEAN.lat]) || [0, 0];
const s2SubPos = projection([S2_SUB_POS.lng, S2_SUB_POS.lat]) || [0, 0];
const s2ShipPos = projection([S2_SHIP_POS.lng, S2_SHIP_POS.lat]) || [0, 0];
const iranFeature = worldData.features.find((f) => f.properties.name === "Iran");
const iranCentroid = iranFeature ? projection(geoCentroid(iranFeature) as [number, number]) || [0, 0] : [0, 0];

// Scene 3: Project Iran launch point and drone targets
const iranLaunchPos = projection([IRAN_CENTER.lng, IRAN_CENTER.lat]) || [0, 0];
const s3TargetPositions = S3_DRONE_TARGETS.map((t) => {
  const pos = projection([t.lng, t.lat]) || [0, 0];
  return { x: pos[0], y: pos[1], label: t.label, country: t.country, color: t.color, glow: t.glow };
});
// Drone paths: each drone flies from a different location in Iran to its target
const s3DroneOriginPositions = S3_DRONE_ORIGINS.map((o) => projection([o.lng, o.lat]) || [0, 0]);
const s3DronePaths = s3TargetPositions.map((t, i) => ({
  startX: s3DroneOriginPositions[i][0], startY: s3DroneOriginPositions[i][1],
  endX: t.x, endY: t.y,
}));
// Gulf region center for camera
const gulfCenter = projection([50, 27]) || [0, 0];
// Map from country name → target color for highlighting
const s3CountryColorMap = new Map(S3_DRONE_TARGETS.map((t) => [t.country, { color: t.color, glow: t.glow }]));

// Scene 4: Project Hezbollah launch sites and Israeli targets
const levantCenter = projection([LEVANT_CENTER.lng, LEVANT_CENTER.lat]) || [0, 0];
const s4LaunchPositions = S4_LAUNCH_SITES.map((s) => projection([s.lng, s.lat]) || [0, 0]);
const s4TargetPositions = S4_ISRAEL_TARGETS.map((t) => {
  const pos = projection([t.lng, t.lat]) || [0, 0];
  return { x: pos[0], y: pos[1], label: t.label, delay: t.delay };
});

// Scene 5: Project Strait of Hormuz positions
const hormuzCenter = projection([STRAIT_OF_HORMUZ.lng, STRAIT_OF_HORMUZ.lat]) || [0, 0];
const s5TankerPaths = S5_TANKER_ROUTES.map((r) => ({
  start: projection([r.start.lng, r.start.lat]) || [0, 0],
  stop: projection([r.stop.lng, r.stop.lat]) || [0, 0],
}));
const s5BlockadeLeft = projection([S5_BLOCKADE_LINE.left.lng, S5_BLOCKADE_LINE.left.lat]) || [0, 0];
const s5BlockadeRight = projection([S5_BLOCKADE_LINE.right.lng, S5_BLOCKADE_LINE.right.lat]) || [0, 0];
// Camera tracking points: midpoint of ships' start → midpoint of ships' stop
const s5CamStart = projection([
  (S5_TANKER_ROUTES[0].start.lng + S5_TANKER_ROUTES[1].start.lng) / 2,
  (S5_TANKER_ROUTES[0].start.lat + S5_TANKER_ROUTES[1].start.lat) / 2,
]) || [0, 0];
const s5CamEnd = projection([
  (S5_TANKER_ROUTES[0].stop.lng + S5_TANKER_ROUTES[1].stop.lng) / 2,
  (S5_TANKER_ROUTES[0].stop.lat + S5_TANKER_ROUTES[1].stop.lat) / 2,
]) || [0, 0];

// Scene 6: Project US base positions and Iran center for rings
const iranCenterProj = projection([IRAN_CENTER.lng, IRAN_CENTER.lat]) || [0, 0];
const s6BasePositions = S6_US_BASES.map((b) => {
  const pos = projection([b.lng, b.lat]) || [0, 0];
  return { x: pos[0], y: pos[1], name: b.name, country: b.country };
});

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

export const IranConflict: React.FC = () => {
  const frame = useCurrentFrame();

  // ── Camera ──
  // Scene 4 camera targets
  const lebanonDeepPos = projection([35.5, 33.5]) || [0, 0]; // deep into Lebanon
  const israelNorthPos = projection([35.1, 32.85]) || [0, 0]; // northern Israel (Haifa area)

  // S4 camera keyframes:
  //   585→586: instant cut to deep Lebanon (120x)
  //   586→640: hold on Lebanon (show launch labels)
  //   640→690: track south following rockets, zoom out slightly (120→70)
  //   690→800: hold on Israel impacts (70x)
  //   800→860: zoom out to wide Levant (25x)
  const s4Frames = [T.s4Start, T.s4Start + 1, T.s4RocketsStart, T.s4RocketsStart + 50, T.s4ZoomOutStart, T.s4End];

  // S5 camera: cut to ships' start area, track NW with them toward strait, hold on blockade
  const s5Frames = [T.s5Start, T.s5Start + 1, T.s5BlockadeIn, T.s5End];

  // S6 camera: instant cut from 120x strait to wide ME view (~8x), slow zoom to 12x
  const s6Frames = [T.s6Start + 1, T.s6End];

  const scale = smooth(
    frame,
    [T.s1Start, T.s1End, T.s2Start + 20, T.s2Start + 90, T.s2End, T.s3Start, T.s3Start + 15, T.s3Start + 80, T.s3End, ...s4Frames, ...s5Frames, ...s6Frames],
    [3, 5, 5, 18, 18, 18, 6, 10, 12, 12, 200, 200, 140, 140, 60, 60, 80, 120, 120, 8, 12],
  );

  const focusX = smooth(
    frame,
    [T.s1Start, T.s1End, T.s2Start + 20, T.s2Start + 90, T.s2End, T.s3Start, T.s3Start + 15, T.s3Start + 80, T.s3End, ...s4Frames, ...s5Frames, ...s6Frames],
    [meCenter[0], meCenter[0], meCenter[0], indianOceanCenter[0], indianOceanCenter[0], indianOceanCenter[0], iranLaunchPos[0], gulfCenter[0], gulfCenter[0], gulfCenter[0], lebanonDeepPos[0], lebanonDeepPos[0], israelNorthPos[0], israelNorthPos[0], levantCenter[0], levantCenter[0], s5CamStart[0], s5CamEnd[0], s5CamEnd[0], meCenter[0], meCenter[0]],
  );

  const focusY = smooth(
    frame,
    [T.s1Start, T.s1End, T.s2Start + 20, T.s2Start + 90, T.s2End, T.s3Start, T.s3Start + 15, T.s3Start + 80, T.s3End, ...s4Frames, ...s5Frames, ...s6Frames],
    [meCenter[1], meCenter[1], meCenter[1], indianOceanCenter[1], indianOceanCenter[1], indianOceanCenter[1], iranLaunchPos[1], gulfCenter[1], gulfCenter[1], gulfCenter[1], lebanonDeepPos[1], lebanonDeepPos[1], israelNorthPos[1], israelNorthPos[1], levantCenter[1], levantCenter[1], s5CamStart[1], s5CamEnd[1], s5CamEnd[1], meCenter[1], meCenter[1]],
  );

  // ── SVG viewBox camera ──
  const vbW = DIMS.width / scale;
  const vbH = DIMS.height / scale;
  const vbX = focusX - vbW / 2;
  const vbY = focusY - vbH / 2;
  const cameraViewBox = `${vbX} ${vbY} ${vbW} ${vbH}`;
  const renderScale = Math.min(1.2, 4 / scale);

  // ── Scene 1: Red flash pulse across Middle East ──
  let meRedOpacity = 0;
  if (frame >= T.s1FlashStart && frame < T.s1End) {
    const elapsed = frame - T.s1FlashStart;
    const duration = T.s1End - T.s1FlashStart;
    // Uniform sinusoidal pulse throughout the scene
    meRedOpacity = 0.1 + 0.08 * Math.sin((elapsed / duration) * Math.PI * 16);
  }

  // ── SVG-coord → screen-pixel mapping ──
  const toScreen = (svgX: number, svgY: number) => ({
    x: ((svgX - vbX) / vbW) * DIMS.width,
    y: ((svgY - vbY) / vbH) * DIMS.height,
  });

  // ── Scene opacities ──
  const s1Opacity = smooth(frame, [T.s1Start, T.s1Start + 10, T.s1End - 10, T.s1End], [0, 1, 1, 0]);
  const s2Opacity = smooth(frame, [T.s2Start, T.s2Start + 15, T.s2End - 15, T.s2End], [0, 1, 1, 0]);
  const s3Opacity = smooth(frame, [T.s3Start, T.s3Start + 15, T.s3End - 15, T.s3End], [0, 1, 1, 0]);
  const s4Opacity = smooth(frame, [T.s4Start, T.s4Start + 15, T.s4End - 15, T.s4End], [0, 1, 1, 0]);
  const s5Opacity = smooth(frame, [T.s5Start, T.s5Start + 15, T.s5End - 15, T.s5End], [0, 1, 1, 0]);
  const s6Opacity = smooth(frame, [T.s6Start, T.s6Start + 15, T.s6End - 15, T.s6End], [0, 1, 1, 0]);

  // ── Scene 2: Naval positions (stationary) ──
  const s2ShipSinkProgress = frame >= T.s2Explosion ? smooth(frame, [T.s2Explosion, T.s2Explosion + 40], [0, 1]) : 0;

  return (
    <AbsoluteFill>
      {/* Dark background */}
      <div
        style={{
          position: "absolute",
          width: DIMS.width,
          height: DIMS.height,
          background: IR_COLORS.background,
        }}
      >
        {/* Subtle radial glow */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "radial-gradient(ellipse 80% 60% at 50% 50%, rgba(239, 68, 68, 0.06) 0%, transparent 70%)",
          }}
        />
      </div>

      <div
        style={{
          position: "absolute",
          width: DIMS.width,
          height: DIMS.height,
          opacity: s1Opacity,
        }}
      >
        {/* Base world map */}
        <svg
          width={DIMS.width}
          height={DIMS.height}
          viewBox={cameraViewBox}
          style={{ position: "absolute", top: 0, left: 0 }}
        >
          {worldData.features.map((feature, i) => {
            const d = pathGenerator(feature);
            if (!d) return null;
            const isME = MIDDLE_EAST_COUNTRIES.has(feature.properties.name);
            return (
              <path
                key={i}
                d={d}
                fill={isME ? "rgba(40, 20, 20, 0.8)" : IR_COLORS.land.fill}
                stroke={isME ? "rgba(255, 255, 255, 0.6)" : IR_COLORS.land.stroke}
                strokeWidth={isME ? 1.2 / scale : 0.8 / scale}
              />
            );
          })}
        </svg>

        {/* Middle East red flash overlay */}
        {meRedOpacity > 0 && (
          <svg
            width={DIMS.width}
            height={DIMS.height}
            viewBox={cameraViewBox}
            style={{ position: "absolute", top: 0, left: 0 }}
          >
            <defs>
              <filter id="me-red-glow">
                <feGaussianBlur stdDeviation={3 / scale} result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>
            {middleEastPaths.map((mp, i) =>
              mp.d ? (
                <path
                  key={i}
                  d={mp.d}
                  fill={`rgba(239, 68, 68, ${meRedOpacity.toFixed(3)})`}
                  stroke={`rgba(248, 113, 113, ${(meRedOpacity * 1.5).toFixed(3)})`}
                  strokeWidth={1 / scale}
                  filter="url(#me-red-glow)"
                />
              ) : null,
            )}
          </svg>
        )}

        {/* Scene 1: Jets flying across the region */}
        <svg
          width={DIMS.width}
          height={DIMS.height}
          viewBox={cameraViewBox}
          style={{ position: "absolute", top: 0, left: 0 }}
        >
          {/* Strike flashes at each ME country as jets pass */}
          {meCentroids.map((c, i) => {
            const elapsed = frame - c.triggerFrame;
            if (elapsed < 0 || elapsed > 30) return null;
            const t = elapsed / 30;
            // Quick bright flash that fades, expanding ring
            const flashOpacity = Math.max(0, 1 - t * 1.5);
            const s = 1 / scale; // unit scale factor
            const ringR = (40 + t * 120) * s;
            const dotR = (15 + t * 8) * s;
            return (
              <g key={`strike-${i}`}>
                {/* Outer expanding ring */}
                <circle cx={c.x} cy={c.y} r={ringR}
                  fill="none" stroke="#EF4444"
                  strokeWidth={2 * s}
                  opacity={flashOpacity * 0.6} />
                {/* Inner ring */}
                <circle cx={c.x} cy={c.y} r={ringR * 0.5}
                  fill="none" stroke="#F97316"
                  strokeWidth={1 * s}
                  opacity={flashOpacity * 0.4} />
                {/* Red glow */}
                <circle cx={c.x} cy={c.y} r={dotR * 3}
                  fill="#EF4444" opacity={flashOpacity * 0.2} />
                {/* Hot center dot */}
                <circle cx={c.x} cy={c.y} r={dotR}
                  fill="#FDE047" opacity={flashOpacity * 0.9} />
              </g>
            );
          })}

          {s1Formation.map((j, i) => (
            <FighterJet
              key={`s1-jet-${i}`}
              startX={j.startX}
              startY={j.startY}
              endX={j.endX}
              endY={j.endY}
              jetsStart={jetsStart + i * 3}
              jetsEnd={jetsEnd}
              renderScale={renderScale}
              variant="navy"
            />
          ))}
        </svg>
      </div>

      {/* ── Scene 2: US submarine sinks Iranian warship ── */}
      {s2Opacity > 0 && (() => {
        const subScreen = toScreen(s2SubPos[0], s2SubPos[1]);
        const shipScreen = toScreen(s2ShipPos[0], s2ShipPos[1]);
        const subOpacity = smooth(frame, [T.s2Start + 90, T.s2Start + 110], [0, 1]);
        const shipOpacity = smooth(frame, [T.s2ShipEnter, T.s2ShipEnter + 20], [0, 1]) * (1 - s2ShipSinkProgress);

        // Torpedo — fires from sub, long travel with smoke trail
        const torpedoActive = frame >= T.s2Torpedo && frame <= T.s2Explosion;
        const torpProgress = torpedoActive ? smooth(frame, [T.s2Torpedo, T.s2Explosion], [0, 1]) : 0;
        const torpX = subScreen.x + (shipScreen.x - subScreen.x) * torpProgress;
        const torpY = subScreen.y + (shipScreen.y - subScreen.y) * torpProgress;

        // Explosion at warship
        const expElapsed = frame - T.s2Explosion;
        const expActive = expElapsed >= 0 && expElapsed <= 50;

        // Wake trail helper
        const renderWake = (screenX: number, screenY: number, direction: 1 | -1, vi: number) => {
          const trails: React.ReactNode[] = [];
          for (let t = 1; t <= 8; t++) {
            const age = t / 8;
            const ripple = Math.sin(frame * 0.15 + t * 1.2 + vi * 2) * 0.3;
            const drift = Math.sin(frame * 0.08 + t * 0.8 + vi) * 4;
            const offsetAlong = t * 28;
            const tx = screenX - direction * offsetAlong;
            const ty = screenY + drift;
            const wakeW = (14 + age * 45) * (1 + ripple * 0.2);
            const wakeH = (3 + age * 5) * (1 + ripple * 0.3);
            const alpha = (1 - age) * (0.4 + ripple * 0.15);
            trails.push(
              <div key={`wake-${vi}-${t}`} style={{
                position: "absolute", left: tx, top: ty, width: wakeW, height: wakeH,
                transform: "translate(-50%, -50%)",
                background: `radial-gradient(ellipse, rgba(180, 220, 255, ${alpha.toFixed(3)}) 0%, transparent 70%)`,
                borderRadius: "50%", pointerEvents: "none",
              }} />,
            );
            // V-wake arms
            const armLen = (10 + age * 28) * (1 + ripple * 0.15);
            const armSway = Math.sin(frame * 0.12 + t * 0.9) * 4;
            const armAlpha = 0.3 * (1 - age) * (1 + ripple * 0.3);
            for (const side of [-1, 1]) {
              const armAngleRad = (side * (25 + armSway) * Math.PI) / 180 + (direction > 0 ? Math.PI : 0);
              const ax = tx + Math.cos(armAngleRad) * armLen;
              const ay = ty + Math.sin(armAngleRad) * armLen;
              trails.push(
                <div key={`arm-${vi}-${t}-${side}`} style={{
                  position: "absolute", left: (tx + ax) / 2, top: (ty + ay) / 2,
                  width: armLen, height: 1.8 + ripple * 0.5,
                  transform: `translate(-50%, -50%) rotate(${armAngleRad * (180 / Math.PI)}deg)`,
                  background: `rgba(180, 220, 255, ${armAlpha.toFixed(3)})`,
                  borderRadius: 1, pointerEvents: "none",
                }} />,
              );
            }
          }
          return trails;
        };

        // Torpedo smoke trail segments
        const renderTorpedoTrail = () => {
          if (!torpedoActive) return null;
          const segments: React.ReactNode[] = [];
          const count = 12;
          for (let i = 0; i < count; i++) {
            const segT = Math.max(0, torpProgress - (i * 0.06));
            if (segT <= 0) continue;
            const sx = subScreen.x + (shipScreen.x - subScreen.x) * segT;
            const sy = subScreen.y + (shipScreen.y - subScreen.y) * segT;
            const age = i / count;
            const drift = Math.sin(frame * 0.2 + i * 1.5) * (3 + age * 6);
            const size = 4 + age * 10;
            const alpha = (1 - age) * 0.3;
            segments.push(
              <div key={`smoke-${i}`} style={{
                position: "absolute", left: sx, top: sy + drift,
                width: size, height: size * 0.6,
                transform: "translate(-50%, -50%)", borderRadius: "50%",
                background: `rgba(200, 220, 240, ${alpha.toFixed(3)})`,
                pointerEvents: "none",
              }} />,
            );
          }
          return segments;
        };

        // Tilt animates from 0 (flat map) to 30deg as camera zooms in
        const tiltDeg = smooth(frame, [T.s2Start + 30, T.s2Start + 90], [0, 30]);

        return (
          <div style={{
            position: "absolute", width: DIMS.width, height: DIMS.height, opacity: s2Opacity,
            perspective: 1200, perspectiveOrigin: "50% 35%",
          }}>
            {/* 3D tilted scene container */}
            <div style={{
              position: "absolute", width: DIMS.width, height: DIMS.height,
              transform: `rotateX(${tiltDeg}deg)`,
              transformOrigin: "50% 50%",
              transformStyle: "preserve-3d",
            }}>
              {/* Ocean surface */}
              <div style={{
                position: "absolute", width: DIMS.width * 3, height: DIMS.height * 3,
                left: -DIMS.width, top: -DIMS.height, zIndex: 0,
                background: "radial-gradient(ellipse 80% 60% at 50% 40%, #0F2847 0%, #0B1D38 40%, #081628 70%, #060F1E 100%)",
              }}>
                {/* Subtle grid lines — only on ocean, under everything */}
                {(() => {
                  const gridOp = smooth(frame, [T.s2Start + 50, T.s2Start + 75], [0, 1]);
                  if (gridOp <= 0) return null;
                  return (
                    <div style={{
                      position: "absolute", inset: 0, opacity: gridOp,
                      backgroundImage: `
                        repeating-linear-gradient(0deg, transparent, transparent 79px, rgba(255,255,255,0.04) 79px, rgba(255,255,255,0.04) 80px),
                        repeating-linear-gradient(90deg, transparent, transparent 79px, rgba(255,255,255,0.04) 79px, rgba(255,255,255,0.04) 80px)
                      `,
                    }} />
                  );
                })()}
              </div>

              {/* Map layer with Iran highlighted */}
              <svg width={DIMS.width} height={DIMS.height} viewBox={cameraViewBox}
                style={{ position: "absolute", top: 0, left: 0, zIndex: 1 }}>
                {worldData.features.map((feature, i) => {
                  const d = pathGenerator(feature);
                  if (!d) return null;
                  const isIran = feature.properties.name === "Iran";
                  return <path key={i} d={d}
                    fill={isIran ? "rgba(239, 68, 68, 0.25)" : IR_COLORS.land.fill}
                    stroke={isIran ? "rgba(239, 68, 68, 0.8)" : IR_COLORS.land.stroke}
                    strokeWidth={isIran ? 2 / scale : 0.8 / scale} />;
                })}
              </svg>

              {/* Iran label — fades out as camera zooms into fight */}
              {(() => {
                const labelOp = smooth(frame, [T.s2Start + 15, T.s2Start + 25, T.s2Start + 40, T.s2Start + 55], [0, 1, 1, 0]);
                if (labelOp <= 0) return null;
                const labelPos = toScreen(iranCentroid[0], iranCentroid[1]);
                return (
                  <div style={{
                    position: "absolute", left: labelPos.x, top: labelPos.y,
                    transform: "translate(-50%, -50%)", pointerEvents: "none",
                    opacity: labelOp,
                    fontFamily: "Inter, system-ui, sans-serif", fontSize: 38, fontWeight: 700,
                    letterSpacing: "0.3em", color: "rgba(255, 255, 255, 0.9)",
                    textShadow: "0 0 20px rgba(239, 68, 68, 0.5), 0 2px 8px rgba(0,0,0,0.8)",
                    textTransform: "uppercase",
                  }}>
                    IRAN
                  </div>
                );
              })()}

              {/* Water surface reflections */}
              <div style={{
                position: "absolute", inset: 0,
                background: `radial-gradient(ellipse 60% 30% at 50% 45%, rgba(59, 130, 246, 0.06) 0%, transparent 70%)`,
              }} />


              {/* Submarine */}
              {subOpacity > 0 && (
                <div style={{
                  position: "absolute", left: subScreen.x, top: subScreen.y,
                  transform: "translate(-50%, -50%)",
                  pointerEvents: "none", opacity: subOpacity,
                }}>
                  <Img src={submarineSrc} style={{
                    width: 240, height: "auto",
                    filter: "drop-shadow(0 6px 16px rgba(0,0,0,0.9)) drop-shadow(0 0 25px rgba(59,130,246,0.6)) sepia(1) saturate(3) hue-rotate(190deg) brightness(0.7)",
                  }} />
                </div>
              )}

              {/* Iranian warship */}
              {shipOpacity > 0 && (
                <div style={{
                  position: "absolute", left: shipScreen.x, top: shipScreen.y,
                  transform: `translate(-50%, -50%) scaleX(-1) ${s2ShipSinkProgress > 0 ? `rotate(${s2ShipSinkProgress * 15}deg) scale(${1 - s2ShipSinkProgress * 0.4})` : ""}`,
                  pointerEvents: "none", opacity: shipOpacity,
                }}>
                  <Img src={battleshipSrc} style={{
                    width: 280, height: "auto",
                    filter: "drop-shadow(0 6px 16px rgba(0,0,0,0.9)) drop-shadow(0 0 25px rgba(74,222,128,0.5)) brightness(0.8) sepia(0.4) saturate(2) hue-rotate(90deg)",
                  }} />
                </div>
              )}

              {/* US flag above submarine */}
              {subOpacity > 0 && (
                <div style={{
                  position: "absolute", left: subScreen.x, top: subScreen.y - 90,
                  transform: "translate(-50%, -50%)", pointerEvents: "none", opacity: subOpacity,
                }}>
                  <svg width={52} height={52} viewBox="0 0 36 36">
                    <defs>
                      <clipPath id="us-flag-clip"><circle cx={18} cy={18} r={16} /></clipPath>
                    </defs>
                    <circle cx={18} cy={18} r={17} fill="none" stroke="rgba(255,255,255,0.5)" strokeWidth={1.5} />
                    <g clipPath="url(#us-flag-clip)">
                      {/* Red and white stripes */}
                      {[0,1,2,3,4,5,6,7,8,9,10,11,12].map((i) => (
                        <rect key={i} x={2} y={2 + i * 2.46} width={32} height={2.46}
                          fill={i % 2 === 0 ? "#B22234" : "#FFFFFF"} />
                      ))}
                      {/* Blue canton */}
                      <rect x={2} y={2} width={13} height={17} fill="#3C3B6E" />
                      {/* Stars (simplified — small dots) */}
                      {[
                        [5,5],[8,5],[11,5],
                        [3.5,7.5],[6.5,7.5],[9.5,7.5],[12.5,7.5],
                        [5,10],[8,10],[11,10],
                        [3.5,12.5],[6.5,12.5],[9.5,12.5],[12.5,12.5],
                        [5,15],[8,15],[11,15],
                      ].map(([cx, cy], si) => (
                        <circle key={si} cx={cx} cy={cy} r={0.7} fill="#FFFFFF" />
                      ))}
                    </g>
                  </svg>
                </div>
              )}

              {/* Iran flag above warship */}
              {shipOpacity > 0 && (
                <div style={{
                  position: "absolute", left: shipScreen.x, top: shipScreen.y - 95,
                  transform: "translate(-50%, -50%)", pointerEvents: "none", opacity: shipOpacity,
                }}>
                  <svg width={52} height={52} viewBox="0 0 36 36">
                    <defs>
                      <clipPath id="ir-flag-clip"><circle cx={18} cy={18} r={16} /></clipPath>
                    </defs>
                    <circle cx={18} cy={18} r={17} fill="none" stroke="rgba(255,255,255,0.5)" strokeWidth={1.5} />
                    <g clipPath="url(#ir-flag-clip)">
                      {/* Green stripe */}
                      <rect x={2} y={2} width={32} height={10.67} fill="#239F40" />
                      {/* White stripe */}
                      <rect x={2} y={12.67} width={32} height={10.67} fill="#FFFFFF" />
                      {/* Red stripe */}
                      <rect x={2} y={23.34} width={32} height={10.67} fill="#DA0000" />
                      {/* Emblem (simplified red circle) */}
                      <circle cx={18} cy={18} r={3.5} fill="#DA0000" />
                    </g>
                  </svg>
                </div>
              )}

              {/* Torpedo smoke trail */}
              {renderTorpedoTrail()}

              {/* Torpedo head */}
              {torpedoActive && (
                <div style={{
                  position: "absolute", left: torpX, top: torpY,
                  transform: "translate(-50%, -50%)", pointerEvents: "none",
                }}>
                  <div style={{
                    width: 10, height: 10, borderRadius: "50%",
                    background: "#FDE047",
                    boxShadow: "0 0 16px #FDE047, 0 0 32px rgba(253,224,71,0.6), 0 0 48px rgba(249,115,22,0.3)",
                  }} />
                </div>
              )}

              {/* Explosion on warship — multi-layered */}
              {expActive && (() => {
                const t = expElapsed / 50;
                const expOp = Math.max(0, 1 - t * 1.1);
                const r = 40 + t * 100;
                const flash = expElapsed < 5 ? 1 : 0;
                return (
                  <>
                    {/* Screen flash */}
                    {flash > 0 && (
                      <div style={{
                        position: "absolute", inset: 0,
                        background: `rgba(253, 224, 71, ${(0.15 * (1 - expElapsed / 5)).toFixed(3)})`,
                        pointerEvents: "none",
                      }} />
                    )}
                    <div style={{
                      position: "absolute", left: shipScreen.x, top: shipScreen.y,
                      transform: "translate(-50%, -50%)", pointerEvents: "none",
                    }}>
                      {/* Outer shockwave ring */}
                      <div style={{
                        position: "absolute", left: "50%", top: "50%",
                        width: r * 3, height: r * 3,
                        transform: "translate(-50%, -50%)", borderRadius: "50%",
                        border: `2px solid rgba(239, 68, 68, ${(expOp * 0.4).toFixed(3)})`,
                        pointerEvents: "none",
                      }} />
                      {/* Main fireball */}
                      <div style={{
                        width: r * 2, height: r * 2, borderRadius: "50%",
                        transform: "translate(-0%, -0%)",
                        background: `radial-gradient(circle,
                          rgba(255,255,255,${(expOp * 0.8).toFixed(2)}) 0%,
                          rgba(253,224,71,${(expOp * 0.9).toFixed(2)}) 15%,
                          rgba(249,115,22,${(expOp * 0.7).toFixed(2)}) 40%,
                          rgba(239,68,68,${(expOp * 0.4).toFixed(2)}) 65%,
                          rgba(0,0,0,${(expOp * 0.2).toFixed(2)}) 85%,
                          transparent 100%)`,
                        boxShadow: `0 0 ${r}px rgba(249,115,22,${(expOp * 0.5).toFixed(2)}), 0 0 ${r * 2}px rgba(239,68,68,${(expOp * 0.3).toFixed(2)})`,
                      }} />
                    </div>
                  </>
                );
              })()}
            </div>

            {/* Scene 2 text — outside the 3D container so it stays flat */}
            {(() => {
              const txtOp = smooth(frame, [T.s2TextIn, T.s2TextIn + 15, T.s2TextOut - 15, T.s2TextOut], [0, 1, 1, 0]);
              if (txtOp <= 0) return null;
              return (
                <div style={{
                  position: "absolute", bottom: 400, left: 0, right: 0,
                  textAlign: "center", opacity: txtOp, pointerEvents: "none",
                }}>
                  <div style={{
                    fontFamily: "Inter, system-ui, sans-serif", fontSize: 56, fontWeight: 800,
                    letterSpacing: "0.1em", color: "#FFFFFF", lineHeight: 1.4,
                    textShadow: "0 0 30px rgba(255,255,255,0.5), 0 2px 8px rgba(0,0,0,0.8)",
                    textTransform: "uppercase",
                  }}>
                    US SUBMARINE SINKS
                    <br />
                    <span style={{ color: "#EF4444" }}>IRANIAN WARSHIP</span>
                  </div>
                </div>
              );
            })()}
          </div>
        );
      })()}

      {/* ── Scene 3: Iranian drones attack Gulf states ── */}
      {s3Opacity > 0 && (
        <div style={{
          position: "absolute", width: DIMS.width, height: DIMS.height, opacity: s3Opacity,
        }}>
          <svg
            width={DIMS.width}
            height={DIMS.height}
            viewBox={cameraViewBox}
            style={{ position: "absolute", top: 0, left: 0 }}
          >
            {/* Map — Iran red, target countries highlighted with unique colors after drones arrive */}
            {worldData.features.map((feature, i) => {
              const d = pathGenerator(feature);
              if (!d) return null;
              const isIran = feature.properties.name === "Iran";
              const targetInfo = s3CountryColorMap.get(feature.properties.name);
              // Target countries fade in their highlight color as camera zooms out
              const targetReveal = targetInfo
                ? smooth(frame, [T.s3Start + 60, T.s3Start + 100], [0, 1])
                : 0;
              let fill: string = IR_COLORS.land.fill;
              let stroke: string = IR_COLORS.land.stroke;
              let sw = 0.8 / scale;
              if (isIran) {
                fill = "rgba(239, 68, 68, 0.3)";
                stroke = "rgba(239, 68, 68, 0.8)";
                sw = 2 / scale;
              } else if (targetInfo && targetReveal > 0) {
                const r = parseInt(targetInfo.color.slice(1, 3), 16);
                const g = parseInt(targetInfo.color.slice(3, 5), 16);
                const b = parseInt(targetInfo.color.slice(5, 7), 16);
                fill = `rgba(${r},${g},${b},${(0.25 * targetReveal).toFixed(2)})`;
                stroke = `rgba(${r},${g},${b},${(0.7 * targetReveal).toFixed(2)})`;
                sw = (1.5 / scale) * targetReveal;
              }
              return <path key={i} d={d} fill={fill} stroke={stroke} strokeWidth={sw} />;
            })}

            {/* Iran label — visible while zoomed on Iran, fades as we zoom out */}
            {(() => {
              const labelOp = smooth(frame, [T.s3Start + 5, T.s3Start + 15, T.s3Start + 50, T.s3Start + 70], [0, 1, 1, 0]);
              if (labelOp <= 0) return null;
              return (
                <text
                  x={iranLaunchPos[0]}
                  y={iranLaunchPos[1] - 14 / scale}
                  textAnchor="middle"
                  fill="rgba(255, 255, 255, 0.95)"
                  fontSize={28 / scale}
                  fontFamily="Inter, system-ui, sans-serif"
                  fontWeight={700}
                  letterSpacing="0.3em"
                  opacity={labelOp}
                >
                  IRAN
                </text>
              );
            })()}

            {/* Drone swarm — flies from scattered Iran locations to targets */}
            <DroneSwarm
              drones={s3DronePaths}
              enterFrame={T.s3DroneEnter}
              exitFrame={T.s3DroneExit}
              renderScale={renderScale * 0.6}
              color="#4ADE80"
              colorLight="#86EFAC"
            />

            {/* Brief flash explosions at each target when drones arrive */}
            {s3TargetPositions.map((target, i) => (
              <Explosion
                key={`s3-exp-${i}`}
                cx={target.x}
                cy={target.y}
                triggerFrame={T.s3DroneExit}
                label=""
                renderScale={renderScale * 0.3}
              />
            ))}
          </svg>

          {/* City labels with pointer lines — rendered ON TOP of SVG/explosions */}
          {(() => {
            // Label offsets to avoid overlap — [dx, dy] from city position
            const labelOffsets: [number, number][] = [
              [-180, 70],   // Riyadh — far left & down
              [140, 120],   // Dubai — far right & far down
              [-60, -100],  // Kuwait City — up
              [-200, -30],  // Bahrain — far left
              [-180, 120],  // Doha — far left & far down
              [160, -30],   // Muscat — far right
            ];
            return s3TargetPositions.map((target, i) => {
              const labelOp = smooth(frame, [T.s3DroneExit + 15 + i * 3, T.s3DroneExit + 25 + i * 3], [0, 1]);
              if (labelOp <= 0) return null;
              const pos = toScreen(target.x, target.y);
              const [dx, dy] = labelOffsets[i];
              const labelX = pos.x + dx;
              const labelY = pos.y + dy;
              return (
                <div key={`s3-city-${i}`} style={{
                  position: "absolute", inset: 0, pointerEvents: "none", opacity: labelOp,
                }}>
                  {/* Pointer line from dot to label */}
                  <svg style={{ position: "absolute", inset: 0 }} width={DIMS.width} height={DIMS.height}>
                    <line
                      x1={pos.x} y1={pos.y}
                      x2={labelX} y2={labelY}
                      stroke={target.color} strokeWidth={2.5} opacity={0.8}
                    />
                  </svg>
                  {/* Dot at city location */}
                  <div style={{
                    position: "absolute", left: pos.x, top: pos.y,
                    transform: "translate(-50%, -50%)",
                  }}>
                    <div style={{
                      width: 14, height: 14, borderRadius: "50%",
                      background: target.color,
                      boxShadow: `0 0 12px ${target.glow}, 0 0 24px ${target.glow}`,
                      border: "2px solid rgba(255,255,255,0.5)",
                    }} />
                  </div>
                  {/* Label text — pops up toward viewer with 3D perspective */}
                  <div style={{
                    position: "absolute", left: labelX, top: labelY,
                    transform: "translate(-50%, -50%)",
                    perspective: 600,
                    textAlign: "center",
                  }}>
                    <div style={{
                      fontFamily: "Inter, system-ui, sans-serif", fontSize: 26, fontWeight: 700,
                      letterSpacing: "0.1em", color: target.color,
                      textShadow: `0 0 12px ${target.glow}, 0 0 24px ${target.glow}, 0 1px 4px rgba(0,0,0,0.9)`,
                      textTransform: "uppercase", whiteSpace: "nowrap",
                      background: "rgba(10, 15, 22, 0.75)",
                      padding: "4px 12px", borderRadius: 6,
                      transform: `rotateX(-25deg) translateZ(30px)`,
                      transformOrigin: "center bottom",
                      boxShadow: `0 8px 20px rgba(0,0,0,0.5), 0 0 15px ${target.glow}`,
                    }}>
                      {target.label}
                    </div>
                  </div>
                </div>
              );
            });
          })()}

        </div>
      )}

      {/* ── Scene 4: Hezbollah rockets from Lebanon into Israel ── */}
      {s4Opacity > 0 && (
        <div style={{
          position: "absolute", width: DIMS.width, height: DIMS.height, opacity: s4Opacity,
        }}>
          <svg
            width={DIMS.width}
            height={DIMS.height}
            viewBox={cameraViewBox}
            style={{ position: "absolute", top: 0, left: 0 }}
          >
            {/* Glow filters for Lebanon and Israel */}
            <defs>
              <filter id="s4-lebanon-glow" x="-50%" y="-50%" width="200%" height="200%">
                <feGaussianBlur stdDeviation={4 / scale} result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
              <filter id="s4-israel-glow" x="-50%" y="-50%" width="200%" height="200%">
                <feGaussianBlur stdDeviation={4 / scale} result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {/* Map — base countries */}
            {worldData.features.map((feature, i) => {
              const d = pathGenerator(feature);
              if (!d) return null;
              const name = feature.properties.name;
              const isLebanon = name === "Lebanon";
              const isIsrael = name === "Israel";
              const isME = MIDDLE_EAST_COUNTRIES.has(name);
              const israelReveal = isIsrael ? smooth(frame, [T.s4Start + 50, T.s4Start + 75], [0, 1]) : 0;
              if (isLebanon || (isIsrael && israelReveal > 0)) return null; // render separately
              let fill: string = isME ? "rgba(40, 20, 20, 0.8)" : IR_COLORS.land.fill;
              let stroke: string = isME ? "rgba(255, 255, 255, 0.15)" : IR_COLORS.land.stroke;
              return <path key={i} d={d} fill={fill} stroke={stroke} strokeWidth={0.5 / scale} />;
            })}

            {/* Lebanon — layered glow effect */}
            {(() => {
              const lbFeature = worldData.features.find((f) => f.properties.name === "Lebanon");
              const d = lbFeature ? pathGenerator(lbFeature) : null;
              if (!d) return null;
              const pulse = 0.35 + 0.08 * Math.sin((frame - T.s4Start) * 0.15);
              return (
                <g>
                  {/* Outer glow */}
                  <path d={d} fill={`rgba(249, 115, 22, ${(pulse * 0.3).toFixed(3)})`}
                    stroke="rgba(249, 115, 22, 0.6)" strokeWidth={6 / scale}
                    filter="url(#s4-lebanon-glow)" />
                  {/* Main fill */}
                  <path d={d} fill={`rgba(249, 115, 22, ${pulse.toFixed(3)})`}
                    stroke="rgba(255, 180, 100, 0.9)" strokeWidth={2 / scale} />
                  {/* Inner highlight */}
                  <path d={d} fill="rgba(255, 200, 130, 0.08)"
                    stroke="none" />
                </g>
              );
            })()}

            {/* Israel — layered glow, fades in */}
            {(() => {
              const ilFeature = worldData.features.find((f) => f.properties.name === "Israel");
              const d = ilFeature ? pathGenerator(ilFeature) : null;
              if (!d) return null;
              const israelReveal = smooth(frame, [T.s4Start + 50, T.s4Start + 75], [0, 1]);
              if (israelReveal <= 0) return null;
              const pulse = 0.3 + 0.06 * Math.sin((frame - T.s4Start) * 0.12);
              return (
                <g opacity={israelReveal}>
                  {/* Outer glow */}
                  <path d={d} fill={`rgba(59, 130, 246, ${(pulse * 0.25).toFixed(3)})`}
                    stroke="rgba(59, 130, 246, 0.5)" strokeWidth={6 / scale}
                    filter="url(#s4-israel-glow)" />
                  {/* Main fill */}
                  <path d={d} fill={`rgba(59, 130, 246, ${pulse.toFixed(3)})`}
                    stroke="rgba(130, 180, 255, 0.9)" strokeWidth={2 / scale} />
                  {/* Inner highlight */}
                  <path d={d} fill="rgba(150, 200, 255, 0.06)"
                    stroke="none" />
                </g>
              );
            })()}


            {/* Ballistic arc missiles — Frontline style */}
            {[0, 4, 5].map((idx) => {
              const target = s4TargetPositions[idx];
              const launch = s4LaunchPositions[idx % s4LaunchPositions.length];
              const launchFrame = T.s4RocketsStart + target.delay;
              const flightDuration = 40;
              const elapsed = frame - launchFrame;
              if (elapsed < 0 || elapsed > flightDuration + 20) return null;

              const progress = Math.min(1, elapsed / flightDuration);
              const sx = launch[0], sy = launch[1], ex = target.x, ey = target.y;
              const dist = Math.hypot(ex - sx, ey - sy);
              const arcH = dist * 0.3;
              const mx = (sx + ex) / 2;
              const my = Math.min(sy, ey) - arcH;
              const arc = (t: number) => {
                const u = 1 - t;
                return { x: u * u * sx + 2 * u * t * mx + t * t * ex, y: u * u * sy + 2 * u * t * my + t * t * ey };
              };

              const head = arc(progress);
              const fadeOut = progress >= 1 ? Math.max(0, 1 - (elapsed - flightDuration) / 10) : 1;
              const trailFade = progress > 0.88 ? (1 - progress) / 0.12 : 1;
              const mu = vbW / DIMS.width * 4; // missile unit scaled to screen

              // Smoke trail
              const smokeNodes: React.ReactNode[] = [];
              const smokeStart = Math.max(0, progress - 0.5);
              for (let sk = 0; sk < 20; sk++) {
                const st = smokeStart + (progress - smokeStart) * (sk / 20);
                const sp = arc(st);
                const age = (progress - st) / 0.5;
                smokeNodes.push(
                  <circle key={`smoke-${sk}`} cx={sp.x} cy={sp.y}
                    r={(2 + age * 8) * mu} fill="#475569"
                    opacity={fadeOut * trailFade * Math.max(0, 0.25 * (1 - age * age))} />
                );
              }

              // Engine exhaust trail path
              const trailBegin = Math.max(0, progress - 0.25);
              const trailPath: string[] = [];
              for (let s = 0; s <= 30; s++) {
                const tt = trailBegin + (progress - trailBegin) * (s / 30);
                const pt = arc(tt);
                trailPath.push(`${s === 0 ? "M" : "L"}${pt.x.toFixed(3)},${pt.y.toFixed(3)}`);
              }
              const d = trailPath.join(" ");

              return (
                <g key={`s4-rocket-${idx}`} opacity={fadeOut}>
                  {smokeNodes}
                  <g opacity={trailFade}>
                    {/* Outer glow */}
                    <path d={d} fill="none" stroke="#EF4444" strokeWidth={12 * mu} opacity={0.15} strokeLinecap="round" />
                    {/* Bright mid trail */}
                    <path d={d} fill="none" stroke="#EF4444" strokeWidth={5 * mu} opacity={0.55} strokeLinecap="round" />
                    {/* Hot core */}
                    <path d={d} fill="none" stroke="#FDE047" strokeWidth={2 * mu} opacity={0.8} strokeLinecap="round" />
                    {/* White-hot inner */}
                    <path d={d} fill="none" stroke="white" strokeWidth={0.6 * mu} opacity={0.5} strokeLinecap="round" />
                    {/* Warhead */}
                    <circle cx={head.x} cy={head.y} r={16 * mu} fill="#EF4444" opacity={0.08} />
                    <circle cx={head.x} cy={head.y} r={10 * mu} fill="#EF4444" opacity={0.2} />
                    <circle cx={head.x} cy={head.y} r={5 * mu} fill="#EF4444" opacity={0.55} />
                    <circle cx={head.x} cy={head.y} r={2.5 * mu} fill="#FDE047" opacity={0.95} />
                    <circle cx={head.x} cy={head.y} r={1 * mu} fill="white" />
                  </g>
                </g>
              );
            })}

            {/* Impact flashes at labeled targets — synced with 40-frame flight */}
            {[0, 4, 5].map((idx) => {
              const target = s4TargetPositions[idx];
              const impactFrame = T.s4RocketsStart + target.delay + 40;
              const elapsed = frame - impactFrame;
              if (elapsed < 0 || elapsed > 30) return null;
              const t = elapsed / 30;
              const flashOp = Math.max(0, 1 - t * 1.2);
              const mu = (vbW / DIMS.width) * 4;
              return (
                <g key={`s4-flash-${idx}`}>
                  {/* Expanding shockwave ring */}
                  <circle cx={target.x} cy={target.y} r={(4 + t * 20) * mu}
                    fill="none" stroke="#EF4444" strokeWidth={1.5 * mu} opacity={flashOp * 0.5} />
                  {/* Bright core flash */}
                  <circle cx={target.x} cy={target.y} r={(2 + t * 4) * mu}
                    fill="#FDE047" opacity={flashOp * 0.8} />
                  {/* Outer glow */}
                  <circle cx={target.x} cy={target.y} r={(6 + t * 15) * mu}
                    fill="#EF4444" opacity={flashOp * 0.12} />
                </g>
              );
            })}

          </svg>

          {/* Country labels — fixed position at top of screen */}
          {(() => {
            const lebanonLabelOp = smooth(frame, [T.s4Start + 5, T.s4Start + 20, T.s4ImpactLabelsOut - 20, T.s4ImpactLabelsOut], [0, 1, 1, 0]);
            const israelLabelOp = smooth(frame, [T.s4RocketsStart + 40, T.s4RocketsStart + 55, T.s4ImpactLabelsOut - 10, T.s4ImpactLabelsOut], [0, 1, 1, 0]);
            const labelStyle: React.CSSProperties = {
              fontFamily: "Inter, system-ui, sans-serif", fontWeight: 800,
              letterSpacing: "0.15em", textTransform: "uppercase",
              padding: "8px 24px", borderRadius: 8, whiteSpace: "nowrap" as const,
            };
            return (
              <>
                {/* Lebanon — tracks country centroid */}
                {(() => {
                  const lbFeature = worldData.features.find((f) => f.properties.name === "Lebanon");
                  const lbCentroid = lbFeature ? geoCentroid(lbFeature as any) : null;
                  const lbPos = lbCentroid ? projection(lbCentroid) : null;
                  const lbScreen = lbPos ? toScreen(lbPos[0], lbPos[1]) : { x: 540, y: 200 };
                  return (
                    <div style={{
                      position: "absolute",
                      left: lbScreen.x - 100,
                      top: lbScreen.y - 180,
                      pointerEvents: "none", opacity: lebanonLabelOp, textAlign: "center",
                    }}>
                      <div style={{
                        ...labelStyle, fontSize: 44, color: "#F97316",
                        background: "rgba(10, 15, 22, 0.7)",
                        boxShadow: "0 0 30px rgba(249, 115, 22, 0.3)",
                        border: "1px solid rgba(249, 115, 22, 0.3)",
                      }}>
                        LEBANON
                      </div>
                    </div>
                  );
                })()}
                {/* Israel — bottom left */}
                {israelLabelOp > 0 && (
                  <div style={{
                    position: "absolute", bottom: 350, left: 60,
                    pointerEvents: "none", opacity: israelLabelOp,
                  }}>
                    <div style={{
                      ...labelStyle, fontSize: 44, color: "#3B82F6",
                      background: "rgba(10, 15, 22, 0.7)",
                      boxShadow: "0 0 30px rgba(59, 130, 246, 0.3)",
                      border: "1px solid rgba(59, 130, 246, 0.3)",
                    }}>
                      ISRAEL
                    </div>
                  </div>
                )}
              </>
            );
          })()}

          {/* City labels — Lebanon launch sites (crosshair target pointers in SVG + HTML text) */}
          {[
            { idx: 0, name: "Tyre" },
            { idx: 2, name: "Sidon" },
          ].map(({ idx, name }) => {
            const site = S4_LAUNCH_SITES[idx];
            const pos = projection([site.lng, site.lat]) || [0, 0];
            const screen = toScreen(pos[0], pos[1]);
            const labelOp = smooth(frame, [T.s4LaunchLabelsIn, T.s4LaunchLabelsIn + 15, T.s4LaunchLabelsOut - 10, T.s4LaunchLabelsOut], [0, 1, 1, 0]);
            if (labelOp <= 0) return null;
            return (
              <div key={`s4-lb-label-${idx}`} style={{
                position: "absolute", left: 0, top: 0,
                width: DIMS.width, height: DIMS.height,
                pointerEvents: "none", opacity: labelOp,
              }}>
                {/* Crosshair target — SVG overlay */}
                <svg style={{ position: "absolute", left: 0, top: 0, width: DIMS.width, height: DIMS.height, pointerEvents: "none" }}>
                  {/* Outer ring */}
                  <circle cx={screen.x} cy={screen.y} r={36} fill="none" stroke="#4ADE80" strokeWidth={2.5} opacity={0.8} />
                  {/* Inner ring */}
                  <circle cx={screen.x} cy={screen.y} r={18} fill="none" stroke="#4ADE80" strokeWidth={2} opacity={0.9} />
                  {/* Crosshair lines */}
                  <line x1={screen.x - 46} y1={screen.y} x2={screen.x - 22} y2={screen.y} stroke="#4ADE80" strokeWidth={2} opacity={0.85} />
                  <line x1={screen.x + 22} y1={screen.y} x2={screen.x + 46} y2={screen.y} stroke="#4ADE80" strokeWidth={2} opacity={0.85} />
                  <line x1={screen.x} y1={screen.y - 46} x2={screen.x} y2={screen.y - 22} stroke="#4ADE80" strokeWidth={2} opacity={0.85} />
                  <line x1={screen.x} y1={screen.y + 22} x2={screen.x} y2={screen.y + 46} stroke="#4ADE80" strokeWidth={2} opacity={0.85} />
                  {/* Center dot */}
                  <circle cx={screen.x} cy={screen.y} r={5} fill="#4ADE80" opacity={1} />
                </svg>
                {/* Text label */}
                <div style={{
                  position: "absolute",
                  left: screen.x + 52, top: screen.y - 16,
                  fontFamily: "Inter, system-ui, sans-serif",
                  fontSize: 30, fontWeight: 700,
                  color: "#FFFFFF",
                  textShadow: "0 0 12px rgba(239,68,68,0.6), 0 1px 4px rgba(0,0,0,0.9)",
                  textTransform: "uppercase",
                  letterSpacing: "0.1em",
                  whiteSpace: "nowrap",
                }}>
                  {name}
                </div>
              </div>
            );
          })}

          {/* City labels — Israel targets (appear after impacts, disappear before zoom out) */}
          {[
            { idx: 4, textDy: -10 },   // Nahariya — slightly above
            { idx: 0, textDy: 0 },     // Haifa — text inline
            { idx: 5, textDy: 35 },    // Nazareth — text below
          ].map(({ idx, textDy }) => {
            const target = s4TargetPositions[idx];
            const impactFrame = T.s4RocketsStart + target.delay + 40;
            const showStart = Math.max(T.s4ImpactLabelsIn, impactFrame + 5);
            const labelOp = smooth(frame, [showStart, showStart + 12, T.s4ImpactLabelsOut - 10, T.s4ImpactLabelsOut], [0, 1, 1, 0]);
            if (labelOp <= 0) return null;
            const screen = toScreen(target.x, target.y);
            return (
              <div key={`s4-il-label-${idx}`} style={{
                position: "absolute", left: 0, top: 0,
                width: DIMS.width, height: DIMS.height,
                pointerEvents: "none",
                opacity: labelOp,
              }}>
                {/* Dot — anchored at geographic position */}
                <div style={{
                  position: "absolute",
                  left: screen.x - 7, top: screen.y - 7,
                  width: 14, height: 14, borderRadius: "50%",
                  background: "#EF4444",
                  boxShadow: "0 0 10px rgba(239,68,68,0.8), 0 0 20px rgba(239,68,68,0.4)",
                }} />
                {/* Text — offset to avoid overlap */}
                <div style={{
                  position: "absolute",
                  left: screen.x + 22,
                  top: screen.y - 14 + textDy,
                  fontFamily: "Inter, system-ui, sans-serif",
                  fontSize: 28, fontWeight: 700,
                  color: "#FFFFFF",
                  textShadow: "0 0 10px rgba(239,68,68,0.5), 0 1px 4px rgba(0,0,0,0.9)",
                  textTransform: "uppercase",
                  letterSpacing: "0.08em",
                  whiteSpace: "nowrap",
                }}>
                  {target.label}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ── Scene 5: Shipping Crisis — Strait of Hormuz ── */}
      {s5Opacity > 0 && (
        <div style={{
          position: "absolute", width: DIMS.width, height: DIMS.height, opacity: s5Opacity,
        }}>
          <svg
            width={DIMS.width}
            height={DIMS.height}
            viewBox={cameraViewBox}
            style={{ position: "absolute", top: 0, left: 0 }}
          >
            {/* Base map — ME countries tinted */}
            {worldData.features.map((feature, i) => {
              const d = pathGenerator(feature);
              if (!d) return null;
              const isME = MIDDLE_EAST_COUNTRIES.has(feature.properties.name);
              return (
                <path
                  key={i}
                  d={d}
                  fill={isME ? "rgba(40, 20, 20, 0.8)" : IR_COLORS.land.fill}
                  stroke={isME ? "rgba(255, 255, 255, 0.15)" : IR_COLORS.land.stroke}
                  strokeWidth={0.5 / scale}
                />
              );
            })}

            {/* Iran highlighted green */}
            {(() => {
              const iranF = worldData.features.find((f) => f.properties.name === "Iran");
              const d = iranF ? pathGenerator(iranF) : null;
              if (!d) return null;
              return <path d={d} fill="rgba(34, 197, 94, 0.5)" stroke="rgba(74, 222, 128, 0.9)" strokeWidth={1.5 / scale} />;
            })()}

            {/* Red blockade line across the strait */}
            {frame >= T.s5BlockadeIn && (() => {
              const bElapsed = frame - T.s5BlockadeIn;
              const bFadeIn = Math.min(1, bElapsed / 15);
              const bw = 4.5 / scale;
              const pulse = 0.7 + 0.3 * Math.sin(bElapsed * 0.12);
              return (
                <g opacity={bFadeIn}>
                  {/* Wide outer glow */}
                  <line x1={s5BlockadeLeft[0]} y1={s5BlockadeLeft[1]}
                    x2={s5BlockadeRight[0]} y2={s5BlockadeRight[1]}
                    stroke="#EF4444" strokeWidth={bw * 8} opacity={0.1 * pulse}
                    strokeLinecap="round" />
                  {/* Red glow line */}
                  <line x1={s5BlockadeLeft[0]} y1={s5BlockadeLeft[1]}
                    x2={s5BlockadeRight[0]} y2={s5BlockadeRight[1]}
                    stroke="#EF4444" strokeWidth={bw * 4} opacity={0.2 * pulse}
                    strokeLinecap="round" />
                  {/* Main barrier line */}
                  <line x1={s5BlockadeLeft[0]} y1={s5BlockadeLeft[1]}
                    x2={s5BlockadeRight[0]} y2={s5BlockadeRight[1]}
                    stroke="#EF4444" strokeWidth={bw * 2} opacity={0.8 * pulse}
                    strokeLinecap="round" />
                  {/* Bright core */}
                  <line x1={s5BlockadeLeft[0]} y1={s5BlockadeLeft[1]}
                    x2={s5BlockadeRight[0]} y2={s5BlockadeRight[1]}
                    stroke="#FCA5A5" strokeWidth={bw} opacity={1}
                    strokeLinecap="round" />
                  {/* X marks along the blockade */}
                  {[0.15, 0.35, 0.55, 0.75, 0.9].map((p, xi) => {
                    const bx = s5BlockadeLeft[0] + (s5BlockadeRight[0] - s5BlockadeLeft[0]) * p;
                    const by = s5BlockadeLeft[1] + (s5BlockadeRight[1] - s5BlockadeLeft[1]) * p;
                    const xDelay = xi * 5;
                    if (bElapsed < xDelay) return null;
                    const xFade = Math.min(1, (bElapsed - xDelay) / 10);
                    const xs = 10 / scale;
                    return (
                      <g key={`s5-bx-${xi}`} opacity={xFade * pulse}>
                        <line x1={bx - xs} y1={by - xs} x2={bx + xs} y2={by + xs}
                          stroke="#EF4444" strokeWidth={bw * 1.5} strokeLinecap="round" />
                        <line x1={bx + xs} y1={by - xs} x2={bx - xs} y2={by + xs}
                          stroke="#EF4444" strokeWidth={bw * 1.5} strokeLinecap="round" />
                      </g>
                    );
                  })}
                </g>
              );
            })()}
          </svg>

          {/* Container ships — HTML overlay with Img, positioned via toScreen */}
          {frame >= T.s5ShipsEnter && (() => {
            const tElapsed = frame - T.s5ShipsEnter;
            const shipFade = Math.min(1, tElapsed / 20);
            const BLOCKADE_OFFSET = T.s5BlockadeIn - T.s5ShipsEnter; // 50 frames
            const TURN_OFFSET = T.s5TurnStart - T.s5ShipsEnter;     // 70 frames

            return s5TankerPaths.map((path, i) => {
              const stagger = i * 8; // stagger each ship by 8 frames
              const localElapsed = Math.max(0, tElapsed - stagger);

              // Uniform speed forward, then uniform speed reverse
              const SPEED = 0.008; // constant speed
              let progress = Math.min(0.98, localElapsed * SPEED);

              // Turn: after TURN_OFFSET, ships reverse at same speed
              let reverseProgress = 0;
              let rotation = -50; // initial heading: NW
              if (localElapsed > TURN_OFFSET) {
                const turnElapsed = localElapsed - TURN_OFFSET;
                // Rotate 180° over 30 frames
                const turnT = Math.min(1, turnElapsed / 30);
                rotation = -50 + turnT * 180;
                // After rotation, sail backwards at same speed
                if (turnElapsed > 30) {
                  reverseProgress = Math.min(progress, (turnElapsed - 30) * SPEED);
                }
              }

              const effectiveProgress = progress - reverseProgress;
              const tx = path.start[0] + (path.stop[0] - path.start[0]) * effectiveProgress;
              const ty = path.start[1] + (path.stop[1] - path.start[1]) * effectiveProgress;
              const screen = toScreen(tx, ty);

              // Ship size scales with camera zoom — large enough to read as ships
              const shipSize = Math.max(100, Math.min(260, scale * 5));

              return (
                <div key={`s5-ship-${i}`} style={{
                  position: "absolute",
                  left: screen.x,
                  top: screen.y,
                  transform: `translate(-50%, -50%) rotate(${rotation}deg)`,
                  pointerEvents: "none",
                  opacity: shipFade,
                }}>
                  <Img src={containerShipSrc} style={{
                    width: shipSize,
                    height: "auto",
                    filter: "drop-shadow(0 4px 16px rgba(0,0,0,0.7)) drop-shadow(0 0 8px rgba(59,130,246,0.3))",
                  }} />
                </div>
              );
            });
          })()}

          {/* "STRAIT OF HORMUZ" label — fixed top center */}
          {(() => {
            const labelOp = smooth(frame, [T.s5TextIn, T.s5TextIn + 15, T.s5TextOut - 15, T.s5TextOut], [0, 1, 1, 0]);
            if (labelOp <= 0) return null;
            return (
              <div style={{
                position: "absolute",
                top: 180,
                left: 0, right: 0,
                textAlign: "center",
                pointerEvents: "none",
                opacity: labelOp,
              }}>
                <div style={{
                  display: "inline-block",
                  fontFamily: "Inter, system-ui, sans-serif",
                  fontSize: 72, fontWeight: 800,
                  letterSpacing: "0.18em",
                  color: "#FFFFFF",
                  textTransform: "uppercase",
                  textShadow: "0 0 30px rgba(239,68,68,0.5), 0 2px 8px rgba(0,0,0,0.9)",
                  background: "rgba(10, 15, 22, 0.7)",
                  padding: "12px 36px",
                  borderRadius: 12,
                  border: "1px solid rgba(239, 68, 68, 0.3)",
                  boxShadow: "0 0 30px rgba(239, 68, 68, 0.2)",
                }}>
                  STRAIT OF HORMUZ
                </div>
              </div>
            );
          })()}

        </div>
      )}

      {/* ── Scene 6: Global Military Alert — NATO/US Bases ── */}
      {s6Opacity > 0 && (
        <div style={{
          position: "absolute", width: DIMS.width, height: DIMS.height, opacity: s6Opacity,
        }}>
          <svg
            width={DIMS.width}
            height={DIMS.height}
            viewBox={cameraViewBox}
            style={{ position: "absolute", top: 0, left: 0 }}
          >
            {/* Base map — ME countries tinted dark */}
            {worldData.features.map((feature, i) => {
              const d = pathGenerator(feature);
              if (!d) return null;
              const isME = MIDDLE_EAST_COUNTRIES.has(feature.properties.name);
              return (
                <path
                  key={i}
                  d={d}
                  fill={isME ? "rgba(40, 20, 20, 0.8)" : IR_COLORS.land.fill}
                  stroke={isME ? "rgba(255, 255, 255, 0.15)" : IR_COLORS.land.stroke}
                  strokeWidth={0.5 / scale}
                />
              );
            })}

            {/* Iran bright green fill */}
            {(() => {
              const iranF = worldData.features.find((f) => f.properties.name === "Iran");
              const d = iranF ? pathGenerator(iranF) : null;
              if (!d) return null;
              return <path d={d} fill="rgba(34, 197, 94, 0.5)" stroke="rgba(74, 222, 128, 0.9)" strokeWidth={1.5 / scale} />;
            })()}

            {/* Countries progressively turn red — ordered by distance from Iran */}
            {(() => {
              const els: React.ReactNode[] = [];
              const MAX_DELAY = 140;
              const iranLng = IRAN_CENTER.lng;
              const iranLat = IRAN_CENTER.lat;

              worldData.features.forEach((feature, ci) => {
                if (feature.properties.name === "Iran" || feature.properties.name === "Antarctica") return;
                const centroid = geoCentroid(feature);
                const dist = Math.hypot(centroid[0] - iranLng, centroid[1] - iranLat);
                const delay = Math.round((dist / 180) * MAX_DELAY);

                const revealFrame = T.s6RingsStart + delay;
                if (frame < revealFrame) return;
                const elapsed = frame - revealFrame;
                const fadeIn = Math.min(1, elapsed / 20);
                const op = fadeIn;

                const cPath = pathGenerator(feature);
                if (cPath) {
                  els.push(
                    <path key={`s6c-${ci}`} d={cPath}
                      fill={`rgba(220, 38, 38, ${(0.45 * op).toFixed(3)})`}
                      stroke={`rgba(248, 113, 113, ${(0.55 * op).toFixed(3)})`}
                      strokeWidth={0.3 / scale} />,
                  );
                }
              });
              return <>{els}</>;
            })()}

            {/* Expanding red shockwave rings from Iran center */}
            {frame >= T.s6RingsStart && (() => {
              const ringElapsed = frame - T.s6RingsStart;
              const rings: React.ReactNode[] = [];
              [1.5, 2.5, 4].forEach((speed, ri) => {
                const ringR = ringElapsed * speed / scale;
                const ringOp = Math.max(0, 0.22 - ringElapsed * 0.001);
                if (ringOp > 0.01) {
                  rings.push(
                    <circle key={`s6-ring-${ri}`} cx={iranCenterProj[0]} cy={iranCenterProj[1]}
                      r={ringR} fill="none" stroke="#EF4444"
                      strokeWidth={1.5 / scale} opacity={ringOp} />,
                  );
                }
              });
              return <>{rings}</>;
            })()}

            {/* US base markers — blue pulsing dots with radar sweep rings */}
            {frame >= T.s6AlertsStart && (() => {
              const baseEls: React.ReactNode[] = [];
              const staggerGap = 10; // 10 frames between each base appearing

              s6BasePositions.forEach((base, bi) => {
                const baseRevealFrame = T.s6AlertsStart + bi * staggerGap;
                if (frame < baseRevealFrame) return;
                const elapsed = frame - baseRevealFrame;
                const fadeIn = Math.min(1, elapsed / 15);
                const pulse = 0.7 + 0.3 * Math.sin(elapsed * 0.15);
                const radarSweep = (elapsed % 60) / 60; // 0→1 repeating radar sweep

                const dotR = 3.5 / scale;

                baseEls.push(
                  <g key={`s6-base-${bi}`} opacity={fadeIn}>
                    {/* Outer radar ring — expanding and fading */}
                    <circle cx={base.x} cy={base.y} r={dotR * (3 + radarSweep * 8)}
                      fill="none" stroke="#3B82F6"
                      strokeWidth={1 / scale} opacity={(1 - radarSweep) * 0.4 * pulse} />
                    {/* Mid radar ring */}
                    <circle cx={base.x} cy={base.y} r={dotR * (2 + radarSweep * 5)}
                      fill="none" stroke="#60A5FA"
                      strokeWidth={0.8 / scale} opacity={(1 - radarSweep) * 0.3 * pulse} />
                    {/* Outer glow */}
                    <circle cx={base.x} cy={base.y} r={dotR * 3}
                      fill="#3B82F6" opacity={0.15 * pulse} />
                    {/* Main dot */}
                    <circle cx={base.x} cy={base.y} r={dotR}
                      fill="#60A5FA" opacity={pulse} />
                    {/* Hot center */}
                    <circle cx={base.x} cy={base.y} r={dotR * 0.5}
                      fill="#FFFFFF" opacity={0.9 * pulse} />
                    {/* Base name label */}
                    <text
                      x={base.x + dotR * 2.5}
                      y={base.y + dotR * 0.5}
                      fill="#93C5FD"
                      fontSize={3.5 / scale}
                      fontFamily="Inter, system-ui, sans-serif"
                      fontWeight={600}
                      opacity={fadeIn * 0.85}
                    >
                      {base.name}
                    </text>
                  </g>,
                );
              });
              return <>{baseEls}</>;
            })()}
          </svg>

          {/* "GLOBAL MILITARY ALERT" title text at top */}
          {(() => {
            const titleOp = smooth(frame, [T.s6TextIn, T.s6TextIn + 15, T.s6TextOut - 15, T.s6TextOut], [0, 1, 1, 0]);
            if (titleOp <= 0) return null;
            return (
              <div style={{
                position: "absolute",
                top: 180,
                left: 0, right: 0,
                textAlign: "center",
                pointerEvents: "none",
                opacity: titleOp,
              }}>
                <div style={{
                  display: "inline-block",
                  fontFamily: "Inter, system-ui, sans-serif",
                  fontSize: 68, fontWeight: 800,
                  letterSpacing: "0.15em",
                  color: "#FFFFFF",
                  textTransform: "uppercase",
                  textShadow: "0 0 30px rgba(239,68,68,0.5), 0 2px 8px rgba(0,0,0,0.9)",
                  background: "rgba(10, 15, 22, 0.7)",
                  padding: "12px 36px",
                  borderRadius: 12,
                  border: "1px solid rgba(239, 68, 68, 0.3)",
                  boxShadow: "0 0 30px rgba(239, 68, 68, 0.2)",
                }}>
                  GLOBAL MILITARY
                  <br />
                  <span style={{ color: "#EF4444" }}>ALERT</span>
                </div>
              </div>
            );
          })()}
        </div>
      )}

      {/* Scene 1: Title */}
      {(() => {
        const titleOpacity = smooth(frame, [T.s1Start + 10, T.s1Start + 25, T.s1End - 20, T.s1End], [0, 1, 1, 0]);
        if (titleOpacity <= 0) return null;
        return (
          <div
            style={{
              position: "absolute",
              top: 280,
              left: 0,
              right: 0,
              textAlign: "center",
              opacity: titleOpacity,
              pointerEvents: "none",
            }}
          >
            <div
              style={{
                fontFamily: "Inter, system-ui, sans-serif",
                fontSize: 88,
                fontWeight: 800,
                letterSpacing: "0.15em",
                lineHeight: 1.4,
                color: "#FFFFFF",
                textShadow:
                  "0 0 30px rgba(255, 255, 255, 0.6), 0 0 60px rgba(255, 255, 255, 0.3), 0 0 100px rgba(255, 255, 255, 0.15)",
                textTransform: "uppercase",
              }}
            >
              <span style={{ color: "#3B82F6", textShadow: "0 0 30px rgba(59, 130, 246, 0.6), 0 0 60px rgba(59, 130, 246, 0.3)" }}>US</span>
              {" "}
              <span style={{ color: "#4ADE80", textShadow: "0 0 30px rgba(74, 222, 128, 0.6), 0 0 60px rgba(74, 222, 128, 0.3)" }}>IRAN</span>
              <br />
              CONFLICT
            </div>
          </div>
        );
      })()}

    </AbsoluteFill>
  );
};
