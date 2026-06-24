import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ["yahoo-finance2"],  // Next.js 14+
  // OR for older Next.js:
  // experimental: { serverComponentsExternalPackages: ["yahoo-finance2"] }
};

export default nextConfig;
