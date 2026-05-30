import type { NextConfig } from "next";

/**
 * Dynamic-IP friendly Next.js config.
 *
 * The frontend never talks to the backend by IP. Instead, the Next.js
 * server reverse-proxies every `/api/*` and `/health` call to the backend
 * container using the Docker Compose service name (`smart-lock-service`).
 *
 * The internal target is configurable via INTERNAL_API_URL so the same
 * image works in Docker, on bare-metal, or behind a reverse proxy
 * without rebuilding.
 */
const INTERNAL_API_URL =
  process.env.INTERNAL_API_URL || "http://smart-lock-service:8080";

const nextConfig: NextConfig = {
  output: "standalone",
  images: {
    unoptimized: true, // for docker simplicity in this honeypot
  },
  async rewrites() {
    return [
      {
        source: "/api/:path*",
        destination: `${INTERNAL_API_URL}/api/:path*`,
      },
      {
        source: "/health",
        destination: `${INTERNAL_API_URL}/health`,
      },
    ];
  },
};

export default nextConfig;
