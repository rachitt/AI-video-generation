import { useCurrentFrame } from "remotion";

interface FighterJetProps {
  startX: number;
  startY: number;
  endX: number;
  endY: number;
  jetsStart?: number;
  jetsEnd?: number;
  renderScale?: number;
  variant?: "blue" | "red" | "military" | "navy" | "desert" | "arctic" | "stealth" | "camo" | "gold";
}

const VARIANT_COLORS = {
  blue: { fill: "#E0EAFF", stroke: "#3B82F6", cockpit: "#3B82F6", trail: "rgba(255, 255, 255, 0.18)" },
  red: { fill: "#FFE0E0", stroke: "#EF4444", cockpit: "#EF4444", trail: "rgba(239, 68, 68, 0.18)" },
  military: { fill: "#4A5A3C", stroke: "#2F3A24", cockpit: "#1A2410", trail: "rgba(160, 170, 150, 0.25)" },
  navy: { fill: "#60A5FA", stroke: "#2563EB", cockpit: "#1D4ED8", trail: "rgba(96, 165, 250, 0.3)" },
  desert: { fill: "#FBBF24", stroke: "#D97706", cockpit: "#B45309", trail: "rgba(251, 191, 36, 0.3)" },
  arctic: { fill: "#F0ABFC", stroke: "#C026D3", cockpit: "#A21CAF", trail: "rgba(240, 171, 252, 0.3)" },
  stealth: { fill: "#34D399", stroke: "#059669", cockpit: "#047857", trail: "rgba(52, 211, 153, 0.3)" },
  camo: { fill: "#FB923C", stroke: "#EA580C", cockpit: "#C2410C", trail: "rgba(251, 146, 60, 0.3)" },
  gold: { fill: "#F87171", stroke: "#DC2626", cockpit: "#B91C1C", trail: "rgba(248, 113, 113, 0.3)" },
} as const;

function smoothStep(t: number): number {
  return t * t * (3 - 2 * t);
}

// F-16 style silhouette path (pointing right, nose = +X)
// Traced from reference: sharp nose spike → narrow intake → wide swept wings
// → narrow body → horizontal stabilizers → tail spike
const JET_SILHOUETTE = [
  "M 20 0",        // nose tip
  "L 15 -0.6",     // nose narrows
  "L 12 -1.2",     // cockpit area
  "L 8 -1.6",      // forward fuselage
  "L 4 -2.2",      // intake widens
  "L 0 -2.8",      // wing root leading edge
  "L -6 -14",      // right wing tip (swept back, wide span)
  "L -10 -12",     // wing trailing edge outer
  "L -7 -3.2",     // wing trailing edge inner, back to body
  "L -10 -3",      // fuselage continues
  "L -14 -8",      // right stabilizer tip
  "L -17 -6",      // stabilizer trailing edge
  "L -14 -2.2",    // back to rear body
  "L -16 -1",      // exhaust narrows
  "L -20 0",       // tail spike
  "L -16 1",       // mirror: exhaust
  "L -14 2.2",     // rear body
  "L -17 6",       // left stabilizer trailing edge
  "L -14 8",       // left stabilizer tip
  "L -10 3",       // back to fuselage
  "L -7 3.2",      // wing trailing edge inner
  "L -10 12",      // left wing trailing edge outer
  "L -6 14",       // left wing tip
  "L 0 2.8",       // wing root
  "L 4 2.2",       // intake
  "L 8 1.6",       // forward fuselage
  "L 12 1.2",      // cockpit area
  "L 15 0.6",      // nose
  "Z",
].join(" ");

export const FighterJet: React.FC<FighterJetProps> = ({
  startX,
  startY,
  endX,
  endY,
  jetsStart = 0,
  jetsEnd = 100,
  renderScale = 1,
  variant = "blue",
}) => {
  const frame = useCurrentFrame();
  const colors = VARIANT_COLORS[variant];

  const rawT = Math.max(
    0,
    Math.min(1, (frame - jetsStart) / (jetsEnd - jetsStart))
  );
  const t = smoothStep(rawT);

  const jetX = startX + (endX - startX) * t;
  const jetY = startY + (endY - startY) * t;
  const angle = (Math.atan2(endY - startY, endX - startX) * 180) / Math.PI;

  // Fade in over 10 frames, fade out over 30 frames (1s) after reaching end
  const fadeIn = Math.min(1, Math.max(0, (frame - jetsStart) / 10));
  const fadeOut = frame > jetsEnd ? Math.max(0, 1 - (frame - jetsEnd) / 30) : 1;
  const opacity = fadeIn * fadeOut;

  if (frame < jetsStart) return null;
  if (frame > jetsEnd + 30) return null;

  // Contrail
  const angleRad = Math.atan2(endY - startY, endX - startX);
  const trailLen = 30 * renderScale;
  const trailX = jetX - Math.cos(angleRad) * trailLen;
  const trailY = jetY - Math.sin(angleRad) * trailLen;

  return (
    <g opacity={opacity}>
      {/* Twin contrails */}
      <line
        x1={jetX - Math.cos(angleRad) * 4 * renderScale + Math.sin(angleRad) * 1.5 * renderScale}
        y1={jetY - Math.sin(angleRad) * 4 * renderScale - Math.cos(angleRad) * 1.5 * renderScale}
        x2={trailX + Math.sin(angleRad) * 2.5 * renderScale}
        y2={trailY - Math.cos(angleRad) * 2.5 * renderScale}
        stroke={colors.trail}
        strokeWidth={0.8 * renderScale}
        strokeLinecap="round"
      />
      <line
        x1={jetX - Math.cos(angleRad) * 4 * renderScale - Math.sin(angleRad) * 1.5 * renderScale}
        y1={jetY - Math.sin(angleRad) * 4 * renderScale + Math.cos(angleRad) * 1.5 * renderScale}
        x2={trailX - Math.sin(angleRad) * 2.5 * renderScale}
        y2={trailY + Math.cos(angleRad) * 2.5 * renderScale}
        stroke={colors.trail}
        strokeWidth={0.8 * renderScale}
        strokeLinecap="round"
      />

      <g transform={`translate(${jetX}, ${jetY}) rotate(${angle}) scale(${0.8 * renderScale})`}>
        {/* Main silhouette */}
        <path
          d={JET_SILHOUETTE}
          fill={colors.fill}
          stroke={colors.stroke}
          strokeWidth={0.5}
          strokeLinejoin="round"
        />
        {/* Cockpit canopy */}
        <ellipse cx={11} cy={0} rx={2.5} ry={0.7} fill={colors.cockpit} />
        {/* Afterburner glow */}
        <circle cx={-17} cy={0} r={1.2} fill="#F97316" opacity={0.7} />
        <circle cx={-17} cy={0} r={0.6} fill="#FDE047" opacity={0.9} />
      </g>
    </g>
  );
};
