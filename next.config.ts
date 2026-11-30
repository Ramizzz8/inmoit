import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  // Fotos del panel de hasta 8 MB (el límite por defecto de las Server Actions es 1 MB).
  experimental: { serverActions: { bodySizeLimit: "9mb" } },
  images: {
    formats: ["image/webp"],
    qualities: [70, 75, 85],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
