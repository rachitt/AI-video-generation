import { useCurrentFrame } from "remotion";
import React, { useMemo } from "react";

interface RainStormProps {
  cx: number;
  cy: number;
  enterFrame?: number;
  exitFrame?: number;
  floodEnterFrame?: number;
  renderScale?: number;
}

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function smoothStep(t: number): number {
  return t * t * (3 - 2 * t);
}

// Simple seeded PRNG for deterministic random values
function seededRandom(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s * 16807 + 0) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

interface Raindrop {
  x: number;
  length: number;
  opacity: number;
  speed: number;
  staggerDelay: number;
}

export const RainStorm: React.FC<RainStormProps> = ({
  cx,
  cy,
  enterFrame = 1245,
  exitFrame = 1400,
  floodEnterFrame = 1250,
  renderScale = 1,
}) => {
  const frame = useCurrentFrame();
  const rs = renderScale;

  const drops = useMemo<Raindrop[]>(() => {
    const rng = seededRandom(314159);
    const count = 200;
    const spreadX = 400 * rs;
    const result: Raindrop[] = [];

    for (let i = 0; i < count; i++) {
      result.push({
        x: cx + (rng() - 0.5) * spreadX * 2,
        length: (18 + rng() * 14) * rs,
        opacity: 0.4 + rng() * 0.5,
        speed: (4 + rng() * 3) * rs,
        staggerDelay: Math.floor(rng() * 15),
      });
    }
    return result;
  }, [cx, rs]);

  // Overall fade envelope
  const fadeIn = clamp01((frame - enterFrame) / 15);
  const fadeOut = clamp01((exitFrame - frame) / 15);
  const envelope = smoothStep(fadeIn) * smoothStep(fadeOut);

  if (envelope <= 0) return null;

  // ── Compute current water surface Y (mirrors FloodWater logic) ──
  const floodElapsed = frame - floodEnterFrame;
  const floodRiseDuration = 120;
  const floodActive = floodElapsed >= 0;
  const floodRiseProgress = floodActive
    ? smoothStep(clamp01(floodElapsed / floodRiseDuration))
    : 0;
  const floodStartY = cy + 100 * rs;
  const floodEndY = cy - 30 * rs;
  const waterSurfaceY = floodActive
    ? floodStartY + (floodEndY - floodStartY) * floodRiseProgress
    : cy + 200 * rs; // below visible area before flood starts

  // Rain angle: ~12° from vertical
  const angleDeg = 12;
  const angleRad = (angleDeg * Math.PI) / 180;
  const dx = Math.sin(angleRad);
  const dy = Math.cos(angleRad);

  // Rain falls from well above the city down to the water surface
  const rainTopY = cy - 350 * rs;
  const travelHeight = waterSurfaceY - rainTopY;

  return (
    <g opacity={envelope}>
      {drops.map((drop, i) => {
        const elapsed = frame - enterFrame - drop.staggerDelay;
        if (elapsed < 0) return null;

        // Stagger appearance opacity
        const staggerFade = clamp01(elapsed / 5);

        // Continuous falling with wrapping — drops cycle from top to water surface
        const totalTravel = elapsed * drop.speed;
        const yOffset = travelHeight > 0 ? totalTravel % travelHeight : 0;

        const x1 = drop.x + yOffset * dx;
        const y1 = rainTopY + yOffset;
        const x2 = x1 + drop.length * dx;
        const y2 = y1 + drop.length * dy;

        // Clip: don't render drops that are at or below the water surface
        if (y1 >= waterSurfaceY) return null;

        // If the drop tail goes below water, shorten it
        const clippedY2 = Math.min(y2, waterSurfaceY);
        const clippedX2 = y2 > waterSurfaceY
          ? x1 + ((clippedY2 - y1) / dy) * dx
          : x2;

        // Splash effect: when drop is near the water surface, show a tiny splash
        const distToSurface = waterSurfaceY - y2;
        const nearSurface = floodActive && distToSurface >= 0 && distToSurface < 8 * rs;

        return (
          <g key={i}>
            <line
              x1={x1}
              y1={y1}
              x2={clippedX2}
              y2={clippedY2}
              stroke={`rgba(100, 180, 255, ${drop.opacity * staggerFade})`}
              strokeWidth={2 * rs}
              strokeLinecap="round"
            />
            {nearSurface && (
              <>
                {/* Small splash ring at water surface */}
                <circle
                  cx={clippedX2}
                  cy={waterSurfaceY}
                  r={3 * rs}
                  fill="none"
                  stroke={`rgba(140, 200, 255, ${0.4 * staggerFade})`}
                  strokeWidth={1 * rs}
                />
                {/* Tiny upward splash dot */}
                <circle
                  cx={clippedX2}
                  cy={waterSurfaceY - 2 * rs}
                  r={1 * rs}
                  fill={`rgba(160, 210, 255, ${0.35 * staggerFade})`}
                />
              </>
            )}
          </g>
        );
      })}
    </g>
  );
};
