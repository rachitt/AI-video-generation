import React from "react";

interface AircraftCarrierProps {
  x: number;
  y: number;
  scale: number;
  rotation?: number;
  opacity?: number;
  id: string;
}

export const AircraftCarrier: React.FC<AircraftCarrierProps> = ({
  x, y, scale, rotation = -30, opacity = 1, id,
}) => {
  // Fixed visible size regardless of zoom — big enough to always read as a carrier
  const s = 9 / scale;

  return (
    <g opacity={opacity} transform={`translate(${x},${y})`}>
      <g transform={`rotate(${rotation})`}>
        <defs>
          <linearGradient id={`hull-${id}`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#2A3444" />
            <stop offset="40%" stopColor="#4A5A6E" />
            <stop offset="60%" stopColor="#4A5A6E" />
            <stop offset="100%" stopColor="#2A3444" />
          </linearGradient>
          <linearGradient id={`deck-${id}`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#3A4A5C" />
            <stop offset="25%" stopColor="#58687A" />
            <stop offset="50%" stopColor="#687888" />
            <stop offset="75%" stopColor="#58687A" />
            <stop offset="100%" stopColor="#3A4A5C" />
          </linearGradient>
        </defs>

        {/* ── Water shadow under hull ── */}
        <ellipse cx={0} cy={0} rx={5 * s} ry={13 * s}
          fill="rgba(10,20,35,0.5)" />

        {/* ── Hull (angular military shape) ── */}
        <path d={`
          M${0},${-12 * s}
          L${2.2 * s},${-10.5 * s}
          L${3.5 * s},${-6 * s}
          L${4 * s},${0}
          L${4 * s},${7 * s}
          L${2.5 * s},${10.5 * s}
          L${0},${11 * s}
          L${-2.5 * s},${10.5 * s}
          L${-4 * s},${7 * s}
          L${-4 * s},${0}
          L${-3.5 * s},${-6 * s}
          L${-2.2 * s},${-10.5 * s}
          Z`}
          fill={`url(#hull-${id})`}
          stroke="rgba(130,150,175,0.6)" strokeWidth={0.25 * s}
          strokeLinejoin="round" />

        {/* ── Flight deck (angled shape, Nimitz-style) ── */}
        <path d={`
          M${-0.5 * s},${-11 * s}
          L${1.8 * s},${-10.3 * s}
          L${3.2 * s},${-5.5 * s}
          L${3.6 * s},${-1 * s}
          L${3.6 * s},${6.5 * s}
          L${2.2 * s},${9.8 * s}
          L${0},${10.2 * s}
          L${-2.2 * s},${9.8 * s}
          L${-3.6 * s},${6.5 * s}
          L${-3.6 * s},${-1 * s}
          L${-3.2 * s},${-5 * s}
          L${-2 * s},${-10 * s}
          Z`}
          fill={`url(#deck-${id})`} />

        {/* ── Deck outline (bright edge for visibility) ── */}
        <path d={`
          M${-0.5 * s},${-11 * s}
          L${1.8 * s},${-10.3 * s}
          L${3.2 * s},${-5.5 * s}
          L${3.6 * s},${-1 * s}
          L${3.6 * s},${6.5 * s}
          L${2.2 * s},${9.8 * s}
          L${0},${10.2 * s}
          L${-2.2 * s},${9.8 * s}
          L${-3.6 * s},${6.5 * s}
          L${-3.6 * s},${-1 * s}
          L${-3.2 * s},${-5 * s}
          L${-2 * s},${-10 * s}
          Z`}
          fill="none" stroke="rgba(180,200,220,0.35)" strokeWidth={0.15 * s} />

        {/* ── Angled landing runway (bold yellow — the signature carrier marking) ── */}
        <line x1={-3.2 * s} y1={6 * s} x2={1.8 * s} y2={-8 * s}
          stroke="#E8C840" strokeWidth={0.5 * s} opacity={0.9} />
        {/* Parallel guide lines */}
        <line x1={-2.6 * s} y1={6.2 * s} x2={2.4 * s} y2={-7.8 * s}
          stroke="rgba(255,255,255,0.3)" strokeWidth={0.15 * s} />
        <line x1={-3.6 * s} y1={5.5 * s} x2={1.2 * s} y2={-8.5 * s}
          stroke="rgba(255,255,255,0.3)" strokeWidth={0.15 * s} />

        {/* ── Bow catapults (bright yellow tracks) ── */}
        <line x1={-0.8 * s} y1={-10 * s} x2={-0.8 * s} y2={-3 * s}
          stroke="#E8C840" strokeWidth={0.3 * s} opacity={0.8} />
        <line x1={0.8 * s} y1={-10 * s} x2={0.8 * s} y2={-3 * s}
          stroke="#E8C840" strokeWidth={0.3 * s} opacity={0.8} />
        {/* Waist catapult */}
        <line x1={-3 * s} y1={1 * s} x2={-1 * s} y2={-5.5 * s}
          stroke="#E8C840" strokeWidth={0.22 * s} opacity={0.6} />

        {/* ── Blast deflectors (bright white rectangles) ── */}
        <rect x={-1.2 * s} y={-3.2 * s} width={0.8 * s} height={0.4 * s}
          fill="#B0C0D0" rx={0.05 * s} />
        <rect x={0.4 * s} y={-3.2 * s} width={0.8 * s} height={0.4 * s}
          fill="#B0C0D0" rx={0.05 * s} />

        {/* ── Arresting wires (white dashes at stern) ── */}
        {[4, 5, 6, 7].map((yy) => (
          <line key={`w-${yy}`}
            x1={-2.5 * s} y1={yy * s} x2={1 * s} y2={yy * s}
            stroke="rgba(255,255,255,0.35)" strokeWidth={0.12 * s} />
        ))}

        {/* ── Island / superstructure (starboard — bold block) ── */}
        <rect x={2.4 * s} y={-3 * s} width={2 * s} height={6 * s}
          fill="#3A4858" stroke="rgba(160,180,200,0.5)"
          strokeWidth={0.15 * s} rx={0.2 * s} />
        {/* Bridge windows */}
        <rect x={2.6 * s} y={-2.2 * s} width={1.6 * s} height={0.7 * s}
          fill="#0A1525" stroke="rgba(80,120,180,0.4)"
          strokeWidth={0.08 * s} rx={0.06 * s} />
        <rect x={2.6 * s} y={-1.2 * s} width={1.6 * s} height={0.45 * s}
          fill="#0A1525" stroke="rgba(80,120,180,0.3)"
          strokeWidth={0.06 * s} rx={0.04 * s} />
        {/* Radar mast */}
        <rect x={3 * s} y={-4.8 * s} width={0.7 * s} height={2 * s}
          fill="#4A5A6A" stroke="rgba(140,160,180,0.4)"
          strokeWidth={0.1 * s} rx={0.08 * s} />
        {/* Radar dish */}
        <ellipse cx={3.35 * s} cy={-5 * s} rx={0.7 * s} ry={0.25 * s}
          fill="#6A7A8A" stroke="rgba(200,210,220,0.4)" strokeWidth={0.06 * s} />
        {/* Antenna + red light */}
        <line x1={3.35 * s} y1={-5.3 * s} x2={3.35 * s} y2={-6.2 * s}
          stroke="#8A9AAA" strokeWidth={0.1 * s} />
        <circle cx={3.35 * s} cy={-6.4 * s} r={0.18 * s} fill="#EF4444" opacity={0.9} />
        {/* Funnel */}
        <rect x={2.8 * s} y={1.5 * s} width={1.2 * s} height={1.6 * s}
          fill="#2A3848" stroke="rgba(100,120,140,0.4)"
          strokeWidth={0.1 * s} rx={0.12 * s} />

        {/* ── Aircraft on deck (high contrast — white/light shapes) ── */}
        {[
          { x: -1.2, y: -8, r: 0 },
          { x: 0.6, y: -8.5, r: 5 },
          { x: -0.3, y: -6, r: 0 },
          { x: 1.3, y: -5.5, r: 15 },
          { x: -1.8, y: -3, r: -20 },
          { x: 0.3, y: -1.5, r: 10 },
          { x: -2.4, y: 0.5, r: -30 },
          { x: -0.8, y: 1.5, r: -25 },
          { x: -2.6, y: 3, r: -30 },
          { x: -1, y: 4.5, r: -30 },
          { x: 1.2, y: 7, r: 5 },
          { x: -1.5, y: 8, r: -10 },
          { x: 0, y: 3, r: -15 },
          { x: -1.8, y: 6, r: -25 },
        ].map((jet, ji) => (
          <g key={`j-${ji}`}
            transform={`translate(${jet.x * s},${jet.y * s}) rotate(${jet.r}) scale(${s})`}>
            {/* Shadow */}
            <ellipse cx={0.02} cy={0.02} rx={0.38} ry={0.2}
              fill="rgba(0,0,0,0.25)" />
            {/* Fuselage */}
            <path d="M0,-0.55 C0.1,-0.55 0.14,-0.3 0.14,0 C0.14,0.3 0.1,0.55 0,0.55 C-0.1,0.55 -0.14,0.3 -0.14,0 C-0.14,-0.3 -0.1,-0.55 0,-0.55Z"
              fill="#8899AA" stroke="rgba(200,210,220,0.3)" strokeWidth={0.02} />
            {/* Wings */}
            <path d="M-0.12,-0.05 L-0.48,0.1 L-0.44,0.16 L-0.12,0.06Z"
              fill="#7A8A9A" />
            <path d="M0.12,-0.05 L0.48,0.1 L0.44,0.16 L0.12,0.06Z"
              fill="#7A8A9A" />
            {/* Tail */}
            <path d="M-0.07,0.4 L-0.22,0.52 L-0.18,0.55 L-0.07,0.45Z"
              fill="#7A8A9A" />
            <path d="M0.07,0.4 L0.22,0.52 L0.18,0.55 L0.07,0.45Z"
              fill="#7A8A9A" />
            {/* Cockpit */}
            <ellipse cx={0} cy={-0.38} rx={0.06} ry={0.09}
              fill="#1A2535" />
          </g>
        ))}

        {/* ── Hull number (bow) ── */}
        <text x={0} y={-9 * s} textAnchor="middle"
          fill="rgba(255,255,255,0.3)" fontSize={1.5 * s}
          fontFamily="Arial, sans-serif" fontWeight={800}>
          {id === "ford" ? "78" : "72"}
        </text>
      </g>

      {/* ── US Flag badge ── */}
      <g transform={`translate(0, ${16 * s})`}>
        <circle cx={0.3 * s} cy={0.3 * s} r={5.5 * s} fill="rgba(0,0,0,0.45)" />
        <circle cx={0} cy={0} r={5.5 * s} fill="white" />
        <clipPath id={`flag-${id}`}>
          <circle cx={0} cy={0} r={5.2 * s} />
        </clipPath>
        <g clipPath={`url(#flag-${id})`}>
          {Array.from({ length: 13 }, (_, i) => (
            <rect key={i} x={-5.5 * s} y={(-5.2 + i * 0.8) * s}
              width={11 * s} height={0.8 * s}
              fill={i % 2 === 0 ? "#B22234" : "white"} />
          ))}
          <rect x={-5.5 * s} y={-5.2 * s}
            width={5 * s} height={4.5 * s} fill="#3C3B6E" />
          {[
            [-4.5, -4.2], [-3.5, -4.2], [-2.5, -4.2], [-1.5, -4.2],
            [-4, -3.4], [-3, -3.4], [-2, -3.4],
            [-4.5, -2.6], [-3.5, -2.6], [-2.5, -2.6], [-1.5, -2.6],
            [-4, -1.8], [-3, -1.8], [-2, -1.8],
          ].map(([sx, sy], si) => (
            <circle key={si} cx={sx * s} cy={sy * s} r={0.25 * s}
              fill="white" />
          ))}
        </g>
        <circle cx={0} cy={0} r={5.5 * s} fill="none"
          stroke="white" strokeWidth={0.6 * s} />
      </g>
    </g>
  );
};
