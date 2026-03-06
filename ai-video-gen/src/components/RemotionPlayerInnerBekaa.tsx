"use client";

import { Player } from "@remotion/player";
import { BekaaValley } from "@/remotion/BekaaValley";

const RemotionPlayerInnerBekaa: React.FC = () => {
  return (
    <Player
      component={BekaaValley}
      compositionWidth={1080}
      compositionHeight={1920}
      durationInFrames={1800}
      fps={30}
      style={{ width: "100%", aspectRatio: "9/16" }}
      controls
      autoPlay
      loop
    />
  );
};

export default RemotionPlayerInnerBekaa;
