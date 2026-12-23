import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // We access the app at 127.0.0.1 (required to match the Spotify redirect
  // URI). Without this, Next.js dev warns about cross-origin /_next/* requests
  // and Fast Refresh's websocket can break on the origin mismatch.
  allowedDevOrigins: ["127.0.0.1"],
  transpilePackages: ["three", "@react-three/drei"],
};

export default nextConfig;
