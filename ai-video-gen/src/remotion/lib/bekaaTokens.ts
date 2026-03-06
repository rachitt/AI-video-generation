export const BEKAA_COLORS = {
  background: "#0A0F16",
  israel: {
    primary: "#3B82F6",
    light: "#60A5FA",
  },
  syria: {
    primary: "#EF4444",
    light: "#F87171",
  },
  sam: {
    glow: "#EF4444",
    radar: "rgba(239, 68, 68, 0.4)",
  },
  missile: {
    core: "#FDE047",
    mid: "#F97316",
    outer: "#EF4444",
  },
  text: {
    primary: "#FFFFFF",
    secondary: "rgba(255, 255, 255, 0.7)",
  },
  land: {
    fill: "rgba(28, 37, 50, 0.6)",
    stroke: "rgba(42, 58, 77, 0.8)",
  },
  highlight: {
    lebanon: "rgba(239, 68, 68, 0.25)",
    syria: "rgba(239, 68, 68, 0.15)",
    israel: "rgba(59, 130, 246, 0.2)",
  },
} as const;

export const BEKAA_TIMING = {
  fps: 30,
  totalFrames: 2100,

  // ── Scene 1: The Wall (0–240) ──
  s1Start: 0,
  s1End: 240,
  s1MapDrawEnd: 40,
  s1ZoomStart: 20,
  s1ZoomEnd: 90,
  s1SamStart: 100,      // SAMs begin appearing (staggered every 2 frames)
  s1DomeStart: 150,     // Network lines + dome begin forming
  s1DomeEnd: 195,       // Dome fully formed
  s1TextStart: 170,
  s1TextEnd: 230,

  // ── Scene 2: The Bait (240–500) ──
  s2Start: 240,
  s2End: 500,
  s2TextIn: 250,        // "THE BAIT" title fades in
  s2DroneEnter: 280,    // Drones appear from west
  s2RadarStart: 350,    // SAMs detect drones, radar locks
  s2SamFire: 390,       // SAMs fire at drones
  s2DroneExit: 440,     // Drones pull away / scene wraps
  s2TextOut: 480,

  // ── Scene 3: The Strike (500–900) ──
  s3Start: 500,
  s3End: 900,
  // Phase 1: Show Israel
  s3IsraelIn: 510,
  s3IsraelOut: 600,
  s3IsraelLabelIn: 525,
  s3IsraelLabelOut: 590,
  // Phase 2: Jets launch & fly
  s3JetsEnter: 560,
  s3JetsEnd: 870,
  s3TextIn: 570,
  // Phase 3: Destruction
  s3MissileStart: 700,
  s3ExplosionStart: 750,
  s3TextOut: 880,

  // ── Scene 4: The Turkey Shoot (900–1350) ──
  s4Start: 900,
  s4End: 1350,
  s4TextIn: 910,
  s4RedScramble: 930,     // Syrian jets appear from east
  s4BlueEnter: 950,       // Israeli jets from west
  s4DogfightStart: 1000,  // Jets meet, red start popping
  s4DogfightEnd: 1250,    // Last red jet destroyed
  s4TextOut: 1330,

  // ── Scene 5: The Result (1350–1650) — Vintage Book Reveal ──
  s5Start: 1350,
  s5End: 1650,
  s5BookFadeIn: 1350,       // Closed book fades in
  s5CoverFlipStart: 1390,   // Front cover begins flipping open
  s5CoverFlipEnd: 1440,     // Cover fully open (rotateY -180°)
  s5InkStart: 1440,         // Ink text begins writing line by line
  s5InkEnd: 1584,           // Last line finishes appearing (~frame 1584)
  s5BookFadeOut: 1630,      // Book fades out (1.5s reading hold after ink)
  s5TextStart: 1360,
  s5TextEnd: 1630,

  // ── Scene 6: The Legacy (1650–2100) ──
  s6Start: 1650,
  s6End: 2100,
  s6ZoomOutStart: 1660,
  s6ZoomOutEnd: 1780,        // Slower zoom-out over 4 seconds
  s6ZonesStart: 1770,        // Conflict zones appear as zoom settles
  s6JetsStart: 1800,         // Jets start flying over conflict zones
  s6TextStart: 1680,
  s6TextEnd: 2080,
  s6FadeOut: 2060,            // Final fade to black
} as const;

// Geographic centers
export const BEKAA_CENTER = { lat: 34.8, lng: 37.8 } as const;
export const ISRAEL_COAST = { lat: 32.0, lng: 34.7 } as const;
export const SYRIA_SIDE = { lat: 34.5, lng: 38.5 } as const;

// Drone swarm: 6 drones flying from west (Mediterranean) into the SAM zone
export const DRONE_PATHS: { startLat: number; startLng: number; endLat: number; endLng: number }[] = [
  { startLat: 36.2, startLng: 34.0, endLat: 35.8, endLng: 37.0 },
  { startLat: 35.4, startLng: 33.8, endLat: 35.1, endLng: 37.2 },
  { startLat: 34.6, startLng: 33.6, endLat: 34.6, endLng: 37.3 },
  { startLat: 33.8, startLng: 33.8, endLat: 33.8, endLng: 37.0 },
  { startLat: 33.0, startLng: 34.0, endLat: 33.3, endLng: 36.8 },
  { startLat: 32.2, startLng: 34.2, endLat: 32.8, endLng: 36.5 },
];

// 19 SAM site positions — spread across western Syria inside borders
// Syria bounds: lng 35.7–42.3, lat 32.3–37.2
export const SAM_SITES: { lat: number; lng: number }[] = [
  // Northern shield (near Aleppo region)
  { lat: 36.0, lng: 37.2 },
  { lat: 35.8, lng: 36.8 },
  { lat: 35.8, lng: 37.6 },
  // Upper-middle row
  { lat: 35.3, lng: 36.5 },
  { lat: 35.3, lng: 37.2 },
  { lat: 35.3, lng: 37.9 },
  // Central row (near Homs)
  { lat: 34.8, lng: 36.6 },
  { lat: 34.8, lng: 37.3 },
  { lat: 34.8, lng: 38.0 },
  // Lower-central row
  { lat: 34.3, lng: 36.4 },
  { lat: 34.3, lng: 37.1 },
  { lat: 34.3, lng: 37.8 },
  // Damascus region
  { lat: 33.8, lng: 36.5 },
  { lat: 33.8, lng: 37.0 },
  { lat: 33.8, lng: 37.5 },
  // Southern positions
  { lat: 33.3, lng: 36.3 },
  { lat: 33.3, lng: 36.8 },
  // Eastern flanks
  { lat: 35.0, lng: 38.5 },
  { lat: 34.0, lng: 38.2 },
];

// Global conflict zones — spread across the world to show doctrine's reach
export const CONFLICT_ZONES: {
  lat: number; lng: number; label: string;
  jetAngle: number; // radians — direction jets fly across the zone
}[] = [
  { lat: -40, lng: -65, label: "Falklands 1982", jetAngle: 0.5 },
  { lat: 60, lng: 50, label: "Russia", jetAngle: -0.3 },
  { lat: 33, lng: 44, label: "Iraq 1991", jetAngle: -0.4 },
  { lat: 52, lng: -1, label: "NATO / UK", jetAngle: 0.3 },
  { lat: 15, lng: 107, label: "Vietnam", jetAngle: -0.5 },
  { lat: 23, lng: -102, label: "Mexico", jetAngle: 0.3 },
];

// 5 F-4 jets flying from Israeli coast toward SAM sites
export const JET_PATHS: { startLat: number; startLng: number; endLat: number; endLng: number }[] = [
  { startLat: 34.0, startLng: 33.5, endLat: 37.0, endLng: 39.5 },
  { startLat: 33.2, startLng: 33.3, endLat: 36.5, endLng: 40.0 },
  { startLat: 32.4, startLng: 33.5, endLat: 36.0, endLng: 39.8 },
  { startLat: 31.6, startLng: 33.7, endLat: 35.5, endLng: 39.5 },
  { startLat: 30.8, startLng: 33.9, endLat: 35.0, endLng: 39.2 },
];
