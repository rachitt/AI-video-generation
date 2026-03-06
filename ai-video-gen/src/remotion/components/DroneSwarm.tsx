import { useCurrentFrame } from "remotion";

interface DronePath {
  startX: number;
  startY: number;
  endX: number;
  endY: number;
}

interface DroneSwarmProps {
  drones: DronePath[];
  enterFrame: number;
  exitFrame: number;
  renderScale?: number;
  color?: string;
  colorLight?: string;
}

function smoothStep(t: number): number {
  return t * t * (3 - 2 * t);
}

// Quadcopter drone rendered at origin, facing right (+X).
// s = uniform scale factor
const Quadcopter: React.FC<{
  x: number;
  y: number;
  angle: number;
  s: number;
  spin: number;
  opacity: number;
  color?: string;
  colorLight?: string;
}> = ({ x, y, angle, s, spin, opacity, color = "#60A5FA", colorLight = "#93C5FD" }) => {
  const armLen = 8 * s;
  const rotorR = 4.5 * s;
  const bodyW = 5 * s;
  const bodyH = 7 * s;
  const armW = 1 * s;

  // 4 rotor positions at 45° offsets
  const rotors = [
    { ax: 1, ay: -1 },
    { ax: 1, ay: 1 },
    { ax: -1, ay: -1 },
    { ax: -1, ay: 1 },
  ];

  const deg = (angle * 180) / Math.PI;

  return (
    <g
      transform={`translate(${x}, ${y}) rotate(${deg})`}
      opacity={opacity}
    >
      {/* Arms */}
      {rotors.map((r, i) => (
        <line
          key={`arm-${i}`}
          x1={0}
          y1={0}
          x2={r.ax * armLen}
          y2={r.ay * armLen}
          stroke={color}
          strokeWidth={armW}
          strokeLinecap="round"
        />
      ))}

      {/* Central body */}
      <rect
        x={-bodyW / 2}
        y={-bodyH / 2}
        width={bodyW}
        height={bodyH}
        rx={0.6 * s}
        fill={color}
        stroke="#93C5FD"
        strokeWidth={0.35 * s}
      />

      {/* Rotors — spinning circles with blade lines */}
      {rotors.map((r, i) => {
        const rx = r.ax * armLen;
        const ry = r.ay * armLen;
        const bladeAngle = spin + i * 45;
        return (
          <g key={`rotor-${i}`} transform={`translate(${rx}, ${ry})`}>
            {/* Rotor disc */}
            <circle
              r={rotorR}
              fill={`${color}33`}
              stroke={color}
              strokeWidth={0.2 * s}
            />
            {/* Spinning blades — 2 lines */}
            <line
              x1={-rotorR * 0.85 * Math.cos((bladeAngle * Math.PI) / 180)}
              y1={-rotorR * 0.85 * Math.sin((bladeAngle * Math.PI) / 180)}
              x2={rotorR * 0.85 * Math.cos((bladeAngle * Math.PI) / 180)}
              y2={rotorR * 0.85 * Math.sin((bladeAngle * Math.PI) / 180)}
              stroke={colorLight}
              strokeWidth={0.4 * s}
              strokeLinecap="round"
            />
            <line
              x1={-rotorR * 0.85 * Math.cos(((bladeAngle + 90) * Math.PI) / 180)}
              y1={-rotorR * 0.85 * Math.sin(((bladeAngle + 90) * Math.PI) / 180)}
              x2={rotorR * 0.85 * Math.cos(((bladeAngle + 90) * Math.PI) / 180)}
              y2={rotorR * 0.85 * Math.sin(((bladeAngle + 90) * Math.PI) / 180)}
              stroke={colorLight}
              strokeWidth={0.4 * s}
              strokeLinecap="round"
            />
            {/* Hub */}
            <circle r={0.5 * s} fill={color} />
          </g>
        );
      })}

      {/* Center beacon */}
      <circle r={0.4 * s} fill={colorLight} />
    </g>
  );
};

export const DroneSwarm: React.FC<DroneSwarmProps> = ({
  drones,
  enterFrame,
  exitFrame,
  renderScale = 1,
  color = "#60A5FA",
  colorLight = "#93C5FD",
}) => {
  const frame = useCurrentFrame();

  if (frame < enterFrame || frame > exitFrame + 20) return null;

  const duration = exitFrame - enterFrame;
  const fadeOut = frame > exitFrame ? Math.max(0, 1 - (frame - exitFrame) / 20) : 1;

  return (
    <g>
      {drones.map((d, i) => {
        const droneEnter = enterFrame;
        const elapsed = frame - droneEnter;
        if (elapsed < 0) return null;

        const rawT = Math.min(1, elapsed / duration);
        const t = smoothStep(rawT);

        const x = d.startX + (d.endX - d.startX) * t;
        const y = d.startY + (d.endY - d.startY) * t;
        const angle = Math.atan2(d.endY - d.startY, d.endX - d.startX);

        const fadeIn = Math.min(1, elapsed / 10);
        // Rotor spin speed
        const spin = elapsed * 12 + i * 90;

        return (
          <Quadcopter
            key={i}
            x={x}
            y={y}
            angle={angle}
            s={renderScale}
            spin={spin}
            opacity={fadeIn * fadeOut}
            color={color}
            colorLight={colorLight}
          />
        );
      })}
    </g>
  );
};
