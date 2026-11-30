import type { NextConfig } from "next";

/* Heavy media (story ebooks, island videos) is served from /ebooks and
   /videos locally during development. At deploy time, set MEDIA_BASE_URL
   (e.g. the Cloudinary folder URL) and every media request is redirected
   there instead - no code changes needed for the Cloudinary cutover. */
const mediaBase = process.env.MEDIA_BASE_URL?.replace(/\/$/, "");

/* Cloudinary cutover (see docs/cloudinary-media.md): when the media has
   been uploaded (scripts/upload-media.mjs) and CLOUDINARY_MEDIA_ENABLED
   is "true", /ebooks and /videos are served from Cloudinary instead of
   this deployment. Cloudinary stores audio as the "video" resource type,
   so .mp3 requests route to the video base and everything else in
   /ebooks to the image base. The flag keeps this inert until the upload
   is verified — the app serves media locally until then. */
const cloudinaryCloud = process.env.CLOUDINARY_CLOUD_NAME;
const cloudinaryLive =
  cloudinaryCloud && process.env.CLOUDINARY_MEDIA_ENABLED === "true";
const cloudinaryBase = cloudinaryLive
  ? `https://res.cloudinary.com/${cloudinaryCloud}`
  : null;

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
/* Game pages are code, not media: their HTML/JS/CSS must revalidate on
   every visit, or players stay stuck on last month's build (this bit us
   when the r57 exit buttons shipped — browsers were holding the old game
   pages for 30 days). Only game MEDIA files get the long cache below. */
const REVALIDATE_HEADER = {
  key: "Cache-Control",
  value: "public, max-age=0, must-revalidate",
};
const GAME_MEDIA_SOURCE =
  "/games/:path(.*\\.(?:png|jpe?g|webp|svg|gif|mp3|wav|ogg|mp4|webm|woff2))";
const MEDIA_SOURCES = [
  "/ebooks/:path*",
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
      // Games: code revalidates, media keeps the month-long cache. The
      // media rule comes last so it wins for asset URLs.
      { source: "/games/:path*", headers: [REVALIDATE_HEADER] },
      { source: GAME_MEDIA_SOURCE, headers: [CACHE_HEADER] },
    ];
  },
  async redirects() {
    return [{ source: "/", destination: "/en", permanent: false }];
  },
  async rewrites() {
    // beforeFiles, not the default afterFiles: files that exist under
    // public/ are served by the filesystem BEFORE afterFiles rewrites
    // run, so an afterFiles media redirect would never fire while the
    // local copies are still in the repo.
    if (cloudinaryBase) {
      return {
        beforeFiles: [
          {
            source: "/ebooks/:path(.*\\.mp3)",
            destination: `${cloudinaryBase}/video/upload/looply/ebooks/:path`,
          },
          {
            source: "/videos/:path*",
            destination: `${cloudinaryBase}/video/upload/looply/videos/:path*`,
          },
          {
            source: "/ebooks/:path*",
            destination: `${cloudinaryBase}/image/upload/looply/ebooks/:path*`,
          },
        ],
      };
    }
    if (!mediaBase) return [];
    return {
      beforeFiles: [
        { source: "/ebooks/:path*", destination: `${mediaBase}/ebooks/:path*` },
        { source: "/videos/:path*", destination: `${mediaBase}/videos/:path*` },
        { source: "/games/:path*", destination: `${mediaBase}/games/:path*` },
      ],
    };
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
