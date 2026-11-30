# Cloudinary media cutover

The heavy media (`public/ebooks` — story images and audio, `public/videos` —
island intros) can be served from Cloudinary instead of the Vercel
deployment. The games stay on Vercel (they are mixed HTML/JS apps, not
plain media).

## Layout on Cloudinary

Everything keeps the app's folder structure under a `looply/` prefix:

| Local file | Resource type | Delivery URL |
| --- | --- | --- |
| `public/ebooks/adam/image/back.jpg` | image | `https://res.cloudinary.com/<cloud>/image/upload/looply/ebooks/adam/image/back.jpg` |
| `public/ebooks/adam/sound/house_1.mp3` | video | `https://res.cloudinary.com/<cloud>/video/upload/looply/ebooks/adam/sound/house_1.mp3` |
| `public/ebooks/omar/effect/wrong.mp3` | video | `https://res.cloudinary.com/<cloud>/video/upload/looply/ebooks/omar/effect/wrong.mp3` |
| `public/videos/happy-intro-ar.mp4` | video | `https://res.cloudinary.com/<cloud>/video/upload/looply/videos/happy-intro-ar.mp4` |

(Cloudinary serves audio files as the "video" resource type.)

## App side (already in the code)

`next.config.ts` rewrites `/ebooks/*` and `/videos/*` to Cloudinary only
when BOTH of these are set on Vercel:

- `CLOUDINARY_CLOUD_NAME` — the account's cloud name
- `CLOUDINARY_MEDIA_ENABLED=true` — the go-live flag

The rewrites are `beforeFiles`, so they win over the local copies under
`public/` while the flag is on. Until the flag is set, the app serves
media locally exactly as before, so the code can ship ahead of the
upload safely.

## Upload — the second assistant's steps

1. Pull the latest `main`.
2. Make the credentials available locally (they are already on Vercel;
   pull them with `vercel env pull` or copy them from the Vercel
   dashboard — never paste them into chat or commit them):
   `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`
   (or the single `CLOUDINARY_URL`).
3. Dry run first — prints all 262 mappings without uploading:
   `npm run media:upload -- --dry-run`
4. Upload: `npm run media:upload`
   The script (`scripts/upload-media.mjs`) signs requests with the API
   secret, skips files that already exist, and is safe to re-run.
5. Spot-check the three sample URLs the script prints at the end — each
   must return HTTP 200.
6. Tell Muse the upload is verified. Muse flips
   `CLOUDINARY_MEDIA_ENABLED=true` on Vercel (or the account owner does)
   and redeploys; from then on the site serves ebooks/videos from
   Cloudinary.
