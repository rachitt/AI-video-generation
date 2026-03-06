import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  turbopack: {},
  serverExternalPackages: [
    "@remotion/bundler",
    "@remotion/renderer",
  ],
};

export default nextConfig;
