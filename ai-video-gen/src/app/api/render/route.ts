import { NextRequest, NextResponse } from "next/server";
import path from "path";
import fs from "fs";
import os from "os";

export async function POST(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const compositionId = searchParams.get("compositionId") || "MapAnimation";

    // Dynamic imports to avoid bundling issues
    const { bundle } = await import("@remotion/bundler");
    const { renderMedia, selectComposition } = await import(
      "@remotion/renderer"
    );

    const entryPoint = path.resolve(
      process.cwd(),
      "src/remotion/index.ts"
    );

    const bundled = await bundle({
      entryPoint,
      webpackOverride: (config) => config,
    });

    const composition = await selectComposition({
      serveUrl: bundled,
      id: compositionId,
    });

    const filename =
      compositionId === "MapAnimationVertical"
        ? "map-animation-vertical"
        : "map-animation";
    const outputPath = path.join(os.tmpdir(), `${filename}-${Date.now()}.mp4`);

    await renderMedia({
      composition,
      serveUrl: bundled,
      codec: "h264",
      outputLocation: outputPath,
    });

    const fileBuffer = fs.readFileSync(outputPath);
    // Clean up temp file
    fs.unlinkSync(outputPath);

    return new NextResponse(fileBuffer, {
      status: 200,
      headers: {
        "Content-Type": "video/mp4",
        "Content-Disposition": `attachment; filename="${filename}.mp4"`,
      },
    });
  } catch (err) {
    console.error("Render error:", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Render failed" },
      { status: 500 }
    );
  }
}
