import type { NextConfig } from "next";

/* Heavy media (story ebooks, island videos) is served from /ebooks and
   /videos locally during development. At deploy time, set MEDIA_BASE_URL
   (e.g. the Cloudinary folder URL) and every media request is redirected
   there instead - no code changes needed for the Cloudinary cutover. */
const mediaBase = process.env.MEDIA_BASE_URL?.replace(/\/$/, "");

const nextConfig: NextConfig = {
  /* config options here */
  async redirects() {
    return [{ source: "/", destination: "/en", permanent: false }];
  },
  async rewrites() {
    if (!mediaBase) return [];
    return [
      { source: "/ebooks/:path*", destination: `${mediaBase}/ebooks/:path*` },
      { source: "/videos/:path*", destination: `${mediaBase}/videos/:path*` },
      { source: "/games/:path*", destination: `${mediaBase}/games/:path*` },
    ];
  },
  cacheComponents: true,
  partialPrefetching: true,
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
