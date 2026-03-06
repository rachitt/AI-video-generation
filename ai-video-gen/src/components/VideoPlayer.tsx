"use client";

import dynamic from "next/dynamic";

const RemotionPlayer = dynamic(() => import("@/components/RemotionPlayerInner"), {
  ssr: false,
  loading: () => (
    <div
      style={{
        width: "100%",
        aspectRatio: "16/9",
        background: "#0A0F16",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        color: "rgba(255,255,255,0.5)",
        fontSize: 16,
        borderRadius: 8,
      }}
    >
      Loading player...
    </div>
  ),
});

export const VideoPlayer: React.FC = () => {
  return (
    <div style={{ width: "100%", maxWidth: 960 }}>
      <RemotionPlayer />
    </div>
  );
};
