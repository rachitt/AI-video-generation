import { Composition } from "remotion";
import { MapAnimation } from "./MapAnimation";
import { MapAnimationVertical } from "./MapAnimationVertical";
import { BekaaValley } from "./BekaaValley";
import { Frontline } from "./Frontline";
import { Mississippi } from "./Mississippi";
import { Greenland } from "./Greenland";
import { DIMENSIONS, TIMING } from "./lib/designTokens";
import { BEKAA_TIMING } from "./lib/bekaaTokens";
import { FL_TIMING } from "./lib/frontlineTokens";
import { MS_TIMING } from "./lib/mississippiTokens";
import { GL_TIMING } from "./lib/greenlandTokens";
import { IR_TIMING } from "./lib/iranTokens";
import { IranConflict } from "./IranConflict";

export const Root: React.FC = () => {
  return (
    <>
      <Composition
        id="MapAnimation"
        component={MapAnimation}
        durationInFrames={TIMING.totalFrames}
        fps={TIMING.fps}
        width={DIMENSIONS.width}
        height={DIMENSIONS.height}
      />
      <Composition
        id="MapAnimationVertical"
        component={MapAnimationVertical}
        durationInFrames={TIMING.totalFrames}
        fps={TIMING.fps}
        width={1080}
        height={1920}
      />
      <Composition
        id="BekaaValley"
        component={BekaaValley}
        durationInFrames={BEKAA_TIMING.totalFrames}
        fps={BEKAA_TIMING.fps}
        width={1080}
        height={1920}
      />
      <Composition
        id="Frontline"
        component={Frontline}
        durationInFrames={FL_TIMING.totalFrames}
        fps={FL_TIMING.fps}
        width={1080}
        height={1920}
      />
      <Composition
        id="Mississippi"
        component={Mississippi}
        durationInFrames={MS_TIMING.totalFrames}
        fps={MS_TIMING.fps}
        width={1080}
        height={1920}
      />
      <Composition
        id="Greenland"
        component={Greenland}
        durationInFrames={GL_TIMING.totalFrames}
        fps={GL_TIMING.fps}
        width={1080}
        height={1920}
      />
      <Composition
        id="IranConflict"
        component={IranConflict}
        durationInFrames={IR_TIMING.totalFrames}
        fps={IR_TIMING.fps}
        width={1080}
        height={1920}
      />
    </>
  );
};
