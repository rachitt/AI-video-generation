"use client";

import { useState } from "react";
import { VideoPlayer } from "@/components/VideoPlayer";
import { VideoPlayerVertical } from "@/components/VideoPlayerVertical";
import { VideoPlayerBekaa } from "@/components/VideoPlayerBekaa";
import { DownloadButton } from "@/components/DownloadButton";

type Mode = "landscape" | "vertical" | "bekaa";

const TABS: { key: Mode; label: string; compositionId: string }[] = [
  { key: "landscape", label: "16:9 Landscape", compositionId: "MapAnimation" },
  { key: "vertical", label: "9:16 Vertical", compositionId: "MapAnimationVertical" },
  { key: "bekaa", label: "Bekaa Valley", compositionId: "BekaaValley" },
];

export default function Home() {
  const [mode, setMode] = useState<Mode>("bekaa");

  const activeTab = TABS.find((t) => t.key === mode)!;

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 32,
        background: "#0A0F16",
        padding: "40px 20px",
      }}
    >
      <h1
        style={{
          fontSize: 28,
          fontWeight: 700,
          color: "white",
          letterSpacing: "0.05em",
        }}
      >
        Map Animation Preview
      </h1>

      {/* Format toggle */}
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", justifyContent: "center" }}>
        {TABS.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setMode(tab.key)}
            style={{
              padding: "8px 20px",
              fontSize: 14,
              fontWeight: 600,
              color: "white",
              background: mode === tab.key ? "#3B82F6" : "rgba(255,255,255,0.1)",
              border: "1px solid",
              borderColor: mode === tab.key ? "#3B82F6" : "rgba(255,255,255,0.2)",
              borderRadius: 6,
              cursor: "pointer",
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {mode === "landscape" && <VideoPlayer />}
      {mode === "vertical" && <VideoPlayerVertical />}
      {mode === "bekaa" && <VideoPlayerBekaa />}
      <DownloadButton compositionId={activeTab.compositionId} />
    </div>
  );
}
