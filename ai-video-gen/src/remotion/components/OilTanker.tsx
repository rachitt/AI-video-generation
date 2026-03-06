import React from "react";

interface OilTankerProps {
  x: number;
  y: number;
  scale: number;
  rotation?: number;
  opacity?: number;
}

export const OilTanker: React.FC<OilTankerProps> = ({
  x, y, scale, rotation = 0, opacity = 1,
}) => {
  const s = 12 / scale;

  return (
    <g opacity={opacity} transform={`translate(${x},${y})`}>
      <g transform={`rotate(${rotation})`}>
        {/* Water shadow */}
        <ellipse cx={0} cy={0.5 * s} rx={3.5 * s} ry={9 * s}
          fill="rgba(10,20,35,0.4)" />

        {/* Hull */}
        <path d={`
          M${0},${-10 * s}
          L${2.5 * s},${-8.5 * s}
          L${3 * s},${-4 * s}
          L${3 * s},${6 * s}
          L${2 * s},${8.5 * s}
          L${0},${9 * s}
          L${-2 * s},${8.5 * s}
          L${-3 * s},${6 * s}
          L${-3 * s},${-4 * s}
          L${-2.5 * s},${-8.5 * s}
          Z`}
          fill="#5A8ABF" stroke="rgba(180,210,240,0.7)"
          strokeWidth={0.2 * s} strokeLinejoin="round" />

        {/* Deck */}
        <path d={`
          M${0},${-9.5 * s}
          L${2.2 * s},${-8 * s}
          L${2.7 * s},${-3.5 * s}
          L${2.7 * s},${5.5 * s}
          L${1.8 * s},${8 * s}
          L${0},${8.5 * s}
          L${-1.8 * s},${8 * s}
          L${-2.7 * s},${5.5 * s}
          L${-2.7 * s},${-3.5 * s}
          L${-2.2 * s},${-8 * s}
          Z`}
          fill="#6A9AD0" />

        {/* Cargo tanks (5 pairs of cylindrical tanks) */}
        {[-6, -3, 0, 3, 6].map((ty, i) => (
          <g key={`tank-${i}`}>
            <rect x={-2.2 * s} y={(ty - 1) * s} width={2 * s} height={1.8 * s}
              fill="#8ABAE0" rx={0.3 * s}
              stroke="rgba(180,220,255,0.5)" strokeWidth={0.08 * s} />
            <rect x={0.2 * s} y={(ty - 1) * s} width={2 * s} height={1.8 * s}
              fill="#8ABAE0" rx={0.3 * s}
              stroke="rgba(180,220,255,0.5)" strokeWidth={0.08 * s} />
            {/* Tank highlights */}
            <line x1={-1.8 * s} y1={(ty - 0.1) * s} x2={-0.6 * s} y2={(ty - 0.1) * s}
              stroke="rgba(200,230,255,0.5)" strokeWidth={0.1 * s} />
            <line x1={0.6 * s} y1={(ty - 0.1) * s} x2={1.8 * s} y2={(ty - 0.1) * s}
              stroke="rgba(200,230,255,0.5)" strokeWidth={0.1 * s} />
          </g>
        ))}

        {/* Center pipeline running bow to stern */}
        <line x1={0} y1={-7 * s} x2={0} y2={7 * s}
          stroke="#A0C4E8" strokeWidth={0.3 * s} />
        {/* Pipeline connectors */}
        {[-6, -3, 0, 3, 6].map((ty, i) => (
          <line key={`pipe-${i}`}
            x1={-2 * s} y1={ty * s} x2={2 * s} y2={ty * s}
            stroke="#A0C4E8" strokeWidth={0.15 * s} />
        ))}

        {/* Bridge / superstructure (stern) */}
        <rect x={-1.5 * s} y={7 * s} width={3 * s} height={2.5 * s}
          fill="#4A7AAE" stroke="rgba(180,210,240,0.6)"
          strokeWidth={0.12 * s} rx={0.15 * s} />
        {/* Bridge windows */}
        <rect x={-1.2 * s} y={7.3 * s} width={2.4 * s} height={0.5 * s}
          fill="#1A3050" stroke="rgba(100,160,220,0.4)"
          strokeWidth={0.06 * s} rx={0.05 * s} />
        {/* Funnel */}
        <rect x={0.5 * s} y={6 * s} width={0.8 * s} height={1.2 * s}
          fill="#3A6A9E" stroke="rgba(140,190,230,0.5)"
          strokeWidth={0.08 * s} rx={0.1 * s} />
        {/* Funnel stripe (company marking) */}
        <rect x={0.55 * s} y={6.3 * s} width={0.7 * s} height={0.3 * s}
          fill="#FBBF24" opacity={0.9} />

        {/* Radar mast */}
        <line x1={0} y1={7.2 * s} x2={0} y2={5.5 * s}
          stroke="#8AB0D0" strokeWidth={0.08 * s} />
        <circle cx={0} cy={5.3 * s} r={0.12 * s} fill="#EF4444" opacity={0.9} />

        {/* Bow marking */}
        <line x1={-1 * s} y1={-8.5 * s} x2={1 * s} y2={-8.5 * s}
          stroke="rgba(255,255,255,0.4)" strokeWidth={0.1 * s} />

        {/* Waterline */}
        <path d={`
          M${-3 * s},${0}
          L${-3 * s},${6 * s}
          L${-2 * s},${8.5 * s}
          L${0},${9 * s}
          L${2 * s},${8.5 * s}
          L${3 * s},${6 * s}
          L${3 * s},${0}
          Z`}
          fill="none" stroke="#EF4444" strokeWidth={0.2 * s} opacity={0.5} />
      </g>
    </g>
  );
};
