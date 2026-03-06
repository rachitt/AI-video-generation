export const FL_COLORS = {
  background: "#0A0F16",
  iran: {
    primary: "#EF4444",
    light: "#F87171",
    glow: "rgba(239, 68, 68, 0.4)",
  },
  israel: {
    primary: "#3B82F6",
    light: "#60A5FA",
  },
  usa: {
    primary: "#60A5FA",
    light: "#93C5FD",
  },
  alert: {
    red: "#EF4444",
    orange: "#F97316",
    yellow: "#FDE047",
  },
  oil: {
    primary: "#FBBF24",
    dark: "#D97706",
  },
  text: {
    primary: "#FFFFFF",
    secondary: "rgba(255, 255, 255, 0.7)",
    accent: "#F87171",
  },
  land: {
    fill: "rgba(28, 37, 50, 0.6)",
    stroke: "rgba(42, 58, 77, 0.8)",
  },
} as const;

export const FL_TIMING = {
  fps: 30,
  totalFrames: 2130, // 71 seconds

  // ── Scene 1: Viral Hook (0:00–0:04) ──
  s1Start: 0,
  s1End: 120,
  s1IranFlash: 15,        // Iran starts flashing red
  s1TextIn: 30,
  s1TextOut: 110,

  // ── Scene 2: Initial Strike (0:04–0:15) — extended for slow missiles + city hold ──
  s2Start: 120,
  s2End: 450,
  s2ArrowsStart: 150,     // Strike arrows begin (slightly later for camera settle)
  s2TextIn: 130,
  s2TextOut: 440,

  // ── Scene 3: Iran Responds (0:15–0:21) ──
  s3Start: 450,
  s3End: 630,
  s3AlertStart: 465,      // Iran military alert
  s3RadarStart: 490,      // Radar sweep animation
  s3TextIn: 460,
  s3TextOut: 620,

  // ── Scene 4: Iran Retaliation (0:21–0:33) — extended for 2-phase action ──
  s4Start: 630,
  s4End: 990,
  s4MissileStart: 650,    // Missiles launch from Iran toward Israel
  s4InterceptStart: 740,  // Air defense intercepts
  s4TextIn: 640,
  s4TextOut: 980,

  // ── Scene 5: Region on Edge (0:33–0:41) ──
  s5Start: 990,
  s5End: 1230,
  s5BasesHighlight: 1010,  // US bases light up
  s5TextIn: 1000,
  s5TextOut: 1220,

  // ── Scene 6: Critical Chokepoint (0:41–0:51) ──
  s6Start: 1230,
  s6End: 1530,
  s6HormuzHighlight: 1250, // Strait of Hormuz highlight
  s6TankersStart: 1290,    // Oil tanker icons
  s6TextIn: 1240,
  s6TextOut: 1520,

  // ── Scene 7: Global Alert (0:51–1:01) ──
  s7Start: 1530,
  s7End: 1830,
  s7AlertsStart: 1550,    // Countries light up
  s7TextIn: 1540,
  s7TextOut: 1820,

  // ── Scene 8: Global Risk (1:01–1:08) ──
  s8Start: 1830,
  s8End: 2040,
  s8GlowStart: 1840,      // Middle East glows red
  s8TextIn: 1840,
  s8TextOut: 2030,

  // ── Scene 9: Viral Ending (1:08–1:11) ──
  s9Start: 2040,
  s9End: 2130,
  s9TextIn: 2050,
  s9FadeOut: 2090,
} as const;

// ── Geographic positions ──
export const FL_GEO = {
  iran: { lat: 32.5, lng: 53.5 },
  israel: { lat: 31.5, lng: 34.8 },
  usa_qatar: { lat: 25.3, lng: 51.2 },      // Al Udeid Air Base
  usa_bahrain: { lat: 26.2, lng: 50.5 },     // NSA Bahrain
  usa_uae: { lat: 24.2, lng: 54.6 },         // Al Dhafra Air Base
  hormuz: { lat: 26.5, lng: 56.3 },          // Strait of Hormuz
  middleEastCenter: { lat: 29, lng: 47 },    // General center for wide shots
  iraq: { lat: 33.3, lng: 44.4 },
  saudiArabia: { lat: 24.7, lng: 45.1 },
  syria: { lat: 35.0, lng: 38.5 },
} as const;

// US military bases in the region
export const US_BASES = [
  { lat: 25.3, lng: 51.2, name: "Qatar" },
  { lat: 26.2, lng: 50.5, name: "Bahrain" },
  { lat: 24.2, lng: 54.6, name: "UAE" },
  { lat: 29.0, lng: 48.0, name: "Kuwait" },
  { lat: 21.4, lng: 39.2, name: "Saudi Arabia" },
];
