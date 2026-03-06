"use client";

import { useState } from "react";

export const DownloadButton: React.FC<{ compositionId?: string }> = ({
  compositionId = "MapAnimation",
}) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleDownload = async () => {
    setLoading(true);
    setError(null);

    try {
      const res = await fetch(`/api/render?compositionId=${compositionId}`, {
        method: "POST",
      });
      if (!res.ok) {
        const text = await res.text();
        throw new Error(text || "Render failed");
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      const filename =
        compositionId === "MapAnimationVertical"
          ? "map-animation-vertical.mp4"
          : "map-animation.mp4";
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unknown error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 8,
      }}
    >
      <button
        onClick={handleDownload}
        disabled={loading}
        style={{
          padding: "12px 32px",
          fontSize: 16,
          fontWeight: 600,
          color: "white",
          background: loading
            ? "rgba(59, 130, 246, 0.5)"
            : "linear-gradient(135deg, #3B82F6, #2563EB)",
          border: "none",
          borderRadius: 8,
          cursor: loading ? "not-allowed" : "pointer",
          transition: "opacity 0.2s",
        }}
      >
        {loading ? "Rendering..." : "Download MP4"}
      </button>
      {error && <p style={{ color: "#EF4444", fontSize: 14 }}>{error}</p>}
    </div>
  );
};
