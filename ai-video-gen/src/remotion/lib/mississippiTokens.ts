export const MS_TIMING = {
  fps: 30,
  totalFrames: 1900, // ~63 seconds

  // Scene 1: Viral Hook (0:00–0:06.3)
  s1Start: 0,
  s1End: 190,
  s1GlowStart: 95,
  s1TextIn: 45,
  s1TextOut: 185,

  // Scene 2: Size and Reach (0:06.3–0:13.3)
  s2Start: 190,
  s2End: 400,
  s2TraceStart: 205,
  s2TextIn: 200,
  s2TextOut: 295,       // stats + highlights fade by ~frame 295
  s2RevealIn: 355,      // 2 seconds after stats fade → name reveal
  s2RevealOut: 395,

  // Scene 3: Rain Collection
  s3Start: 400,
  s3End: 640,
  s3RainStart: 420,
  s3TextIn: 410,
  s3TextOut: 630,

  // Scene 4: Drainage Basin
  s4Start: 640,
  s4End: 940,
  s4HighlightStart: 660,
  s4TextIn: 650,
  s4TextOut: 930,

  // Scene 5: Trade Highway
  s5Start: 940,
  s5End: 1120,
  s5BargesStart: 960,
  s5TextIn: 950,
  s5TextOut: 1110,

  // Scene 6: Food Transport
  s6Start: 1120,
  s6End: 1420,
  s6FarmsStart: 1140,
  s6TextIn: 1130,
  s6TextOut: 1410,

  // Scene 7: Global Connection
  s7Start: 1420,
  s7End: 1720,
  s7RoutesStart: 1440,
  s7TextIn: 1430,
  s7TextOut: 1710,

  // Scene 8: Viral Ending
  s8Start: 1720,
  s8End: 1900,
  s8GlowStart: 1730,
  s8TextIn: 1730,
  s8FadeOut: 1860,
} as const;

export const MS_COLORS = {
  background: "#0A0F16",
  river: {
    primary: "#38BDF8",
    bright: "#67E8F9",
    core: "#E0F7FF",
    glow: "rgba(56, 189, 248, 0.5)",
  },
  land: {
    us: "rgba(30, 40, 55, 0.8)",
    usStroke: "rgba(55, 70, 90, 0.6)",
    basin: "rgba(59, 130, 246, 0.2)",
    basinStroke: "rgba(96, 165, 250, 0.4)",
  },
  text: {
    primary: "#FFFFFF",
    secondary: "rgba(255, 255, 255, 0.7)",
    accent: "#60A5FA",
  },
  rain: "#93C5FD",
  trade: "#FBBF24",
  farm: "#22C55E",
} as const;

// Mississippi River approximate path coordinates (lat/lng pairs from source to mouth)
export const MISSISSIPPI_PATH: [number, number][] = [
  [-95.2, 47.5],   // Lake Itasca, Minnesota (source)
  [-94.8, 46.5],
  [-93.6, 45.0],   // Minneapolis area
  [-93.2, 44.0],
  [-91.5, 43.0],   // Wisconsin border
  [-91.2, 42.5],
  [-91.0, 41.5],   // Iowa/Illinois
  [-91.2, 40.5],
  [-91.4, 39.7],   // Hannibal, MO area
  [-90.2, 38.6],   // St. Louis
  [-89.5, 37.5],
  [-89.3, 36.5],   // Missouri/Kentucky
  [-89.5, 35.8],
  [-90.0, 35.1],   // Memphis
  [-90.7, 34.2],
  [-91.0, 33.5],   // Mississippi state
  [-91.1, 32.3],   // Vicksburg
  [-91.0, 31.3],
  [-91.2, 30.5],   // Baton Rouge
  [-90.1, 30.0],   // New Orleans
  [-89.3, 29.3],   // Delta
  [-89.0, 29.0],   // Gulf of Mexico
];

// 31 states in the Mississippi drainage basin
export const BASIN_STATES = [
  "Minnesota", "Wisconsin", "Iowa", "Illinois", "Missouri",
  "Indiana", "Ohio", "Kentucky", "Tennessee", "Mississippi",
  "Arkansas", "Louisiana", "Alabama", "Montana", "North Dakota",
  "South Dakota", "Nebraska", "Kansas", "Oklahoma", "Wyoming",
  "Colorado", "New Mexico", "Pennsylvania", "West Virginia",
  "Virginia", "New York", "Maryland", "North Carolina",
  "Georgia", "South Carolina", "Texas",
];

// Major tributaries flowing into the Mississippi (each as lon/lat path)
export const TRIBUTARIES: { name: string; path: [number, number][]; color: string }[] = [
  {
    name: "Missouri River",
    color: "#60A5FA",
    path: [
      [-111.5, 47.5],  // Three Forks, MT
      [-108.5, 46.8],  // Great Falls
      [-104.0, 46.8],  // ND border
      [-100.5, 46.5],  // Bismarck area
      [-98.0, 43.0],   // SD/NE border
      [-96.0, 41.5],   // Omaha
      [-95.0, 40.5],   // NE/MO
      [-94.5, 39.5],   // Kansas City
      [-92.5, 39.0],   // Jefferson City
      [-90.2, 38.6],   // Joins Mississippi at St. Louis
    ],
  },
  {
    name: "Ohio River",
    color: "#34D399",
    path: [
      [-80.0, 40.4],   // Pittsburgh
      [-81.5, 39.3],   // Wheeling area
      [-83.0, 38.7],   // Cincinnati
      [-85.7, 38.2],   // Louisville
      [-86.8, 37.8],   // Evansville area
      [-88.0, 37.5],   // Paducah
      [-89.2, 37.3],   // Joins Mississippi at Cairo, IL
    ],
  },
  {
    name: "Arkansas River",
    color: "#F59E0B",
    path: [
      [-106.3, 39.0],  // Leadville, CO
      [-104.8, 38.0],  // Pueblo
      [-100.5, 37.8],  // Dodge City
      [-97.0, 37.7],   // Wichita
      [-96.0, 36.0],   // Tulsa
      [-94.0, 35.5],   // Fort Smith
      [-92.0, 34.5],   // Little Rock
      [-91.2, 33.8],   // Joins Mississippi near Greenville
    ],
  },
  {
    name: "Tennessee River",
    color: "#A78BFA",
    path: [
      [-83.5, 35.5],   // Knoxville
      [-85.3, 35.0],   // Chattanooga
      [-86.5, 34.7],   // Huntsville area
      [-87.5, 35.8],   // Nashville area (via Cumberland connection)
      [-88.3, 36.2],   // Kentucky Lake
      [-89.0, 36.0],   // Joins Mississippi south of Cairo
    ],
  },
  {
    name: "Red River",
    color: "#FB7185",
    path: [
      [-100.0, 34.0],  // TX/OK border
      [-97.5, 33.8],   // North TX
      [-94.5, 33.5],   // Texarkana area
      [-93.0, 32.5],   // Shreveport
      [-92.0, 31.5],   // Alexandria
      [-91.5, 31.2],   // Joins Mississippi near Marksville
    ],
  },
];

// Key cities along the river
export const RIVER_CITIES = [
  { name: "Minneapolis", lat: 44.98, lng: -93.27 },
  { name: "St. Louis", lat: 38.63, lng: -90.20 },
  { name: "Memphis", lat: 35.15, lng: -89.97 },
  { name: "Baton Rouge", lat: 30.45, lng: -91.19 },
  { name: "New Orleans", lat: 29.95, lng: -90.07 },
];

// Gulf of Mexico point
export const GULF_CENTER = { lat: 27.5, lng: -90 };
