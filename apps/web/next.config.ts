import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: [
    "@atelier/db",
    "@atelier/ui",
    "@atelier/payments",
    "@atelier/email",
    "@atelier/storage",
  ],
};

export default nextConfig;
