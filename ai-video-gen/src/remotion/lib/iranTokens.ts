export const IR_COLORS = {
  background: "#0A0F16",
  iran: {
    primary: "#EF4444",
    glow: "#F87171",
  },
  us: {
    primary: "#3B82F6",
    glow: "#60A5FA",
  },
  explosion: {
    core: "#FDE047",
    mid: "#F97316",
    outer: "#EF4444",
  },
  text: {
    primary: "#FFFFFF",
    accent: "#EF4444",
  },
  land: {
    fill: "rgba(30, 40, 55, 0.8)",
    stroke: "rgba(55, 70, 90, 0.6)",
  },
} as const;

export const IR_TIMING = {
  fps: 30,
  totalFrames: 1710, // 57s × 30fps

  // ── Scene 1: Hook — Map flashing red (0–6s) ──
  s1Start: 0,
  s1End: 180,
  s1FlashStart: 10,
  s1TextIn: 20,
  s1TextOut: 170,

  // ── Scene 2: Major Strike — US sub sinks Iranian warship (6–12s) ──
  s2Start: 180,
  s2End: 360,
  s2TextIn: 200,
  s2TextOut: 350,
  s2SubEnter: 200,      // submarine appears
  s2ShipEnter: 220,     // Iranian warship appears
  s2Torpedo: 270,       // torpedo fires
  s2Explosion: 300,     // warship hit

  // ── Scene 3: Regional Attacks — Iranian drones to Gulf states ──
  s3Start: 360,
  s3End: 585,
  s3TextIn: 380,
  s3TextOut: 575,
  s3DroneEnter: 390,      // drones appear leaving Iran
  s3DroneExit: 470,       // drones reach targets — explosions start

  // ── Scene 4: Proxy War — Hezbollah rockets from Lebanon into Israel ──
  s4Start: 585,
  s4End: 870,
  s4TextIn: 650,
  s4TextOut: 860,
  s4LaunchLabelsIn: 600,  // Lebanon city labels appear
  s4LaunchLabelsOut: 645, // Lebanon city labels disappear
  s4RocketsStart: 640,    // first rocket wave launches
  s4RocketsEnd: 770,      // last rockets impact
  s4ImpactLabelsIn: 700,  // Israel city labels appear (after first impacts)
  s4ImpactLabelsOut: 780, // Israel city labels disappear
  s4ZoomOutStart: 800,    // begin zoom out

  // ── Scene 5: Shipping Crisis — Strait of Hormuz (29–38s) ──
  s5Start: 870,
  s5End: 1140,        // 9 seconds (270 frames)
  s5TextIn: 885,
  s5TextOut: 1130,
  s5ShipsEnter: 890,  // tankers appear from Gulf of Oman
  s5BlockadeIn: 940,  // red blockade line across strait
  s5TurnStart: 960,   // ships begin turning away

  // ── Scene 6: Global Military Alert — NATO bases (38–47s) ──
  s6Start: 1140,
  s6End: 1410,
  s6TextIn: 1150,
  s6TextOut: 1400,
  s6AlertsStart: 1170,  // bases begin lighting up (staggered)
  s6RingsStart: 1190,   // expanding shockwave rings begin

  // ── Scene 7: Air War — US/Israeli airstrikes (47–54s) ──
  s7Start: 1410,
  s7End: 1620,
  s7TextIn: 1420,
  s7TextOut: 1610,

  // ── Scene 8: Cliffhanger — Middle East glowing red (54–57s) ──
  s8Start: 1620,
  s8End: 1710,
  s8TextIn: 1630,
  s8TextOut: 1700,
} as const;

// Geographic centers
export const MIDDLE_EAST_CENTER = { lat: 29, lng: 50 } as const;
export const IRAN_CENTER = { lat: 32.5, lng: 53 } as const;

// Scene 3: Scattered drone launch points across Iran
export const S3_DRONE_ORIGINS = [
  { lat: 35.7, lng: 51.4 },   // Tehran
  { lat: 32.6, lng: 51.7 },   // Isfahan
  { lat: 29.6, lng: 52.5 },   // Shiraz
  { lat: 34.3, lng: 47.1 },   // Kermanshah
  { lat: 36.3, lng: 59.6 },   // Mashhad
  { lat: 30.3, lng: 48.3 },   // Ahvaz
];
export const STRAIT_OF_HORMUZ = { lat: 26.5, lng: 56.3 } as const;

// Scene 5: Tanker routes approaching strait from Gulf of Oman (SE → NW)
export const S5_TANKER_ROUTES = [
  { start: { lat: 23.2, lng: 59.5 }, stop: { lat: 25, lng: 57.5 } },   // tanker 1 (southern lane)
  { start: { lat: 24.2, lng: 59 }, stop: { lat: 25.3, lng: 57.8 } },  // tanker 2 (northern lane)
];
export const S5_BLOCKADE_LINE = {
  left: { lat: 25.7, lng: 56.2 },
  right: { lat: 25.7, lng: 57.8 },
};
export const INDIAN_OCEAN = { lat: 15, lng: 65 } as const;

// Scene 2: Naval encounter in Indian Ocean — stationary positions, far apart
// Submarine on the left (west), warship on the right (east), torpedo bridges the gap
export const S2_SUB_POS = { lat: 15, lng: 58 } as const;
export const S2_SHIP_POS = { lat: 15, lng: 72 } as const;

// Scene 3: Iranian drone targets — launch from Iran center toward Gulf states
export const S3_DRONE_TARGETS: {
  lat: number; lng: number; label: string; country: string; color: string; glow: string;
}[] = [
  { lat: 24.7, lng: 46.7, label: "Riyadh", country: "Saudi Arabia", color: "#F59E0B", glow: "rgba(245,158,11,0.5)" },
  { lat: 25.3, lng: 55.3, label: "Dubai", country: "United Arab Emirates", color: "#06B6D4", glow: "rgba(6,182,212,0.5)" },
  { lat: 29.4, lng: 48.0, label: "Kuwait City", country: "Kuwait", color: "#FBBF24", glow: "rgba(251,191,36,0.5)" },
  { lat: 26.2, lng: 50.6, label: "Bahrain", country: "Bahrain", color: "#EC4899", glow: "rgba(236,72,153,0.5)" },
  { lat: 25.3, lng: 51.5, label: "Doha", country: "Qatar", color: "#A855F7", glow: "rgba(168,85,247,0.5)" },
  { lat: 23.6, lng: 58.5, label: "Muscat", country: "Oman", color: "#14B8A6", glow: "rgba(20,184,166,0.5)" },
];

// Scene 1 jet formation — 2 jets in wingman formation flying across the region
// Leader + wingman offset (same path, wingman trails behind and to the right)
export const S1_JET_LEADER = { startLat: 34, startLng: 40, endLat: 25, endLng: 56 } as const;

// Scene 4: Hezbollah rocket launch sites (southern Lebanon) and Israeli targets
export const S4_LAUNCH_SITES = [
  { lat: 33.35, lng: 35.5 },   // near Tyre
  { lat: 33.5, lng: 35.6 },    // near Nabatieh
  { lat: 33.6, lng: 35.45 },   // near Sidon
  { lat: 33.45, lng: 35.55 },  // Bekaa border
];

export const S4_ISRAEL_TARGETS: { lat: number; lng: number; label: string; delay: number }[] = [
  { lat: 32.79, lng: 34.99, label: "Haifa", delay: 0 },
  { lat: 32.92, lng: 35.30, label: "Acre", delay: 6 },
  { lat: 32.96, lng: 35.50, label: "Safed", delay: 12 },
  { lat: 32.81, lng: 35.17, label: "Karmiel", delay: 18 },
  { lat: 33.01, lng: 35.10, label: "Nahariya", delay: 24 },
  { lat: 32.69, lng: 35.30, label: "Nazareth", delay: 30 },
  { lat: 32.50, lng: 35.50, label: "Beit Shean", delay: 38 },
  { lat: 32.33, lng: 34.86, label: "Netanya", delay: 45 },
];

export const LEBANON_CENTER = { lat: 33.85, lng: 35.85 } as const;
export const ISRAEL_CENTER = { lat: 31.5, lng: 34.8 } as const;
export const LEVANT_CENTER = { lat: 32.5, lng: 35.3 } as const;

// Scene 6: US military bases in the Middle East region
export const S6_US_BASES = [
  { lat: 25.3, lng: 51.2, name: "Al Udeid", country: "Qatar" },
  { lat: 26.2, lng: 50.5, name: "NSA Bahrain", country: "Bahrain" },
  { lat: 24.2, lng: 54.6, name: "Al Dhafra", country: "UAE" },
  { lat: 29.0, lng: 48.0, name: "Camp Arifjan", country: "Kuwait" },
  { lat: 21.4, lng: 39.2, name: "PSAB", country: "Saudi Arabia" },
  { lat: 37.1, lng: 36.2, name: "Incirlik", country: "Turkey" },
];

// Countries to highlight red across the Middle East
export const MIDDLE_EAST_COUNTRIES = new Set([
  "Iran",
  "Iraq",
  "Saudi Arabia",
  "Israel",
  "Lebanon",
  "Syria",
  "Turkey",
  "Kuwait",
  "Bahrain",
  "United Arab Emirates",
  "Oman",
  "Yemen",
  "Qatar",
]);
