import { useCurrentFrame } from "remotion";
import { DIMENSIONS, TIMING } from "../lib/designTokens";

// Animated ocean surface rendered as an SVG filter layer.
// Uses feTurbulence for procedural noise, shifted per-frame
// to create drifting wave movement across all water areas.
// Renders behind land so only ocean regions show through.

export const OceanWater: React.FC = () => {
  const frame = useCurrentFrame();

  // Fade the ocean in during intro
  const opacity = Math.min(1, frame / TIMING.introEnd);

  // Scroll offsets — slow drift gives the feeling of moving water
  const dxSlow = -frame * 0.4;
  const dySlow = frame * 0.25;
  const dxFast = -frame * 0.7;
  const dyFast = frame * 0.15;

  return (
    <svg
      width={DIMENSIONS.width}
      height={DIMENSIONS.height}
      viewBox={`0 0 ${DIMENSIONS.width} ${DIMENSIONS.height}`}
      style={{ position: "absolute", top: 0, left: 0 }}
      opacity={opacity}
    >
      <defs>
        {/* Layer 1: large slow-moving swells */}
        <filter
          id="ocean-layer1"
          x="-50%"
          y="-50%"
          width="200%"
          height="200%"
          colorInterpolationFilters="sRGB"
        >
          <feTurbulence
            type="turbulence"
            baseFrequency="0.008 0.016"
            numOctaves={4}
            seed={1}
            result="noise1"
          />
          <feOffset in="noise1" dx={dxSlow} dy={dySlow} result="shifted1" />
          <feColorMatrix
            in="shifted1"
            type="matrix"
            values="0 0 0 0 0.06
                    0 0 0 0 0.18
                    0 0 0 0 0.38
                    0 0 0 0.35 0"
            result="blue1"
          />
        </filter>

        {/* Layer 2: smaller faster ripples */}
        <filter
          id="ocean-layer2"
          x="-50%"
          y="-50%"
          width="200%"
          height="200%"
          colorInterpolationFilters="sRGB"
        >
          <feTurbulence
            type="turbulence"
            baseFrequency="0.02 0.035"
            numOctaves={3}
            seed={7}
            result="noise2"
          />
          <feOffset in="noise2" dx={dxFast} dy={dyFast} result="shifted2" />
          <feColorMatrix
            in="shifted2"
            type="matrix"
            values="0 0 0 0 0.1
                    0 0 0 0 0.25
                    0 0 0 0 0.5
                    0 0 0 0.2 0"
            result="blue2"
          />
        </filter>

        {/* Layer 3: fine foam / white-cap highlights */}
        <filter
          id="ocean-layer3"
          x="-50%"
          y="-50%"
          width="200%"
          height="200%"
          colorInterpolationFilters="sRGB"
        >
          <feTurbulence
            type="turbulence"
            baseFrequency="0.04 0.06"
            numOctaves={2}
            seed={19}
            result="noise3"
          />
          <feOffset
            in="noise3"
            dx={-frame * 0.55}
            dy={frame * 0.2}
            result="shifted3"
          />
          <feColorMatrix
            in="shifted3"
            type="matrix"
            values="0 0 0 0 0.35
                    0 0 0 0 0.5
                    0 0 0 0 0.65
                    0 0 0 0.08 0"
            result="foam"
          />
        </filter>
      </defs>

      {/* Dark ocean base */}
      <rect
        width={DIMENSIONS.width}
        height={DIMENSIONS.height}
        fill="#0B1A2E"
      />

      {/* Stacked wave layers */}
      <rect
        width={DIMENSIONS.width}
        height={DIMENSIONS.height}
        filter="url(#ocean-layer1)"
        fill="transparent"
      />
      <rect
        width={DIMENSIONS.width}
        height={DIMENSIONS.height}
        filter="url(#ocean-layer2)"
        fill="transparent"
      />
      <rect
        width={DIMENSIONS.width}
        height={DIMENSIONS.height}
        filter="url(#ocean-layer3)"
        fill="transparent"
      />
    </svg>
  );
};
