import type { NextConfig } from "next";

// Static export for GitHub Pages (https://bravemir.github.io).
// cacheComponents / partialPrefetching are not supported with output: "export".
const nextConfig: NextConfig = {
  output: "export",
  images: { unoptimized: true },
  trailingSlash: true,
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
