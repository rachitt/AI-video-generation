import React from "react";
import { AbsoluteFill, Img, Sequence, Video, useCurrentFrame } from "remotion";
import { geoMercator, geoPath, geoCentroid } from "d3-geo";
import type { FeatureCollection, Geometry } from "geojson";
import { GreenlandTypography } from "./components/GreenlandTypography";
import {
  GL_TIMING as T,
  GL_COLORS,
  GREENLAND_CENTER,
  GIUK_POINTS,
  NORTHERN_SEA_ROUTE,
  NORTHWEST_PASSAGE,
} from "./lib/greenlandTokens";
import worldDataRaw from "../data/world.json";
const battleshipSrc = new URL("./assets/battleship.png", import.meta.url).href;
const submarineSrc = new URL("./assets/submarine.png", import.meta.url).href;
const grokVideoSrc = new URL("./assets/grok-pituffik.mp4", import.meta.url).href;

const DIMS = { width: 1080, height: 1920 } as const;

const worldData = worldDataRaw as unknown as FeatureCollection<
  Geometry,
  { name: string }
>;

// Same projection approach as BekaaValley / Mississippi — fitSize on world data
const projection = geoMercator().fitSize(
  [DIMS.width, DIMS.height],
  worldData,
);
const pathGenerator = geoPath(projection);

// ── Extract key features ──
const greenlandFeature = worldData.features.find((f) => f.properties.name === "Greenland");
const usFeature = worldData.features.find((f) => f.properties.name === "United States of America");
const russiaFeature = worldData.features.find((f) => f.properties.name === "Russia");
const canadaFeature = worldData.features.find((f) => f.properties.name === "Canada");
const icelandFeature = worldData.features.find((f) => f.properties.name === "Iceland");
const ukFeature = worldData.features.find((f) => f.properties.name === "United Kingdom");
const norwayFeature = worldData.features.find((f) => f.properties.name === "Norway");

// ── Pre-compute paths ──
const greenlandPath = greenlandFeature ? pathGenerator(greenlandFeature) : null;
const usPath = usFeature ? pathGenerator(usFeature) : null;
const russiaPath = russiaFeature ? pathGenerator(russiaFeature) : null;
const norwayPath = norwayFeature ? pathGenerator(norwayFeature) : null;
const ukPath = ukFeature ? pathGenerator(ukFeature) : null;
const icelandPath = icelandFeature ? pathGenerator(icelandFeature) : null;

// ── Pre-compute projected centers ──
const greenlandCentroid: [number, number] = greenlandFeature
  ? (geoCentroid(greenlandFeature) as [number, number])
  : [GREENLAND_CENTER.lng, GREENLAND_CENTER.lat];
const greenlandCenter = projection(greenlandCentroid) || [DIMS.width / 2, DIMS.height * 0.3];

// US label position — use manual CONUS center instead of geoCentroid (which skews toward Alaska)
const usCenter = projection([-98, 42]) || [DIMS.width * 0.25, DIMS.height * 0.45];

const russiaCentroid: [number, number] = russiaFeature
  ? (geoCentroid(russiaFeature) as [number, number])
  : [100, 60];
const russiaCenter = projection(russiaCentroid) || [DIMS.width * 0.8, DIMS.height * 0.3];

// Europe label position — use Norway centroid as a proxy for "Europe" in the Arctic context
const norwayCentroid: [number, number] = norwayFeature
  ? (geoCentroid(norwayFeature) as [number, number])
  : [10, 62];
const europeCenter = projection(norwayCentroid) || [DIMS.width * 0.55, DIMS.height * 0.35];

// Arctic focus point — centered between the three powers, shifted east to show Europe
const arcticCenter = projection([-20, 60]) || [DIMS.width / 2, DIMS.height * 0.35];

// North Atlantic focus point — slightly south of Greenland for a good framing
const northAtlanticCenter = projection([-40, 62]) || [DIMS.width / 2, DIMS.height * 0.4];

// GIUK Gap projected positions
const giukProjected = GIUK_POINTS.map((p) => projection([p.lng, p.lat]) || [0, 0]);
const giukCenter = projection([-22, 62]) || [DIMS.width / 2, DIMS.height * 0.35];
const oceanCenter = projection([-22, 60]) || [DIMS.width / 2, DIMS.height * 0.4];
// GIUK gap line path string
const giukPathStr = giukProjected
  .map((p, i) => `${i === 0 ? "M" : "L"}${p[0].toFixed(1)},${p[1].toFixed(1)}`)
  .join(" ");
const giukTotalLen = giukProjected.reduce((acc, p, i) => {
  if (i === 0) return 0;
  return acc + Math.hypot(p[0] - giukProjected[i - 1][0], p[1] - giukProjected[i - 1][1]);
}, 0);

// Naval formation: vessels move from bottom-left to top-right through deep ocean
const NAVAL_ROUTE: [number, number][] = [
  [-30, 58],   // start: bottom-left (southwest)
  [-15, 64],   // end: top-right (northeast)
].map((c) => projection(c as [number, number]) || [0, 0]) as [number, number][];

// Cumulative distances for naval route
const navalCumDist: number[] = [0];
for (let i = 1; i < NAVAL_ROUTE.length; i++) {
  navalCumDist.push(navalCumDist[i - 1] + Math.hypot(
    NAVAL_ROUTE[i][0] - NAVAL_ROUTE[i - 1][0],
    NAVAL_ROUTE[i][1] - NAVAL_ROUTE[i - 1][1],
  ));
}
const navalRouteLen = navalCumDist[navalCumDist.length - 1] || 1;

function getNavalPos(t: number): { x: number; y: number; angle: number } {
  const d = t * navalRouteLen;
  for (let i = 1; i < NAVAL_ROUTE.length; i++) {
    if (d <= navalCumDist[i]) {
      const segLen = navalCumDist[i] - navalCumDist[i - 1];
      const frac = segLen > 0 ? (d - navalCumDist[i - 1]) / segLen : 0;
      const x = NAVAL_ROUTE[i - 1][0] + (NAVAL_ROUTE[i][0] - NAVAL_ROUTE[i - 1][0]) * frac;
      const y = NAVAL_ROUTE[i - 1][1] + (NAVAL_ROUTE[i][1] - NAVAL_ROUTE[i - 1][1]) * frac;
      const angle = Math.atan2(
        NAVAL_ROUTE[i][1] - NAVAL_ROUTE[i - 1][1],
        NAVAL_ROUTE[i][0] - NAVAL_ROUTE[i - 1][0],
      ) * (180 / Math.PI);
      return { x, y, angle };
    }
  }
  const last = NAVAL_ROUTE[NAVAL_ROUTE.length - 1];
  return { x: last[0], y: last[1], angle: 0 };
}

// Formation offsets (perpendicular to direction, in screen pixels)
// V-formation: battleships in front, submarines trailing behind
const NAVAL_VESSELS = [
  { type: "battleship" as const, tOffset: 0, perpOffset: 0 },          // lead ship center
  { type: "battleship" as const, tOffset: -0.10, perpOffset: -200 },   // left flank
  { type: "battleship" as const, tOffset: -0.10, perpOffset: 200 },    // right flank
  { type: "submarine" as const, tOffset: -0.22, perpOffset: -120 },    // sub left
  { type: "submarine" as const, tOffset: -0.22, perpOffset: 120 },     // sub right
];

// ── Scene 6: Arctic shipping routes (projected) ──
const nsrProjected = NORTHERN_SEA_ROUTE.map((c) => projection(c) || [0, 0]);
const nwpProjected = NORTHWEST_PASSAGE.map((c) => projection(c) || [0, 0]);
const nsrPathStr = nsrProjected
  .map((p, i) => `${i === 0 ? "M" : "L"}${p[0].toFixed(1)},${p[1].toFixed(1)}`)
  .join(" ");
const nwpPathStr = nwpProjected
  .map((p, i) => `${i === 0 ? "M" : "L"}${p[0].toFixed(1)},${p[1].toFixed(1)}`)
  .join(" ");
const nsrLen = nsrProjected.reduce((acc, p, i) => {
  if (i === 0) return 0;
  return acc + Math.hypot(p[0] - nsrProjected[i - 1][0], p[1] - nsrProjected[i - 1][1]);
}, 0);
const nwpLen = nwpProjected.reduce((acc, p, i) => {
  if (i === 0) return 0;
  return acc + Math.hypot(p[0] - nwpProjected[i - 1][0], p[1] - nwpProjected[i - 1][1]);
}, 0);
// Arctic top-down view center — shifted right to show both routes
const arcticShippingCenter = projection([-10, 68]) || [DIMS.width / 2, DIMS.height * 0.3];

const CX = DIMS.width / 2;
const CY = DIMS.height / 2;

// ── Ballistic arc helper (quadratic Bezier with control point above midpoint) ──
function ballisticArc(
  sx: number, sy: number, ex: number, ey: number, t: number,
): { x: number; y: number } {
  const dist = Math.hypot(ex - sx, ey - sy);
  const arcHeight = dist * 0.3;
  const mx = (sx + ex) / 2;
  const my = Math.min(sy, ey) - arcHeight;
  const u = 1 - t;
  return {
    x: u * u * sx + 2 * u * t * mx + t * t * ex,
    y: u * u * sy + 2 * u * t * my + t * t * ey,
  };
}

// ── Shortest path: Washington DC → Moscow great circle (passes over southern Greenland) ──
const SHORTEST_PATH_WAYPOINTS: { coords: [number, number]; name: string; noMarker?: boolean }[] = [
  { coords: [-77, 39], name: "Washington DC" },
  { coords: [-65, 50], name: "Atlantic Canada" },
  { coords: [-50, 60], name: "Labrador Sea" },
  { coords: [-43, 64], name: "S. Greenland" },
  { coords: [-30, 67], name: "", noMarker: true },
  { coords: [-15, 68], name: "", noMarker: true },
  { coords: [5, 66], name: "Norwegian Sea" },
  { coords: [20, 63], name: "Scandinavia" },
  { coords: [32, 59], name: "", noMarker: true },
  { coords: [38, 56], name: "Moscow" },
];
const shortestPathPoints = SHORTEST_PATH_WAYPOINTS
  .map((w) => projection(w.coords))
  .filter((p): p is [number, number] => p !== null);
const shortestPathStr = shortestPathPoints
  .map((p, i) => `${i === 0 ? "M" : "L"}${p[0].toFixed(1)},${p[1].toFixed(1)}`)
  .join(" ");
// Cumulative distances along the path (for position interpolation)
const shortestPathCumDist: number[] = [0];
for (let i = 1; i < shortestPathPoints.length; i++) {
  shortestPathCumDist.push(shortestPathCumDist[i - 1] + Math.hypot(
    shortestPathPoints[i][0] - shortestPathPoints[i - 1][0],
    shortestPathPoints[i][1] - shortestPathPoints[i - 1][1],
  ));
}
const shortestPathLen = shortestPathCumDist[shortestPathCumDist.length - 1] || 1;

// Get position along the shortest path at t=[0,1]
function getPointOnShortestPath(t: number): [number, number] {
  const d = t * shortestPathLen;
  for (let i = 1; i < shortestPathPoints.length; i++) {
    if (d <= shortestPathCumDist[i]) {
      const segLen = shortestPathCumDist[i] - shortestPathCumDist[i - 1];
      const frac = segLen > 0 ? (d - shortestPathCumDist[i - 1]) / segLen : 0;
      return [
        shortestPathPoints[i - 1][0] + (shortestPathPoints[i][0] - shortestPathPoints[i - 1][0]) * frac,
        shortestPathPoints[i - 1][1] + (shortestPathPoints[i][1] - shortestPathPoints[i - 1][1]) * frac,
      ];
    }
  }
  return shortestPathPoints[shortestPathPoints.length - 1];
}

// ── Missile strike definitions (source → target projected positions) ──
const MISSILE_STRIKES = [
  { src: [-75, 40], tgt: [38, 56], delay: 0 },     // East coast US → Moscow
  { src: [-95, 42], tgt: [60, 55], delay: 20 },     // Central US → Urals
  { src: [-150, 62], tgt: [70, 58], delay: 40 },    // Alaska → Siberia
  { src: [38, 56], tgt: [-75, 40], delay: 50 },     // Moscow → East coast
  { src: [60, 55], tgt: [-95, 42], delay: 65 },     // Urals → Central US
].map((m) => {
  const srcPos = projection(m.src as [number, number]) || [0, 0];
  const tgtPos = projection(m.tgt as [number, number]) || [0, 0];
  return { sx: srcPos[0], sy: srcPos[1], ex: tgtPos[0], ey: tgtPos[1], delay: m.delay };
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

const EUROPE_NAMES = new Set([
  "Norway", "United Kingdom", "Denmark", "France", "Germany",
  "Sweden", "Finland", "Spain", "Italy", "Poland", "Netherlands",
  "Belgium", "Ireland", "Portugal", "Austria", "Switzerland", "Czechia",
  "Greece", "Romania", "Hungary", "Bulgaria", "Croatia", "Serbia",
  "Slovakia", "Slovenia", "Estonia", "Latvia", "Lithuania", "Albania",
  "Bosnia and Herz.", "Montenegro", "Macedonia", "Moldova", "Kosovo",
  "Luxembourg", "Belarus", "Ukraine", "Cyprus",
]);

export const Greenland: React.FC = () => {
  const frame = useCurrentFrame();

  // ── Camera ──
  // S1: Start zoomed out showing world, zoom into Greenland
  // S2: Pull back to show world map with Greenland highlighted
  // S3: Zoom out further to show Arctic triangle (US, Europe, Russia around Greenland)
  // S4: Zoom in and track the shortest path, zoom out to show full, then missiles
  // DC projected position (start of shortest path)
  const dcCenter = shortestPathPoints[0];

  let scale = smooth(
    frame,
    [0, T.s1End, T.s2Start + 30, T.s2End,
     T.s3Start, T.s3Start + 40, T.s3End,
     T.s4Start, T.s4RoutesStart,
     T.s4ShowFull, T.s4ShowFull + 60,
     T.s4MissilesStart, T.s4MissilesEnd,
     T.s5Start + 60, T.s5Start + 120,
     T.s5Start + 150, T.s5End,
     T.s6Start, T.s6Start + 40, T.s6End,
     T.s7Start, T.s7Start + 60,
     T.s7End, T.s7End + 10, T.s8Start + 60],
    [1, 4, 2.5, 2.5,
     2.5, 1.3, 1.3,
     1.3, 4,
     4, 1.3,
     1.3, 1.3,
     4.2, 4.2,
     9, 12,
     12, 1.2, 1.2,
     1.2, 6,
     6, 6, 1.5],
  );

  let focusX = smooth(
    frame,
    [0, T.s1End, T.s2Start + 30, T.s2End,
     T.s3Start, T.s3Start + 40, T.s3End,
     T.s4Start, T.s4RoutesStart,
     T.s4ShowFull + 60, T.s4MissilesEnd,
     T.s5Start + 60, T.s5Start + 120,
     T.s5Start + 150, T.s5End,
     T.s6Start, T.s6Start + 40, T.s6End,
     T.s7Start, T.s7Start + 60,
     T.s7End, T.s7End + 10, T.s8Start + 60],
    [CX, greenlandCenter[0], greenlandCenter[0], greenlandCenter[0],
     greenlandCenter[0], arcticCenter[0], arcticCenter[0],
     arcticCenter[0], dcCenter[0],
     arcticCenter[0], arcticCenter[0],
     giukCenter[0], giukCenter[0],
     oceanCenter[0], oceanCenter[0],
     oceanCenter[0], arcticShippingCenter[0], arcticShippingCenter[0],
     arcticShippingCenter[0], greenlandCenter[0],
     greenlandCenter[0], greenlandCenter[0], greenlandCenter[0]],
  );

  let focusY = smooth(
    frame,
    [0, T.s1End, T.s2Start + 30, T.s2End,
     T.s3Start, T.s3Start + 40, T.s3End,
     T.s4Start, T.s4RoutesStart,
     T.s4ShowFull + 60, T.s4MissilesEnd,
     T.s5Start + 60, T.s5Start + 120,
     T.s5Start + 150, T.s5End,
     T.s6Start, T.s6Start + 40, T.s6End,
     T.s7Start, T.s7Start + 60,
     T.s7End, T.s7End + 10, T.s8Start + 60],
    [CY, greenlandCenter[1], greenlandCenter[1], greenlandCenter[1],
     greenlandCenter[1], arcticCenter[1], arcticCenter[1],
     arcticCenter[1], dcCenter[1],
     arcticCenter[1], arcticCenter[1],
     giukCenter[1], giukCenter[1],
     oceanCenter[1], oceanCenter[1],
     oceanCenter[1], arcticShippingCenter[1], arcticShippingCenter[1],
     arcticShippingCenter[1], greenlandCenter[1],
     greenlandCenter[1], greenlandCenter[1], greenlandCenter[1]],
  );

  // During path drawing, camera tracks tightly along the shortest path
  if (frame >= T.s4RoutesStart && frame < T.s4ShowFull + 60) {
    const drawDuration = T.s4RoutesEnd - T.s4RoutesStart;
    const pathT = smoothStep(Math.min(1, (frame - T.s4RoutesStart) / drawDuration));
    const trackPos = getPointOnShortestPath(pathT);
    // Smooth blend in over 20 frames
    const blendIn = smoothStep(Math.min(1, (frame - T.s4RoutesStart) / 20));
    // Smooth blend out over 60 frames as we transition to zoom-out
    const blendOut = frame > T.s4ShowFull
      ? 1 - smoothStep(Math.min(1, (frame - T.s4ShowFull) / 60))
      : 1;
    const blend = blendIn * blendOut;
    focusX = focusX + (trackPos[0] - focusX) * blend;
    focusY = focusY + (trackPos[1] - focusY) * blend;
  }

  // ── SVG viewBox camera ──
  const vbW = DIMS.width / scale;
  const vbH = DIMS.height / scale;
  const vbX = focusX - vbW / 2;
  const vbY = focusY - vbH / 2;
  const cameraViewBox = `${vbX} ${vbY} ${vbW} ${vbH}`;

  // Scene 7 video start point (used in multiple places)
  const s7VideoStart = T.s7Start + 60;

  // ── Map draw-in animation ──
  const drawProgress = smooth(frame, [0, 25], [0, 1]);
  const pathLength = 5000;
  const dashOffset = pathLength * (1 - drawProgress);

  // ── Greenland glow: starts at frame 30, persists through Scene 5 ──
  const glowOpacity = Math.max(
    smooth(frame, [T.s1GlowStart, T.s1GlowStart + 20, T.s6End - 15, T.s6End], [0, 1, 1, 0.8]),
    smooth(frame, [T.s7Start, T.s7Start + 15, s7VideoStart - 10, s7VideoStart], [0, 1, 1, 0]),
    smooth(frame, [T.s7End, T.s7End + 10, T.s8End - 15, T.s8End], [0, 1, 1, 0]),
  );

  // Greenland fill transition: dark → cyan-tinted
  const greenlandFillOpacity = Math.max(
    smooth(frame, [T.s1GlowStart, T.s1GlowStart + 25, T.s6End - 15, T.s6End], [0, 0.25, 0.25, 0.2]),
    smooth(frame, [T.s7Start, T.s7Start + 15, s7VideoStart - 10, s7VideoStart], [0, 0.25, 0.25, 0]),
    smooth(frame, [T.s7End, T.s7End + 10, T.s8End - 15, T.s8End], [0, 0.25, 0.25, 0]),
  );

  // ── Scene 2 + Scene 7 + Scene 8: "GREENLAND" label opacity ──
  const greenlandLabelOpacity = Math.max(
    smooth(frame, [T.s2Start + 15, T.s2Start + 30, T.s2End - 20, T.s2End], [0, 1, 1, 0]),
    smooth(frame, [T.s7Start + 10, T.s7Start + 25, s7VideoStart - 15, s7VideoStart], [0, 1, 1, 0]),
    smooth(frame, [T.s7End + 10, T.s7End + 25, T.s8End - 20, T.s8End], [0, 1, 1, 0]),
  );

  // ── Scene 3: Country highlight opacities ──
  const usHighlight = smooth(
    frame,
    [T.s3Start + 20, T.s3Start + 40, T.s3End - 20, T.s3End],
    [0, 0.35, 0.35, 0],
  );
  const russiaHighlight = smooth(
    frame,
    [T.s3Start + 35, T.s3Start + 55, T.s3End - 20, T.s3End],
    [0, 0.35, 0.35, 0],
  );
  const europeHighlight = smooth(
    frame,
    [T.s3Start + 50, T.s3Start + 70, T.s3End - 20, T.s3End],
    [0, 0.35, 0.35, 0],
  );

  // ── Scene 3: Country label opacities (staggered) ──
  const usLabelOpacity = smooth(
    frame,
    [T.s3Start + 30, T.s3Start + 45, T.s3End - 20, T.s3End],
    [0, 1, 1, 0],
  );
  const russiaLabelOpacity = smooth(
    frame,
    [T.s3Start + 45, T.s3Start + 60, T.s3End - 20, T.s3End],
    [0, 1, 1, 0],
  );
  const europeLabelOpacity = smooth(
    frame,
    [T.s3Start + 60, T.s3Start + 75, T.s3End - 20, T.s3End],
    [0, 1, 1, 0],
  );

  // ── Scene 3: Red circle around Greenland — draws in after all highlights ──
  const circleDrawProgress = smooth(
    frame,
    [T.s3Start + 80, T.s3Start + 120],
    [0, 1],
  );
  const circleOpacity = smooth(
    frame,
    [T.s3Start + 80, T.s3Start + 90, T.s3End - 20, T.s3End],
    [0, 1, 1, 0],
  );

  // ── Scene 4: Single shortest-path line (draws in slowly, holds, then fades for missiles) ──
  const s4PathDraw = smooth(frame, [T.s4RoutesStart, T.s4RoutesEnd], [0, 1]);
  const s4PathOpacity = smooth(
    frame,
    [T.s4RoutesStart, T.s4RoutesStart + 10, T.s4MissilesStart - 20, T.s4MissilesStart],
    [0, 1, 1, 0],
  );
  // Labels fade out as soon as zoom-out begins
  const s4LabelOpacity = smooth(
    frame,
    [T.s4RoutesStart, T.s4RoutesStart + 10, T.s4ShowFull, T.s4ShowFull + 20],
    [0, 1, 1, 0],
  );

  // ── Scene 4: Missile strike animations (start after paths are shown) ──
  const s4MissileFade = smooth(
    frame,
    [T.s4MissilesStart, T.s4MissilesStart + 15, T.s4End - 20, T.s4End],
    [0, 1, 1, 0],
  );
  const MISSILE_FLIGHT = 90;

  // ── Scene 4: US and Russia highlights ──
  const s4UsHighlight = smooth(
    frame,
    [T.s4Start, T.s4Start + 20, T.s4End - 20, T.s4End],
    [0, 0.3, 0.3, 0],
  );
  const s4RussiaHighlight = smooth(
    frame,
    [T.s4Start, T.s4Start + 20, T.s4End - 20, T.s4End],
    [0, 0.3, 0.3, 0],
  );

  // ── Scene 4: US and Russia label opacities ──
  const s4UsLabelOpacity = smooth(
    frame,
    [T.s4Start + 10, T.s4Start + 25, T.s4End - 20, T.s4End],
    [0, 1, 1, 0],
  );
  const s4RussiaLabelOpacity = smooth(
    frame,
    [T.s4Start + 10, T.s4Start + 25, T.s4End - 20, T.s4End],
    [0, 1, 1, 0],
  );

  // ── SVG → screen coordinate mapping (for HTML overlays) ──
  const toScreen = (svgX: number, svgY: number) => ({
    x: ((svgX - vbX) / vbW) * DIMS.width,
    y: ((svgY - vbY) / vbH) * DIMS.height,
  });

  // ── Scene 5: GIUK Gap animations ──
  // Phase 1: triangle + labels (first half), Phase 2: fade out, zoom to ocean with ships
  const s5Mid = T.s5Start + 120; // transition point
  const s5GapDraw = smooth(frame, [T.s5GapStart, T.s5GapStart + 60], [0, 1]);
  const s5GapOpacity = smooth(
    frame,
    [T.s5GapStart, T.s5GapStart + 15, s5Mid - 30, s5Mid],
    [0, 1, 1, 0],
  );
  // GIUK label opacities (staggered: Greenland, Iceland, UK) — fade out at midpoint
  const s5GreenlandLabel = smooth(
    frame,
    [T.s5GapStart + 10, T.s5GapStart + 25, s5Mid - 30, s5Mid],
    [0, 1, 1, 0],
  );
  const s5IcelandLabel = smooth(
    frame,
    [T.s5GapStart + 30, T.s5GapStart + 45, s5Mid - 30, s5Mid],
    [0, 1, 1, 0],
  );
  const s5UkLabel = smooth(
    frame,
    [T.s5GapStart + 50, T.s5GapStart + 65, s5Mid - 30, s5Mid],
    [0, 1, 1, 0],
  );
  // Highlight Iceland and UK during Scene 5 — fade at midpoint
  const s5IcelandHighlight = smooth(
    frame,
    [T.s5Start + 20, T.s5Start + 40, s5Mid - 30, s5Mid],
    [0, 0.35, 0.35, 0],
  );
  const s5UkHighlight = smooth(
    frame,
    [T.s5Start + 30, T.s5Start + 50, s5Mid - 30, s5Mid],
    [0, 0.35, 0.35, 0],
  );

  // ── Scene 5: Naval formation progress (vessels appear after triangle fades) ──
  const s5NavalProgress = smooth(
    frame,
    [s5Mid, T.s5End],
    [0, 0.4],
  );
  const s5NavalOpacity = smooth(
    frame,
    [s5Mid, s5Mid + 30, T.s5End - 15, T.s5End],
    [0, 1, 1, 0],
  );

  // Iceland fade-out during Scene 5 second phase (to clear ocean view)
  const s5IcelandFade = smooth(
    frame,
    [s5Mid - 20, s5Mid + 10],
    [1, 0],
  );

  // ── Scene 6: Arctic shipping routes ──
  const s6RouteDraw = smooth(frame, [T.s6RouteDraw, T.s6RouteDraw + 80], [0, 1]);
  const s6RouteOpacity = smooth(
    frame,
    [T.s6RouteDraw, T.s6RouteDraw + 15, T.s6End - 20, T.s6End],
    [0, 1, 1, 0],
  );
  // Ship markers progress along routes — reach end of path before scene ends
  const s6ShipProgress = smooth(frame, [T.s6RouteDraw + 20, T.s6End - 15], [0, 1]);

  // ── Scene 7: Pituffik Base — zoom into Greenland, then play video ──
  const s7MapOpacity = smooth(frame, [T.s7Start, T.s7Start + 10, s7VideoStart - 10, s7VideoStart], [0, 1, 1, 0]);
  const s7VideoOpacity = smooth(frame, [s7VideoStart - 10, s7VideoStart + 10, T.s7End - 15, T.s7End], [0, 1, 1, 0]);
  // Video frame offset (video is 24fps, our comp is 30fps)
  const s7VideoFrame = Math.max(0, frame - s7VideoStart);

  // Scene opacity — covers Scene 1–6
  const sceneOpacity = Math.max(
    smooth(frame, [0, 10, T.s1End - 5, T.s1End], [0, 1, 1, 0.9]),
    frame >= T.s2Start && frame <= T.s2End
      ? smooth(frame, [T.s2Start, T.s2Start + 10, T.s2End - 15, T.s2End], [0.9, 1, 1, 0]) : 0,
    frame >= T.s3Start && frame <= T.s3End
      ? smooth(frame, [T.s3Start, T.s3Start + 10, T.s3End - 15, T.s3End], [0, 1, 1, 0]) : 0,
    frame >= T.s4Start && frame <= T.s4End
      ? smooth(frame, [T.s4Start, T.s4Start + 10, T.s4End - 15, T.s4End], [0, 1, 1, 0]) : 0,
    frame >= T.s5Start && frame <= T.s5End
      ? smooth(frame, [T.s5Start, T.s5Start + 10, T.s5End - 15, T.s5End], [0, 1, 1, 0]) : 0,
    frame >= T.s6Start && frame <= T.s6End
      ? smooth(frame, [T.s6Start, T.s6Start + 10, T.s6End - 15, T.s6End], [0, 1, 1, 0]) : 0,
    frame >= T.s7Start && frame <= T.s7End
      ? s7MapOpacity : 0,
    frame >= T.s7End && frame <= T.s8End
      ? smooth(frame, [T.s7End, T.s7End + 10, T.s8End - 15, T.s8End], [0, 1, 1, 0]) : 0,
  );

  return (
    <AbsoluteFill>
      <Sequence from={0} durationInFrames={T.totalFrames} layout="none" name="Greenland Map">
      {/* Ambient background with subtle cyan radial glow */}
      <div
        style={{
          position: "absolute",
          width: DIMS.width,
          height: DIMS.height,
          background: GL_COLORS.background,
          opacity: smooth(frame, [0, 20], [0, 1]),
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: "radial-gradient(ellipse 80% 60% at 50% 40%, rgba(34, 211, 238, 0.05) 0%, transparent 70%)",
          }}
        />
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: "radial-gradient(ellipse 40% 40% at 35% 35%, rgba(34, 211, 238, 0.03) 0%, transparent 60%)",
          }}
        />
      </div>

      <div
        style={{
          position: "absolute",
          width: DIMS.width,
          height: DIMS.height,
          opacity: sceneOpacity,
        }}
      >
        {/* ── Base world map ── */}
        <svg
          width={DIMS.width}
          height={DIMS.height}
          viewBox={cameraViewBox}
          style={{ position: "absolute", top: 0, left: 0 }}
        >
          <defs>
            <filter id="greenland-glow">
              <feGaussianBlur stdDeviation={6 / scale} result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* All countries — dark fill + subtle stroke, with scene-specific highlights */}
          {worldData.features.map((feature, i) => {
            const d = pathGenerator(feature);
            if (!d) return null;

            const name = feature.properties.name;
            const isGreenland = name === "Greenland";
            const isUS = name === "United States of America";
            const isRussia = name === "Russia";
            const isEurope = EUROPE_NAMES.has(name);
            const isIceland = name === "Iceland";
            const isUK = name === "United Kingdom";

            // Determine fill color based on active highlights
            let fill: string = GL_COLORS.land.fill;
            if (isGreenland && greenlandFillOpacity > 0) {
              fill = `rgba(34, 211, 238, ${greenlandFillOpacity.toFixed(3)})`;
            } else if (isUS && (usHighlight > 0 || s4UsHighlight > 0)) {
              const op = Math.max(usHighlight, s4UsHighlight);
              fill = `rgba(59, 130, 246, ${op.toFixed(3)})`;
            } else if (isRussia && (russiaHighlight > 0 || s4RussiaHighlight > 0)) {
              const op = Math.max(russiaHighlight, s4RussiaHighlight);
              fill = `rgba(239, 68, 68, ${op.toFixed(3)})`;
            } else if (isEurope && europeHighlight > 0) {
              fill = `rgba(167, 139, 250, ${europeHighlight.toFixed(3)})`;
            }
            // Scene 5: highlight Iceland and UK for GIUK gap
            if (isIceland && s5IcelandHighlight > 0) {
              fill = `rgba(251, 191, 36, ${s5IcelandHighlight.toFixed(3)})`;
            } else if (isUK && s5UkHighlight > 0) {
              fill = `rgba(251, 191, 36, ${s5UkHighlight.toFixed(3)})`;
            }

            // Fade Iceland out during Scene 5 second phase
            const countryOpacity = isIceland ? s5IcelandFade : 1;

            return (
              <path
                key={i}
                d={d}
                opacity={countryOpacity}
                fill={fill}
                stroke={GL_COLORS.land.stroke}
                strokeWidth={1 / scale}
                strokeDasharray={pathLength}
                strokeDashoffset={dashOffset}
              />
            );
          })}
        </svg>

        {/* ── Greenland glow overlay ── */}
        {glowOpacity > 0 && greenlandPath && (
          <svg
            width={DIMS.width}
            height={DIMS.height}
            viewBox={cameraViewBox}
            style={{ position: "absolute", top: 0, left: 0 }}
          >
            <defs>
              <filter id="glow-pulse-1">
                <feGaussianBlur stdDeviation={12 / scale} result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
              <filter id="glow-pulse-2">
                <feGaussianBlur stdDeviation={24 / scale} result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
              <filter id="glow-pulse-3">
                <feGaussianBlur stdDeviation={40 / scale} result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {/* Outer glow ring (widest, faintest) */}
            <path
              d={greenlandPath}
              fill="none"
              stroke={GL_COLORS.greenland.glow}
              strokeWidth={4 / scale}
              strokeOpacity={0.15 * glowOpacity * (0.7 + 0.3 * Math.sin(frame * 0.06))}
              filter="url(#glow-pulse-3)"
            />

            {/* Middle glow ring */}
            <path
              d={greenlandPath}
              fill="none"
              stroke={GL_COLORS.greenland.primary}
              strokeWidth={2.5 / scale}
              strokeOpacity={0.3 * glowOpacity * (0.8 + 0.2 * Math.sin(frame * 0.08 + 1))}
              filter="url(#glow-pulse-2)"
            />

            {/* Inner glow ring (tightest, brightest) */}
            <path
              d={greenlandPath}
              fill="none"
              stroke={GL_COLORS.greenland.primary}
              strokeWidth={1.5 / scale}
              strokeOpacity={0.6 * glowOpacity * (0.85 + 0.15 * Math.sin(frame * 0.1 + 2))}
              filter="url(#glow-pulse-1)"
            />

            {/* Filled highlight on Greenland itself */}
            <path
              d={greenlandPath}
              fill={`rgba(34, 211, 238, ${(0.12 * glowOpacity).toFixed(3)})`}
              stroke={GL_COLORS.greenland.primary}
              strokeWidth={1.2 / scale}
              strokeOpacity={0.7 * glowOpacity}
              filter="url(#glow-pulse-1)"
            />
          </svg>
        )}

        {/* ── Scene 3: Red circle around Greenland ── */}
        {circleOpacity > 0 && (() => {
          const circleRadius = 200 / scale;
          const circumference = 2 * Math.PI * circleRadius;
          return (
            <svg
              width={DIMS.width}
              height={DIMS.height}
              viewBox={cameraViewBox}
              style={{ position: "absolute", top: 0, left: 0 }}
            >
              <defs>
                <filter id="circle-glow">
                  <feGaussianBlur stdDeviation={8 / scale} result="blur1" />
                  <feGaussianBlur stdDeviation={20 / scale} result="blur2" />
                  <feMerge>
                    <feMergeNode in="blur2" />
                    <feMergeNode in="blur1" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>
              <circle
                cx={greenlandCenter[0]}
                cy={greenlandCenter[1] - 60 / scale}
                r={circleRadius}
                fill="none"
                stroke="#EF4444"
                strokeWidth={2.5 / scale}
                strokeOpacity={circleOpacity}
                strokeDasharray={circumference}
                strokeDashoffset={circumference * (1 - circleDrawProgress)}
                filter="url(#circle-glow)"
              />
            </svg>
          );
        })()}

        {/* ── Scene 4: Shortest path (DC → Moscow over Greenland) ── */}
        {s4PathOpacity > 0 && shortestPathStr && (
          <svg
            width={DIMS.width}
            height={DIMS.height}
            viewBox={cameraViewBox}
            style={{ position: "absolute", top: 0, left: 0 }}
          >
            <defs>
              <filter id="route-glow">
                <feGaussianBlur stdDeviation={8 / scale} result="blur1" />
                <feGaussianBlur stdDeviation={18 / scale} result="blur2" />
                <feMerge>
                  <feMergeNode in="blur2" />
                  <feMergeNode in="blur1" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>
            {/* Glowing path line — red, wider */}
            <path
              d={shortestPathStr}
              fill="none"
              stroke="#EF4444"
              strokeWidth={4 / scale}
              strokeOpacity={0.9 * s4PathOpacity}
              strokeDasharray={`${shortestPathLen * s4PathDraw} ${shortestPathLen * (1 - s4PathDraw)}`}
              filter="url(#route-glow)"
              strokeLinecap="round"
            />
            {/* White waypoint markers — appear as the path passes through them, flicker during zoom-out */}
            {shortestPathPoints.map((pt, i) => {
              if (SHORTEST_PATH_WAYPOINTS[i].noMarker) return null;
              const waypointT = shortestPathCumDist[i] / shortestPathLen;
              if (s4PathDraw + 0.08 < waypointT) return null;
              const isLast = i === shortestPathPoints.length - 1;
              const dotFade = isLast ? 1 : smoothStep(Math.min(1, (s4PathDraw - waypointT + 0.08) * 6));
              // Flicker during zoom-out — each marker pulses at a different frequency
              const isZoomOut = frame >= T.s4ShowFull && frame <= T.s4MissilesStart;
              const flicker = isZoomOut
                ? 0.4 + 0.6 * (0.5 + 0.5 * Math.sin(frame * 0.15))
                : 1;
              return (
                <g key={`wp-${i}`} opacity={s4PathOpacity * dotFade * flicker}>
                  {/* Outer glow */}
                  <circle cx={pt[0]} cy={pt[1]}
                    r={18 / scale} fill="none" stroke="white"
                    strokeWidth={1.5 / scale} opacity={0.5} />
                  {/* Middle ring */}
                  <circle cx={pt[0]} cy={pt[1]}
                    r={10 / scale} fill="none" stroke="white"
                    strokeWidth={1.2 / scale} opacity={0.7} />
                  {/* Inner dot */}
                  <circle cx={pt[0]} cy={pt[1]}
                    r={5.5 / scale} fill="white" opacity={1} />
                </g>
              );
            })}
          </svg>
        )}

        {/* ── Scene 4: Waypoint location names (HTML overlays) — fade before zoom-out ── */}
        {s4LabelOpacity > 0 && shortestPathPoints.map((pt, i) => {
          const waypointT = shortestPathCumDist[i] / shortestPathLen;
          if (s4PathDraw + 0.08 < waypointT) return null;
          const name = SHORTEST_PATH_WAYPOINTS[i].name;
          if (!name) return null;
          const isLast = i === shortestPathPoints.length - 1;
          const dotFade = isLast ? 1 : smoothStep(Math.min(1, (s4PathDraw - waypointT + 0.08) * 6));
          const s = toScreen(pt[0], pt[1]);
          // Alternate label position: left side for even, right for odd
          const offsetX = i % 2 === 0 ? -15 : 15;
          const align = i % 2 === 0 ? "right" as const : "left" as const;
          return (
            <div
              key={`wp-label-${i}`}
              style={{
                position: "absolute",
                left: s.x + offsetX,
                top: s.y - 8,
                transform: align === "right" ? "translateX(-100%)" : "translateX(0)",
                pointerEvents: "none",
                opacity: s4LabelOpacity * dotFade,
              }}
            >
              <div style={{
                fontSize: 32,
                fontFamily: "Inter, system-ui, sans-serif",
                fontWeight: 700,
                color: "white",
                whiteSpace: "nowrap",
                textShadow: "0 0 16px rgba(255,255,255,0.4), 0 0 8px rgba(0,0,0,0.9), 0 2px 10px rgba(0,0,0,0.8)",
                letterSpacing: "0.06em",
              }}>
                {name}
              </div>
            </div>
          );
        })}

        {/* ── Scene 4: Ballistic missile strikes ── */}
        {s4MissileFade > 0 && frame >= T.s4MissilesStart && (() => {
          const elements: React.ReactNode[] = [];
          const u = 2 / scale;
          const TRAIL_STEPS = 24;

          MISSILE_STRIKES.forEach((m, mi) => {
            const launchFrame = T.s4MissilesStart + m.delay;
            if (frame < launchFrame) return;
            const elapsed = frame - launchFrame;
            const progress = Math.min(1, elapsed / MISSILE_FLIGHT);
            const head = ballisticArc(m.sx, m.sy, m.ex, m.ey, progress);
            const trailFade = progress > 0.88 ? (1 - progress) / 0.12 : 1;

            // Smoke trail
            const SMOKE_COUNT = 16;
            const smokeStart = Math.max(0, progress - 0.5);
            for (let si = 0; si < SMOKE_COUNT; si++) {
              const st = smokeStart + (progress - smokeStart) * (si / SMOKE_COUNT);
              const sp = ballisticArc(m.sx, m.sy, m.ex, m.ey, st);
              const age = (progress - st) / 0.5;
              const smokeR = (1.5 + age * 4) * u;
              const smokeOp = Math.max(0, 0.3 * (1 - age * age));
              elements.push(
                <circle key={`smoke-${mi}-${si}`}
                  cx={sp.x} cy={sp.y} r={smokeR}
                  fill="#94A3B8" opacity={s4MissileFade * trailFade * smokeOp} />,
              );
            }

            // Bright exhaust trail
            const trailPoints: string[] = [];
            const trailBegin = Math.max(0, progress - 0.2);
            for (let s = 0; s <= TRAIL_STEPS; s++) {
              const tt = trailBegin + (progress - trailBegin) * (s / TRAIL_STEPS);
              const pt = ballisticArc(m.sx, m.sy, m.ex, m.ey, tt);
              trailPoints.push(`${s === 0 ? "M" : "L"}${pt.x.toFixed(2)},${pt.y.toFixed(2)}`);
            }
            const trailPath = trailPoints.join(" ");
            const gradId = `ms-grad-${mi}`;
            const glowId = `ms-glow-${mi}`;

            elements.push(
              <g key={`missile-${mi}`} opacity={s4MissileFade * trailFade}>
                <defs>
                  <linearGradient id={gradId} gradientUnits="userSpaceOnUse"
                    x1={ballisticArc(m.sx, m.sy, m.ex, m.ey, trailBegin).x.toString()}
                    y1={ballisticArc(m.sx, m.sy, m.ex, m.ey, trailBegin).y.toString()}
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
                <path d={trailPath} fill="none"
                  stroke="#F97316" strokeWidth={6 * u} opacity={0.15}
                  strokeLinecap="round" />
                <path d={trailPath} fill="none"
                  stroke={`url(#${gradId})`} strokeWidth={3 * u}
                  strokeLinecap="round" />
                <path d={trailPath} fill="none"
                  stroke="#FDE047" strokeWidth={1.2 * u} opacity={0.8}
                  strokeLinecap="round" />
                <circle cx={head.x} cy={head.y} r={8 * u}
                  fill="#F97316" opacity={0.15} filter={`url(#${glowId})`} />
                <circle cx={head.x} cy={head.y} r={4 * u}
                  fill="#F97316" opacity={0.5} />
                <circle cx={head.x} cy={head.y} r={2 * u}
                  fill="#FDE047" opacity={0.95} />
                <circle cx={head.x} cy={head.y} r={0.8 * u}
                  fill="white" opacity={1} />
              </g>,
            );

            // Impact explosion
            if (progress >= 0.9) {
              const impactElapsed = elapsed - MISSILE_FLIGHT * 0.9;
              const impactFade = Math.max(0, 1 - impactElapsed / 25);
              const impactR = (4 + impactElapsed * 0.8) * u;
              const ringR = (8 + impactElapsed * 1.5) * u;
              elements.push(
                <g key={`impact-${mi}`} opacity={s4MissileFade * impactFade}>
                  <circle cx={m.ex} cy={m.ey} r={ringR * 2}
                    fill="none" stroke="#FDE047" strokeWidth={1 * u}
                    opacity={0.2 * impactFade} />
                  <circle cx={m.ex} cy={m.ey} r={ringR}
                    fill="none" stroke="#F97316" strokeWidth={1.5 * u}
                    opacity={0.4 * impactFade} />
                  <circle cx={m.ex} cy={m.ey} r={impactR}
                    fill="#FDE047" opacity={0.6 * impactFade} />
                  <circle cx={m.ex} cy={m.ey} r={impactR * 0.5}
                    fill="white" opacity={0.9 * impactFade} />
                </g>,
              );
            }
          });

          return (
            <svg
              width={DIMS.width}
              height={DIMS.height}
              viewBox={cameraViewBox}
              style={{ position: "absolute", top: 0, left: 0 }}
            >
              {elements}
            </svg>
          );
        })()}

        {/* ── Scene 5: GIUK Gap corridor ── */}
        {s5GapOpacity > 0 && (() => {
          const giukDashLen = giukTotalLen;
          return (
            <>
              <svg
                width={DIMS.width}
                height={DIMS.height}
                viewBox={cameraViewBox}
                style={{ position: "absolute", top: 0, left: 0 }}
              >
                <defs>
                  <filter id="giuk-glow">
                    <feGaussianBlur stdDeviation={10 / scale} result="blur1" />
                    <feGaussianBlur stdDeviation={22 / scale} result="blur2" />
                    <feMerge>
                      <feMergeNode in="blur2" />
                      <feMergeNode in="blur1" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
                  </filter>
                </defs>
                {/* Corridor shaded area — triangle fill between the three GIUK points */}
                <polygon
                  points={giukProjected.map((p) => `${p[0]},${p[1]}`).join(" ")}
                  fill="rgba(251, 191, 36, 0.08)"
                  stroke="none"
                  opacity={s5GapOpacity * s5GapDraw}
                />
                {/* Corridor lines — draw in with glow */}
                <path
                  d={giukPathStr}
                  fill="none"
                  stroke="#FBBF24"
                  strokeWidth={3.5 / scale}
                  strokeOpacity={0.9 * s5GapOpacity}
                  strokeDasharray={`${giukDashLen * s5GapDraw} ${giukDashLen * (1 - s5GapDraw)}`}
                  filter="url(#giuk-glow)"
                  strokeLinecap="round"
                />
                {/* Second line: Iceland → UK (need separate path for full triangle) */}
                <line
                  x1={giukProjected[2][0]} y1={giukProjected[2][1]}
                  x2={giukProjected[0][0]} y2={giukProjected[0][1]}
                  stroke="#FBBF24"
                  strokeWidth={3.5 / scale}
                  strokeOpacity={0.9 * s5GapOpacity * s5GapDraw}
                  strokeDasharray={`${Math.hypot(giukProjected[2][0] - giukProjected[0][0], giukProjected[2][1] - giukProjected[0][1]) * s5GapDraw} ${9999}`}
                  filter="url(#giuk-glow)"
                  strokeLinecap="round"
                />
                {/* GIUK point markers — white */}
                {giukProjected.map((pt, i) => {
                  const pointOpacity = [s5GreenlandLabel, s5IcelandLabel, s5UkLabel][i];
                  return (
                    <g key={`giuk-pt-${i}`} opacity={s5GapOpacity * pointOpacity}>
                      <circle cx={pt[0]} cy={pt[1]}
                        r={22 / scale} fill="none" stroke="white"
                        strokeWidth={1.8 / scale} opacity={0.5} />
                      <circle cx={pt[0]} cy={pt[1]}
                        r={13 / scale} fill="none" stroke="white"
                        strokeWidth={1.4 / scale} opacity={0.7} />
                      <circle cx={pt[0]} cy={pt[1]}
                        r={7 / scale} fill="white" opacity={1} />
                    </g>
                  );
                })}
              </svg>
              {/* GIUK labels — positioned per point */}
              {(() => {
                const labels = ["GREENLAND", "ICELAND", "UK"];
                const opacities = [s5GreenlandLabel, s5IcelandLabel, s5UkLabel];
                // Greenland: bottom-left, Iceland: above, UK: bottom-right
                const offsets = [
                  { x: -25, y: 20, align: "right" as const },
                  { x: 0, y: -80, align: "center" as const },
                  { x: 25, y: 20, align: "left" as const },
                ];
                return giukProjected.map((pt, i) => {
                  if (opacities[i] <= 0) return null;
                  const s = toScreen(pt[0], pt[1]);
                  const off = offsets[i];
                  const transform = off.align === "right"
                    ? "translateX(-100%)"
                    : off.align === "center"
                      ? "translateX(-50%)"
                      : "translateX(0)";
                  return (
                    <div
                      key={`giuk-label-${i}`}
                      style={{
                        position: "absolute",
                        left: s.x + off.x,
                        top: s.y + off.y,
                        transform,
                        pointerEvents: "none",
                        opacity: s5GapOpacity * opacities[i],
                      }}
                    >
                      <div style={{
                        fontSize: 30,
                        fontFamily: "Inter, system-ui, sans-serif",
                        fontWeight: 700,
                        color: "#FBBF24",
                        textAlign: "center",
                        letterSpacing: "0.12em",
                        whiteSpace: "nowrap",
                        textShadow: "0 0 20px rgba(251, 191, 36, 0.5), 0 4px 12px rgba(0,0,0,0.9)",
                      }}>
                        {labels[i]}
                      </div>
                    </div>
                  );
                });
              })()}
            </>
          );
        })()}

        {/* ── Scene 5: Naval formation moving through GIUK gap ── */}
        {s5NavalOpacity > 0 && NAVAL_VESSELS.map((vessel, vi) => {
          const vt = Math.max(0, Math.min(1, s5NavalProgress + vessel.tOffset));
          const pos = getNavalPos(vt);
          const s = toScreen(pos.x, pos.y);
          // Perpendicular offset in screen space
          const rad = (pos.angle * Math.PI) / 180;
          const screenX = s.x + (-Math.sin(rad) * vessel.perpOffset);
          const screenY = s.y + (Math.cos(rad) * vessel.perpOffset);
          const imgSize = vessel.type === "battleship" ? 240 : 190;

          // Water trail: series of fading V-wake lines behind the vessel
          const trailCount = 8;
          const trailSpacing = 28;
          const trails: React.ReactNode[] = [];
          for (let t = 1; t <= trailCount; t++) {
            const age = t / trailCount;
            // Animate: each trail segment ripples with a wave pattern
            const ripple = Math.sin(frame * 0.15 + t * 1.2 + vi * 2) * 0.3;
            const drift = Math.sin(frame * 0.08 + t * 0.8 + vi) * 3;
            const offsetAlongDir = t * trailSpacing + Math.sin(frame * 0.1 + t) * 2;
            const dirRad = rad;
            const tx = screenX - Math.cos(dirRad) * offsetAlongDir + (-Math.sin(dirRad)) * drift;
            const ty = screenY - Math.sin(dirRad) * offsetAlongDir + Math.cos(dirRad) * drift;
            const wakeWidth = (14 + age * 40) * (1 + ripple * 0.2);
            const wakeHeight = (2.5 + age * 4) * (1 + ripple * 0.3);
            const baseAlpha = (1 - age) * (0.35 + ripple * 0.15);
            trails.push(
              <div
                key={`wake-${vi}-${t}`}
                style={{
                  position: "absolute",
                  left: tx,
                  top: ty,
                  width: wakeWidth,
                  height: wakeHeight,
                  transform: `translate(-50%, -50%) rotate(${pos.angle}deg)`,
                  background: `radial-gradient(ellipse, rgba(180, 220, 255, ${baseAlpha.toFixed(3)}) 0%, transparent 70%)`,
                  borderRadius: "50%",
                  pointerEvents: "none",
                }}
              />,
            );
            // V-wake arms with animated sway
            const armLen = (10 + age * 25) * (1 + ripple * 0.15);
            const armAngle = 25 + Math.sin(frame * 0.12 + t * 0.9) * 4;
            const armAlpha = 0.25 * (1 - age) * (1 + ripple * 0.3);
            for (const side of [-1, 1]) {
              const armRad = dirRad + (side * armAngle * Math.PI) / 180 + Math.PI;
              const ax = tx + Math.cos(armRad) * armLen;
              const ay = ty + Math.sin(armRad) * armLen;
              trails.push(
                <div
                  key={`wake-arm-${vi}-${t}-${side}`}
                  style={{
                    position: "absolute",
                    left: (tx + ax) / 2,
                    top: (ty + ay) / 2,
                    width: armLen,
                    height: 1.5 + ripple * 0.5,
                    transform: `translate(-50%, -50%) rotate(${armRad * (180 / Math.PI)}deg)`,
                    background: `rgba(180, 220, 255, ${armAlpha.toFixed(3)})`,
                    borderRadius: 1,
                    pointerEvents: "none",
                  }}
                />,
              );
            }
          }

          return (
            <React.Fragment key={`vessel-group-${vi}`}>
              {trails}
              <div
                style={{
                  position: "absolute",
                  left: screenX,
                  top: screenY,
                  transform: `translate(-50%, -50%) perspective(600px) rotateX(25deg) rotate(${pos.angle}deg)`,
                  pointerEvents: "none",
                  opacity: s5NavalOpacity,
                }}
              >
                <Img
                  src={vessel.type === "battleship" ? battleshipSrc : submarineSrc}
                  style={{
                    width: imgSize,
                    height: "auto",
                    filter: "drop-shadow(0 4px 8px rgba(0,0,0,0.7)) drop-shadow(0 0 15px rgba(255,255,255,0.25))",
                  }}
                />
              </div>
            </React.Fragment>
          );
        })}

        {/* ── Scene 6: Arctic shipping routes ── */}
        {s6RouteOpacity > 0 && (() => {
          // Ship marker positions along each route
          const nsrShipT = s6ShipProgress;
          const nwpShipT = Math.max(0, s6ShipProgress - 0.05); // slight delay
          // Interpolate ship position on route
          const getRoutePos = (pts: number[][], t: number) => {
            const idx = Math.min(Math.floor(t * (pts.length - 1)), pts.length - 2);
            const frac = (t * (pts.length - 1)) - idx;
            return [
              pts[idx][0] + (pts[idx + 1][0] - pts[idx][0]) * frac,
              pts[idx][1] + (pts[idx + 1][1] - pts[idx][1]) * frac,
            ];
          };
          const nsrShipPos = getRoutePos(nsrProjected, nsrShipT);
          const nwpShipPos = getRoutePos(nwpProjected, nwpShipT);
          return (
            <>
              <svg
                width={DIMS.width}
                height={DIMS.height}
                viewBox={cameraViewBox}
                style={{ position: "absolute", top: 0, left: 0 }}
              >
                <defs>
                  <filter id="shipping-glow">
                    <feGaussianBlur stdDeviation={6 / scale} result="blur1" />
                    <feGaussianBlur stdDeviation={14 / scale} result="blur2" />
                    <feMerge>
                      <feMergeNode in="blur2" />
                      <feMergeNode in="blur1" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
                  </filter>
                </defs>
                {/* Northern Sea Route — amber/gold */}
                <path
                  d={nsrPathStr}
                  fill="none"
                  stroke="#FBBF24"
                  strokeWidth={3 / scale}
                  strokeOpacity={0.8 * s6RouteOpacity}
                  strokeDasharray={`${nsrLen * s6RouteDraw} ${nsrLen * (1 - s6RouteDraw)}`}
                  filter="url(#shipping-glow)"
                  strokeLinecap="round"
                />
                {/* Northwest Passage — cyan */}
                <path
                  d={nwpPathStr}
                  fill="none"
                  stroke="#22D3EE"
                  strokeWidth={3 / scale}
                  strokeOpacity={0.8 * s6RouteOpacity}
                  strokeDasharray={`${nwpLen * Math.max(0, s6RouteDraw - 0.1) / 0.9} ${nwpLen}`}
                  filter="url(#shipping-glow)"
                  strokeLinecap="round"
                />
                {/* Ship marker on NSR — amber diamond */}
                {s6ShipProgress > 0.02 && (
                  <g opacity={s6RouteOpacity}>
                    <circle cx={nsrShipPos[0]} cy={nsrShipPos[1]}
                      r={10 / scale} fill="#FBBF24" opacity={0.2}
                      filter="url(#shipping-glow)" />
                    <circle cx={nsrShipPos[0]} cy={nsrShipPos[1]}
                      r={5 / scale} fill="#FBBF24" opacity={0.8} />
                    <circle cx={nsrShipPos[0]} cy={nsrShipPos[1]}
                      r={2 / scale} fill="white" opacity={1} />
                  </g>
                )}
                {/* Ship marker on NWP — cyan diamond */}
                {s6ShipProgress > 0.07 && (
                  <g opacity={s6RouteOpacity}>
                    <circle cx={nwpShipPos[0]} cy={nwpShipPos[1]}
                      r={10 / scale} fill="#22D3EE" opacity={0.2}
                      filter="url(#shipping-glow)" />
                    <circle cx={nwpShipPos[0]} cy={nwpShipPos[1]}
                      r={5 / scale} fill="#22D3EE" opacity={0.8} />
                    <circle cx={nwpShipPos[0]} cy={nwpShipPos[1]}
                      r={2 / scale} fill="white" opacity={1} />
                  </g>
                )}
                {/* Route start/end markers */}
                {nsrProjected.map((pt, i) => {
                  if (i !== 0 && i !== nsrProjected.length - 1) return null;
                  const markerDraw = s6RouteDraw > (i === 0 ? 0.05 : 0.9) ? 1 : 0;
                  return (
                    <circle key={`nsr-pt-${i}`} cx={pt[0]} cy={pt[1]}
                      r={4 / scale} fill="#FBBF24" opacity={markerDraw * s6RouteOpacity * 0.7} />
                  );
                })}
                {nwpProjected.map((pt, i) => {
                  if (i !== 0 && i !== nwpProjected.length - 1) return null;
                  const markerDraw = s6RouteDraw > (i === 0 ? 0.15 : 0.95) ? 1 : 0;
                  return (
                    <circle key={`nwp-pt-${i}`} cx={pt[0]} cy={pt[1]}
                      r={4 / scale} fill="#22D3EE" opacity={markerDraw * s6RouteOpacity * 0.7} />
                  );
                })}
              </svg>
              {/* Route labels */}
              {s6RouteDraw > 0.3 && (() => {
                // NSR label — along northern Russia
                const nsrLabelPt = nsrProjected[1]; // Murmansk area
                const nwpLabelPt = nwpProjected[2]; // Lancaster Sound area
                const nsrS = toScreen(nsrLabelPt[0], nsrLabelPt[1]);
                nsrS.y -= 40; // push label above the path
                const nwpS = toScreen(nwpLabelPt[0], nwpLabelPt[1]);
                nwpS.y += 40; // push label below the path
                const labelFade = smooth(frame, [T.s6RouteDraw + 25, T.s6RouteDraw + 45, T.s6End - 20, T.s6End], [0, 1, 1, 0]);
                return (
                  <>
                    <div style={{
                      position: "absolute",
                      left: nsrS.x,
                      top: nsrS.y - 30,
                      transform: "translateX(-50%)",
                      pointerEvents: "none",
                      opacity: labelFade,
                    }}>
                      <div style={{
                        fontSize: 24,
                        fontFamily: "Inter, system-ui, sans-serif",
                        fontWeight: 700,
                        color: "#FBBF24",
                        whiteSpace: "nowrap",
                        letterSpacing: "0.08em",
                        textShadow: "0 0 16px rgba(251, 191, 36, 0.5), 0 2px 8px rgba(0,0,0,0.9)",
                      }}>
                        NORTHERN SEA ROUTE
                      </div>
                    </div>
                    <div style={{
                      position: "absolute",
                      left: nwpS.x,
                      top: nwpS.y + 15,
                      transform: "translateX(-50%)",
                      pointerEvents: "none",
                      opacity: labelFade,
                    }}>
                      <div style={{
                        fontSize: 24,
                        fontFamily: "Inter, system-ui, sans-serif",
                        fontWeight: 700,
                        color: "#22D3EE",
                        whiteSpace: "nowrap",
                        letterSpacing: "0.08em",
                        textShadow: "0 0 16px rgba(34, 211, 238, 0.5), 0 2px 8px rgba(0,0,0,0.9)",
                      }}>
                        NORTHWEST PASSAGE
                      </div>
                    </div>
                  </>
                );
              })()}
            </>
          );
        })()}

        {/* ── Scene 2 / 7 / 8: "GREENLAND" label ── */}
        {greenlandLabelOpacity > 0 && (() => {
          const labelScreen = toScreen(greenlandCenter[0], greenlandCenter[1]);
          // Scale font relative to zoom so it stays proportional to Greenland
          const labelScale = Math.min(1, scale / 2.5);
          const fontSize = 52 * labelScale;
          const yOffset = 150 * labelScale;
          return (
            <div
              style={{
                position: "absolute",
                left: labelScreen.x,
                top: labelScreen.y - yOffset,
                transform: "translate(-50%, -50%)",
                pointerEvents: "none",
                opacity: greenlandLabelOpacity,
              }}
            >
              <div style={{
                fontSize,
                fontFamily: "Inter, system-ui, sans-serif",
                fontWeight: 800,
                color: "#FFFFFF",
                textAlign: "center",
                letterSpacing: "0.18em",
                textTransform: "uppercase",
                textShadow: "0 0 40px rgba(34, 211, 238, 0.6), 0 0 80px rgba(34, 211, 238, 0.3), 0 4px 15px rgba(0,0,0,0.9)",
              }}>
                GREENLAND
              </div>
              <div style={{
                width: 80 * labelScale * greenlandLabelOpacity,
                height: 3 * labelScale,
                background: "linear-gradient(90deg, transparent, #22D3EE, transparent)",
                margin: `${8 * labelScale}px auto 0`,
                borderRadius: 2,
              }} />
            </div>
          );
        })()}

        {/* ── Scene 3: Country labels (US, Russia, Europe) ── */}
        {usLabelOpacity > 0 && (() => {
          const s = toScreen(usCenter[0], usCenter[1]);
          return (
            <div style={{
              position: "absolute",
              left: s.x,
              top: s.y,
              transform: "translate(-50%, -50%)",
              pointerEvents: "none",
              opacity: usLabelOpacity,
            }}>
              <div style={{
                fontSize: 36,
                fontFamily: "Inter, system-ui, sans-serif",
                fontWeight: 700,
                color: GL_COLORS.us,
                textAlign: "center",
                letterSpacing: "0.15em",
                textShadow: `0 0 30px rgba(59, 130, 246, 0.5), 0 4px 12px rgba(0,0,0,0.9)`,
              }}>
                USA
              </div>
            </div>
          );
        })()}

        {russiaLabelOpacity > 0 && (() => {
          const s = toScreen(russiaCenter[0], russiaCenter[1]);
          return (
            <div style={{
              position: "absolute",
              left: s.x,
              top: s.y,
              transform: "translate(-50%, -50%)",
              pointerEvents: "none",
              opacity: russiaLabelOpacity,
            }}>
              <div style={{
                fontSize: 36,
                fontFamily: "Inter, system-ui, sans-serif",
                fontWeight: 700,
                color: GL_COLORS.russia,
                textAlign: "center",
                letterSpacing: "0.15em",
                textShadow: `0 0 30px rgba(239, 68, 68, 0.5), 0 4px 12px rgba(0,0,0,0.9)`,
              }}>
                RUSSIA
              </div>
            </div>
          );
        })()}

        {europeLabelOpacity > 0 && (() => {
          const s = toScreen(europeCenter[0], europeCenter[1]);
          return (
            <div style={{
              position: "absolute",
              left: s.x,
              top: s.y,
              transform: "translate(-50%, -50%)",
              pointerEvents: "none",
              opacity: europeLabelOpacity,
            }}>
              <div style={{
                fontSize: 36,
                fontFamily: "Inter, system-ui, sans-serif",
                fontWeight: 700,
                color: GL_COLORS.europe,
                textAlign: "center",
                letterSpacing: "0.15em",
                textShadow: `0 0 30px rgba(167, 139, 250, 0.5), 0 4px 12px rgba(0,0,0,0.9)`,
              }}>
                EUROPE
              </div>
            </div>
          );
        })()}

        {/* ── Scene 4: USA and RUSSIA labels ── */}
        {s4UsLabelOpacity > 0 && (() => {
          const s = toScreen(usCenter[0], usCenter[1]);
          return (
            <div style={{
              position: "absolute",
              left: s.x,
              top: s.y,
              transform: "translate(-50%, -50%)",
              pointerEvents: "none",
              opacity: s4UsLabelOpacity,
            }}>
              <div style={{
                fontSize: 36,
                fontFamily: "Inter, system-ui, sans-serif",
                fontWeight: 700,
                color: GL_COLORS.us,
                textAlign: "center",
                letterSpacing: "0.15em",
                textShadow: `0 0 30px rgba(59, 130, 246, 0.5), 0 4px 12px rgba(0,0,0,0.9)`,
              }}>
                USA
              </div>
            </div>
          );
        })()}

        {s4RussiaLabelOpacity > 0 && (() => {
          const s = toScreen(russiaCenter[0], russiaCenter[1]);
          return (
            <div style={{
              position: "absolute",
              left: s.x,
              top: s.y,
              transform: "translate(-50%, -50%)",
              pointerEvents: "none",
              opacity: s4RussiaLabelOpacity,
            }}>
              <div style={{
                fontSize: 36,
                fontFamily: "Inter, system-ui, sans-serif",
                fontWeight: 700,
                color: GL_COLORS.russia,
                textAlign: "center",
                letterSpacing: "0.15em",
                textShadow: `0 0 30px rgba(239, 68, 68, 0.5), 0 4px 12px rgba(0,0,0,0.9)`,
              }}>
                RUSSIA
              </div>
            </div>
          );
        })()}
      </div>

      {/* ── Scene 7: Grok Pituffik video overlay ── */}
      <Sequence from={s7VideoStart} durationInFrames={T.s7End - s7VideoStart} layout="none" name="Pituffik Video">
        {s7VideoOpacity > 0 && (
          <div
            style={{
              position: "absolute",
              width: DIMS.width,
              height: DIMS.height,
              opacity: s7VideoOpacity,
              background: GL_COLORS.background,
            }}
          >
            <Video
              src={grokVideoSrc}
              muted
              style={{
                width: DIMS.width,
                height: DIMS.height,
                objectFit: "cover",
              }}
            />
          </div>
        )}
      </Sequence>

      {/* ── Typography layer ── */}
      <GreenlandTypography />
      </Sequence>
    </AbsoluteFill>
  );
};
