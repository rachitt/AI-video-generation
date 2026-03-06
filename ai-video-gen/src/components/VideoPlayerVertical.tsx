"use client";

import dynamic from "next/dynamic";

const RemotionPlayerVertical = dynamic(
  () => import("@/components/RemotionPlayerInnerVertical"),
  {
    ssr: false,
    loading: () => (
      <div
        style={{
          width: "100%",
          aspectRatio: "9/16",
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
  }
);

export const VideoPlayerVertical: React.FC = () => {
  return (
    <div style={{ width: "100%", maxWidth: 400, maxHeight: "70vh" }}>
      <RemotionPlayerVertical />
    </div>
  );
};
