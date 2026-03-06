export const COLORS = {
  background: "#0A0F16",
  land: {
    fill: "rgba(28, 37, 50, 0.6)",
    stroke: "rgba(42, 58, 77, 0.8)",
  },
  usHighlight: {
    fill: "rgba(59, 130, 246, 0.5)",
    stroke: "rgba(96, 165, 250, 0.9)",
  },
  stateBoundary: {
    stroke: "rgba(96, 165, 250, 0.35)",
    fill: "none",
  },
  miami: {
    accent: "#06B6D4",
    accentLight: "#22D3EE",
  },
  sanFrancisco: {
    accent: "#EF4444",
    accentLight: "#F87171",
  },
  newOrleans: {
    accent: "#2563EB",
    accentLight: "#60A5FA",
  },
  cityNode: "#60A5FA",
  text: {
    primary: "#FFFFFF",
    secondary: "rgba(255, 255, 255, 0.7)",
    gradient: ["#60A5FA", "#3B82F6"],
  },
} as const;

export const DIMENSIONS = {
  width: 3840,
  height: 2160,
} as const;

export const TIMING = {
  fps: 30,
  totalFrames: 1500,

  // ── Scene 1: The Hook — US Overview with 4 city markers ──
  introStart: 0,
  introEnd: 45,
  textStart: 45,
  textEnd: 60,
  zoomStart: 60,
  zoomEnd: 120,
  textSwapStart: 90,
  textSwapEnd: 120,
  nodesStart: 120,
  subtitleStart: 225,
  subtitleEnd: 255,
  outroStart: 255,
  outroEnd: 300,

  // ── Scene 2: Phoenix, Arizona ──
  s2TransitionStart: 280,
  s2TransitionEnd: 310,
  s2StatesFadeStart: 312,
  s2StatesFadeEnd: 340,
  s2ZoomStart: 310,
  s2ZoomEnd: 340,
  s2TextStart: 340,
  s2TextEnd: 355,
  s2TextSwapStart: 370,
  s2TextSwapEnd: 390,
  s2NodeStart: 345,
  s2SubtitleStart: 460,
  s2SubtitleEnd: 490,
  s2OutroStart: 560,
  s2OutroEnd: 600,

  // ── Scene 3: Miami, Florida ──
  s3TransitionStart: 580,
  s3TransitionEnd: 610,
  s3ZoomStart: 610,
  s3ZoomEnd: 640,
  s3TextStart: 640,
  s3TextEnd: 655,
  s3TextSwapStart: 670,
  s3TextSwapEnd: 690,
  s3NodeStart: 645,
  s3SubtitleStart: 760,
  s3SubtitleEnd: 790,
  s3OutroStart: 860,
  s3OutroEnd: 900,

  // ── Scene 4: San Francisco ──
  s4TransitionStart: 880,
  s4TransitionEnd: 910,
  s4ZoomStart: 910,
  s4ZoomEnd: 940,
  s4TextStart: 940,
  s4TextEnd: 955,
  s4TextSwapStart: 970,
  s4TextSwapEnd: 990,
  s4NodeStart: 945,
  s4SubtitleStart: 1060,
  s4SubtitleEnd: 1090,
  s4OutroStart: 1160,
  s4OutroEnd: 1200,

  // ── Scene 5: New Orleans ──
  s5TransitionStart: 1180,
  s5TransitionEnd: 1210,
  s5ZoomStart: 1210,
  s5ZoomEnd: 1240,
  s5TextStart: 1240,
  s5TextEnd: 1255,
  s5TextSwapStart: 1270,
  s5TextSwapEnd: 1290,
  s5NodeStart: 1245,
  s5SubtitleStart: 1360,
  s5SubtitleEnd: 1390,
  s5OutroStart: 1460,
  s5OutroEnd: 1500,
} as const;

export const CITIES = {
  phoenix: { lat: 33.45, lng: -112.07, label: "Phoenix" },
  miami: { lat: 25.76, lng: -80.19, label: "Miami" },
  sanFrancisco: { lat: 37.77, lng: -122.42, label: "San Francisco" },
  newOrleans: { lat: 29.95, lng: -90.07, label: "New Orleans" },
} as const;

export const US_CENTER = { lat: 39.8, lng: -98.5 } as const;
export const PHOENIX_CENTER = { lat: 33.45, lng: -112.07 } as const;
export const MIAMI_CENTER = { lat: 25.76, lng: -80.19 } as const;
export const SF_CENTER = { lat: 37.77, lng: -122.42 } as const;
export const NO_CENTER = { lat: 29.95, lng: -90.07 } as const;
