import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { geoMercator } from "d3-geo";
import type { FeatureCollection, Geometry } from "geojson";
import { GlowBackground } from "./components/GlowBackground";
import { WorldMap } from "./components/WorldMap";
import { CityNode } from "./components/CityNode";
import { StatCounter } from "./components/StatCounter";
import { Hurricane } from "./components/Hurricane";
import { HurricaneChart } from "./components/HurricaneChart";
import { TypographyOverlay } from "./components/TypographyOverlay";
import { SeismicWaves } from "./components/SeismicWaves";
import { FaultLine } from "./components/FaultLine";
import { RainStorm } from "./components/RainStorm";
import { FloodWater } from "./components/FloodWater";
import { DIMENSIONS, TIMING, CITIES, US_CENTER, PHOENIX_CENTER, MIAMI_CENTER, SF_CENTER, NO_CENTER } from "./lib/designTokens";
import worldDataRaw from "../data/world.json";
import statesDataRaw from "../data/us-states.json";

const worldData = worldDataRaw as unknown as FeatureCollection<
  Geometry,
  { name: string }
>;

const statesData = statesDataRaw as unknown as FeatureCollection;

const projection = geoMercator().fitSize(
  [DIMENSIONS.width, DIMENSIONS.height],
  worldData
);

// ── Project city positions ──
const phoenixPos = projection([CITIES.phoenix.lng, CITIES.phoenix.lat]) || [0, 0];
const miamiPos = projection([CITIES.miami.lng, CITIES.miami.lat]) || [0, 0];
const sfPos = projection([CITIES.sanFrancisco.lng, CITIES.sanFrancisco.lat]) || [0, 0];
const noPos = projection([CITIES.newOrleans.lng, CITIES.newOrleans.lat]) || [0, 0];
const usCenterPos = projection([US_CENTER.lng, US_CENTER.lat]) || [0, 0];
const phoenixCenterPos = projection([PHOENIX_CENTER.lng, PHOENIX_CENTER.lat]) || [0, 0];
const miamiCenterPos = projection([MIAMI_CENTER.lng, MIAMI_CENTER.lat]) || [0, 0];
const sfCenterPos = projection([SF_CENTER.lng, SF_CENTER.lat]) || [0, 0];
const noCenterPos = projection([NO_CENTER.lng, NO_CENTER.lat]) || [0, 0];

const CX = DIMENSIONS.width / 2;
const CY = DIMENSIONS.height / 2;

// ── Hermite smoothstep: zero velocity at t=0 and t=1 ──
function smoothStep(t: number): number {
  return t * t * (3 - 2 * t);
}

function smooth(frame: number, frames: number[], values: number[]): number {
  if (frame <= frames[0]) return values[0];
  if (frame >= frames[frames.length - 1]) return values[values.length - 1];
  for (let i = 0; i < frames.length - 1; i++) {
    if (frame <= frames[i + 1]) {
      const t = (frame - frames[i]) / (frames[i + 1] - frames[i]);
      return values[i] + (values[i + 1] - values[i]) * smoothStep(t);
    }
  }
  return values[values.length - 1];
}

export const MapAnimation: React.FC = () => {
  const frame = useCurrentFrame();

  // ── Scale: continuous curve across both scenes ──
  //
  // Scene 1 mini-scenes:
  //   0-45:   intro, global view (1x)
  //   60-120: zoom to US overview (4.5x)
  //   120-300: hold on US, city nodes appear
  //
  // Scene 2 mini-scenes:
  //   310-340: zoom to Phoenix tight (10x)
  //   340-500: slow pull back to 7x (reveals Arizona context)
  //   500-600: hold at 7x
  //
  const scale = smooth(
    frame,
    [
      0,
      TIMING.zoomStart,     // 60
      TIMING.zoomEnd,       // 120
      TIMING.outroEnd,      // 300
      302,                  // settle at 1x during full black
      TIMING.s2ZoomStart,   // 310
      TIMING.s2ZoomEnd,     // 340
      500,                  // slow reveal
      TIMING.s3TransitionStart, // 580 — hold Scene 2 zoom
      602,                  // settle at 1x during full black
      TIMING.s3ZoomStart,   // 610
      TIMING.s3ZoomEnd,     // 640 — zoom tight on Miami
      800,                  // slow pullback
      TIMING.s3OutroEnd,    // 900
      902,                  // settle at 1x during full black
      TIMING.s4ZoomStart,   // 910
      TIMING.s4ZoomEnd,     // 940 — zoom tight on SF
      1100,                 // slow pullback
      TIMING.s4OutroEnd,    // 1200
      1202,                 // settle at 1x during full black
      TIMING.s5ZoomStart,   // 1210
      TIMING.s5ZoomEnd,     // 1240 — zoom tight on NO
      1400,                 // slow pullback
      TIMING.s5OutroEnd,    // 1500
    ],
    [1, 1, 4.5, 4.5, 1, 1, 10, 7, 7, 1, 1, 10, 7, 7, 1, 1, 10, 7, 7, 1, 1, 10, 7, 7]
  );

  // ── Camera focus X ──
  const focusX = smooth(
    frame,
    [
      0,
      TIMING.zoomStart,     // 60
      TIMING.zoomEnd,       // 120
      TIMING.outroEnd,      // 300
      302,                  // settle at CX
      TIMING.s2ZoomStart,   // 310
      TIMING.s2ZoomEnd,     // 340
      TIMING.s3TransitionStart, // 580
      602,                  // settle at CX
      TIMING.s3ZoomStart,   // 610
      TIMING.s3ZoomEnd,     // 640
      TIMING.s3OutroEnd,    // 900
      902,                  // settle at CX
      TIMING.s4ZoomStart,   // 910
      TIMING.s4ZoomEnd,     // 940
      TIMING.s4OutroEnd,    // 1200
      1202,                 // settle at CX
      TIMING.s5ZoomStart,   // 1210
      TIMING.s5ZoomEnd,     // 1240
      TIMING.s5OutroEnd,    // 1500
    ],
    [
      CX, CX,
      usCenterPos[0], usCenterPos[0],
      CX, CX,
      phoenixCenterPos[0], phoenixCenterPos[0],
      CX, CX,
      miamiCenterPos[0], miamiCenterPos[0],
      CX, CX,
      sfCenterPos[0], sfCenterPos[0],
      CX, CX,
      noCenterPos[0], noCenterPos[0],
    ]
  );

  // ── Camera focus Y ──
  const focusY = smooth(
    frame,
    [
      0,
      TIMING.zoomStart,     // 60
      TIMING.zoomEnd,       // 120
      TIMING.outroEnd,      // 300
      302,                  // settle at CY
      TIMING.s2ZoomStart,   // 310
      TIMING.s2ZoomEnd,     // 340
      TIMING.s3TransitionStart, // 580
      602,                  // settle at CY
      TIMING.s3ZoomStart,   // 610
      TIMING.s3ZoomEnd,     // 640
      TIMING.s3OutroEnd,    // 900
      902,                  // settle at CY
      TIMING.s4ZoomStart,   // 910
      TIMING.s4ZoomEnd,     // 940
      TIMING.s4OutroEnd,    // 1200
      1202,                 // settle at CY
      TIMING.s5ZoomStart,   // 1210
      TIMING.s5ZoomEnd,     // 1240
      TIMING.s5OutroEnd,    // 1500
    ],
    [
      CY, CY,
      usCenterPos[1], usCenterPos[1],
      CY, CY,
      phoenixCenterPos[1], phoenixCenterPos[1],
      CY, CY,
      miamiCenterPos[1], miamiCenterPos[1],
      CY, CY,
      sfCenterPos[1], sfCenterPos[1],
      CY, CY,
      noCenterPos[1], noCenterPos[1],
    ]
  );

  // ── Scene transition: s1 → s2 black overlay ──
  // Pattern: 10 frames fade-in, 15 frames full-black, 5 frames fade-out
  const s1s2TransitionOpacity = smooth(
    frame,
    [
      TIMING.s2TransitionStart,      // 280
      TIMING.s2TransitionStart + 10, // 290
      TIMING.s2TransitionEnd - 5,    // 305
      TIMING.s2TransitionEnd,        // 310
    ],
    [0, 1, 1, 0]
  );

  // Scene 1 elements fade out during transition
  const scene1Opacity = smooth(
    frame,
    [TIMING.s2TransitionStart, TIMING.s2TransitionStart + 15],
    [1, 0]
  );

  // ── Scene transition: s2 → s3 black overlay ──
  const s2s3TransitionOpacity = smooth(
    frame,
    [
      TIMING.s3TransitionStart,      // 580
      TIMING.s3TransitionStart + 10, // 590
      TIMING.s3TransitionEnd - 5,    // 605
      TIMING.s3TransitionEnd,        // 610
    ],
    [0, 1, 1, 0]
  );

  // Scene 2 elements fade out during s2→s3 transition
  const scene2Opacity = smooth(
    frame,
    [TIMING.s3TransitionStart, TIMING.s3TransitionStart + 15],
    [1, 0]
  );

  // ── Scene transition: s3 → s4 black overlay ──
  const s3s4TransitionOpacity = smooth(
    frame,
    [
      TIMING.s4TransitionStart,      // 880
      TIMING.s4TransitionStart + 10, // 890
      TIMING.s4TransitionEnd - 5,    // 905
      TIMING.s4TransitionEnd,        // 910
    ],
    [0, 1, 1, 0]
  );

  // Scene 3 elements fade out during s3→s4 transition
  const scene3Opacity = smooth(
    frame,
    [TIMING.s4TransitionStart, TIMING.s4TransitionStart + 15],
    [1, 0]
  );

  // ── Scene transition: s4 → s5 black overlay ──
  const s4s5TransitionOpacity = smooth(
    frame,
    [
      TIMING.s5TransitionStart,      // 1180
      TIMING.s5TransitionStart + 10, // 1190
      TIMING.s5TransitionEnd - 5,    // 1205
      TIMING.s5TransitionEnd,        // 1210
    ],
    [0, 1, 1, 0]
  );

  // Scene 4 elements fade out during s4→s5 transition
  const scene4Opacity = smooth(
    frame,
    [TIMING.s5TransitionStart, TIMING.s5TransitionStart + 15],
    [1, 0]
  );

  const isScene3 = frame >= TIMING.s3TransitionEnd;
  const isScene4 = frame >= TIMING.s4TransitionEnd;
  const isScene5 = frame >= TIMING.s5TransitionEnd;

  // ── SVG viewBox camera ──
  const vbW = DIMENSIONS.width / scale;
  const vbH = DIMENSIONS.height / scale;
  const vbX = focusX - vbW / 2;
  const vbY = focusY - vbH / 2;
  const cameraViewBox = `${vbX} ${vbY} ${vbW} ${vbH}`;

  // Dynamic render scale — inversely proportional to camera zoom
  const renderScale = Math.min(1, 4.5 / scale);

  // Scene active flag
  const isScene2 = frame >= TIMING.s2TransitionEnd;

  // ── Helper: SVG-coord → screen-pixel mapping ──
  const toScreen = (svgX: number, svgY: number) => ({
    x: ((svgX - vbX) / vbW) * DIMENSIONS.width,
    y: ((svgY - vbY) / vbH) * DIMENSIONS.height,
  });

  // ── Helper: render a city label as HTML (immune to SVG re-rasterization) ──
  const CityLabelHTML = ({
    cityX,
    cityY,
    label,
    labelSide,
    rs,
    nodeStart,
    delay = 0,
    sceneOpacity,
  }: {
    cityX: number;
    cityY: number;
    label: string;
    labelSide: "above" | "below" | "left" | "right";
    rs: number;
    nodeStart: number;
    delay?: number;
    sceneOpacity: number;
  }) => {
    const appearStart = nodeStart + delay;
    const labelOpacity = interpolate(frame, [appearStart, appearStart + 15], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });

    const pos = toScreen(cityX, cityY);
    // Convert SVG-unit offsets to screen pixels: multiply by (screenWidth / vbW) = scale
    const pxPerUnit = DIMENSIONS.width / vbW;

    let dx = 0;
    let dy = -40 * rs * pxPerUnit;
    let textAlign: React.CSSProperties["textAlign"] = "center";
    let translate = "translate(-50%, -50%)";

    if (labelSide === "below") {
      dy = 70 * rs * pxPerUnit;
    } else if (labelSide === "right") {
      dx = 60 * rs * pxPerUnit;
      dy = 8 * rs * pxPerUnit;
      textAlign = "left";
      translate = "translate(0, -50%)";
    } else if (labelSide === "left") {
      dx = -60 * rs * pxPerUnit;
      dy = 8 * rs * pxPerUnit;
      textAlign = "right";
      translate = "translate(-100%, -50%)";
    }

    return (
      <div
        style={{
          position: "absolute",
          left: pos.x + dx,
          top: pos.y + dy,
          transform: translate,
          color: "white",
          fontSize: 28 * rs * pxPerUnit,
          fontFamily: "Inter, system-ui, sans-serif",
          fontWeight: 600,
          opacity: labelOpacity * sceneOpacity,
          whiteSpace: "nowrap",
          pointerEvents: "none",
          textAlign,
        }}
      >
        {label}
      </div>
    );
  };

  return (
    <AbsoluteFill>
      <GlowBackground />

      <div
        style={{
          position: "absolute",
          width: DIMENSIONS.width,
          height: DIMENSIONS.height,
        }}
      >
        <WorldMap
          worldData={worldData}
          statesData={statesData}
          cameraViewBox={cameraViewBox}
        />

        {/* Scene 1: US overview with 4 city markers */}
        <svg
          width={DIMENSIONS.width}
          height={DIMENSIONS.height}
          viewBox={cameraViewBox}
          style={{ position: "absolute", top: 0, left: 0 }}
          opacity={scene1Opacity}
        >
          <CityNode
            x={phoenixPos[0]}
            y={phoenixPos[1]}
            label={CITIES.phoenix.label}
            delay={0}
            nodesStart={TIMING.nodesStart}
            outroEnd={TIMING.outroEnd}
            labelSide="below"
          />
          <CityNode
            x={miamiPos[0]}
            y={miamiPos[1]}
            label={CITIES.miami.label}
            delay={10}
            nodesStart={TIMING.nodesStart}
            outroEnd={TIMING.outroEnd}
            labelSide="right"
          />
          <CityNode
            x={sfPos[0]}
            y={sfPos[1]}
            label={CITIES.sanFrancisco.label}
            delay={20}
            nodesStart={TIMING.nodesStart}
            outroEnd={TIMING.outroEnd}
            labelSide="left"
          />
          <CityNode
            x={noPos[0]}
            y={noPos[1]}
            label={CITIES.newOrleans.label}
            delay={30}
            nodesStart={TIMING.nodesStart}
            outroEnd={TIMING.outroEnd}
            labelSide="above"
          />
        </svg>

        {/* Scene 2: Phoenix, Arizona — tight zoom */}
        {isScene2 && (
          <svg
            width={DIMENSIONS.width}
            height={DIMENSIONS.height}
            viewBox={cameraViewBox}
            style={{ position: "absolute", top: 0, left: 0 }}
            opacity={scene2Opacity}
          >
            <CityNode
              x={phoenixPos[0]}
              y={phoenixPos[1]}
              label={CITIES.phoenix.label}
              delay={0}
              nodesStart={TIMING.s2NodeStart}
              outroEnd={TIMING.s2OutroEnd}
              renderScale={renderScale}
              labelSide="right"
              hideLabel
            />
            <StatCounter
              x={phoenixPos[0]}
              y={phoenixPos[1] + 80 * renderScale}
              value={122}
              unit="°F"
              label="Record High"
              countStart={TIMING.s2NodeStart + 20}
              countEnd={TIMING.s2NodeStart + 60}
              accentColor="#EF4444"
              renderScale={renderScale}
            />
          </svg>
        )}
        {isScene2 && (
          <CityLabelHTML
            cityX={phoenixPos[0]} cityY={phoenixPos[1]}
            label={CITIES.phoenix.label} labelSide="right"
            rs={renderScale} nodeStart={TIMING.s2NodeStart}
            sceneOpacity={scene2Opacity}
          />
        )}

        {/* Scene 3: Miami, Florida — tight zoom */}
        {isScene3 && (
          <svg
            width={DIMENSIONS.width}
            height={DIMENSIONS.height}
            viewBox={cameraViewBox}
            style={{ position: "absolute", top: 0, left: 0 }}
            opacity={scene3Opacity}
          >
            <Hurricane
              cx={miamiPos[0]}
              cy={miamiPos[1]}
              enterFrame={650}
              exitFrame={780}
              renderScale={renderScale}
            />
            <CityNode
              x={miamiPos[0]}
              y={miamiPos[1]}
              label={CITIES.miami.label}
              delay={0}
              nodesStart={TIMING.s3NodeStart}
              outroEnd={TIMING.s3OutroEnd}
              renderScale={renderScale}
              labelSide="right"
              hideLabel
            />
            <HurricaneChart
              cx={miamiCenterPos[0]}
              cy={miamiCenterPos[1]}
              enterFrame={790}
              outroEnd={TIMING.s3OutroEnd}
              renderScale={renderScale}
            />
          </svg>
        )}
        {isScene3 && (
          <CityLabelHTML
            cityX={miamiPos[0]} cityY={miamiPos[1]}
            label={CITIES.miami.label} labelSide="right"
            rs={renderScale} nodeStart={TIMING.s3NodeStart}
            sceneOpacity={scene3Opacity}
          />
        )}

        {/* Scene 4: San Francisco — tight zoom */}
        {isScene4 && (
          <svg
            width={DIMENSIONS.width}
            height={DIMENSIONS.height}
            viewBox={cameraViewBox}
            style={{ position: "absolute", top: 0, left: 0 }}
            opacity={scene4Opacity}
          >
            <SeismicWaves
              cx={sfPos[0]}
              cy={sfPos[1]}
              enterFrame={950}
              exitFrame={1100}
              renderScale={renderScale}
            />
            <FaultLine
              cx={sfPos[0]}
              cy={sfPos[1]}
              enterFrame={1100}
              renderScale={renderScale}
            />
            <CityNode
              x={sfPos[0]}
              y={sfPos[1]}
              label={CITIES.sanFrancisco.label}
              delay={0}
              nodesStart={TIMING.s4NodeStart}
              outroEnd={TIMING.s4OutroEnd}
              renderScale={renderScale}
              labelSide="right"
              hideLabel
            />
          </svg>
        )}
        {isScene4 && (
          <CityLabelHTML
            cityX={sfPos[0]} cityY={sfPos[1]}
            label={CITIES.sanFrancisco.label} labelSide="right"
            rs={renderScale} nodeStart={TIMING.s4NodeStart}
            sceneOpacity={scene4Opacity}
          />
        )}

        {/* Scene 5: New Orleans — tight zoom */}
        {isScene5 && (
          <svg
            width={DIMENSIONS.width}
            height={DIMENSIONS.height}
            viewBox={cameraViewBox}
            style={{ position: "absolute", top: 0, left: 0 }}
          >
            <FloodWater
              cx={noPos[0]}
              cy={noPos[1]}
              enterFrame={1250}
              renderScale={renderScale}
            />
            <RainStorm
              cx={noPos[0]}
              cy={noPos[1]}
              enterFrame={1245}
              exitFrame={1400}
              floodEnterFrame={1250}
              renderScale={renderScale}
            />
            <CityNode
              x={noPos[0]}
              y={noPos[1]}
              label="New Orleans"
              nodesStart={TIMING.s5NodeStart}
              outroEnd={TIMING.s5OutroEnd}
              renderScale={renderScale}
              labelSide="right"
              hideLabel
            />
          </svg>
        )}
        {isScene5 && (
          <CityLabelHTML
            cityX={noPos[0]} cityY={noPos[1]}
            label="New Orleans" labelSide="right"
            rs={renderScale} nodeStart={TIMING.s5NodeStart}
            sceneOpacity={1}
          />
        )}
      </div>

      <TypographyOverlay />

      {/* Scene transition: s1 → s2 black overlay */}
      {s1s2TransitionOpacity > 0 && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: "#000",
            opacity: s1s2TransitionOpacity,
            pointerEvents: "none",
          }}
        />
      )}

      {/* Scene transition: s2 → s3 black overlay */}
      {s2s3TransitionOpacity > 0 && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: "#000",
            opacity: s2s3TransitionOpacity,
            pointerEvents: "none",
          }}
        />
      )}

      {/* Scene transition: s3 → s4 black overlay */}
      {s3s4TransitionOpacity > 0 && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: "#000",
            opacity: s3s4TransitionOpacity,
            pointerEvents: "none",
          }}
        />
      )}

      {/* Scene transition: s4 → s5 black overlay */}
      {s4s5TransitionOpacity > 0 && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: "#000",
            opacity: s4s5TransitionOpacity,
            pointerEvents: "none",
          }}
        />
      )}
    </AbsoluteFill>
  );
};
