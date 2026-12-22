import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  compress: true,
  images: {
    formats: ["image/avif", "image/webp"],
    deviceSizes: [390, 640, 768, 1024, 1280, 1440],
    imageSizes: [256, 384, 512, 640],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "**.r2.dev",
      },
    ],
  },
  transpilePackages: [
    "@atelier/db",
    "@atelier/ui",
    "@atelier/payments",
    "@atelier/email",
    "@atelier/storage",
  ],
};

export default nextConfig;
