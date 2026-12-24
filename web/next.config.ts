import type { NextConfig } from "next";
import path from "node:path";

const securityHeaders = [
  { key: "X-DNS-Prefetch-Control", value: "off" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Origin-Agent-Cluster", value: "?1" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(self)",
  },
  {
    key: "Strict-Transport-Security",
    value: "max-age=63072000; includeSubDomains; preload",
  },
];

// Vercel handles its own build output, so only emit a standalone bundle
// (for Docker / VPS self-hosting) when NOT building on Vercel.
const isVercel = !!process.env.VERCEL;

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // Pin the workspace root to web/ so tooling never resolves from the repo root.
  turbopack: { root: path.join(__dirname) },
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      { source: "/api/:path*", headers: [{ key: "Cache-Control", value: "no-store" }] },
      { source: "/:path(reset|verify)", headers: [{ key: "Referrer-Policy", value: "no-referrer" }] },
    ];
  },
  ...(isVercel
    ? {}
    : { output: "standalone", outputFileTracingRoot: path.join(__dirname) }),
};

export default nextConfig;
