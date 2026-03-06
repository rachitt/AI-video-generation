"use client";

import { Player } from "@remotion/player";
import { MapAnimation } from "@/remotion/MapAnimation";

const RemotionPlayerInner: React.FC = () => {
  return (
    <Player
      component={MapAnimation}
      compositionWidth={3840}
      compositionHeight={2160}
      durationInFrames={900}
      fps={30}
      style={{ width: "100%", aspectRatio: "16/9" }}
      controls
      autoPlay
      loop
    />
  );
};

export default RemotionPlayerInner;
