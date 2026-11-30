import type { NextConfig } from "next";

/* Heavy media (story ebooks, island videos) is served from /ebooks and
   /videos locally during development. At deploy time, set MEDIA_BASE_URL
   (e.g. the Cloudinary folder URL) and every media request is redirected
   there instead - no code changes needed for the Cloudinary cutover. */
const mediaBase = process.env.MEDIA_BASE_URL?.replace(/\/$/, "");

/* Static media and artwork never change under a given URL in practice
   (a new export ships new files), so browsers may keep them for a month
   and revalidate in the background for a week after that. This is what
   makes story audio, game assets and island videos load instantly on
   every visit after the first. When MEDIA_BASE_URL is set, the CDN in
   front sends its own cache headers and these simply do not apply. */
const CACHE_HEADER = {
  key: "Cache-Control",
  value: "public, max-age=2592000, stale-while-revalidate=604800",
};
const MEDIA_SOURCES = [
  "/ebooks/:path*",
  "/games/:path*",
  "/videos/:path*",
  "/child-islands/:path*",
  "/explorer-kidz/:path*",
  "/landing/:path*",
  "/dashboard/:path*",
  "/register/:path*",
  "/brand/:path*",
  "/icons/:path*",
  "/patterns/:path*",
];

/* Baseline security headers on every route. CSP is intentionally left to a
   follow-up: the app still uses inline scripts/styles in a few ported games,
   so a policy needs an inventory first (see review notes). */
const SECURITY_HEADERS = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  {
    key: "Strict-Transport-Security",
    value: "max-age=63072000; includeSubDomains",
  },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=()",
  },
];

const nextConfig: NextConfig = {
  async headers() {
    return [
      { source: "/:path*", headers: SECURITY_HEADERS },
      ...MEDIA_SOURCES.map((source) => ({
        source,
        headers: [CACHE_HEADER],
      })),
    ];
  },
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
