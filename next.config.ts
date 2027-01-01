import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  headers: async () => [
    {
      source: "/admin/:path*",
      headers: [
        { key: "X-Frame-Options", value: "DENY" },
        { key: "X-Robots-Tag", value: "noindex" },
        { key: "Referrer-Policy", value: "no-referrer" },
      ],
    },
  ],
  // Share images read this font from disk when they are drawn.
  outputFileTracingIncludes: {
    "/**": ["./src/assets/Montserrat-Bold.ttf"],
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
