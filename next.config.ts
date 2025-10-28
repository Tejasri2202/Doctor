import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    domains: ["images.unsplash.com", "ik.imagekit.io", "drbridge.co.in"],
  },
  // typescript: {
  //   // ⚠️ This will allow production builds to succeed even if there are type errors.
  //   ignoreBuildErrors: true,
  // },
  // eslint: {
  //   // Also ignore ESLint errors during build (optional)
  //   ignoreDuringBuilds: true,
  // },
};

export default nextConfig;
