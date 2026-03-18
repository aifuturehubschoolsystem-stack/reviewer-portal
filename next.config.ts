import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactCompiler: true,
  images: {
    remotePatterns: [],
  },
  // Restarting to pick up .env changes
};

export default nextConfig;
