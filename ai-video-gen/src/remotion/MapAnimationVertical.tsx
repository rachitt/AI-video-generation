import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { geoMercator } from "d3-geo";
import type { FeatureCollection, Geometry } from "geojson";
import { GlowBackgroundVertical } from "./components/GlowBackgroundVertical";
import { WorldMap } from "./components/WorldMap";
import { CityNode } from "./components/CityNode";
import { StatCounter } from "./components/StatCounter";
import { Hurricane } from "./components/Hurricane";
import { HurricaneChart } from "./components/HurricaneChart";
import { TypographyOverlayVertical } from "./components/TypographyOverlayVertical";
import { SeismicWaves } from "./components/SeismicWaves";
import { FaultLine } from "./components/FaultLine";
import { RainStorm } from "./components/RainStorm";
import { FloodWater } from "./components/FloodWater";
import { TIMING, CITIES, US_CENTER, PHOENIX_CENTER, MIAMI_CENTER, SF_CENTER, NO_CENTER } from "./lib/designTokens";
import worldDataRaw from "../data/world.json";
import statesDataRaw from "../data/us-states.json";

const DIMS = { width: 1080, height: 1920 } as const;

const worldData = worldDataRaw as unknown as FeatureCollection<
  Geometry,
  { name: string }
>;

const statesData = statesDataRaw as unknown as FeatureCollection;

const projection = geoMercator().fitSize(
  [DIMS.width, DIMS.height],
  worldData
);

// ── Project city positions ──
const phoenixPos = projection([CITIES.phoenix.lng, CITIES.phoenix.lat]) || [0, 0];
const miamiPos = projection([CITIES.miami.lng, CITIES.miami.lat]) || [0, 0];
const sfPos = projection([CITIES.sanFrancisco.lng, CITIES.sanFrancisco.lat]) || [0, 0];
const noPos = projection([CITIES.newOrleans.lng, CITIES.newOrleans.lat]) || [0, 0];
// Shift US center west for vertical frame so SF isn't clipped
const US_CENTER_V = { lat: US_CENTER.lat, lng: -104 };
const usCenterPos = projection([US_CENTER_V.lng, US_CENTER_V.lat]) || [0, 0];
const phoenixCenterPos = projection([PHOENIX_CENTER.lng, PHOENIX_CENTER.lat]) || [0, 0];
const miamiCenterPos = projection([MIAMI_CENTER.lng, MIAMI_CENTER.lat]) || [0, 0];
const sfCenterPos = projection([SF_CENTER.lng, SF_CENTER.lat]) || [0, 0];
const noCenterPos = projection([NO_CENTER.lng, NO_CENTER.lat]) || [0, 0];

const CX = DIMS.width / 2;
const CY = DIMS.height / 2;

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

export const MapAnimationVertical: React.FC = () => {
  const frame = useCurrentFrame();

  const scale = smooth(
    frame,
    [
      0,
      TIMING.zoomStart,     // 60
      TIMING.zoomEnd,       // 120
      TIMING.outroEnd,      // 300
      302,
      TIMING.s2ZoomStart,   // 310
      TIMING.s2ZoomEnd,     // 340
      500,
      TIMING.s3TransitionStart, // 580
      602,
      TIMING.s3ZoomStart,   // 610
      TIMING.s3ZoomEnd,     // 640
      800,
      TIMING.s3OutroEnd,    // 900
      902,
      TIMING.s4ZoomStart,   // 910
      TIMING.s4ZoomEnd,     // 940
      1100,
      TIMING.s4OutroEnd,    // 1200
      1202,
      TIMING.s5ZoomStart,   // 1210
      TIMING.s5ZoomEnd,     // 1240
      1400,
      TIMING.s5OutroEnd,    // 1500
    ],
    [1, 1, 2.5, 2.5, 1, 1, 6, 4.5, 4.5, 1, 1, 6, 4.5, 4.5, 1, 1, 6, 4.5, 4.5, 1, 1, 6, 4.5, 4.5]
  );

  const focusX = smooth(
    frame,
    [
      0,
      TIMING.zoomStart,
      TIMING.zoomEnd,
      TIMING.outroEnd,
      302,
      TIMING.s2ZoomStart,
      TIMING.s2ZoomEnd,
      TIMING.s3TransitionStart,
      602,
      TIMING.s3ZoomStart,
      TIMING.s3ZoomEnd,
      TIMING.s3OutroEnd,
      902,
      TIMING.s4ZoomStart,
      TIMING.s4ZoomEnd,
      TIMING.s4OutroEnd,
      1202,
      TIMING.s5ZoomStart,
      TIMING.s5ZoomEnd,
      TIMING.s5OutroEnd,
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

  const focusY = smooth(
    frame,
    [
      0,
      TIMING.zoomStart,
      TIMING.zoomEnd,
      TIMING.outroEnd,
      302,
      TIMING.s2ZoomStart,
      TIMING.s2ZoomEnd,
      TIMING.s3TransitionStart,
      602,
      TIMING.s3ZoomStart,
      TIMING.s3ZoomEnd,
      TIMING.s3OutroEnd,
      902,
      TIMING.s4ZoomStart,
      TIMING.s4ZoomEnd,
      TIMING.s4OutroEnd,
      1202,
      TIMING.s5ZoomStart,
      TIMING.s5ZoomEnd,
      TIMING.s5OutroEnd,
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

  // ── Scene transitions ──
  const s1s2TransitionOpacity = smooth(
    frame,
    [TIMING.s2TransitionStart, TIMING.s2TransitionStart + 10, TIMING.s2TransitionEnd - 5, TIMING.s2TransitionEnd],
    [0, 1, 1, 0]
  );
  const scene1Opacity = smooth(frame, [TIMING.s2TransitionStart, TIMING.s2TransitionStart + 15], [1, 0]);

  const s2s3TransitionOpacity = smooth(
    frame,
    [TIMING.s3TransitionStart, TIMING.s3TransitionStart + 10, TIMING.s3TransitionEnd - 5, TIMING.s3TransitionEnd],
    [0, 1, 1, 0]
  );
  const scene2Opacity = smooth(frame, [TIMING.s3TransitionStart, TIMING.s3TransitionStart + 15], [1, 0]);

  const s3s4TransitionOpacity = smooth(
    frame,
    [TIMING.s4TransitionStart, TIMING.s4TransitionStart + 10, TIMING.s4TransitionEnd - 5, TIMING.s4TransitionEnd],
    [0, 1, 1, 0]
  );
  const scene3Opacity = smooth(frame, [TIMING.s4TransitionStart, TIMING.s4TransitionStart + 15], [1, 0]);

  const s4s5TransitionOpacity = smooth(
    frame,
    [TIMING.s5TransitionStart, TIMING.s5TransitionStart + 10, TIMING.s5TransitionEnd - 5, TIMING.s5TransitionEnd],
    [0, 1, 1, 0]
  );
  const scene4Opacity = smooth(frame, [TIMING.s5TransitionStart, TIMING.s5TransitionStart + 15], [1, 0]);

  const isScene2 = frame >= TIMING.s2TransitionEnd;
  const isScene3 = frame >= TIMING.s3TransitionEnd;
  const isScene4 = frame >= TIMING.s4TransitionEnd;
  const isScene5 = frame >= TIMING.s5TransitionEnd;

  // ── SVG viewBox camera ──
  const vbW = DIMS.width / scale;
  const vbH = DIMS.height / scale;
  const vbX = focusX - vbW / 2;
  const vbY = focusY - vbH / 2;
  const cameraViewBox = `${vbX} ${vbY} ${vbW} ${vbH}`;

  const renderScale = Math.min(1, 2.5 / scale);

  // ── Helper: SVG-coord → screen-pixel mapping ──
  const toScreen = (svgX: number, svgY: number) => ({
    x: ((svgX - vbX) / vbW) * DIMS.width,
    y: ((svgY - vbY) / vbH) * DIMS.height,
  });

  // ── Helper: render a city label as HTML ──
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
    const pxPerUnit = DIMS.width / vbW;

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
      <GlowBackgroundVertical />

      <div
        style={{
          position: "absolute",
          width: DIMS.width,
          height: DIMS.height,
        }}
      >
        <WorldMap
          worldData={worldData}
          statesData={statesData}
          cameraViewBox={cameraViewBox}
          width={DIMS.width}
          height={DIMS.height}
        />

        {/* Scene 1: US overview with 4 city markers */}
        <svg
          width={DIMS.width}
          height={DIMS.height}
          viewBox={cameraViewBox}
          style={{ position: "absolute", top: 0, left: 0 }}
          opacity={scene1Opacity}
        >
          <CityNode x={phoenixPos[0]} y={phoenixPos[1]} label={CITIES.phoenix.label} delay={0} nodesStart={TIMING.nodesStart} outroEnd={TIMING.outroEnd} labelSide="below" labelScale={0.6} labelOffsetY={35} />
          <CityNode x={miamiPos[0]} y={miamiPos[1]} label={CITIES.miami.label} delay={10} nodesStart={TIMING.nodesStart} outroEnd={TIMING.outroEnd} labelSide="right" labelScale={0.6} />
          <CityNode x={sfPos[0]} y={sfPos[1]} label={"San\nFrancisco"} delay={20} nodesStart={TIMING.nodesStart} outroEnd={TIMING.outroEnd} labelSide="left" labelScale={0.6} />
          <CityNode x={noPos[0]} y={noPos[1]} label={"New\nOrleans"} delay={30} nodesStart={TIMING.nodesStart} outroEnd={TIMING.outroEnd} labelSide="above" labelScale={0.6} />
        </svg>

        {/* Scene 2: Phoenix, Arizona */}
        {isScene2 && (
          <svg
            width={DIMS.width}
            height={DIMS.height}
            viewBox={cameraViewBox}
            style={{ position: "absolute", top: 0, left: 0 }}
            opacity={scene2Opacity}
          >
            <CityNode x={phoenixPos[0]} y={phoenixPos[1]} label={CITIES.phoenix.label} delay={0} nodesStart={TIMING.s2NodeStart} outroEnd={TIMING.s2OutroEnd} renderScale={renderScale} labelSide="above" hideLabel />
          </svg>
        )}
        {isScene2 && (
          <CityLabelHTML cityX={phoenixPos[0]} cityY={phoenixPos[1]} label={CITIES.phoenix.label} labelSide="above" rs={renderScale} nodeStart={TIMING.s2NodeStart} sceneOpacity={scene2Opacity} />
        )}
        {/* Scene 2: Stat counter as HTML */}
        {isScene2 && (() => {
          const countStart = TIMING.s2NodeStart + 20;
          const countEnd = TIMING.s2NodeStart + 60;
          const fadeIn = Math.max(0, Math.min(1, (frame - (countStart - 10)) / 10));
          const rawT = Math.max(0, Math.min(1, (frame - countStart) / (countEnd - countStart)));
          const t = rawT * rawT * (3 - 2 * rawT);
          const current = Math.round(122 * t);
          // Elastic overshoot: scale up to 1.15, bounce back to 1.0
          const popRaw = Math.max(0, Math.min(1, (frame - (countStart - 10)) / 12));
          const eased = popRaw * popRaw * (3 - 2 * popRaw);
          const overshoot = Math.max(0, Math.min(1, (frame - (countStart - 10) - 12) / 10));
          const settle = overshoot * overshoot * (3 - 2 * overshoot);
          const popScale = 0.3 + 0.85 * eased - 0.15 * settle;
          const pos = toScreen(phoenixPos[0], phoenixPos[1] + 80 * renderScale);
          return (
            <div
              style={{
                position: "absolute",
                left: pos.x,
                top: pos.y,
                transform: `translate(-50%, -50%) scale(${popScale})`,
                opacity: fadeIn * scene2Opacity,
                pointerEvents: "none",
                textAlign: "center",
                fontFamily: "Inter, system-ui, sans-serif",
              }}
            >
              <div
              style={{
                background: "rgba(0, 0, 0, 0.65)",
                border: "3px solid rgba(239, 68, 68, 0.5)",
                borderRadius: 24,
                padding: "28px 60px",
                boxShadow: "0 0 40px rgba(239, 68, 68, 0.3), 0 8px 32px rgba(0, 0, 0, 0.5)",
              }}
            >
              <div style={{ fontSize: 72, fontWeight: 500, color: "#EF4444", marginBottom: 12 }}>
                Record High
              </div>
              <div style={{ fontSize: 120, fontWeight: 700, color: "white" }}>
                {current}°F
              </div>
            </div>
            </div>
          );
        })()}

        {/* Scene 3: Miami, Florida */}
        {isScene3 && (
          <svg
            width={DIMS.width}
            height={DIMS.height}
            viewBox={cameraViewBox}
            style={{ position: "absolute", top: 0, left: 0 }}
            opacity={scene3Opacity}
          >
            <Hurricane cx={miamiPos[0]} cy={miamiPos[1]} enterFrame={650} exitFrame={780} renderScale={renderScale} />
            <CityNode x={miamiPos[0]} y={miamiPos[1]} label={CITIES.miami.label} delay={0} nodesStart={TIMING.s3NodeStart} outroEnd={TIMING.s3OutroEnd} renderScale={renderScale} labelSide="right" hideLabel />
            <HurricaneChart cx={miamiCenterPos[0]} cy={miamiCenterPos[1]} enterFrame={790} outroEnd={TIMING.s3OutroEnd} renderScale={renderScale * 0.75} />
          </svg>
        )}
        {isScene3 && (
          <CityLabelHTML cityX={miamiPos[0]} cityY={miamiPos[1]} label={CITIES.miami.label} labelSide="right" rs={renderScale} nodeStart={TIMING.s3NodeStart} sceneOpacity={scene3Opacity * smooth(frame, [785, 800], [1, 0])} />
        )}

        {/* Scene 4: San Francisco — arrow callout, then seismic */}
        {isScene4 && (() => {
          const arrowIn = smooth(frame, [TIMING.s4NodeStart, TIMING.s4NodeStart + 15], [0, 1]);
          const arrowOut = smooth(frame, [1005, 1015], [1, 0]);
          const arrowOpacity = arrowIn * arrowOut * scene4Opacity;
          const arrowLen = 80 * renderScale;
          // Arrow points up from the dot
          const angle = -Math.PI / 2; // straight up
          const ax = sfPos[0] + Math.cos(angle) * arrowLen;
          const ay = sfPos[1] + Math.sin(angle) * arrowLen;
          // Arrowhead at the top, pointing up toward the label
          const headLen = 10 * renderScale;
          const tipX = ax;
          const tipY = ay;
          const ha1x = tipX - Math.cos(angle - 0.4) * headLen;
          const ha1y = tipY - Math.sin(angle - 0.4) * headLen;
          const ha2x = tipX - Math.cos(angle + 0.4) * headLen;
          const ha2y = tipY - Math.sin(angle + 0.4) * headLen;

          return (
            <>
              {/* Arrow callout — points down to dot, line extends up */}
              <svg
                width={DIMS.width}
                height={DIMS.height}
                viewBox={cameraViewBox}
                style={{ position: "absolute", top: 0, left: 0 }}
              >
                <g opacity={arrowOpacity}>
                  <line
                    x1={ax} y1={ay}
                    x2={sfPos[0]} y2={sfPos[1]}
                    stroke="white" strokeWidth={2 * renderScale}
                  />
                  <polygon
                    points={`${tipX},${tipY} ${ha1x},${ha1y} ${ha2x},${ha2y}`}
                    fill="white"
                  />
                </g>
              </svg>

              {/* Seismic + fault (delayed until arrow fades) */}
              <svg
                width={DIMS.width}
                height={DIMS.height}
                viewBox={cameraViewBox}
                style={{ position: "absolute", top: 0, left: 0 }}
                opacity={scene4Opacity}
              >
                <SeismicWaves cx={sfPos[0]} cy={sfPos[1]} enterFrame={1015} exitFrame={1150} renderScale={renderScale} />
                <FaultLine cx={sfPos[0]} cy={sfPos[1]} enterFrame={1150} renderScale={renderScale} />
                <CityNode x={sfPos[0]} y={sfPos[1]} label={CITIES.sanFrancisco.label} delay={0} nodesStart={TIMING.s4NodeStart} outroEnd={TIMING.s4OutroEnd} renderScale={renderScale} labelSide="below" hideLabel />
              </svg>
            </>
          );
        })()}
        {/* SF city label — anchored to arrow tip, fades with arrow */}
        {isScene4 && (
          <CityLabelHTML cityX={sfPos[0]} cityY={sfPos[1] - 55 * renderScale} label={CITIES.sanFrancisco.label} labelSide="above" rs={renderScale} nodeStart={TIMING.s4NodeStart} sceneOpacity={scene4Opacity * smooth(frame, [1005, 1015], [1, 0])} />
        )}

        {/* Scene 5: New Orleans */}
        {isScene5 && (
          <svg
            width={DIMS.width}
            height={DIMS.height}
            viewBox={cameraViewBox}
            style={{ position: "absolute", top: 0, left: 0 }}
          >
            <FloodWater cx={noPos[0]} cy={noPos[1]} enterFrame={1250} renderScale={renderScale} />
            <RainStorm cx={noPos[0]} cy={noPos[1]} enterFrame={1245} exitFrame={1400} floodEnterFrame={1250} renderScale={renderScale} />
            <CityNode x={noPos[0]} y={noPos[1]} label="New Orleans" nodesStart={TIMING.s5NodeStart} outroEnd={TIMING.s5OutroEnd} renderScale={renderScale} labelSide="above" hideLabel />
          </svg>
        )}
        {isScene5 && (
          <CityLabelHTML cityX={noPos[0]} cityY={noPos[1]} label="New Orleans" labelSide="above" rs={renderScale} nodeStart={TIMING.s5NodeStart} sceneOpacity={1} />
        )}
      </div>

      <TypographyOverlayVertical />

      {/* Scene transitions: black overlays */}
      {s1s2TransitionOpacity > 0 && (
        <div style={{ position: "absolute", inset: 0, background: "#000", opacity: s1s2TransitionOpacity, pointerEvents: "none" }} />
      )}
      {s2s3TransitionOpacity > 0 && (
        <div style={{ position: "absolute", inset: 0, background: "#000", opacity: s2s3TransitionOpacity, pointerEvents: "none" }} />
      )}
      {s3s4TransitionOpacity > 0 && (
        <div style={{ position: "absolute", inset: 0, background: "#000", opacity: s3s4TransitionOpacity, pointerEvents: "none" }} />
      )}
      {s4s5TransitionOpacity > 0 && (
        <div style={{ position: "absolute", inset: 0, background: "#000", opacity: s4s5TransitionOpacity, pointerEvents: "none" }} />
      )}
    </AbsoluteFill>
  );
};
