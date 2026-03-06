export const GL_TIMING = {
  fps: 30,
  totalFrames: 2160, // 72 seconds

  // Scene 1: Hook (0:00–0:03)
  s1Start: 0,
  s1End: 90,
  s1TextIn: 10,
  s1TextOut: 80,
  s1GlowStart: 30,

  // Scene 2: World map — highlight Greenland (0:03–0:08)
  s2Start: 90,
  s2End: 240,
  s2TextIn: 100,
  s2TextOut: 230,

  // Scene 3: Arctic view — Greenland central between US, Europe, Russia (0:08–0:14)
  s3Start: 240,
  s3End: 420,
  s3TextIn: 250,
  s3TextOut: 410,

  // Scene 4: Shortest path + missile routes (0:14–0:39)
  s4Start: 420,
  s4End: 1000,
  s4TextIn: 430,
  s4TextOut: 990,
  s4RoutesStart: 440,       // path starts drawing
  s4RoutesEnd: 680,         // path finishes drawing (240 frames, 8s)
  s4ShowFull: 680,          // zoom out to show full path
  s4FullHold: 820,          // hold zoomed-out view (140 frames, 4.7s to appreciate)
  s4MissilesStart: 820,     // missiles begin
  s4MissilesEnd: 990,       // missiles wrap up (last launch 885 + 90 flight = 975)

  // Scene 5: GIUK Gap — naval corridor highlight
  s5Start: 990,
  s5End: 1290,
  s5TextIn: 1000,
  s5TextOut: 1280,
  s5GapStart: 1020,

  // Scene 6: Shipping — Arctic shipping routes (0:43–0:48, 5s)
  s6Start: 1290,
  s6End: 1440,
  s6TextIn: 1300,
  s6TextOut: 1430,
  s6RouteDraw: 1310,

  // Scene 7: Pituffik Base — zoom to NW Greenland
  s7Start: 1440,
  s7End: 1680,
  s7TextIn: 1450,
  s7TextOut: 1670,
  s7ZoomStart: 1460,

  // Scene 8: Minerals — rare earth icons under Greenland
  s8Start: 1680,
  s8End: 1920,
  s8TextIn: 1690,
  s8TextOut: 1910,
  s8IconsStart: 1710,

  // Scene 9: Ending — zoom out, "it's the center"
  s9Start: 1920,
  s9End: 2160,
  s9TextIn: 1930,
  s9TextOut: 2140,
  s9FadeOut: 2120,
} as const;

export const GL_COLORS = {
  background: "#0A0F16",
  greenland: {
    primary: "#22D3EE",
    glow: "#67E8F9",
    fill: "rgba(34, 211, 238, 0.25)",
  },
  land: {
    fill: "rgba(30, 40, 55, 0.8)",
    stroke: "rgba(55, 70, 90, 0.6)",
  },
  us: "#3B82F6",
  russia: "#EF4444",
  europe: "#A78BFA",
  arctic: {
    routes: "#FBBF24",
    ice: "rgba(147, 197, 253, 0.15)",
  },
  text: {
    primary: "#FFFFFF",
    secondary: "rgba(255, 255, 255, 0.7)",
    accent: "#22D3EE",
  },
} as const;

// Geographic constants
export const GREENLAND_CENTER = { lat: 72, lng: -40 };
export const ARCTIC_CENTER = { lat: 75, lng: -40 };
export const PITUFFIK = { lat: 76.5, lng: -68.7 };

// Arctic shipping routes
export const NORTHERN_SEA_ROUTE: [number, number][] = [
  [5, 67],      // Norwegian Sea (start visible near Greenland)
  [20, 70],     // Murmansk / Barents Sea
  [35, 72],     // Novaya Zemlya
  [50, 73],     // Kara Sea
  [65, 73],     // Laptev approach
];

export const NORTHWEST_PASSAGE: [number, number][] = [
  [-55, 62],    // Labrador Sea entrance
  [-62, 66],    // Baffin Bay
  [-75, 70],    // Lancaster Sound
  [-95, 73],    // Viscount Melville Sound
  [-115, 71],   // Beaufort Sea
];

// GIUK Gap waypoints (Greenland → Iceland → UK)
export const GIUK_POINTS: { lat: number; lng: number }[] = [
  { lat: 63.5, lng: -41 },   // Southern Greenland
  { lat: 64.5, lng: -20 },   // Iceland
  { lat: 58.5, lng: -5 },    // Northern Scotland / UK
];
