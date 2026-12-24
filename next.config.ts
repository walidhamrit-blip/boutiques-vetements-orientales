import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Export statique : Next produit des fichiers dans `out/`, publiés tels
  // quels sur Cloudflare Pages — aucun serveur Node nécessaire.
  output: "export",
  agentRules: false,
  experimental: {
    agentUpgrade: false,
  },
  reactStrictMode: true,
  allowedDevOrigins: ["*.e2b.app", "127.0.0.1", "localhost"],
  images: {
    formats: ["image/avif", "image/webp"],
    // Pas de serveur d'optimisation en export statique : les images sont
    // servies directement, Cloudflare les met en cache côté CDN.
    unoptimized: true,
  },
  // `headers()` est incompatible avec `output: "export"` : les en-têtes
  // sont posés dans `public/_headers`, lu par Cloudflare Pages.
};

export default nextConfig;
