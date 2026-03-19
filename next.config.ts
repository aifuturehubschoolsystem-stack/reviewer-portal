import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  serverExternalPackages: [
    "bcryptjs",
    "@prisma/client",
    "prisma",
  ],
  reactCompiler: true,
  images: {
    remotePatterns: [],
  },
}

export default nextConfig
