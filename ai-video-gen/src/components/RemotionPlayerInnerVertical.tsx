"use client";

import { Player } from "@remotion/player";
import { MapAnimationVertical } from "@/remotion/MapAnimationVertical";

const RemotionPlayerInnerVertical: React.FC = () => {
  return (
    <Player
      component={MapAnimationVertical}
      compositionWidth={1080}
      compositionHeight={1920}
      durationInFrames={1500}
      fps={30}
      style={{ width: "100%", aspectRatio: "9/16" }}
      controls
      autoPlay
      loop
    />
  );
};

export default RemotionPlayerInnerVertical;
