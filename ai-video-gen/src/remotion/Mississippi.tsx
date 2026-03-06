import { AbsoluteFill, useCurrentFrame } from "remotion";
import { geoMercator, geoPath, geoCentroid } from "d3-geo";
import type { FeatureCollection, Geometry } from "geojson";
import { MississippiTypography } from "./components/MississippiTypography";
import { OilTanker } from "./components/OilTanker";
import {
  MS_TIMING as T,
  MISSISSIPPI_PATH,
  BASIN_STATES,
  TRIBUTARIES,
  RIVER_CITIES,
  MS_COLORS,
  GULF_CENTER,
} from "./lib/mississippiTokens";
import usStatesRaw from "../data/us-states.json";
import worldDataRaw from "../data/world.json";

const DIMS = { width: 1080, height: 1920 } as const;

const usStates = usStatesRaw as unknown as FeatureCollection<
  Geometry,
  { name: string; density: number }
>;

const worldData = worldDataRaw as unknown as FeatureCollection<
  Geometry,
  { name: string }
>;

// Same projection approach as BekaaValley / Frontline — fitSize on world data
const projection = geoMercator().fitSize(
  [DIMS.width, DIMS.height],
  worldData,
);
const pathGenerator = geoPath(projection);

// Project Mississippi River path through this projection
const riverPoints = MISSISSIPPI_PATH.map((c) => projection(c)).filter(
  (p): p is [number, number] => p !== null,
);

const riverPathStr = riverPoints
  .map((p, i) => `${i === 0 ? "M" : "L"}${p[0].toFixed(1)},${p[1].toFixed(1)}`)
  .join(" ");

// Compute river total length for dash animation
const riverTotalLength = (() => {
  let len = 0;
  for (let i = 1; i < riverPoints.length; i++) {
    len += Math.hypot(
      riverPoints[i][0] - riverPoints[i - 1][0],
      riverPoints[i][1] - riverPoints[i - 1][1],
    );
  }
  return len;
})();

// River source (Lake Itasca, MN) and mouth (Gulf) in projected coords
const riverSourcePoint = riverPoints[0];
const riverMouthPoint = riverPoints[riverPoints.length - 1];

// River midpoint (for "???" placement)
const riverMidIdx = Math.floor(riverPoints.length / 2);
const riverMidPoint = riverPoints[riverMidIdx];

// US center in projected coords — target for zoom
const usCenter = projection([-96, 38]) || [DIMS.width / 2, DIMS.height / 2];
// River center — zoomed in target (shows full river length)
const riverCenter = projection([-91, 36]) || usCenter;
// Wider river view — Scene 2 shows source + mouth
const riverWideCenter = projection([-92, 38]) || usCenter;

// Minnesota and Louisiana features + paths
const mnFeature = usStates.features.find((f) => f.properties.name === "Minnesota");
const mnPath = mnFeature ? pathGenerator(mnFeature) : null;
const mnCentroid = mnFeature ? geoCentroid(mnFeature as any) : null;
const mnCenter = mnCentroid ? projection(mnCentroid as [number, number]) : null;

const laFeature = usStates.features.find((f) => f.properties.name === "Louisiana");
const laPath = laFeature ? pathGenerator(laFeature) : null;
const laCentroid = laFeature ? geoCentroid(laFeature as any) : null;
const laCenter = laCentroid ? projection(laCentroid as [number, number]) : null;

const CX = DIMS.width / 2;
const CY = DIMS.height / 2;

const US_NAMES = new Set(["USA", "United States", "United States of America"]);
const BASIN_SET = new Set(BASIN_STATES);

// Pre-compute basin state paths and centroids for Scene 3
const basinStatesData = usStates.features
  .filter((f) => BASIN_SET.has(f.properties.name))
  .map((f) => {
    const d = pathGenerator(f);
    const centroid = geoCentroid(f as any);
    const projected = projection(centroid as [number, number]);
    return { name: f.properties.name, d, cx: projected?.[0] ?? 0, cy: projected?.[1] ?? 0 };
  })
  .filter((s) => s.d !== null);

// River center in projected coords (for rain flow target)
const riverCenterProj = projection([-91, 36]) || [CX, CY];

// Seeded PRNG for deterministic rain
function seededRandom(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s * 16807 + 0) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

// 5 cloud positions spread across the basin
const CLOUDS = (() => {
  const positions: [number, number][] = [
    [-100, 46],   // Montana/Dakotas area (NW)
    [-88, 42],    // Illinois/Indiana (NE)
    [-96, 38],    // Kansas/Missouri (center)
    [-82, 37],    // Kentucky/Virginia (east)
  ];
  return positions.map((lonlat) => {
    const p = projection(lonlat);
    return { cx: p?.[0] ?? 0, cy: p?.[1] ?? 0 };
  });
})();

// Pre-generate rain drops per cloud (50 drops each)
const CLOUD_RAIN = (() => {
  const rng = seededRandom(271828);
  return CLOUDS.map((cloud) => {
    const drops: { xOff: number; len: number; opacity: number; speed: number; delay: number }[] = [];
    for (let i = 0; i < 50; i++) {
      drops.push({
        xOff: (rng() - 0.5) * 50, // spread under the cloud
        len: 3 + rng() * 6,
        opacity: 0.35 + rng() * 0.5,
        speed: 1.5 + rng() * 2.5,
        delay: Math.floor(rng() * 30),
      });
    }
    return drops;
  });
})();

// Pre-compute tributary projected paths + cumulative lengths for particle interpolation
const tributaryData = TRIBUTARIES.map((trib) => {
  const points = trib.path.map((c) => projection(c)).filter(
    (p): p is [number, number] => p !== null,
  );
  const pathStr = points
    .map((p, i) => `${i === 0 ? "M" : "L"}${p[0].toFixed(1)},${p[1].toFixed(1)}`)
    .join(" ");
  // Cumulative distances for smooth particle interpolation
  const cumDist: number[] = [0];
  for (let i = 1; i < points.length; i++) {
    cumDist.push(cumDist[i - 1] + Math.hypot(
      points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1],
    ));
  }
  const totalLen = cumDist[cumDist.length - 1] || 1;
  return { name: trib.name, color: trib.color, points, pathStr, totalLen, cumDist };
});

// Pre-compute cumulative distances along the Mississippi itself
const riverCumDist: number[] = [0];
for (let i = 1; i < riverPoints.length; i++) {
  riverCumDist.push(riverCumDist[i - 1] + Math.hypot(
    riverPoints[i][0] - riverPoints[i - 1][0],
    riverPoints[i][1] - riverPoints[i - 1][1],
  ));
}

// Helper: get position along the Mississippi at t=[0,1]
function getPointOnRiver(t: number): [number, number] {
  const d = t * riverTotalLength;
  for (let i = 1; i < riverPoints.length; i++) {
    if (d <= riverCumDist[i]) {
      const segLen = riverCumDist[i] - riverCumDist[i - 1];
      const frac = segLen > 0 ? (d - riverCumDist[i - 1]) / segLen : 0;
      return [
        riverPoints[i - 1][0] + (riverPoints[i][0] - riverPoints[i - 1][0]) * frac,
        riverPoints[i - 1][1] + (riverPoints[i][1] - riverPoints[i - 1][1]) * frac,
      ];
    }
  }
  return riverPoints[riverPoints.length - 1];
}

// Pre-generate flowing particles for the Mississippi river
const RIVER_PARTICLES = (() => {
  const rng = seededRandom(628318);
  const particles: { phase: number; speed: number; size: number; opacity: number; xJitter: number }[] = [];
  for (let i = 0; i < 40; i++) {
    particles.push({
      phase: rng(),
      speed: 0.002 + rng() * 0.003,
      size: 1.5 + rng() * 2.5,
      opacity: 0.4 + rng() * 0.45,
      xJitter: (rng() - 0.5) * 8,
    });
  }
  return particles;
})();

// Helper: get position along a tributary at t=[0,1]
function getPointOnTrib(trib: typeof tributaryData[0], t: number): [number, number] {
  const d = t * trib.totalLen;
  for (let i = 1; i < trib.points.length; i++) {
    if (d <= trib.cumDist[i]) {
      const segLen = trib.cumDist[i] - trib.cumDist[i - 1];
      const frac = segLen > 0 ? (d - trib.cumDist[i - 1]) / segLen : 0;
      return [
        trib.points[i - 1][0] + (trib.points[i][0] - trib.points[i - 1][0]) * frac,
        trib.points[i - 1][1] + (trib.points[i][1] - trib.points[i - 1][1]) * frac,
      ];
    }
  }
  return trib.points[trib.points.length - 1];
}

// Pre-generate flowing particles per tributary
const TRIB_PARTICLES = (() => {
  const rng = seededRandom(314159);
  return tributaryData.map(() => {
    const particles: { phase: number; speed: number; size: number; opacity: number; xJitter: number }[] = [];
    for (let i = 0; i < 25; i++) {
      particles.push({
        phase: rng(),               // starting position along the path [0,1]
        speed: 0.003 + rng() * 0.004, // movement speed per frame
        size: 1.2 + rng() * 2,      // particle radius
        opacity: 0.4 + rng() * 0.5,
        xJitter: (rng() - 0.5) * 6, // perpendicular offset for width
      });
    }
    return particles;
  });
})();

// ── Compute river / tributary water polygon (left bank + right bank → closed shape) ──
function computeWaterPaths(
  points: [number, number][],
  halfWidth: number,
): { bodyPath: string; leftEdge: string; rightEdge: string } {
  const leftBank: [number, number][] = [];
  const rightBank: [number, number][] = [];

  for (let i = 0; i < points.length; i++) {
    let dx: number, dy: number;
    if (i === 0) {
      dx = points[1][0] - points[0][0];
      dy = points[1][1] - points[0][1];
    } else if (i === points.length - 1) {
      dx = points[i][0] - points[i - 1][0];
      dy = points[i][1] - points[i - 1][1];
    } else {
      dx = points[i + 1][0] - points[i - 1][0];
      dy = points[i + 1][1] - points[i - 1][1];
    }
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len;
    const ny = dx / len;

    leftBank.push([
      points[i][0] + nx * halfWidth,
      points[i][1] + ny * halfWidth,
    ]);
    rightBank.push([
      points[i][0] - nx * halfWidth,
      points[i][1] - ny * halfWidth,
    ]);
  }

  // Closed polygon: left bank forward → right bank backward
  let bodyPath = `M${leftBank[0][0].toFixed(1)},${leftBank[0][1].toFixed(1)}`;
  for (let i = 1; i < leftBank.length; i++) {
    bodyPath += ` L${leftBank[i][0].toFixed(1)},${leftBank[i][1].toFixed(1)}`;
  }
  for (let i = rightBank.length - 1; i >= 0; i--) {
    bodyPath += ` L${rightBank[i][0].toFixed(1)},${rightBank[i][1].toFixed(1)}`;
  }
  bodyPath += " Z";

  // Edge paths for highlight lines
  let leftEdge = `M${leftBank[0][0].toFixed(1)},${leftBank[0][1].toFixed(1)}`;
  for (let i = 1; i < leftBank.length; i++) {
    leftEdge += ` L${leftBank[i][0].toFixed(1)},${leftBank[i][1].toFixed(1)}`;
  }
  let rightEdge = `M${rightBank[0][0].toFixed(1)},${rightBank[0][1].toFixed(1)}`;
  for (let i = 1; i < rightBank.length; i++) {
    rightEdge += ` L${rightBank[i][0].toFixed(1)},${rightBank[i][1].toFixed(1)}`;
  }

  return { bodyPath, leftEdge, rightEdge };
}

// ── Scene 5: Barge configs ──
const BARGE_CONFIGS = [
  { startT: 0.15, speed: 0.0008, delay: 0 },
  { startT: 0.30, speed: 0.0008, delay: 20 },
  { startT: 0.50, speed: 0.0008, delay: 10 },
  { startT: 0.65, speed: 0.0008, delay: 30 },
];

// Port cities for S5 (skip Minneapolis and Baton Rouge)
const S5_PORT_CITIES = RIVER_CITIES.filter(c => c.name !== "Minneapolis" && c.name !== "Baton Rouge").map(city => {
  const p = projection([city.lng, city.lat]);
  return { name: city.name, x: p?.[0] ?? 0, y: p?.[1] ?? 0 };
});

// ── Scene 7: Shipping routes from Gulf of Mexico ──
// Gulf projected point
const gulfPoint = projection([GULF_CENTER.lng, GULF_CENTER.lat]) || riverMouthPoint;

// Atlantic-centered world point for zoom-out
const worldCenter = projection([-30, 20]) || [CX, CY];

const SHIPPING_ROUTES = (() => {
  const origin: [number, number] = [-89.0, 29.0]; // Gulf of Mexico
  const originPt = projection(origin);
  if (!originPt) return [];

  // Arc routes: single quadratic bezier (dest + arc fraction)
  // Waypoint routes: explicit [lon,lat][] for routes that must avoid land
  type ArcRoute = { name: string; dest: [number, number]; arc: number };
  type WaypointRoute = { name: string; waypoints: [number, number][] };
  type RouteDef = ArcRoute | WaypointRoute;

  const routeDefs: RouteDef[] = [
    { name: "Stockholm",  dest: [18, 59.3],    arc: 0.12 },   // topmost — Scandinavia
    { name: "Rotterdam",  dest: [4, 52],       arc: 0.15 },   // NE — Europe
    { name: "Lagos",      dest: [3, 6.5],      arc: 0.18 },   // E  — West Africa
    { name: "Cartagena",  dest: [-75.5, 10.4], arc: 0.35 },   // S  — Caribbean
    { name: "Mumbai",     dest: [73, 19],      arc: -0.12 },  // around Africa — arc bows south
    { name: "Singapore",  dest: [104, 1.3],    arc: -0.10 },  // around Cape — arc bows south
  ];

  // Helper: compute path length from SVG points
  function polyLength(pts: [number, number][]): number {
    let len = 0;
    for (let i = 1; i < pts.length; i++) {
      len += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    }
    return len;
  }

  return routeDefs.map((route, ri) => {
    if ("waypoints" in route) {
      // Multi-waypoint route — project and build smooth SVG path
      const pts = route.waypoints
        .map((c) => projection(c))
        .filter((p): p is [number, number] => p !== null);
      if (pts.length < 2) return null;

      // Catmull-Rom → cubic bezier for smooth curves
      let pathStr = `M${pts[0][0].toFixed(1)},${pts[0][1].toFixed(1)}`;
      for (let i = 0; i < pts.length - 1; i++) {
        const p0 = pts[Math.max(0, i - 1)];
        const p1 = pts[i];
        const p2 = pts[Math.min(pts.length - 1, i + 1)];
        const p3 = pts[Math.min(pts.length - 1, i + 2)];
        const cp1x = p1[0] + (p2[0] - p0[0]) / 6;
        const cp1y = p1[1] + (p2[1] - p0[1]) / 6;
        const cp2x = p2[0] - (p3[0] - p1[0]) / 6;
        const cp2y = p2[1] - (p3[1] - p1[1]) / 6;
        pathStr += ` C${cp1x.toFixed(1)},${cp1y.toFixed(1)} ${cp2x.toFixed(1)},${cp2y.toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`;
      }

      return { name: route.name, pathStr, totalLength: polyLength(pts), delay: ri * 20 };
    }

    // Simple arc route — quadratic bezier
    const destPt = projection(route.dest);
    if (!destPt) return null;

    const sx = originPt[0], sy = originPt[1];
    const ex = destPt[0], ey = destPt[1];
    const mx = (sx + ex) / 2, my = (sy + ey) / 2;
    const dx = ex - sx, dy = ey - sy;
    const dist = Math.hypot(dx, dy) || 1;
    const perpX = -dy / dist, perpY = dx / dist;
    const offset = dist * route.arc;
    const cx = mx + perpX * offset, cy = my + perpY * offset;

    const pathStr = `M${sx.toFixed(1)},${sy.toFixed(1)} Q${cx.toFixed(1)},${cy.toFixed(1)} ${ex.toFixed(1)},${ey.toFixed(1)}`;

    let totalLength = 0;
    let prevX = sx, prevY = sy;
    for (let s = 1; s <= 100; s++) {
      const t = s / 100;
      const u = 1 - t;
      const x = u * u * sx + 2 * u * t * cx + t * t * ex;
      const y = u * u * sy + 2 * u * t * cy + t * t * ey;
      totalLength += Math.hypot(x - prevX, y - prevY);
      prevX = x;
      prevY = y;
    }

    return { name: route.name, pathStr, totalLength, delay: ri * 20 };
  }).filter((r): r is NonNullable<typeof r> => r !== null);
})();

// ── Scene 7: Ships sailing across oceans ──
function buildShipPath(waypoints: [number, number][]) {
  const pts = waypoints
    .map((c) => projection(c))
    .filter((p): p is [number, number] => p !== null);
  const cumDist: number[] = [0];
  for (let i = 1; i < pts.length; i++) {
    cumDist.push(cumDist[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  }
  const totalLen = cumDist[cumDist.length - 1] || 1;
  return { pts, cumDist, totalLen };
}

const S7_SHIPS = [
  // South America → southern Africa
  { path: buildShipPath([[-40, -15], [-30, -18], [-18, -22], [-5, -28], [8, -32]]), delay: 0 },
  // North Atlantic between Greenland and Europe
  { path: buildShipPath([[-42, 55], [-35, 57], [-25, 58], [-18, 56]]), delay: 40 },
  // Pacific off west coast of South America
  { path: buildShipPath([[-85, -20], [-82, -28], [-78, -35], [-76, -42]]), delay: 20 },
];

// ── Scene 6: Pre-compute wheat stalk positions ──
// Farm locations: systematic placement per agricultural state
// Each farm is a cluster of stalks in a grid pattern
const WHEAT_FARMS = (() => {
  const rng = seededRandom(424242);

  // [lon, lat, stateName, farmDelay] — one farm per region, spread across US
  const farmLocations: [number, number, string, number][] = [
    // West
    [-120.5, 37.0, "California", 0],
    [-120.0, 46.0, "Washington", 3],
    [-110.5, 46.5, "Montana", 6],
    [-105.5, 40.5, "Colorado", 9],
    // Plains
    [-100.0, 46.5, "North Dakota", 12],
    [-99.0, 41.0, "Nebraska", 15],
    [-98.0, 38.0, "Kansas", 18],
    [-97.5, 32.5, "Texas", 21],
    // Midwest
    [-94.0, 44.0, "Minnesota", 6],
    [-93.0, 42.0, "Iowa", 9],
    [-89.0, 40.0, "Illinois", 12],
    [-86.0, 40.5, "Indiana", 15],
    [-83.0, 40.5, "Ohio", 18],
    // South & East
    [-92.0, 34.0, "Arkansas", 21],
    [-90.0, 32.5, "Mississippi", 24],
    [-84.0, 32.5, "Georgia", 27],
    [-79.5, 35.5, "North Carolina", 30],
    [-77.0, 40.5, "Pennsylvania", 33],
  ];

  const farms: {
    stalks: { x: number; y: number; height: number; swayPhase: number; lean: number }[];
    delay: number;
    state: string;
  }[] = [];

  for (const [lon, lat, state, delay] of farmLocations) {
    const center = projection([lon, lat]);
    if (!center) continue;

    // 3x1 row of stalks per farm
    const cols = 3;
    const rows = 1;
    const spacing = 5; // SVG units between stalks
    const stalks: { x: number; y: number; height: number; swayPhase: number; lean: number }[] = [];

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const xOff = (c - (cols - 1) / 2) * spacing + (rng() - 0.5) * 1.2;
        const yOff = (r - (rows - 1) / 2) * spacing + (rng() - 0.5) * 1.2;
        stalks.push({
          x: center[0] + xOff,
          y: center[1] + yOff,
          height: 38 + rng() * 18,
          swayPhase: rng() * Math.PI * 2,
          lean: (rng() - 0.5) * 3,
        });
      }
    }

    farms.push({ stalks, delay, state });
  }

  return farms;
})();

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

export const Mississippi: React.FC = () => {
  const frame = useCurrentFrame();

  // ── Camera ──
  // S1: World → US → river close-up
  // S2: Continue slowly zooming in along the river
  // S3: Zoom out to show basin (31 states) with rain
  // S4: Hold basin view, slow zoom in to show tributaries
  const scale = smooth(
    frame,
    [0, 30, T.s1GlowStart + 50, T.s1End,
     T.s2Start, T.s2End,
     T.s3Start, T.s3Start + 40, T.s4Start,
     T.s4End,
     T.s5End,
     T.s6Start + 25, T.s6End,
     T.s7Start, T.s7Start + 40, T.s7End],
    [1, 1.5, 9, 12,
     12, 15,
     15, 8, 9,
     13,
     28,
     7, 6.5,
     6.5, 2.5, 2.0],
  );

  let focusX = smooth(
    frame,
    [0, 30, T.s1GlowStart + 50, T.s1End,
     T.s2Start, T.s2End,
     T.s3Start, T.s3Start + 40, T.s4Start,
     T.s4End],
    [CX, CX, usCenter[0], riverCenter[0],
     riverCenter[0], riverCenter[0],
     riverCenter[0], usCenter[0], usCenter[0],
     usCenter[0]],
  );

  let focusY = smooth(
    frame,
    [0, 30, T.s1GlowStart + 50, T.s1End,
     T.s2Start, T.s2End,
     T.s3Start, T.s3Start + 40, T.s4Start,
     T.s4End],
    [CY, CY, usCenter[1], riverCenter[1],
     riverCenter[1], riverCenter[1],
     riverCenter[1], usCenter[1], usCenter[1],
     usCenter[1]],
  );

  // S5: camera tracks down the river following barge corridor
  if (frame >= T.s5Start && frame <= T.s5End) {
    const s5t = smoothStep((frame - T.s5Start) / (T.s5End - T.s5Start));
    const trackT = 0.15 + s5t * 0.35; // source-ward → mouth-ward, slower pan
    const trackPos = getPointOnRiver(trackT);
    const blendIn = smoothStep(Math.min(1, (frame - T.s5Start) / 25));
    focusX = focusX + (trackPos[0] - focusX) * blendIn;
    focusY = focusY + (trackPos[1] - focusY) * blendIn;
  }

  // S6: pull back from S5 tracking position to usCenter (agricultural heartland)
  if (frame >= T.s6Start && frame <= T.s6End) {
    const blendOut = smoothStep(Math.min(1, (frame - T.s6Start) / 20));
    // S5 ended tracking at ~t=0.50
    const s5EndPos = getPointOnRiver(0.50);
    const startX = s5EndPos[0];
    const startY = s5EndPos[1];
    focusX = startX + (usCenter[0] - startX) * blendOut;
    focusY = startY + (usCenter[1] - startY) * blendOut;
  }

  // S7: blend focus from usCenter to Atlantic-centered world point
  if (frame >= T.s7Start && frame <= T.s7End) {
    const blendT = smoothStep(Math.min(1, (frame - T.s7Start) / 50));
    focusX = usCenter[0] + (worldCenter[0] - usCenter[0]) * blendT;
    focusY = usCenter[1] + (worldCenter[1] - usCenter[1]) * blendT;
  }

  // SVG viewBox camera
  const vbW = DIMS.width / scale;
  const vbH = DIMS.height / scale;
  const vbX = focusX - vbW / 2;
  const vbY = focusY - vbH / 2;
  const cameraViewBox = `${vbX} ${vbY} ${vbW} ${vbH}`;

  // SVG → screen coordinate mapping (for HTML overlays)
  const toScreen = (svgX: number, svgY: number) => ({
    x: ((svgX - vbX) / vbW) * DIMS.width,
    y: ((svgY - vbY) / vbH) * DIMS.height,
  });

  // ── Map draw-in animation ──
  const drawProgress = smooth(frame, [0, 25], [0, 1]);
  const pathLength = 5000;
  const dashOffset = pathLength * (1 - drawProgress);

  // ── US highlight: brightens as we zoom in, dims once river takes over ──
  const usHighlight = smooth(
    frame,
    [10, 25, T.s1GlowStart - 5, T.s1GlowStart + 10, T.s2End - 10, T.s2End],
    [0, 0.8, 0.8, 0.15, 0.15, 0],
  );

  // ── State boundaries fade in as we get close ──
  const statesOpacity = smooth(
    frame,
    [T.s1GlowStart - 15, T.s1GlowStart, T.s2Start, T.s2Start + 10, T.s3Start, T.s3Start + 20],
    [0, 0.7, 0.7, 0.5, 0.5, 0.3],
  );

  // ── River glow (stays visible through Scene 2) ──
  const riverGlowProgress = smooth(
    frame,
    [T.s1GlowStart, T.s1GlowStart + 30],
    [0, 1],
  );
  const glowPulse = 1 + 0.12 * Math.sin(frame * 0.08);

  // River trace-in animation (stroke-dashoffset) — slow trace from source to mouth
  const riverTraceProgress = smooth(
    frame,
    [T.s1GlowStart, T.s1End - 10],
    [0, 1],
  );
  const riverDashOffset = riverTotalLength * (1 - riverTraceProgress);

  // ── "???" label opacity — appears once river is ~40% traced ──
  const questionOpacity = smooth(
    frame,
    [T.s1GlowStart + 30, T.s1GlowStart + 40, T.s1TextOut - 10, T.s1TextOut],
    [0, 1, 1, 0],
  );

  // ── Scene 1 fade out ──
  const s1Fade = smooth(
    frame,
    [T.s1End - 15, T.s1End],
    [1, 0],
  );

  // ── Scene 2: Minnesota highlight (fades before reveal) ──
  const mnHighlight = smooth(
    frame,
    [T.s2Start + 25, T.s2Start + 40, T.s2TextOut - 10, T.s2TextOut],
    [0, 1, 1, 0],
  );

  // ── Scene 2: Louisiana / Gulf highlight (fades before reveal) ──
  const laHighlight = smooth(
    frame,
    [T.s2Start + 50, T.s2Start + 65, T.s2TextOut - 10, T.s2TextOut],
    [0, 1, 1, 0],
  );

  // ── Scene 2: River stays fully visible ──
  const s2RiverOpacity = smooth(
    frame,
    [T.s2Start, T.s2Start + 10, T.s2End - 10, T.s2End],
    [0.8, 1, 1, 0],
  );

  // ── Scene 3: Basin highlight ──
  const basinHighlight = smooth(
    frame,
    [T.s3Start + 20, T.s3Start + 60, T.s3End - 20, T.s3End],
    [0, 1, 1, 0],
  );

  // ── Scene 3: Rain intensity ──
  const rainIntensity = smooth(
    frame,
    [T.s3RainStart, T.s3RainStart + 30, T.s3End - 40, T.s3End - 10],
    [0, 1, 1, 0],
  );

  // ── Scene 3: River stays visible through S3 ──
  const s3RiverOpacity = smooth(
    frame,
    [T.s3Start, T.s3Start + 15, T.s3End - 15, T.s3End],
    [0.5, 1, 1, 0],
  );

  // ── Scene 4: Tributary trace progress (staggered per tributary) ──
  const s4Opacity = smooth(
    frame,
    [T.s4Start, T.s4Start + 15, T.s5Start, T.s5Start + 20],
    [0, 1, 1, 0],
  );

  // ── Scene 4: River starts at full opacity ──
  const s4RiverOpacity = smooth(
    frame,
    [T.s4Start, T.s4Start + 10],
    [0, 1],
  );

  // Combined scene opacity — use max to handle scene overlap smoothly
  const sceneOpacity = Math.max(
    frame <= T.s1End ? s1Fade : 0,
    frame >= T.s2Start && frame <= T.s2End
      ? smooth(frame, [T.s2Start, T.s2Start + 10, T.s2End - 15, T.s2End], [0, 1, 1, 0]) : 0,
    frame >= T.s3Start && frame <= T.s3End
      ? smooth(frame, [T.s3Start, T.s3Start + 10, T.s3End - 15, T.s3End], [0, 1, 1, 0]) : 0,
    frame >= T.s4Start && frame <= T.s5Start + 10
      ? smooth(frame, [T.s4Start, T.s4Start + 10], [0, 1]) : 0,
    frame >= T.s5Start && frame <= T.s6Start + 10
      ? smooth(frame, [T.s5Start, T.s5Start + 10, T.s5End - 10, T.s5End], [0, 1, 1, 0]) : 0,
    frame >= T.s6Start && frame <= T.s6End
      ? smooth(frame, [T.s6Start, T.s6Start + 10, T.s6End - 10, T.s6End], [0, 1, 1, 0]) : 0,
    frame >= T.s7Start && frame <= T.s7End
      ? smooth(frame, [T.s7Start, T.s7Start + 10, T.s7End - 20, T.s7End], [0, 1, 1, 0]) : 0,
  );

  return (
    <AbsoluteFill>
      {/* Ambient background with subtle blue radial glow */}
      <div
        style={{
          position: "absolute",
          width: DIMS.width,
          height: DIMS.height,
          background: "#0A0F16",
          opacity: smooth(frame, [0, 20], [0, 1]),
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: "radial-gradient(ellipse 80% 60% at 50% 50%, rgba(56, 189, 248, 0.06) 0%, transparent 70%)",
          }}
        />
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: "radial-gradient(ellipse 40% 40% at 35% 45%, rgba(59, 130, 246, 0.04) 0%, transparent 60%)",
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
            <filter id="us-glow">
              <feGaussianBlur stdDeviation={3 / scale} result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
            <filter id="river-glow">
              <feGaussianBlur stdDeviation={6 / scale} result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
            <filter id="mn-glow">
              <feGaussianBlur stdDeviation={4 / scale} result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
            <filter id="la-glow">
              <feGaussianBlur stdDeviation={4 / scale} result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
            {/* Flowing water shimmer — feTurbulence with animated offset */}
            {/* Displacement filter — subtly ripples the river edges */}
            <filter id="river-ripple" x="-10%" y="-10%" width="120%" height="120%">
              <feTurbulence
                type="turbulence"
                baseFrequency={`${0.03 / scale} ${0.06 / scale}`}
                numOctaves={3}
                seed={42}
                result="rippleNoise"
              />
              <feOffset in="rippleNoise" dx={frame * 0.3} dy={frame * -0.15} result="animatedNoise" />
              <feDisplacementMap
                in="SourceGraphic"
                in2="animatedNoise"
                scale={4 / scale}
                xChannelSelector="R"
                yChannelSelector="G"
              />
            </filter>
            {/* Surface shimmer — light texture on the water */}
            <filter id="river-shimmer" x="-20%" y="-20%" width="140%" height="140%" colorInterpolationFilters="sRGB">
              <feTurbulence
                type="turbulence"
                baseFrequency={`${0.02 / scale} ${0.04 / scale}`}
                numOctaves={2}
                seed={77}
                result="shimmerNoise"
              />
              <feOffset in="shimmerNoise" dx={frame * 0.5} dy={frame * -0.25} result="shimmerShifted" />
              <feColorMatrix
                in="shimmerShifted"
                type="matrix"
                values="0 0 0 0 0.37
                        0 0 0 0 0.74
                        0 0 0 0 0.98
                        0 0 0 0.18 0"
                result="shimmerColored"
              />
              <feGaussianBlur in="shimmerColored" stdDeviation={1 / scale} />
            </filter>

            {/* S4 — Slow, large-scale water turbulence (deep navy) */}
            <filter id="s4-river-turb-l1" x="-50%" y="-50%" width="200%" height="200%" colorInterpolationFilters="sRGB">
              <feTurbulence type="turbulence" baseFrequency="0.008 0.015" numOctaves={3} seed={10} result="n1" />
              <feOffset in="n1" dx={frame * 0.5} dy={frame * -0.3} result="s1" />
              <feColorMatrix in="s1" type="matrix"
                values="0 0 0 0 0.06
                        0 0 0 0 0.18
                        0 0 0 0 0.45
                        0 0 0 0.5 0"
              />
            </filter>
            {/* S4 — Fast, fine-detail water turbulence (brighter blue) */}
            <filter id="s4-river-turb-l2" x="-50%" y="-50%" width="200%" height="200%" colorInterpolationFilters="sRGB">
              <feTurbulence type="turbulence" baseFrequency="0.02 0.035" numOctaves={2} seed={33} result="n2" />
              <feOffset in="n2" dx={frame * 0.8} dy={frame * -0.2} result="s2" />
              <feColorMatrix in="s2" type="matrix"
                values="0 0 0 0 0.14
                        0 0 0 0 0.38
                        0 0 0 0 0.7
                        0 0 0 0.35 0"
              />
            </filter>
            {/* S4 — Edge displacement for organic wobbly polygon edges */}
            <filter id="s4-water-ripple" x="-10%" y="-10%" width="120%" height="120%">
              <feTurbulence type="turbulence" baseFrequency={`${0.025 / scale} ${0.05 / scale}`} numOctaves={2} seed={55} result="ripple" />
              <feOffset in="ripple" dx={frame * 0.2} dy={frame * -0.1} result="rippleAnim" />
              <feDisplacementMap in="SourceGraphic" in2="rippleAnim" scale={3 / scale} xChannelSelector="R" yChannelSelector="G" />
            </filter>

            <linearGradient id="us-fill-grad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#3B82F6" stopOpacity={0.08 * usHighlight} />
              <stop offset="50%" stopColor="#60A5FA" stopOpacity={0.15 * usHighlight} />
              <stop offset="100%" stopColor="#3B82F6" stopOpacity={0.08 * usHighlight} />
            </linearGradient>
          </defs>

          {/* World countries */}
          {worldData.features.map((feature, i) => {
            const d = pathGenerator(feature);
            if (!d) return null;
            const isUS = US_NAMES.has(feature.properties.name);

            return (
              <path
                key={`world-${i}`}
                d={d}
                fill={isUS ? "url(#us-fill-grad)" : "rgba(28, 37, 50, 0.6)"}
                stroke={
                  isUS
                    ? `rgba(96, 165, 250, ${(0.9 * usHighlight).toFixed(3)})`
                    : "rgba(42, 58, 77, 0.8)"
                }
                strokeWidth={isUS ? 2 / scale : 0.8 / scale}
                strokeDasharray={pathLength}
                strokeDashoffset={dashOffset}
                filter={isUS && usHighlight > 0.3 ? "url(#us-glow)" : undefined}
              />
            );
          })}

          {/* US state boundaries — visible once zoomed in */}
          {statesOpacity > 0 && (
            <g opacity={statesOpacity}>
              {usStates.features.map((feature, i) => {
                const d = pathGenerator(feature);
                if (!d) return null;
                return (
                  <path
                    key={`state-${i}`}
                    d={d}
                    fill="none"
                    stroke="rgba(96, 165, 250, 0.25)"
                    strokeWidth={0.8 / scale}
                  />
                );
              })}
            </g>
          )}

          {/* ── Scene 2: Minnesota highlight + label inside state ── */}
          {mnHighlight > 0 && mnPath && mnCenter && (
            <g>
              <path
                d={mnPath}
                fill={`rgba(34, 197, 94, ${(0.25 * mnHighlight).toFixed(3)})`}
                stroke={`rgba(74, 222, 128, ${(0.9 * mnHighlight).toFixed(3)})`}
                strokeWidth={1.5 / scale}
                filter="url(#mn-glow)"
              />
{/* Minnesota label rendered as HTML overlay below */}
            </g>
          )}

          {/* ── Scene 2: Louisiana highlight + label inside state ── */}
          {laHighlight > 0 && laPath && laCenter && (
            <g>
              <path
                d={laPath}
                fill={`rgba(251, 191, 36, ${(0.25 * laHighlight).toFixed(3)})`}
                stroke={`rgba(253, 224, 71, ${(0.9 * laHighlight).toFixed(3)})`}
                strokeWidth={1.5 / scale}
                filter="url(#la-glow)"
              />
{/* Gulf label rendered as HTML overlay below */}
            </g>
          )}

          {/* ── Mississippi River (S1 + S2 + S3 — original glow style) ── */}
          {(riverGlowProgress > 0 || (frame >= T.s2Start && frame < T.s4Start)) && (() => {
            const rOp = frame <= T.s1End
              ? riverGlowProgress
              : frame <= T.s2End
                ? s2RiverOpacity
                : s3RiverOpacity;
            const rDash = frame <= T.s1End ? riverDashOffset : 0; // fully drawn after S1
            return (
              <g>
                {/* Ultra-wide ambient haze */}
                <path
                  d={riverPathStr} fill="none"
                  stroke="#1E40AF" strokeWidth={60 / scale}
                  opacity={0.06 * rOp * glowPulse}
                  strokeLinecap="round" strokeLinejoin="round"
                  strokeDasharray={riverTotalLength} strokeDashoffset={rDash}
                  filter="url(#river-glow)"
                />
                {/* Wide glow */}
                <path
                  d={riverPathStr} fill="none"
                  stroke="#38BDF8" strokeWidth={32 / scale}
                  opacity={0.15 * rOp * glowPulse}
                  strokeLinecap="round" strokeLinejoin="round"
                  strokeDasharray={riverTotalLength} strokeDashoffset={rDash}
                />
                {/* Medium glow */}
                <path
                  d={riverPathStr} fill="none"
                  stroke="#67E8F9" strokeWidth={16 / scale}
                  opacity={0.4 * rOp * glowPulse}
                  strokeLinecap="round" strokeLinejoin="round"
                  strokeDasharray={riverTotalLength} strokeDashoffset={rDash}
                />
                {/* Inner bright */}
                <path
                  d={riverPathStr} fill="none"
                  stroke="#A5F3FC" strokeWidth={8 / scale}
                  opacity={0.75 * rOp}
                  strokeLinecap="round" strokeLinejoin="round"
                  strokeDasharray={riverTotalLength} strokeDashoffset={rDash}
                />
                {/* White-hot core */}
                <path
                  d={riverPathStr} fill="none"
                  stroke="#E0F7FF" strokeWidth={3 / scale}
                  opacity={0.95 * rOp}
                  strokeLinecap="round" strokeLinejoin="round"
                  strokeDasharray={riverTotalLength} strokeDashoffset={rDash}
                />

                {/* Shimmer texture on top of river (visible S3+) */}
                {frame >= T.s3Start && (
                  <path
                    d={riverPathStr} fill="none"
                    stroke="rgba(96, 165, 250, 0.35)"
                    strokeWidth={20 / scale}
                    strokeLinecap="round" strokeLinejoin="round"
                    filter="url(#river-shimmer)"
                  />
                )}
              </g>
            );
          })()}

          {/* ── Mississippi River (S4 — filled water body polygon with flow-in) ── */}
          {s4RiverOpacity > 0 && frame >= T.s4Start && (() => {
            const rOp = s4RiverOpacity;
            const hw = 30 / scale;
            const { bodyPath } = computeWaterPaths(riverPoints, hw);

            // Flow-in trace: reveal polygon progressively from source to mouth
            const flowElapsed = frame - T.s4Start;
            const flowProgress = Math.min(1, flowElapsed / 40);
            const flowDash = riverTotalLength * (1 - flowProgress);

            // Flow direction: source → mouth
            const rSrc = riverPoints[0];
            const rDst = riverPoints[riverPoints.length - 1];
            const rfdx = rDst[0] - rSrc[0];
            const rfdy = rDst[1] - rSrc[1];
            const rfLen = Math.hypot(rfdx, rfdy) || 1;
            const rfnx = rfdx / rfLen;
            const rfny = rfdy / rfLen;

            const rElapsed = frame - T.s4Start;
            const rdx1 = rElapsed * 0.4 * rfnx;
            const rdy1 = rElapsed * 0.4 * rfny;
            const rdx2 = rElapsed * 0.7 * rfnx;
            const rdy2 = rElapsed * 0.7 * rfny;

            // Bounding box for turbulence rects
            const rxs = riverPoints.map(p => p[0]);
            const rys = riverPoints.map(p => p[1]);
            const rPad = hw * 3;
            const rbX = Math.min(...rxs) - rPad;
            const rbY = Math.min(...rys) - rPad;
            const rbW = Math.max(...rxs) - rbX + rPad * 2;
            const rbH = Math.max(...rys) - rbY + rPad * 2;

            return (
              <g>
                <defs>
                  {/* Flow-in reveal mask */}
                  <mask id="s4-river-flow-mask">
                    <path
                      d={riverPathStr} fill="none"
                      stroke="white"
                      strokeWidth={hw * 3}
                      strokeLinecap="round" strokeLinejoin="round"
                      strokeDasharray={riverTotalLength}
                      strokeDashoffset={flowDash}
                    />
                  </mask>
                  <mask id="s4-river-body-mask">
                    <path d={bodyPath} fill="white" />
                  </mask>
                  {/* Directional turbulence for river — same colors as tributaries */}
                  <filter id="s4-rtl1" x="-50%" y="-50%" width="200%" height="200%" colorInterpolationFilters="sRGB">
                    <feTurbulence type="turbulence" baseFrequency="0.01 0.02" numOctaves={3} seed={10} result="n1" />
                    <feOffset in="n1" dx={rdx1} dy={rdy1} result="s1" />
                    <feColorMatrix in="s1" type="matrix"
                      values="0 0 0 0 0.08
                              0 0 0 0 0.22
                              0 0 0 0 0.50
                              0 0 0 0.45 0"
                    />
                  </filter>
                  <filter id="s4-rtl2" x="-50%" y="-50%" width="200%" height="200%" colorInterpolationFilters="sRGB">
                    <feTurbulence type="turbulence" baseFrequency="0.025 0.04" numOctaves={2} seed={33} result="n2" />
                    <feOffset in="n2" dx={rdx2} dy={rdy2} result="s2" />
                    <feColorMatrix in="s2" type="matrix"
                      values="0 0 0 0 0.14
                              0 0 0 0 0.35
                              0 0 0 0 0.65
                              0 0 0 0.35 0"
                    />
                  </filter>
                </defs>

                <g mask="url(#s4-river-flow-mask)">
                  {/* 1. Outer glow */}
                  <path
                    d={bodyPath} fill="none"
                    stroke="rgba(56, 189, 248, 0.12)"
                    strokeWidth={6 / scale}
                    filter="url(#river-glow)"
                  />

                  {/* 2. Solid body fill — same color as tributaries */}
                  <path
                    d={bodyPath}
                    fill="rgba(12, 32, 65, 0.9)"
                    opacity={rOp}
                    filter="url(#s4-water-ripple)"
                  />

                  {/* 3. Directional turbulence texture masked to polygon */}
                  <g mask="url(#s4-river-body-mask)" opacity={rOp}>
                    <rect x={rbX} y={rbY} width={rbW} height={rbH} filter="url(#s4-rtl1)" fill="transparent" />
                    <rect x={rbX} y={rbY} width={rbW} height={rbH} filter="url(#s4-rtl2)" fill="transparent" />
                  </g>
                </g>
              </g>
            );
          })()}

          {/* ── Scene 2: Source marker (Lake Itasca) ── */}
          {mnHighlight > 0 && riverSourcePoint && (
            <g opacity={mnHighlight}>
              <circle
                cx={riverSourcePoint[0]} cy={riverSourcePoint[1]}
                r={4 / scale}
                fill="#4ADE80" stroke="#22C55E" strokeWidth={1 / scale}
              />
              <circle
                cx={riverSourcePoint[0]} cy={riverSourcePoint[1]}
                r={8 / scale}
                fill="none" stroke="#4ADE80" strokeWidth={0.5 / scale}
                opacity={0.5 + 0.3 * Math.sin(frame * 0.1)}
              />
            </g>
          )}

          {/* ── Scene 2: Mouth marker (Gulf of Mexico) ── */}
          {laHighlight > 0 && riverMouthPoint && (
            <g opacity={laHighlight}>
              <circle
                cx={riverMouthPoint[0]} cy={riverMouthPoint[1]}
                r={4 / scale}
                fill="#FDE047" stroke="#FBBF24" strokeWidth={1 / scale}
              />
              <circle
                cx={riverMouthPoint[0]} cy={riverMouthPoint[1]}
                r={8 / scale}
                fill="none" stroke="#FDE047" strokeWidth={0.5 / scale}
                opacity={0.5 + 0.3 * Math.sin(frame * 0.1)}
              />
            </g>
          )}

          {/* ── Scene 3: Basin state highlights ── */}
          {basinHighlight > 0 && basinStatesData.map((state, i) => {
            // Stagger: states further from river light up later
            const dist = Math.hypot(state.cx - riverCenterProj[0], state.cy - riverCenterProj[1]);
            const maxDist = 250;
            const staggerDelay = (dist / maxDist) * 40; // up to 40 frames stagger
            const stateProgress = smooth(
              frame,
              [T.s3Start + 20 + staggerDelay, T.s3Start + 35 + staggerDelay, T.s3End - 20, T.s3End],
              [0, 1, 1, 0],
            );
            if (stateProgress <= 0) return null;
            return (
              <path
                key={`basin-${i}`}
                d={state.d!}
                fill={`rgba(59, 130, 246, ${(0.05 * stateProgress).toFixed(3)})`}
                stroke={`rgba(96, 165, 250, ${(0.25 * stateProgress).toFixed(3)})`}
                strokeWidth={0.4 / scale}
              />
            );
          })}

          {/* ── Scene 3: Clouds + rain pouring down ── */}
          {rainIntensity > 0 && (() => {
            const elapsed = frame - T.s3RainStart;
            const s = scale;

            return (
              <g opacity={rainIntensity}>
                {CLOUDS.map((cloud, ci) => {
                  // Stagger clouds appearing
                  const cloudDelay = ci * 15;
                  const cloudElapsed = elapsed - cloudDelay;
                  if (cloudElapsed < 0) return null;
                  const cloudFade = Math.min(1, cloudElapsed / 20);

                  // Slow horizontal drift
                  const drift = cloudElapsed * 0.02 / s;
                  const cx = cloud.cx + drift;
                  const cy = cloud.cy;

                  // Cloud body: overlapping ellipses — big enough to be visible at high zoom
                  const cloudW = 100 / s;
                  const cloudH = 35 / s;
                  const puffR = 25 / s;

                  return (
                    <g key={`cloud-${ci}`} opacity={cloudFade}>
                      {/* Cloud shadow */}
                      <ellipse
                        cx={cx} cy={cy + 4 / s}
                        rx={cloudW} ry={cloudH * 0.6}
                        fill="rgba(0,0,0,0.15)"
                      />
                      {/* Cloud body — layered puffs */}
                      <ellipse cx={cx - cloudW * 0.35} cy={cy} rx={puffR * 1.1} ry={puffR * 0.9} fill="rgba(180, 200, 220, 0.85)" />
                      <ellipse cx={cx + cloudW * 0.35} cy={cy} rx={puffR * 1.1} ry={puffR * 0.9} fill="rgba(180, 200, 220, 0.85)" />
                      <ellipse cx={cx} cy={cy - puffR * 0.3} rx={puffR * 1.4} ry={puffR * 1.1} fill="rgba(200, 215, 230, 0.9)" />
                      <ellipse cx={cx - puffR * 0.6} cy={cy - puffR * 0.6} rx={puffR * 0.9} ry={puffR * 0.8} fill="rgba(210, 225, 240, 0.85)" />
                      <ellipse cx={cx + puffR * 0.5} cy={cy - puffR * 0.5} rx={puffR * 0.8} ry={puffR * 0.7} fill="rgba(210, 225, 240, 0.8)" />
                      {/* Cloud bottom (dark underside) */}
                      <ellipse cx={cx} cy={cy + cloudH * 0.3} rx={cloudW * 0.85} ry={cloudH * 0.4} fill="rgba(120, 140, 170, 0.5)" />

                      {/* Rain streaks falling from this cloud */}
                      {CLOUD_RAIN[ci].map((drop, di) => {
                        const dElapsed = cloudElapsed - drop.delay;
                        if (dElapsed < 0) return null;

                        const fallHeight = 130 / s;
                        const cloudBottom = cy + cloudH * 0.5;
                        const yOff = (dElapsed * drop.speed / s) % fallHeight;
                        const x1 = cx + (drop.xOff * 2.4) / s;
                        const y1 = cloudBottom + yOff;
                        const streakLen = (drop.len * 2.2) / s;
                        const x2 = x1 + streakLen * 0.06;
                        const y2 = y1 + streakLen;
                        const op = drop.opacity * 0.7;
                        // Thick at bottom, tapered to nothing at top
                        const w = 1.8 / s;

                        return (
                          <path
                            key={`rd-${ci}-${di}`}
                            d={`M${x1},${y1} L${x2 - w * 0.5},${y2} Q${x2},${y2 + w * 0.4} ${x2 + w * 0.5},${y2} Z`}
                            fill={`rgba(147, 197, 253, ${op})`}
                          />
                        );
                      })}
                    </g>
                  );
                })}
              </g>
            );
          })()}

          {/* ── Scene 4: Tributaries — filled water body polygons, clipped at river edge ── */}
          {s4Opacity > 0 && (() => {
            const riverHw = 30 / scale;
            const { bodyPath: riverClipBody } = computeWaterPaths(riverPoints, riverHw);
            return (
              <g>
                <defs>
                  {/* Mask that hides the river body area so tributaries terminate at river edge */}
                  <mask id="s4-trib-clip">
                    <rect x="-9999" y="-9999" width="99999" height="99999" fill="white" />
                    <path d={riverClipBody} fill="black" />
                  </mask>
                </defs>
                <g mask="url(#s4-trib-clip)">
                  {tributaryData.map((trib, ti) => {
                    const staggerDelay = ti * 20;
                    const flowStart = T.s4HighlightStart + staggerDelay;
                    const tribFade = smooth(
                      frame,
                      [flowStart, flowStart + 25],
                      [0, 1],
                    );
                    if (tribFade <= 0) return null;

                    const s = scale;
                    const elapsed = frame - flowStart;
                    const hw = 8 / s;
                    const { bodyPath: tBodyPath } = computeWaterPaths(trib.points, hw);

                    // Bounding box for turbulence rects
                    const txs = trib.points.map(p => p[0]);
                    const tys = trib.points.map(p => p[1]);
                    const tpad = hw * 3;
                    const tbX = Math.min(...txs) - tpad;
                    const tbY = Math.min(...tys) - tpad;
                    const tbW = Math.max(...txs) - tbX + tpad * 2;
                    const tbH = Math.max(...tys) - tbY + tpad * 2;

                    // Flow direction: source → confluence (toward Mississippi)
                    const src = trib.points[0];
                    const dst = trib.points[trib.points.length - 1];
                    const fdx = dst[0] - src[0];
                    const fdy = dst[1] - src[1];
                    const fLen = Math.hypot(fdx, fdy) || 1;
                    const fnx = fdx / fLen;
                    const fny = fdy / fLen;

                    const speed = 0.9 + ti * 0.1;
                    const tdx1 = elapsed * 0.4 * speed * fnx;
                    const tdy1 = elapsed * 0.4 * speed * fny;
                    const tdx2 = elapsed * 0.7 * speed * fnx;
                    const tdy2 = elapsed * 0.7 * speed * fny;

                    return (
                      <g key={`trib-${ti}`} opacity={tribFade}>
                        <defs>
                          <mask id={`s4-trib-mask-${ti}`}>
                            <path d={tBodyPath} fill="white" />
                          </mask>
                          <filter id={`s4-tw-l1-${ti}`} x="-50%" y="-50%" width="200%" height="200%" colorInterpolationFilters="sRGB">
                            <feTurbulence type="turbulence" baseFrequency="0.01 0.02" numOctaves={3} seed={1 + ti * 3} result="n1" />
                            <feOffset in="n1" dx={tdx1} dy={tdy1} result="s1" />
                            <feColorMatrix in="s1" type="matrix"
                              values="0 0 0 0 0.08
                                      0 0 0 0 0.22
                                      0 0 0 0 0.50
                                      0 0 0 0.45 0"
                            />
                          </filter>
                          <filter id={`s4-tw-l2-${ti}`} x="-50%" y="-50%" width="200%" height="200%" colorInterpolationFilters="sRGB">
                            <feTurbulence type="turbulence" baseFrequency="0.025 0.04" numOctaves={2} seed={7 + ti * 3} result="n2" />
                            <feOffset in="n2" dx={tdx2} dy={tdy2} result="s2" />
                            <feColorMatrix in="s2" type="matrix"
                              values="0 0 0 0 0.14
                                      0 0 0 0 0.35
                                      0 0 0 0 0.65
                                      0 0 0 0.35 0"
                            />
                          </filter>
                        </defs>

                        {/* 1. Outer glow */}
                        <path d={tBodyPath} fill="none" stroke="rgba(56, 189, 248, 0.12)" strokeWidth={4 / s} filter="url(#river-glow)" />

                        {/* 2. Solid body fill */}
                        <path d={tBodyPath} fill="rgba(12, 32, 65, 0.9)" filter="url(#s4-water-ripple)" />

                        {/* 3. Turbulence texture masked to polygon */}
                        <g mask={`url(#s4-trib-mask-${ti})`}>
                          <rect x={tbX} y={tbY} width={tbW} height={tbH} filter={`url(#s4-tw-l1-${ti})`} fill="transparent" />
                          <rect x={tbX} y={tbY} width={tbW} height={tbH} filter={`url(#s4-tw-l2-${ti})`} fill="transparent" />
                        </g>
                      </g>
                    );
                  })}
                </g>
              </g>
            );
          })()}

          {/* ── Scene 4: Tributary name labels (SVG text aligned to flow) ── */}
          {s4Opacity > 0 && tributaryData.map((trib, ti) => {
            const staggerDelay = ti * 20;
            const flowStart = T.s4HighlightStart + staggerDelay;
            const labelFade = smooth(
              frame,
              [flowStart + 15, flowStart + 35, T.s5Start, T.s5Start + 20],
              [0, 1, 1, 0],
            );
            if (labelFade <= 0) return null;

            // Label anchor: ~30% along the path from source
            const li = Math.min(2, Math.floor(trib.points.length * 0.3));
            const lp = trib.points[li];

            // Compute angle from path tangent at label point
            const li2 = Math.min(li + 1, trib.points.length - 1);
            const dx = trib.points[li2][0] - trib.points[Math.max(0, li - 1)][0];
            const dy = trib.points[li2][1] - trib.points[Math.max(0, li - 1)][1];
            let angle = Math.atan2(dy, dx) * (180 / Math.PI);
            // Keep text readable (not upside down)
            if (angle > 90) angle -= 180;
            if (angle < -90) angle += 180;

            // Offset perpendicular to path (above the line)
            const perpX = -dy / (Math.hypot(dx, dy) || 1);
            const perpY = dx / (Math.hypot(dx, dy) || 1);
            const offsetDist = 6 / scale;
            // Alternate above/below; Ohio(1) above, Tennessee(3) below for separation
            const side = [1, 1, 1, -1, 1][ti];
            const tx = lp[0] + perpX * offsetDist * side;
            const ty = lp[1] + perpY * offsetDist * side;

            // Leader line from text to path
            const lineEndX = lp[0] + perpX * (2 / scale) * side;
            const lineEndY = lp[1] + perpY * (2 / scale) * side;

            const fs = 22 / scale;

            return (
              <g key={`trib-label-${ti}`} opacity={labelFade}>
                {/* Leader line */}
                <line
                  x1={lp[0]} y1={lp[1]}
                  x2={lineEndX} y2={lineEndY}
                  stroke="rgba(255,255,255,0.3)"
                  strokeWidth={0.3 / scale}
                />
                <circle
                  cx={lp[0]} cy={lp[1]}
                  r={0.6 / scale}
                  fill="rgba(255,255,255,0.4)"
                />
                {/* Label text */}
                <text
                  x={tx} y={ty}
                  textAnchor="middle"
                  dominantBaseline="central"
                  transform={`rotate(${angle}, ${tx}, ${ty})`}
                  style={{
                    fontSize: fs,
                    fontFamily: "Inter, system-ui, sans-serif",
                    fontStyle: "italic",
                    fontWeight: 300,
                    fill: "rgba(255,255,255,0.85)",
                    letterSpacing: `${0.15 / scale}px`,
                  }}
                >
                  {trib.name}
                </text>
              </g>
            );
          })}

          {/* ── Scene 5: Port city dots (pulsing amber) ── */}
          {frame >= T.s5Start && frame <= T.s5End && S5_PORT_CITIES.map((city, ci) => {
            const cityDelay = ci * 15;
            const cityFade = smooth(
              frame,
              [T.s5BargesStart + cityDelay, T.s5BargesStart + cityDelay + 20, T.s5End - 15, T.s5End],
              [0, 1, 1, 0],
            );
            if (cityFade <= 0) return null;
            const pulse = 0.7 + 0.3 * Math.sin(frame * 0.08 + ci);
            return (
              <g key={`port-dot-${ci}`} opacity={cityFade}>
                <circle cx={city.x} cy={city.y} r={3 / scale} fill={MS_COLORS.trade} opacity={pulse} />
                <circle cx={city.x} cy={city.y} r={6 / scale} fill="none" stroke={MS_COLORS.trade} strokeWidth={0.5 / scale} opacity={pulse * 0.4} />
                <circle cx={city.x} cy={city.y} r={10 / scale} fill="none" stroke={MS_COLORS.trade} strokeWidth={0.3 / scale} opacity={pulse * 0.2} />
              </g>
            );
          })}

          {/* ── Scene 5: Barges moving down river ── */}
          {frame >= T.s5BargesStart && frame <= T.s5End && BARGE_CONFIGS.map((barge, bi) => {
            const bargeFrame = frame - T.s5BargesStart - barge.delay;
            if (bargeFrame < 0) return null;
            const fadeIn = smoothStep(Math.min(1, bargeFrame / 15));
            const t = barge.startT + bargeFrame * barge.speed;
            if (t > 0.95) return null;
            const pos = getPointOnRiver(t);
            const posAhead = getPointOnRiver(Math.min(0.99, t + 0.01));
            const dx = posAhead[0] - pos[0];
            const dy = posAhead[1] - pos[1];
            const angle = Math.atan2(dy, dx) * (180 / Math.PI);
            const bLen = 70 / scale;
            const bWid = 22 / scale;
            return (
              <g key={`barge-${bi}`} opacity={fadeIn} transform={`translate(${pos[0]}, ${pos[1]}) rotate(${angle}, 0, 0)`}>
                {/* Glow under barge */}
                <ellipse cx={0} cy={0} rx={bLen * 0.6} ry={bWid * 1.2}
                  fill="none" stroke="rgba(251, 191, 36, 0.15)" strokeWidth={3 / scale}
                />
                {/* Hull */}
                <polygon
                  points={`${-bLen / 2},${-bWid / 2} ${bLen * 0.35},${-bWid / 2} ${bLen / 2},0 ${bLen * 0.35},${bWid / 2} ${-bLen / 2},${bWid / 2}`}
                  fill={MS_COLORS.trade}
                />
                {/* Cargo containers */}
                <rect x={-bLen * 0.35} y={-bWid * 0.3} width={bLen * 0.25} height={bWid * 0.6} fill="#B45309" rx={1 / scale} />
                <rect x={-bLen * 0.05} y={-bWid * 0.3} width={bLen * 0.25} height={bWid * 0.6} fill="#D97706" rx={1 / scale} />
                {/* V-shaped wake lines */}
                <line
                  x1={-bLen / 2} y1={0}
                  x2={-bLen / 2 - 30 / scale} y2={-18 / scale}
                  stroke="rgba(255,255,255,0.3)" strokeWidth={1 / scale}
                />
                <line
                  x1={-bLen / 2} y1={0}
                  x2={-bLen / 2 - 30 / scale} y2={18 / scale}
                  stroke="rgba(255,255,255,0.3)" strokeWidth={1 / scale}
                />
                <line
                  x1={-bLen / 2 - 5 / scale} y1={0}
                  x2={-bLen / 2 - 22 / scale} y2={-12 / scale}
                  stroke="rgba(255,255,255,0.15)" strokeWidth={0.6 / scale}
                />
                <line
                  x1={-bLen / 2 - 5 / scale} y1={0}
                  x2={-bLen / 2 - 22 / scale} y2={12 / scale}
                  stroke="rgba(255,255,255,0.15)" strokeWidth={0.6 / scale}
                />
              </g>
            );
          })}

          {/* Port city name labels rendered as HTML overlays below */}

          {/* ── Scene 6: Wheat farm clusters ── */}
          {frame >= T.s6Start && frame <= T.s6End && (() => {
            const s = scale;
            const sceneFade = smooth(
              frame,
              [T.s6FarmsStart, T.s6FarmsStart + 15, T.s6End - 20, T.s6End],
              [0, 1, 1, 0],
            );
            if (sceneFade <= 0) return null;

            return (
              <g opacity={sceneFade}>
                {WHEAT_FARMS.map((farm, fi) => {
                  // Each farm pops in as a unit
                  const farmStart = T.s6FarmsStart + farm.delay;
                  const farmGrow = smooth(frame, [farmStart, farmStart + 20], [0, 1]);
                  if (farmGrow <= 0) return null;

                  return (
                    <g key={`farm-${fi}`}>
                      {farm.stalks.map((stalk, si) => {
                        // Slight per-stalk stagger within the farm
                        const stalkStart = farmStart + si * 2;
                        const growProgress = smooth(frame, [stalkStart, stalkStart + 14], [0, 1]);
                        if (growProgress <= 0) return null;

                        const h = stalk.height / s;
                        const sway = Math.sin(frame * 0.06 + stalk.swayPhase) * 3;
                        const rotation = stalk.lean + sway;

                        const earH = h * 0.7;
                        const earW = h * 0.3;
                        const stemH = h * 0.35;
                        const earBase = -stemH;
                        const earTip = earBase - earH;
                        const petalCount = 3;
                        const petalH = earH / petalCount * 1.3;

                        return (
                          <g
                            key={`w-${fi}-${si}`}
                            transform={`translate(${stalk.x},${stalk.y}) rotate(${rotation},0,0) scale(1,${growProgress})`}
                          >
                            {/* Stem */}
                            <line
                              x1={0} y1={0}
                              x2={0} y2={earBase}
                              stroke="#B8960F"
                              strokeWidth={h * 0.06}
                              strokeLinecap="round"
                            />

                            {/* Overlapping petal pairs */}
                            {Array.from({ length: petalCount }).map((_, pi) => {
                              const frac = pi / (petalCount - 1);
                              const py = earBase - (earH * pi) / petalCount;
                              const pw = earW * (1 - frac * 0.5);
                              const r = Math.round(200 + frac * 45);
                              const g = Math.round(155 + frac * 45);
                              const b = Math.round(20 + frac * 40);
                              const dr = Math.round(180 + frac * 35);
                              const dg = Math.round(130 + frac * 35);
                              const db = Math.round(10 + frac * 25);

                              return (
                                <g key={`p-${fi}-${si}-${pi}`}>
                                  <path
                                    d={`M0,${py} C${-pw * 0.5},${py} ${-pw},${py - petalH * 0.4} ${-pw * 0.6},${py - petalH} C${-pw * 0.3},${py - petalH * 0.6} 0,${py - petalH * 0.3} 0,${py}`}
                                    fill={`rgb(${r},${g},${b})`}
                                    stroke={`rgb(${dr},${dg},${db})`}
                                    strokeWidth={h * 0.012}
                                  />
                                  <path
                                    d={`M0,${py} C${pw * 0.5},${py} ${pw},${py - petalH * 0.4} ${pw * 0.6},${py - petalH} C${pw * 0.3},${py - petalH * 0.6} 0,${py - petalH * 0.3} 0,${py}`}
                                    fill={`rgb(${r},${g},${b})`}
                                    stroke={`rgb(${dr},${dg},${db})`}
                                    strokeWidth={h * 0.012}
                                  />
                                </g>
                              );
                            })}

                            {/* Pointed tip */}
                            <path
                              d={`M0,${earTip + earH * 0.15} C${-earW * 0.15},${earTip + earH * 0.05} ${-earW * 0.08},${earTip - earH * 0.08} 0,${earTip - earH * 0.12} C${earW * 0.08},${earTip - earH * 0.08} ${earW * 0.15},${earTip + earH * 0.05} 0,${earTip + earH * 0.15}`}
                              fill="#EDBE2B"
                            />
                          </g>
                        );
                      })}
                    </g>
                  );
                })}
              </g>
            );
          })()}

          {/* ── Scene 7: Gulf highlight + shipping routes ── */}
          {frame >= T.s7Start && frame <= T.s7End && (() => {
            const s7Fade = smooth(
              frame,
              [T.s7Start, T.s7Start + 15, T.s7End - 20, T.s7End],
              [0, 1, 1, 0],
            );
            if (s7Fade <= 0) return null;

            const pulse = 0.6 + 0.4 * Math.sin(frame * 0.08);

            return (
              <g opacity={s7Fade}>
                <defs>
                  {/* Warm amber glow filter for shipping routes */}
                  <filter id="route-glow" x="-40%" y="-40%" width="180%" height="180%">
                    <feGaussianBlur stdDeviation={8 / scale} result="blur" />
                    <feMerge>
                      <feMergeNode in="blur" />
                      <feMergeNode in="blur" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
                  </filter>
                </defs>

                {/* Gulf of Mexico pulsing glow */}
                <circle
                  cx={riverMouthPoint[0]} cy={riverMouthPoint[1]}
                  r={25 / scale}
                  fill="rgba(251, 146, 0, 0.12)"
                  stroke="rgba(251, 146, 0, 0.5)"
                  strokeWidth={2.5 / scale}
                  opacity={pulse}
                  filter="url(#route-glow)"
                />
                <circle
                  cx={riverMouthPoint[0]} cy={riverMouthPoint[1]}
                  r={40 / scale}
                  fill="none"
                  stroke="rgba(251, 146, 0, 0.15)"
                  strokeWidth={1.5 / scale}
                  opacity={pulse * 0.5}
                />
                <circle
                  cx={riverMouthPoint[0]} cy={riverMouthPoint[1]}
                  r={10 / scale}
                  fill="rgba(255, 200, 50, 0.9)"
                  opacity={pulse}
                />

                {/* Ships sailing across oceans */}
                {S7_SHIPS.map((ship, si) => {
                  const shipStart = T.s7Start + 30 + ship.delay;
                  const shipDur = T.s7End - shipStart - 30;
                  const shipElapsed = frame - shipStart;
                  if (shipElapsed < 0 || shipElapsed > shipDur) return null;
                  const shipT = Math.min(1, shipElapsed / shipDur);
                  const d = shipT * ship.path.totalLen;
                  let sx = ship.path.pts[0][0], sy = ship.path.pts[0][1];
                  let angle = 0;
                  for (let i = 1; i < ship.path.pts.length; i++) {
                    if (d <= ship.path.cumDist[i]) {
                      const segLen = ship.path.cumDist[i] - ship.path.cumDist[i - 1];
                      const frac = segLen > 0 ? (d - ship.path.cumDist[i - 1]) / segLen : 0;
                      sx = ship.path.pts[i - 1][0] + (ship.path.pts[i][0] - ship.path.pts[i - 1][0]) * frac;
                      sy = ship.path.pts[i - 1][1] + (ship.path.pts[i][1] - ship.path.pts[i - 1][1]) * frac;
                      angle = Math.atan2(
                        ship.path.pts[i][1] - ship.path.pts[i - 1][1],
                        ship.path.pts[i][0] - ship.path.pts[i - 1][0],
                      ) * (180 / Math.PI);
                      break;
                    }
                  }
                  const fadeIn = smoothStep(Math.min(1, shipElapsed / 20));
                  const fadeOut = smoothStep(Math.min(1, (shipDur - shipElapsed) / 20));
                  // OilTanker expects rotation where 0 = pointing up (north),
                  // but our angle is 0 = pointing right. Offset by -90.
                  return (
                    <OilTanker
                      key={`ship-${si}`}
                      x={sx} y={sy}
                      scale={scale * 3}
                      rotation={angle - 90}
                      opacity={fadeIn * fadeOut}
                    />
                  );
                })}

                {/* Shipping route lines — amber/orange glow */}
                {SHIPPING_ROUTES.map((route, ri) => {
                  if (route.totalLength <= 0) return null;

                  const traceStart = T.s7RoutesStart + route.delay;
                  const traceDur = 60;
                  const traceProgress = smooth(
                    frame,
                    [traceStart, traceStart + traceDur],
                    [0, 1],
                  );
                  if (traceProgress <= 0) return null;

                  const routeFade = smooth(
                    frame,
                    [traceStart, traceStart + 15, T.s7End - 20, T.s7End],
                    [0, 1, 1, 0],
                  );

                  const dashOffset = route.totalLength * (1 - traceProgress);

                  return (
                    <g key={`route-${ri}`} opacity={routeFade}>
                      {/* Ultra-wide warm haze */}
                      <path
                        d={route.pathStr}
                        fill="none"
                        stroke="#B45309"
                        strokeWidth={20 / scale}
                        opacity={0.08}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeDasharray={route.totalLength}
                        strokeDashoffset={dashOffset}
                        filter="url(#route-glow)"
                      />
                      {/* Wide outer glow — deep orange */}
                      <path
                        d={route.pathStr}
                        fill="none"
                        stroke="#D97706"
                        strokeWidth={10 / scale}
                        opacity={0.25}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeDasharray={route.totalLength}
                        strokeDashoffset={dashOffset}
                      />
                      {/* Medium glow — amber */}
                      <path
                        d={route.pathStr}
                        fill="none"
                        stroke="#F59E0B"
                        strokeWidth={5 / scale}
                        opacity={0.55}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeDasharray={route.totalLength}
                        strokeDashoffset={dashOffset}
                      />
                      {/* Bright core — golden yellow */}
                      <path
                        d={route.pathStr}
                        fill="none"
                        stroke="#FCD34D"
                        strokeWidth={2 / scale}
                        opacity={0.95}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeDasharray={route.totalLength}
                        strokeDashoffset={dashOffset}
                      />
                    </g>
                  );
                })}
              </g>
            );
          })()}
        </svg>

        {/* ── Scene 5: Port city labels (HTML overlay) ── */}
        {frame >= T.s5Start && frame <= T.s5End && S5_PORT_CITIES.map((city, ci) => {
          const cityDelay = ci * 15;
          const cityFade = smooth(
            frame,
            [T.s5BargesStart + cityDelay + 5, T.s5BargesStart + cityDelay + 20, T.s5End - 15, T.s5End],
            [0, 1, 1, 0],
          );
          if (cityFade <= 0) return null;
          const pos = toScreen(city.x, city.y);
          return (
            <div
              key={`port-label-${ci}`}
              style={{
                position: "absolute",
                left: pos.x,
                top: pos.y,
                transform: "translate(12px, -50%)",
                opacity: cityFade,
                pointerEvents: "none",
                display: "flex",
                alignItems: "center",
                gap: 6,
              }}
            >
              <div style={{
                width: 3,
                height: 20,
                background: MS_COLORS.trade,
                borderRadius: 2,
                boxShadow: `0 0 8px ${MS_COLORS.trade}`,
              }} />
              <div style={{
                fontSize: 32,
                fontFamily: "Inter, system-ui, sans-serif",
                fontWeight: 700,
                color: MS_COLORS.trade,
                letterSpacing: "0.1em",
                textTransform: "uppercase" as const,
                textShadow: `0 0 20px rgba(251, 191, 36, 0.4), 0 0 40px rgba(0,0,0,0.95), 0 2px 8px rgba(0,0,0,0.9)`,
                whiteSpace: "nowrap",
                background: "rgba(0, 0, 0, 0.5)",
                padding: "4px 14px",
                borderRadius: 4,
              }}>
                {city.name}
              </div>
            </div>
          );
        })}

        {/* ── Scene 1: "???" label — HTML overlay ── */}
        {questionOpacity > 0 && riverMidPoint && (() => {
          const pos = toScreen(riverMidPoint[0] + 120 / scale, riverMidPoint[1] - 60 / scale);
          return (
            <div
              style={{
                position: "absolute",
                left: pos.x,
                top: pos.y,
                transform: "translate(-50%, -50%)",
                opacity: questionOpacity,
                pointerEvents: "none",
                textAlign: "center",
              }}
            >
              <div
                style={{
                  fontSize: 96,
                  fontWeight: 900,
                  fontFamily: "Inter, system-ui, sans-serif",
                  letterSpacing: "0.15em",
                  color: "#A5F3FC",
                  textShadow:
                    "0 0 40px rgba(103, 232, 249, 0.8), 0 0 80px rgba(56, 189, 248, 0.5), 0 0 140px rgba(30, 64, 175, 0.3), 0 4px 15px rgba(0,0,0,0.9)",
                }}
              >
                ???
              </div>
            </div>
          );
        })()}

        {/* ── Scene 2: MINNESOTA label — above source arrow ── */}
        {mnHighlight > 0 && riverSourcePoint && (() => {
          const pos = toScreen(riverSourcePoint[0], riverSourcePoint[1]);
          return (
            <div
              style={{
                position: "absolute",
                left: pos.x,
                top: pos.y - 140,
                transform: "translate(-50%, -100%)",
                opacity: mnHighlight,
                pointerEvents: "none",
                textAlign: "center",
              }}
            >
              <div
                style={{
                  fontSize: 42,
                  fontWeight: 800,
                  fontFamily: "Inter, system-ui, sans-serif",
                  letterSpacing: "0.18em",
                  color: "white",
                  textShadow: "0 0 30px rgba(74, 222, 128, 0.5), 0 2px 10px rgba(0,0,0,0.9)",
                  whiteSpace: "nowrap",
                }}
              >
                MINNESOTA
              </div>
            </div>
          );
        })()}

        {/* ── Scene 2: GULF OF MEXICO label — below sink arrow ── */}
        {laHighlight > 0 && riverMouthPoint && (() => {
          const pos = toScreen(riverMouthPoint[0], riverMouthPoint[1]);
          return (
            <div
              style={{
                position: "absolute",
                left: pos.x,
                top: pos.y + 80,
                transform: "translate(-50%, 0%)",
                opacity: laHighlight,
                pointerEvents: "none",
                textAlign: "center",
              }}
            >
              <div
                style={{
                  fontSize: 38,
                  fontWeight: 800,
                  fontFamily: "Inter, system-ui, sans-serif",
                  letterSpacing: "0.15em",
                  color: "white",
                  textShadow: "0 0 30px rgba(253, 224, 71, 0.5), 0 2px 10px rgba(0,0,0,0.9)",
                  whiteSpace: "nowrap",
                }}
              >
                GULF OF MEXICO
              </div>
            </div>
          );
        })()}

        {/* ── Scene 2: SOURCE arrow — close to river source, left side ── */}
        {mnHighlight > 0 && riverSourcePoint && (() => {
          const pos = toScreen(riverSourcePoint[0], riverSourcePoint[1]);
          const popT = Math.min(1, (frame - (T.s2Start + 25)) / 12);
          const popScale = popT < 0.6
            ? (popT / 0.6) * 1.15
            : 1.15 - 0.15 * smoothStep((popT - 0.6) / 0.4);
          const arrowBounce = popT < 1 ? 6 * Math.sin(popT * Math.PI * 2) : 0;
          return (
            <div
              style={{
                position: "absolute",
                left: pos.x - 20,
                top: pos.y,
                transform: `translate(-100%, -50%) scale(${popScale})`,
                opacity: mnHighlight,
                pointerEvents: "none",
                display: "flex",
                alignItems: "center",
                gap: 6,
                transformOrigin: "right center",
              }}
            >
              <div
                style={{
                  fontSize: 28,
                  fontWeight: 800,
                  fontFamily: "Inter, system-ui, sans-serif",
                  letterSpacing: "0.12em",
                  color: "#4ADE80",
                  textShadow:
                    "0 0 25px rgba(74, 222, 128, 0.7), 0 2px 8px rgba(0,0,0,0.9)",
                  whiteSpace: "nowrap",
                }}
              >
                SOURCE
              </div>
              {/* Arrow pointing right → */}
              <div style={{ transform: `translateX(${arrowBounce}px)` }}>
                <svg width="40" height="24" viewBox="0 0 40 24">
                  <line x1="0" y1="12" x2="28" y2="12" stroke="#4ADE80" strokeWidth="3" strokeLinecap="round" />
                  <polygon points="24,5 38,12 24,19" fill="#4ADE80" />
                </svg>
              </div>
            </div>
          );
        })()}

        {/* ── Scene 2: SINK arrow — close to river mouth, right side ── */}
        {laHighlight > 0 && riverMouthPoint && (() => {
          const pos = toScreen(riverMouthPoint[0], riverMouthPoint[1]);
          const popT = Math.min(1, (frame - (T.s2Start + 50)) / 12);
          const popScale = popT < 0.6
            ? (popT / 0.6) * 1.15
            : 1.15 - 0.15 * smoothStep((popT - 0.6) / 0.4);
          const arrowBounce = popT < 1 ? 6 * Math.sin(popT * Math.PI * 2) : 0;
          return (
            <div
              style={{
                position: "absolute",
                left: pos.x + 20,
                top: pos.y,
                transform: `translate(0%, -50%) scale(${popScale})`,
                opacity: laHighlight,
                pointerEvents: "none",
                display: "flex",
                alignItems: "center",
                gap: 6,
                transformOrigin: "left center",
              }}
            >
              {/* Arrow pointing left ← */}
              <div style={{ transform: `translateX(${-arrowBounce}px)` }}>
                <svg width="40" height="24" viewBox="0 0 40 24">
                  <polygon points="16,5 2,12 16,19" fill="#FDE047" />
                  <line x1="12" y1="12" x2="40" y2="12" stroke="#FDE047" strokeWidth="3" strokeLinecap="round" />
                </svg>
              </div>
              <div
                style={{
                  fontSize: 28,
                  fontWeight: 800,
                  fontFamily: "Inter, system-ui, sans-serif",
                  letterSpacing: "0.12em",
                  color: "#FDE047",
                  textShadow:
                    "0 0 25px rgba(253, 224, 71, 0.7), 0 2px 8px rgba(0,0,0,0.9)",
                  whiteSpace: "nowrap",
                }}
              >
                SINK
              </div>
            </div>
          );
        })()}
      </div>

      {/* Typography overlay */}
      <MississippiTypography />
    </AbsoluteFill>
  );
};
