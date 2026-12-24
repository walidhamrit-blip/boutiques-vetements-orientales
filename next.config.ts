import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  agentRules: false,
  experimental: {
    agentUpgrade: false,
  },
  reactStrictMode: true,
  allowedDevOrigins: ["*.e2b.app", "127.0.0.1", "localhost"],
  images: {
    formats: ["image/avif", "image/webp"],
  },
  async headers() {
    // Empêche tout proxy/visionneuse de mettre la page en cache :
    // chaque mise à jour doit être visible immédiatement.
    return [
      {
        source: "/",
        headers: [{ key: "Cache-Control", value: "no-store" }],
      },
    ];
  },
};

export default nextConfig;
