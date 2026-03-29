import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [],
    unoptimized: false,
  },
  serverExternalPackages: ["bcryptjs"],
};

export default nextConfig;
