#!/usr/bin/env node
/**
 * Upload Looply's heavy media (public/ebooks + public/videos) to Cloudinary,
 * preserving the app's folder layout under a `looply/` prefix:
 *
 *   public/ebooks/adam/image/image1.jpg  -> image  looply/ebooks/adam/image/image1
 *   public/ebooks/adam/sound/house_1.mp3 -> video  looply/ebooks/adam/sound/house_1
 *   public/videos/happy-intro-ar.mp4     -> video  looply/videos/happy-intro-ar
 *
 * (Cloudinary serves audio files as the "video" resource type.)
 *
 * Credentials come from the environment — never commit them, never paste
 * them into chat:
 *   CLOUDINARY_URL=cloudinary://<api_key>:<api_secret>@<cloud_name>
 * or the three separate variables:
 *   CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET
 *
 * Usage:
 *   node scripts/upload-media.mjs --dry-run   # print the mapping only
 *   node scripts/upload-media.mjs             # upload (skips existing)
 *
 * Existing assets are skipped (overwrite=false), so re-running is safe.
 */
import { createHash } from "node:crypto";
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const MEDIA_DIRS = ["public/ebooks", "public/videos"];
const IMAGE_EXT = new Set(["jpg", "jpeg", "png", "webp", "gif", "svg", "avif"]);
const VIDEO_EXT = new Set(["mp3", "mp4", "wav", "ogg", "m4a", "mov", "webm"]);

function readCredentials() {
  if (process.env.CLOUDINARY_URL) {
    const url = new URL(process.env.CLOUDINARY_URL);
    return {
      cloudName: url.hostname,
      apiKey: url.username,
      apiSecret: url.password,
    };
  }
  return {
    cloudName: process.env.CLOUDINARY_CLOUD_NAME,
    apiKey: process.env.CLOUDINARY_API_KEY,
    apiSecret: process.env.CLOUDINARY_API_SECRET,
  };
}

const resourceType = (file) => {
  const ext = path.extname(file).slice(1).toLowerCase();
  if (IMAGE_EXT.has(ext)) return "image";
  if (VIDEO_EXT.has(ext)) return "video";
  return "raw";
};

async function walk(dir) {
  const out = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...(await walk(full)));
    else out.push(full);
  }
  return out;
}

function sign(params, apiSecret) {
  const toSign = Object.keys(params)
    .sort()
    .map((k) => `${k}=${params[k]}`)
    .join("&");
  return createHash("sha1").update(toSign + apiSecret).digest("hex");
}

function publicIdFor(file) {
  // Always forward slashes: on Windows path.relative() yields backslashes,
  // which would mint different public_ids for the same file per OS.
  const rel = path
    .relative(path.join(ROOT, "public"), file)
    .split(path.sep)
    .join("/");
  return "looply/" + rel.slice(0, rel.length - path.posix.extname(rel).length);
}

function deliveryUrl(creds, type, publicId, file) {
  return `https://res.cloudinary.com/${creds.cloudName}/${type}/upload/${publicId}${path.extname(file)}`;
}

async function alreadyOnCloudinary(creds, type, publicId, file) {
  // Existence is checked against the delivery URL BEFORE uploading: the
  // upload API alone is not a reliable skip — with overwrite=false it can
  // still accept the file bytes and answer 200 (existing:true), so a
  // re-run "uploads" everything again instead of skipping it.
  try {
    const res = await fetch(deliveryUrl(creds, type, publicId, file), {
      method: "HEAD",
    });
    return res.ok;
  } catch {
    return false;
  }
}

async function upload(file, creds) {
  const type = resourceType(file);
  const publicId = publicIdFor(file);
  if (await alreadyOnCloudinary(creds, type, publicId, file)) {
    return { status: "skipped", publicId, type };
  }
  const timestamp = Math.floor(Date.now() / 1000);
  const params = { overwrite: "false", public_id: publicId, timestamp };
  const form = new FormData();
  form.append("file", new Blob([await readFile(file)]), path.basename(file));
  form.append("api_key", creds.apiKey);
  form.append("timestamp", String(timestamp));
  form.append("public_id", publicId);
  form.append("overwrite", "false");
  form.append("signature", sign(params, creds.apiSecret));
  const res = await fetch(
    `https://api.cloudinary.com/v1_1/${creds.cloudName}/${type}/upload`,
    { method: "POST", body: form },
  );
  const body = await res.json();
  if (res.ok) {
    // Byte-identical re-upload: Cloudinary kept the stored asset.
    if (body?.existing === true) return { status: "skipped", publicId, type };
    return { status: "uploaded", publicId, type };
  }
  const message = body?.error?.message ?? `HTTP ${res.status}`;
  if (/already exists/i.test(message)) return { status: "skipped", publicId, type };
  return { status: "FAILED", publicId, type, message };
}

const dryRun = process.argv.includes("--dry-run");
const creds = readCredentials();
if (!dryRun && (!creds.cloudName || !creds.apiKey || !creds.apiSecret)) {
  console.error(
    "Missing credentials. Set CLOUDINARY_URL or CLOUDINARY_CLOUD_NAME + CLOUDINARY_API_KEY + CLOUDINARY_API_SECRET.",
  );
  process.exit(1);
}
const cloud = creds.cloudName || "<cloud_name>";

const files = [];
for (const dir of MEDIA_DIRS) files.push(...(await walk(path.join(ROOT, dir))));
files.sort();
console.log(`${files.length} media files under public/ebooks + public/videos`);

if (dryRun) {
  for (const file of files) {
    const rel = path.relative(path.join(ROOT, "public"), file);
    const type = resourceType(file);
    const publicId =
      "looply/" + rel.slice(0, rel.length - path.extname(rel).length);
    console.log(
      `${rel}  ->  ${type}  https://res.cloudinary.com/${cloud}/${type}/upload/${publicId}${path.extname(rel)}`,
    );
  }
  process.exit(0);
}

let uploaded = 0, skipped = 0, failed = 0;
for (const [i, file] of files.entries()) {
  const result = await upload(file, creds);
  if (result.status === "uploaded") uploaded++;
  else if (result.status === "skipped") skipped++;
  else {
    failed++;
    console.error(`FAILED ${result.publicId}: ${result.message}`);
  }
  if ((i + 1) % 25 === 0 || i === files.length - 1) {
    console.log(`  ${i + 1}/${files.length} (uploaded ${uploaded}, skipped ${skipped}, failed ${failed})`);
  }
}
console.log("\nSpot-check these URLs (expect HTTP 200):");
console.log(`  https://res.cloudinary.com/${cloud}/image/upload/looply/ebooks/adam/image/back.jpg`);
console.log(`  https://res.cloudinary.com/${cloud}/video/upload/looply/ebooks/adam/sound/house_1.mp3`);
console.log(`  https://res.cloudinary.com/${cloud}/video/upload/looply/videos/happy-intro-ar.mp4`);
console.log(
  failed === 0
    ? "\nAll media uploaded. Next: set CLOUDINARY_MEDIA_ENABLED=true on Vercel and redeploy."
    : `\n${failed} file(s) failed — re-run the script to retry them.`,
);
process.exit(failed === 0 ? 0 : 1);
