# Looply web, release notes (2026-11-29, revision 2)

Next.js app (the Looply website). Not the Flutter Huroofi project.

## Revision 2 (later on 2026-11-29)
- Language switch (EN <-> AR) now shows an animated Looply logo: badge pops, both infinity loops draw themselves, letters rise in (about 1.4s, GSAP, transforms and stroke offsets only; skipped for reduced motion). Source: lib/locale-transition.ts, lib/looply-logo-markup.ts, styles/globals.css.
- Footer pattern dots recoloured from coral to purple (public/patterns/loobly-pattern-purple.svg, used by the footer only).
- Test account (shot+...@example.com) and its test child removed from the dev database. Real children untouched.
- Plan prices stay as [Price] placeholders by decision.

## What changed earlier today
- Landscape on phones: the stepping-stones map and island rooms use a wide layout. Portrait phones get a "turn your phone" card; its button tries fullscreen + screen.orientation.lock("landscape"), and falls back to a CSS 90-degree rotation where the browser refuses (iOS). Not tested on a real device.
- Rename Loobly/Lobly -> Looply in UI text, titles, metadata, footer and copy (Arabic keeps "لوبلي"). DB data, IDs, the lobly-map-seen storage key and lobly-* CSS classes are unchanged.
- New logo (infinity concept, no star): nav, footer, loading, 404, headers, language-switch overlay, OG image, favicon, PNG app icons, manifest. Files in public/brand and public/icons.
- Tablet fix: landing hero at 768-1000px.
- Map sky cleaned of baked-in sparkles; sad-boy 404 sprite; loading sprite; hero boy; language toggle fix; landing cream colours and patterns restored.
- Map plays once per child, stored in the database (Child.mapSeenAt).

## Deploy notes
- DB migration needed: new column Child.mapSeenAt. Run `npx prisma db push` against the target database before deploying. (It was already applied to the dev Neon database; nothing was run against any other DB.)
- Create .env yourself (excluded from this archive). Run `npm install`.
- Open items: plan prices ([Price] placeholders), test-user deletion, footer pink dots.

## Revision 3
- Nav logo intro: on first load per session the site nav logo plays a short (~1.1s) motion: badge pop, infinity draw, letters rise. Transforms and stroke offsets only. Static on later loads in the same session and with reduced motion. Gentle hover loop on the infinity (hover devices only). Files: features/landing/components/NavLogo.tsx, styles/nav-logo.css.
- Nav reorder: tabs now follow the landing section order (Islands, Story time, Watch & learn, Games, Plans), each scrolls to its section (new id="plans" on the plans section), the tab for the section in view is highlighted (aria-current), tabs run right to left in Arabic, and all five fit on desktop, tablet and phone.

## Revision 4
- Tablet and phone nav: the five tabs fill the full row in equal columns (no sideways scroll), with much larger icon art and labels that scale with the screen. Checked at 390, 430, 768, 1024 in ar and en.

## Revision 5
- Nav tabs at 1024px and wider (laptops) are back to the Revision 3 desktop layout; the full-width bigger tabs apply only below 1024px (tablet and phone).

## Revision 6 (prune)
- Removed 24 unreferenced public assets (large unused PNGs, MP4s, old register tab art, scratch photo), one unused dependency (@radix-ui/react-dropdown-menu), a stale build cache file and the finished REFACTOR-TODO.md.
- tsc, eslint (0 errors), vitest (42 passed) and `next build` all pass; pages and assets return 200 on a dev run.

## Revision 7 (UX fixes)
- Landing: hero card now leads with "Create account" (free, no card) and a quiet sign-in link; register and login use a slim nav with no section tabs.
- Register: neutral wording "Does your child have special needs? No / Yes" with an adapt-activities note; trust line (free, no card, private); password hint always visible; first invalid field is focused; larger labels, hints and tap targets.
- 404 page fits the first screen; landscape phone books show the full cover; Flash room has Arabic/English labels; quiz prompts translated on Arabic pages; praise text now "أحسنت!".

## Revision 9 (register and login remaster, preview)
- Register and login rebuilt: two numbered steps, playful stage (fox and boy), step path, chunky fields. Two layout previews are kept behind ?v=a and ?v=b until one is chosen.
- New sky background made from CSS and existing island art (lavender gradient, drifting clouds, floating islands, sparkles); reduced motion respected.
- Removed the promo card and mint trust chips; removed the unused auth-body.png.

## Revision 10
- Register/login (A and B): removed the hero photo banner, fox and speech bubble. The sky background carries the page. Only the boy remains, hopping between the step stones (squash, jump, land) when a step is completed. Reduced motion respected.
- Register: parent consent checkbox (required, validated on client and server), "prefer not to say" option (saved as the regular path, no DB change), nickname hint under the child's name, step count unified to 2.
- Login: "forgot password" link shows an info note only. There is no reset backend yet.
- Pruned islands-scene.png.

## Revision 11
- Register/login backdrop is now the painted islands-and-clouds art (public/register/img/islands-scene.png, restored), full-page cover, fixed behind the card, with a soft light veil and a slow drift. Reduced motion stops the drift. The CSS sky (clouds, islands, sparkles) was removed.

## Revision 12 (final)
- Choice cards: one even group (3 equal cards on desktop, stacked on phone, no wrapping). Spacing polish on the register card.
- Direction A only. Removed the B variant, the ?v= switch and all B code/CSS. Register and login: painted islands backdrop, boy hopping across the step stones, consent checkbox, prefer-not-to-say, nickname hint, 2 steps, forgot-password note.

## Revision 13
- Islands screen: the boy now hops between the three islands (walk sprite, arc jump, faces direction of travel), tours them while idle, and hops to the island you tap before it opens. Reduced motion: no hopping.
- sky-bg.jpg: fixed a hard horizontal seam near the top (colour step).

## Revision 14
- Islands screen: removed the hopping walker. The boy (wave, blink, breathing bounce) and the fox (tail wag, sway) now animate in place in the bottom-right corner. Fixed the corner layout so both stand on the grass (they were not positioned absolutely).
- Islands screen is landscape on phones: portrait shows the "turn your phone" card, the button locks landscape or rotates the scene with CSS. The stacked vertical layout now applies only to wide portrait screens (tablets).

## Revision 15
- Islands screen: page, root and scene backgrounds are filled edge to edge (no white at ultra-wide, tall, landscape phone, safe areas or overscroll).
- Corner animation redone as layered parts: boy (eased breathing on the upper body, backpack follows with an offset, random wave that settles to a calm pose), fox (tail wag bursts with decaying swing, head tilt, random ear flick, tiny breathing). Random timers, no whole-sprite bobbing. Reduced motion: static.

## Revision 16
- sky-bg.jpg: removed the remaining seam (rows ~146-178) and a small bright scratch near x=157, y=86-108.
- Boy wave now cross-fades between sprite frames (no snapping). Clips re-recorded with CDP screencast at 47-60 fps (encoded 30 fps).

## Revision 17
- Islands screen: new island art (Happy, Flash, Blue) from the Manus renders, transparent, name plates baked in. Replaces the old webp art; layout positions unchanged (new art aspect ratios match closely).
- Boy blink: closed-eyes copy of the idle sprite sheet (eyes painted shut on the original pixels, boy-blink.webp, lossless webp, supersampled lash arcs), cross-faded in for ~340ms every 3.5-7s. Tracks the current frame, breathing and backpack layers exactly. The separate Manus blink render was not used (front-facing vs the sprite's 3/4 view).
- Production re-measure after the swap: 60fps steady, max frame 16.8ms, 0 frames over 20ms on desktop and landscape phone (30s rAF, shot/ verify scripts).

## r18 (2026-11-29)
- Boy animation: removed hand wave; gentle lean/tilt sway only (ci-lean, 7.2s, ±1.4deg), blink kept, reduced-motion safe.
- Unified the three island name signs: one CSS overlay plate (.ci-plate) with identical style covers the baked Manus signs on Happy, Flash, and Blue islands.

## r19 (2026-11-29)
- Installed the approved Manus sky (public/child-islands/sky-bg.jpg, 3200x1800 q86) behind the three islands; verified seamless edge-to-edge in desktop and phone landscape.
- Name plates rebuilt as a standalone swappable component (IslandPlate.tsx + /child-islands/name-plate.png image asset): rounded wood sign with grain, border, rivets, Baloo 800 live text centered. Replacing name-plate.png with the coming Manus blank plate updates all three islands at once.

## r20 (2026-11-29)
- Swapped in the Manus blank wooden plate (two stacked planks, 4 pegs) as /child-islands/name-plate.png; IslandPlate now renders bilingual live text: Arabic (Baloo Bhaijaan 2, RTL) on the top plank, English (Baloo) on the bottom, dark brown on the light wood.
- Arabic names taken from the app's own explorer content (features/explorer/content.ts ar.islandNames): Happy = الجزيرة السعيدة, Blue = الجزيرة الزرقاء, Flash = جزيرة البرق.
- Plate widened to 72cqw with per-island offsets so it fully covers the baked Manus signs on all three islands (Happy's blue-lettered plank and flowers fully hidden; its plain top rim with the ropes reads as hanging trim).

## r21 (2026-11-29)
- Name plates now follow the app language: one centered line (Arabic only in /ar, English only in /en), locale-driven from explorer content; Baloo Bhaijaan 2 for Arabic, Baloo for English.
- Stories installed: all three interactive books (adam/omar/tala) now serve from public/ebooks/ with the compressed Drive assets (JPEG q82, MP3 96k). ebooks.ts references fixed to the real files (slide .jpg extensions, back.jpg, cover_home.jpg as profile; cover_adam.jpg/cover_omar.jpg created from the home covers). All 225 asset references verified resolving; /en/book/adam renders with zero failed requests.
- Media cutover config: next.config.ts rewrites /ebooks/* and /videos/* to MEDIA_BASE_URL when set, so Cloudinary URLs drop in via one env var at deploy with no code changes. public/ebooks and public/videos stay out of the app zip.

## r22 (2026-11-29)
- Happy Island art swapped for the sign-free Gemini edit (gem-happy-nosign, 1152x922 lossless webp): baked plank, ropes and flowers gone; the plate now hangs clean below the island, same as the others. Blue and Flash still use the covering plate until their sign-free art arrives.

## r23 (2026-11-29)
- Blue Island art swapped for the sign-free Gemini edit, re-keyed from the magenta plate with un-premultiply + despill (gem-blue-nosign-magenta source): no magenta fringe on the pastel sky, water-drop signpost kept. Blue plate moved below the island (no baked sign left to cover).
- Happy scaled up (28% -> 32% width) to match Flash/Blue visual size after the tighter sign-free crop.
- Known: Happy's keyed edge has a 1-2px magenta fringe visible on flat pink; 1px alpha erode + feather planned next run.

## r24/r25 (2026-11-30)
- All three islands now use the sign-free v2 Gemini set (Flash new, Happy v2, Blue v2, pre-keyed with despill), tight-cropped to content. Blue's old transparent padding (24% of width) was why it rendered smaller; crops + equal-area widths (happy 32 / flash 36 / blue 31) make the three match visually.
- Games integrated: Scoops & Smiles and Little Baker assets squashed 109MB -> 12.5MB (PNG/JPG -> webp q88, 150 refs rewritten), mounted at /games/scoops and /games/little-baker; both boot with zero failed requests.
- Island rooms wired per the confirmed placement: Flash "Games" tile -> Scoops; Happy "Games" tile -> Little Baker; Happy "Watch & learn" tile -> in-app video overlay playing /videos/happy-intro-en.mp4 or -ar.mp4 by locale (82s EN/AR Tala intro, h264 crf26 faststart). Happy's tile art is video-first, so tags/links follow the art order.
- MEDIA_BASE_URL rewrite extended to /games/:path* for the future Cloudinary cutover.
- rAF re-check on the picker: steady 60fps, max 16.8ms, zero frames over 20ms (desktop + landscape).
- Note: Happy room tile art has baked Arabic labels; the locale chips sit on top of them. If unwanted, need label-free tile art.

## r26/r27 (2026-11-30)
- Happy room tiles: label-free Manus art installed (video clapper 1030x1024, gamepad 1049x1024, castle 976x1076). Castle shipped from the keyed version with only a 1px edge erode + feather - re-keying the magenta raw and broad despill both damaged the translucent purple cloud gloss; verified clean on the real room background (no pink fringe, sparkle glow reads as art).
- Tile labels are now live text on the cloud plates: Baloo 2 800 EN / Baloo Bhaijaan 2 AR, one language per locale, white with soft purple shadow. The old white chip is gone on Happy.

## r28 (2026-11-30)
- Happy room cloud labels re-aligned per user feedback: measured each cloud plate's bbox in the label-free art (cloud spans ~68-96% of tile height; x-center 48.7/50.5/49.6% per tile) and centered each live label on it instead of one shared position.

## r29 (2026-11-30)
- Happy room cloud labels enlarged ~23% (clamp 18px/2.85vw/37px) per user request; still centered on the cloud plates, longest labels ("Watch & learn" / "شاهد وتعلّم") fit with margin in both locales.

## r30 (2026-11-30)
- Happy cloud labels repositioned per user feedback ("not right" - too far left, touching the star, a bit high). Each label is now optically centered in the free area of its cloud plate between the front star (left) and the partial star (right edge), measured per tile from the label-free art at label height: video x 55.8% (was 48.7%), games x 63.1% (was 50.5%), stories x 54.3% (was 49.6%). Labels lowered from bottom 15% to 11%/11%/12.5% so they sit in the middle of the cloud's visible body. Verified EN+AR at desktop 1440px and tablet 820px widths; longest labels keep a clear gap from both stars.

## r31 (2026-11-30)
- Live site-font labels (one language per locale) now on ALL room tiles, not just Happy:
  - Happy: labels raised slightly (bottom 13%/13%/13.75%, halfway back toward r29) per user feedback; still optically centered in the cloud free area, clear of the stars.
  - Blue: the plates had BAKED Arabic labels (فيديو / ألعاب / قصص) - removed them programmatically from the art (gradient-matched inpainting, rivets/gloss preserved) and centered live labels on each plate. Fixed the blue TAGS order to match the art (video/games/stories). NOTE: blue-game-1's TV screen still has small baked scene text "Mini-Tutoriel" (German) inside the video-player illustration; flagging for a future art pass.
  - Flash: no plate in the art, so the label floats on the lower body of each tile in the same Happy style (white Baloo, purple shadow) plus a wider soft glow for readability on busy pixels.
- eslint: ignored vendored game bundles (public/games) and local harness dirs; the 7 no-this-alias errors were all in the vendored Scoops code.
- Verified EN+AR, desktop 1440px + tablet 820px, all three rooms. tsc/build/vitest green (42 passed, 4 skipped).

## r32 (2026-11-30)

- **Forgot-password reset flow**: /forgot-password requests a reset link (nodemailer; SMTP_URL env, console fallback when unset), single-use hashed tokens (PasswordResetToken, 1h expiry), /reset-password sets a new password and signs in. Login page links to it. EN+AR copy. 7 new tests (tests/password-reset.test.ts).
- **Live room HUD replaces the baked HUD artwork**: the stars/"20 min"/lock pill is now a real component (RoomHud) on all three rooms. Stars fill from the child's IslandProgress (video watched, story completed, game unlocked); the timer shows the real remaining minutes of today's 20-minute play window (checkChildSession) and counts down live; the lock links to the parent dashboard. Baked room-flash-hud.webp / room-blue-hud.webp deleted. RTL mirrors correctly.
- **Flash tile labels sit in a purple pill** (button-plate style) instead of bare floating text.
- Gates: tsc 0 errors, eslint 0 errors/1 warning (pre-existing), vitest 49 passed/4 skipped, next build OK.

## r33 (2026-11-30)

- **HUD chip font changed to a Cooper-Black-style face**: the live "20 min" / stars / lock pill now sets its minutes text in Corben (Google Fonts, SIL OFL - the open-licensed Cooper Black lookalike). Arabic glyphs fall back to Baloo Bhaijaan 2, the rounded Arabic face the rooms already use. Loaded via next/font as --cooper in app/[locale]/layout.tsx.
- Gates: tsc 0 errors, next build OK.

## r34 (2026-11-30)

- **HUD chip icons restyled to the glossy game look**: the live pill now uses the original artwork icons (gold/lavender glossy stars, green clock, lavender lock circle), sliced from the baked HUD art with flood-key alpha extraction; the empty star is the gold star's silhouette recolored to lavender with its gloss preserved. Replaces the flat lucide icons. Values still fully live.
- **Fox is now real painted layers** (from the Manus art pass): 5 RGBA layers on the original 300x345 canvas (tail, body, head, ear-left, ear-right) replace the clip-path fakes. WAAPI idle updated: tail wag clamped to +/-8deg, head tilt +/-2.2deg, right-ear flick +/-5deg, new left-ear twitch -4deg. Pivots per the art pass (tail 70%/56%, head 38%/52%, ear-right 62%/22%, ear-left 24%/16%). Rest composite matches the original sprite; junctions verified clean at all rotation extremes.
- Gates: tsc 0 errors, next build OK.

## r35 (2026-11-30)

- **Fox layer edge + seam cleanup**: all 5 fox layers defringed (edge ring recolored from opaque interior, 1px alpha erode + 0.6px feather; layers rebuilt from the original Manus PNGs, saved lossless). The body layer's hidden black backing under the head/ears (~12.5k px, exposed as a black crack when the head tilted) inpainted with surrounding fur tones; the black zigzag hairline at the head/ear seam is gone. Verified rest + all rotation extremes (tail +/-8/-6, head +/-5, earR +5, earL -4) on green (96,142,74) AND dark (38,30,58) backgrounds at 5x, plus in-app screenshots.
- **Boy sprite defringed**: the boy sheets (idle-front, blink, walk) had 72% whitish semi-transparent edge pixels (the white fringe on his hair/body). Same pipeline applied; verified on green + dark at 4x and in-app. Layered re-cut of the boy (like the fox) is with the Manus art pass; animation rebuild follows when the layers land.
- Gates: asset-only release, no code changes; prod server re-verified (chunks 200).

## r36 (2026-11-30)

- **Fox layers replaced with the Manus v2 set**: the r35/r36 procedural fills are gone entirely. The new art-pass layers put real fur-sampled fill behind the head (no black backing), fur under both ear bases, and a clean left-ear notch (dark knot removed); the bow on the head is part of the new art and stays. Swapped in as lossless webp, same 300x345 canvas and pivots. Verified at the app's true extremes (tail +/-8, head +/-2.5, earR +5/-2, earL -4) and beyond (head +/-5) on green (96,142,74) and dark (38,30,58) at 5x, plus in-app forced-pose screenshots. No black crack, blob, or flat patch at any reachable pose; a faint fur-tone seam line along the head edge is visible only at 5x magnification at extremes.
- **Boy is now real painted layers** (Manus art pass delivered): 4 RGBA layers on a 146x284 canvas (backpack, body, head, head-blink) replace the sprite-sheet idle and the clip-path fakes. New idle: container lean (CSS), breathing body (CSS), WAAPI head tilt +/-4deg around the neck (pivot 50%/38%, blink head tilts in sync), WAAPI backpack sway +/-3deg (pivot 62%/30%), blink swaps the head layer (340ms cross-fade, same cadence as before). Verified rest, tilt +/-4, pack +/-3, blink frame and combined extreme in-app; no gaps at neck or straps.
- **Media now ships inside the release zips**: one zip per content pack, each under 20MB so they can travel any chat channel: looply-r36-code.zip (11.2MB, the app without media), looply-r36-ebooks-{adam,omar,tala}.zip, looply-r36-games-{little-baker,scoops}.zip, looply-r36-videos-happy-intro-en.zip, and looply-r36-videos-happy-intro-ar.zip + .z01 (the Arabic intro is 19.2MB zipped, so it ships as a 2-volume split zip - keep both parts in one folder and open the .zip). Unzip everything into the same folder to get the full app; media zips only carry their public/ subfolders.
- Gates: tsc 0 errors, next build OK, prod server re-verified on :3100.


## r39 (2026-11-30)

- **New game: Swimming Girl** (`public/games/swimming/`), from the `swaming_game_modern` Drive delivery. Only the 104 files the game actually loads ship (unused raw art left out), images size-capped at 1280px and recompressed in place (~32MB shipped instead of ~49MB). Added the standard exit button (back to the island room). Wired to the Blue Island room's Games tile, which previously fell back to the story book like every other Blue tile.
- **Password reset is now truly atomic**: burning the token and setting the new password run in one interactive transaction, matching what the comment always claimed.
- **Mail hardening**: reset links are never logged outside development, and a missing `SMTP_URL` in production throws instead of silently dropping the reset email. `appBaseUrl()` now reads the documented `NEXT_PUBLIC_SITE_URL` first.
- **Rate limiting** (in-memory, `server/auth/rate-limit.ts`): 10 sign-in attempts per account per 15 minutes (reset on success), 5 password-reset requests per account per hour, both failing quietly.
- **Locale-aware auth pages**: NextAuth `pages` now points at a new locale-neutral `/login` route that redirects to `/ar/login` or `/en/login` by `Accept-Language`, query string preserved (verified live for both locales).
- **Story page order fixed**: Omar's and Tala's `storyPages` are sorted by slide — their school chapters had the outcome pages before the quiz pages they answer (Adam was already in order). The set of pages is unchanged.
- **Dead code removed**: `ISLAND_ART` pointed at `public/explorer-kidz/landingPage/threeIsland/*.png` files that no longer exist and was not rendered anywhere; the export and its references are gone.
- **CI added**: `.github/workflows/ci.yml` (lint, tsc, tests, build) — the workflow `readme.md` already referenced.
- Note: Tala quiz 19 reusing quiz 15's happy/sad reaction pair (image26/image27) was re-checked against the artwork — both are the classroom questions and the pair is a generic classroom reaction, so it stays as delivered.
- Gates: tsc 0 errors, eslint 0 errors, vitest 49 passed / 4 skipped, next build OK, production server smoke-checked (`/en`, `/ar` 200; unknown paths 404; `/login` redirects verified).

## r40 (2026-11-30) — design-system quick wins

- **Fonts: seven families down to five.** Nunito and Fredoka are no longer loaded. Dashboard and book headings now use Baloo 2 / Baloo Bhaijaan 2 (already shipped for the landing), and dashboard/register body text uses Poppins / Cairo. This also fixes the book's six literal `"Fredoka"` font stacks, which only ever rendered for visitors who happened to have Fredoka installed locally. Kept: Poppins, Cairo, Baloo 2, Baloo Bhaijaan 2, Corben (the HUD chip's Cooper-style face is a deliberate design choice).
- **Motion tokens**: `--dur-fast` (200ms), `--dur-med` (250ms), `--dur-slow` (400ms), `--ease-out`, `--ease-inout`, `--ease-playful` now live in `styles/globals.css`, and the app-native stylesheets (island rooms, map, nav, book, chapter select) use them in place of the dominant ad-hoc values — a pure refactor, no timing changes. The exported landing/dashboard/register styles keep their own scoped values for now. Also documented that `--color-play-coral` is a legacy name for the brand purple.
- **Calmer character idle**: the boy/fox WAAPI bursts in the island rooms now space out 4x after 12 seconds without interaction and never fire while the tab is hidden, so constant background motion stops competing with reading and play. `prefers-reduced-motion` behaviour is unchanged.
- Gates: tsc 0 errors, eslint 0 errors, vitest 49 passed / 4 skipped, next build OK.

## r41 (2026-11-30) — design audit fixes: language, order, dashboards

- **Missing 404 mascot generated**: `globals.css` animated `.lobly-sprite-404` from `/explorer-kidz/home/notfound-sprite.webp`, a file that never shipped — the 404 character was invisible for every visitor without reduced-motion. A real 60-frame sheet (10x6, 270x480 frames, matching the CSS spec exactly) was generated from the existing `notfound-still.webp` artwork with a soft float/breathing cycle, so the character stays on-model.
- **Island order is now enforced in the rooms** (video -> story -> game), matching the play hub: tile kind is derived from each tile's own label, the story tile is locked until the island video is finished, and the game tile is locked until the story is finished. Locked tiles render disabled with a lock badge and never navigate. This also fixes Flash's and Blue's "Watch & learn" tiles, which previously opened the story book under a video label. Watching the room video to the end now records progress (`POST /api/island-progress`), and finishing all three chapters of an island's book claims the story step (`/api/child-progress`), awarding the stars exactly once and unlocking the game.
- **Language follows the selected locale into the games**: room game tiles pass `?lang=<locale>`; Swimming Girl's canvas UI (title, level select, pause, finish, boost, level label) is fully translated for `?lang=ar`; Little Baker's entry pages forward the query so its bilingual stages receive it. (Scoops and the rest of Little Baker remain English-only inside — they need a dedicated translation pass; the app shell, books, videos, and landing are fully bilingual, verified: the Arabic landing renders zero leftover English text.)
- **Landing dead links removed**: the seven `href="#"` teaser links (six game cards for games that do not exist in the app, plus "Let's Watch") now point at the register gate (`#register-required`), consistent with the plan cards.
- **Parent/admin dashboard professional theme**: an appended theme layer over the export in `dashboards.css` — cool neutral ground, white cards/sidebar with hairline borders and soft shadows, professional type weights (display font kept for the logo only), calmer buttons without the hard offset shadow, table row hovers, and visible focus outlines.
- Gates: tsc 0 errors, eslint 0 errors, vitest 49 passed / 4 skipped, next build OK; smoke-tested sprite 200, 404 page, swimming strings, /ar.

## r42 (2026-11-30) — room order display, lock badge, dashboard tone

- **Tiles now display in step order**: island rooms render video -> story -> game left-to-right in English and right-to-left in Arabic, whatever order each island's art files use (previously the art order leaked through, so one room read video/game/story and another game/video/story).
- **Lock badge redesigned**: the tiny corner dot was easy to miss; locked tiles now dim their art and carry a large centered pill (lock icon + "Locked" / "مقفل") with a gold ring.
- **Parent dashboard is playful again**: the r41 professional layer is replaced with a playful-clarity layer — the warm candy palette and display headings stay, with a bigger base size, darker helper text, chunkier bordered cards, the classic hard-shadow buttons, and visible focus outlines for clarity.

## r43 (2026-11-30) — landscape everywhere, self-playing stepping stones

- **Landscape across the whole child journey**: the island rooms and the stepping-stones map already used `LandscapeFrame`; now the play hub, the cooldown (rest) screen, and the chapter-select screen use it too, so from the moment a child enters, every child-facing screen prompts for landscape on portrait phones and can lock or CSS-rotate into it. The book reader keeps its own full-screen fixed stage, which is already a wide scene by design.
- **The stepping stones play themselves on first entry**: the explorer boy now hops stone to stone automatically (a short beat after landing on each stone) until he reaches the island, which then opens as before — no tapping required. Tapping a stone still works and simply takes over the pace. Reduced-motion visitors get the same sequence as instant settles.

## r44 (2026-11-30) — the book trap and the frozen timer

- **Stories trapped the reader in a loop**: the book's exit pushes the chapter picker, and the picker's back button used `history.back()` — which lands straight back inside the book. Reader -> picker -> reader forever, with the island home unreachable from the UI. The picker's back now goes deterministically to the child's island home (dashboard fallback when no child is active), so the escape path is reader -> chapters -> island.
- **The play timer never actually ran for most children**: play sessions were only started by the play hub, but children enter through their island home, which merely read the session check. With no session ever started, the used time stayed zero and the HUD always showed a fresh 20 minutes. The child home now starts the session when one is not running, redirects to the rest screen when today's window is used up, and the island rooms render `SessionKickout` so the visit ends when the window ends there too (previously only the hub enforced it).
- Room HUD now ticks every 5 seconds and shows "< 1 min" / "أقل من دقيقة" in the final minute instead of rounding up to a full minute.

## r45 (2026-11-30) — parent dashboard: clarity and ordering pass

- **A real child switcher**: the header name pills were inert spans while the whole page silently showed the first child's data. They are now links (`/dashboard?child=<id>`), and the hero, weekly bars, skill rings, plan and energy sections all follow the selected explorer. An unknown `?child=` falls back to the first child.
- **Honest navigation, in page order**: the sidebar no longer promises features that do not exist — "Messages" pointed at an add-child promo card and "Settings" at the add-child form. The nav is now Home, My children, Progress, Learning plan, Screen time, Add child, in exactly the order the sections appear on the page.
- **Page reordered, duplication removed**: sections now run hero -> stats -> children -> progress -> plan/energy -> tip -> add-child form. The standalone "ready to play" card (a third copy of the play CTAs) and the badges card (a repeat of the stats row) are gone, and the fake-messages card with them.
- **Stat notes say something**: the lessons/stars/streak subtexts repeated their own labels or values; they now read "Across all islands", "From finished stories" and "Days in a row" (with Arabic equivalents).
- **Mobile gets chrome**: below 900px the sidebar and header disappear, which used to strand parents with no navigation, no language switch and no sign-out. There is now a compact top strip (logo, language, sign out) and a bottom tab bar with the main destinations. The decorative header bell (it never did anything) is removed from the parent header.

## r46 (2026-11-30) — dashboards simplified for parents (and the admin one too)

Parent dashboard, rebuilt around three questions — how much did they play, how far did they get, what do I do now:
- **Explorers first**: big per-child cards with a coloured initial avatar (each child gets a pastel identity colour), stars and energy at a glance, one large Play button, and a Details link that switches the page's data. The selected card is ringed in the child's colour.
- **One summary strip** replaces the four stat cards: stars · minutes · streak days · energy on a single line.
- **One next-step card** with the fox mascot replaces the big hero and the duplicate title row: one line ("{name} is ready for the next adventure") and one button.
- **Everything else folds into a "More details" section**: weekly chart, growth rings, learning plan, screen time and the tip. An all-zero week now shows "No play yet this week 🌱 Start the first adventure!" instead of an empty chart, and an empty growth card says so too.
- **Add child is a small button** that unfolds the form in place, not a full form on the home screen. Sidebar is four items (Home, Children, Progress, Settings — plan and screen time live under it in More).
- **Shorter words**: "A healthy play rhythm: 0 of 40 minutes used today" is now "🕒 0 / 40 min"; "a fresh visit opens the next day (24h)" is "🌙 Next visit opens tomorrow" / "🌙 الزيارة الجاية بكره"; the progress footer is "Every step counts 🌱" / "كل خطوة تفرق 🌱". Names get `dir="auto"` so Arabic and Latin names stop breaking each other's reading direction. Eyebrow text is darker, helper text is 14px minimum, card gaps are wider, and the mascot waves / the summary star sparkles (both stop under reduced motion).

Admin dashboard (untouched by the r45 pass — now given the same treatment):
- Nav matches the page and tells the truth: Overview, Reports, Content, Families, Roles, and the activity card labelled by its real title ("Around Looply") instead of "Support". The "Settings" item pointed at an invisible 1px span; both are gone.
- The paths donut centre hardcoded "100%" while its legend showed the real split; it now shows the actual normal-path percentage. KPI cards no longer repeat "last 7 days" under totals it does not describe, and the inert "View all" pill is removed.
- Admins get the mobile top strip and bottom tab bar too.

## r47 (2026-11-30) — stories open in landscape on phones too

- **The book reader never got the landscape treatment**: every other child screen uses `LandscapeFrame`, but the chapter reader rendered its fixed stage raw, so on a portrait phone the 800x550 book shrank to a small strip (92vw wide, 60vw tall) in the middle of a tall screen with no rotate prompt. The reader page is now wrapped in `LandscapeFrame` like the rest of the child journey.
- **Frame-aware book sizing**: inside the CSS-rotated frame, the book stage now fills the frame instead of the portrait viewport (`width/height: auto` against the frame box) and sizes the book with the frame's swapped units (`--lvw`/`--lvh`), mirroring the existing landscape-phone sizing rules. The chapter select's `100dvh` min-height is likewise capped to the frame when rotated.

## r48 (2026-11-30) — parent dashboard: un-squash the next-step card, tame the scrollbar

- **The "next step" card collapsed to 48px on desktop** (verified by reproducing the dashboard in a headless browser): it is a grid item of the height:100vh `.L-main` grid with `overflow:hidden`, which zeroes a grid item's automatic minimum size, so the row sized to the padding alone and the mascot, heading and Play button were centre-clipped — the heading hid behind the fixed header and only the button's top half showed. `.L-main` rows now size to content (`grid-auto-rows: max-content`); the card renders at its full 150px.
- **The dashboard's scrollers no longer inherit the site's brand-purple scrollbar.** globals.css paints scrollbar thumbs #7B2FE0, and on the parent's setup that rendered as a wide purple column down the content. `.L-main` and `.L-nav` now use a slim 10px neutral-lilac scrollbar (webkit + standard properties) scoped to the dashboard shell.

## r49 (2026-11-30) — book arrows/audio, landscape prompt once, sticky nav, admin script

- **Book arrows pointed against the reading direction in Arabic.** The controls bar is laid out physically, so the forward button showed a right-pointing arrow (which reads as "back" in an RTL book) and vice versa. Icons and the keyboard arrows now follow the locale: in Arabic, forward is the left-pointing arrow.
- **Book audio is one unified, preloaded system.** Narration, question audio and the win/wrong/question effects used to load on demand per page (three ad-hoc <audio> tags), so clips started late. All of a chapter's clips now preload into one cache on mount, page turns play instantly, and the play button shows a spinner while a clip is still buffering.
- **"Turn your phone" asked once per session, not once per screen.** The landscape fallback is remembered in sessionStorage, and the frame no longer tears down the orientation lock/fullscreen on every screen change inside the child journey; the dashboards and the public site release the lock when they mount (new OrientationUnlock beacon).
- **The public navbar now follows the reader**: `.site-nav` is sticky on the landing, registration, sign-in and get-started screens (verified in a browser: it stays pinned while scrolling).
- **Admin accounts**: there is intentionally no admin in the code or a seed — admins exist only as role=ADMIN rows in the database. Added `scripts/make-admin.mjs` (`npm run admin:make -- <email>`, `--create` with ADMIN_PASSWORD env) to promote or create one safely with the app's own scrypt hashing.

## r50 (2026-11-30) — play time was counting zombie windows (and the purple column explained)

- **Root cause of the absurd play times** ("26059 / 40 minutes today"): a play session is only closed when the child's *next* visit starts a new one. A window left open and closed days later stored its whole span as play, and the dashboard attributed all of it to the closing day. One sitting now counts at most the daily limit (20 min) in the parent dashboard and the admin totals, activity is attributed to the day the sitting *started*, and `startChildSession` closes stale windows at their honest end (start + daily limit) so stored data stays truthful.
- **The tall purple column on the parent dashboard was this same bug**: the week chart sized its tallest bar at minutes × 3.4px with no cap, so the zombie day's bar grew to ~88,600px and painted a brand-purple column up the whole page (reproduced in a headless browser with the parent's numbers). With honest minutes it cannot recur; the bar height is additionally capped at 110px as a hard guard.
- The energy refill buttons now name their child ("Refill energy · karim") — with two explorers the identical buttons were indistinguishable.
- Tests updated for the sitting cap and the new close-stale-windows transaction shape (49 passing).

## r51 (2026-11-30) — Omar & Tala stories restored to the original reading order

- **The stories were broken by page order, not by files.** Every image, sound, narration timing, question and quiz image in the app is byte-equivalent in content to the author's final exports ("final 12" Drive folder, Nov 29) — verified by perceptual image comparison and audio-duration checks. What differed was the reading order of Omar's and Tala's books: an earlier fix round sorted story faces by slide number, but in the originals the school chapters deliberately place the teaching spread *before* its question even though its slide number is higher (Omar: 18 before 15, 22 before 19; Tala: 14 before 11, 18 before 15, 22 before 19). Sorted, a child was asked "Choose the red circle" before ever seeing "This is a circle!".
- Omar and Tala `storyPages` now follow the exports' exact sequence (same page set, verified). Adam's order already matched and is untouched. A regression test pins both sequences so a future "sort" cannot silently break the stories again.
- Noted but left alone: a handful of Adam/Tala captions in the app are punctuated/polished variants of the exports' raw captions (e.g. "Good morning! The alarm rang and Adam woke up."); the exports' newer game zips (cupcake, ice cream) in the same Drive folder were not touched.

## r52 (2026-11-30) — performance: cached media, pre-warmed book audio, lighter intro video

- **Static media is finally cached.** /ebooks, /games, /videos and the artwork folders were served with no cache headers, so browsers re-downloaded story audio, game assets and images on every visit. They now send `Cache-Control: public, max-age=2592000, stale-while-revalidate=604800` (verified live against the production build) — repeat visits load sounds and games from the local cache instantly.
- **Book audio warms up before the reader opens.** The r49 audio cache became a shared module (`features/explorer/audio-cache.ts`); the chapter-select screen now preloads the first open chapter's narration/questions/sfx while it idles, and any chapter on hover/tap of its card, so the first page turn in the reader no longer waits on the network.
- **The Arabic island intro video was 20 MB** (1080p, while the English one is 720p). Re-encoded to 720p CRF 28 with faststart: 11.6 MB, same duration, frame difference negligible (0.43/255). The English video was remuxed with faststart too, so both start playing before they finish downloading.

## r53 (2026-11-30) — the public nav mirrors with the page direction

- The site nav was pinned to the English arrangement in both locales (logo left, language toggle + sign-in right) — on the Arabic site that reads backwards. The nav now follows the page direction: Arabic puts the logo at the right and the toggle + sign-in at the left; English keeps logo left, actions right. The switcher itself keeps its internal EN | عربي order, so its thumb never flips.
- The wordmark SVG steps down on phones (64px → 44px tall, 38px under 480px), so the logo and the actions always share the first row instead of wrapping onto two rows on narrower phones, and the sticky header takes less of the screen.

## r54 (2026-11-30) — Little Baker: restore the two missing chocolate-bowl images

- The batter ("Let's Mix") stage showed red "Missing asset" errors and a broken bowl in the middle of the table: its asset manifest asks for `chocolate section/Gemini_Generated_Image_ai6djyai6djyai6d (6).png` (bowlChocoAdded) and `chocolate section/WhatsApp Image 2026-11-20 at 1.46.45 AM.png` (bowlChocoReady), but only .webp conversions of those images were in the repo. The original PNGs were recovered from Ahmed's `cupcake_updated.zip` in the Drive "final 12" folder, verified as the same images at the manifest's exact dimensions (2048×2048 and 1254×1254), and added at the referenced paths. No game code changed. A base-aware audit of every asset reference in Little Baker found no other genuinely missing files (the remaining hits were comments and working ../ fallbacks).

## r55 (2026-11-30) — chapter picker header + registration auto sign-in fix

- Chapter-select page (per Ahmed): the small book cover and the subtitle line at the top are gone — the page now starts with the story title, followed directly by the chapter cards.
- Registration: after a successful sign-up the parent was left stuck on the "account created" message instead of entering the dashboard. The auto-sign-in effect cancelled itself (it depended on the signingIn state it set, so its cleanup dropped the redirect after signIn succeeded). The attempt is now guarded by a ref and runs exactly once: account created → signed in → redirected to the parent dashboard (admins to the admin dashboard).

## r56 (2026-11-30) — Cloudinary media cutover kit (inert until enabled)

- Upload layout defined: public/ebooks + public/videos map to Cloudinary under a `looply/` prefix with the same folder structure; images use the image resource type, audio/video the video type (262 files). `scripts/upload-media.mjs` (`npm run media:upload`, `--dry-run` supported) performs signed uploads from env credentials and skips existing files.
- next.config: when CLOUDINARY_CLOUD_NAME is set AND CLOUDINARY_MEDIA_ENABLED=true, /ebooks and /videos rewrite to Cloudinary (.mp3 → video base, everything else in /ebooks → image base, /videos → video base). The rewrites are beforeFiles — the default afterFiles never fired while local copies exist under public/ (this also fixes the legacy MEDIA_BASE_URL path, switched to beforeFiles). Routing verified locally against the real cloud name: the proxy targets the exact designed URLs (Cloudinary answers 404 until the upload runs; the sandbox's TLS proxy blocks the local proxy check itself, which does not affect Vercel). Full runbook: docs/cloudinary-media.md.

## r57 (2026-11-30) — book narration fixed (page order), loading indicators, game exits

- ROOT CAUSE of the silent/misaligned chapter narration (present since the original conversion): the reader resolved a spread's trigger slide from config[spread * 2], but config[0] is the cover — the visible spread's left face is config[spread * 2 + 1]. Every narration and quiz trigger therefore landed one spread late, the first spread played nothing, and the first clip heard belonged to another page. slideOf/isQuestion now read the left face, exactly as the author's export keys narration/quizzes (NARRATION[L.slide]). A data-level regression test pins every chapter's narration keys to spread left faces (59 tests pass).
- Opening a book now starts it: tapping the cover (or Play) turns onto the first spread and its narration starts immediately (150ms after the turn, was 700ms after a separate press).
- Loading indicators everywhere media loads: a spinner over the book stage while the visible spread's images or narration are loading; a spinner over the island intro video until it can play (and whenever it buffers); a loading overlay in every game until its page finishes loading.
- Every game gets an exit button (public/games/shared/looply-game-ui.js, injected into all 11 game pages): returns to the child's island room via the ?returnTo= the app now passes when launching a game (kept in sessionStorage across in-game stage pages), falling back to history back, then the locale home.
- scripts/upload-media.mjs: re-runs now genuinely skip existing assets — existence is checked with a HEAD request on the delivery URL before uploading (the upload API with overwrite=false could still accept the bytes and answer 200 existing:true, so run two re-sent everything); public_ids are normalized to forward slashes so they are identical on Windows and POSIX.

## r58 (2026-11-30) — QA pass: game cache split, shared exit polish, tablet plate

- Cache: /games/:path* no longer takes the 30-day media cache for code. Game HTML/JS/CSS now revalidate on every visit (max-age=0, must-revalidate) so players pick up new game builds immediately (r57's exit buttons were stuck behind month-old cached pages); only game media extensions (png/jpg/webp/svg/gif/mp3/wav/ogg/mp4/webm/woff2) keep the long cache. Verified locally per file type.
- Shared game chrome (looply-game-ui.js): on pages with their own exit button (the three games' start screens: #btn-exit / #exitBtn / exit art) the shared purple Exit hides itself while the native one is visible and returns on later stages (MutationObserver) — no more duplicate exits. In Arabic the button now sits on the RIGHT with a right-pointing arrow (RTL). Portrait phones get the app's rotate hint ("Turn your phone sideways" / "لف موبايلك بالعرض") over the squeezed game strip.
- Island picker, tablet portrait (820x1180 layout): the Flash name plate dangled past its art's narrow rock tip into the clouds; raised to bottom: 13% inside that layout so it rests on the island's body like the other two. Verified in a local harness with the real CSS/art at 820x1180 (before/after screenshots).

## r59 (2026-11-30) — Tapping the book opens it

- Live QA found the story narration order fixed (spread 1 plays page 1's clip) but a tap on the book cover did nothing: the pages had no click handler at all, so only the small Next/Play control buttons could start the story. The book now responds to taps: on the cover any tap opens the story onto spread one with narration; while reading, tapping the right half turns forward and the left half turns back (the sheets physically flip from the right edge in both languages). Quiz overlays and the unsolved-question guard are unaffected (the overlay sits above the stage; next/prev already refuse during a quiz).

## r60 (2026-11-30) — Scoops and Little Baker speak Arabic

- Both games now honour ?lang=ar end to end, following the Swimming Girl pattern: a small i18n module per game (scoops/js/i18n.js, little-baker/shared/i18n.js) resolves the language from the URL, keeps it in sessionStorage across stage changes, and carries it through every in-game navigation (withLang). English remains the default and the canonical string — translation happens at display time, so game logic/ids never change.
- Scoops: level names, cone/flavour/topping labels, customer names, step hints, all feedback toasts, orders badge, win/lose popup labels and every aria label translated; static HTML swapped via data-i18n attributes.
- Little Baker: the intro and ending chats with Mama (9 + 8 lines), batter step instructions and toasts, the wrong-ingredient dialog, level-select toasts, the Done button and all aria/alt text translated. The microwave stage was already bilingual — it now actually receives the language, because the batter stage forwards it (and forwards it on to the frosting stage).
- Text baked into artwork (logos, level-label images, the win ribbon) stays as-is — that is art, not code. Little Baker's recorded English voiceover is unchanged, as agreed; only on-screen text is translated.
- Verified locally in a real browser: full Arabic flow for both games (title -> levels -> gameplay), Arabic persists without the URL param via sessionStorage, and English mode is byte-for-byte the old behaviour.

## r61 (2026-11-30) — Scoops: broken star images fixed

- Found by the live Arabic check (it affects English too — a leftover from the original PNG-to-WebP conversion): the star icons were referenced as star_filled.png / star_empty.png in three configs (game HUD, level select, win popup) but only .webp files exist, so the HUD stars broke as soon as the engine reset them and the level/win stars never loaded. All six references now point at the .webp files; the unused btn_back.png reference was corrected the same way. Verified locally: HUD and level-select stars load, no 404s.

## r62 (2026-11-30) — sessions are re-validated against the database

- JWTs live 30 days, and until now nothing re-checked them after sign-in: disabling or deleting an account (or revoking its ADMIN role) left the live token fully working until it expired. requireSession now re-validates every session against the users table (new validateSessionUser in server/auth/guards.ts): a missing or disabled account is sent to sign-in, and the session carries the database's current role, so admin role grants/revokes apply on the very next request. The two progress API routes validate the same way and answer 401. A database error deliberately keeps the session — a transient outage must not sign everyone out; only a definitive answer invalidates a token. Four new guard tests pin the deleted/disabled/revoked/granted cases (63 tests pass).

## r63 (2026-11-30) — quiz overlay showed the wrong faces (questions restored to the exports)

- Ahmed reported the story questions were broken. A full audit of all nine chapters against the authors' original exports showed the book DATA is identical to the originals — every face sequence, question spread, correct side and reveal image matches. The breakage was in the reader: the quiz overlay read its two option faces from config[spread * 2] / config[spread * 2 + 1], one face too early (a leftover of the pre-r57 indexing; r57 fixed the trigger and narration but not the overlay). The overlay therefore showed the previous spread's right page as the "left" option, put the question's left option on the right card, hid the right option entirely, and judged taps against the real left/right — so the picture that looked right was marked wrong. The overlay now takes the spread's own two faces via a shared quizFaces helper (features/explorer/book-faces.ts): config[spread * 2 + 1] and config[spread * 2 + 2]. New tests/book-quiz.test.ts pins all nine chapters against the exports (question spreads, option images, correct sides, right/wrong reveal images) and the overlay geometry itself — the test fails on all nine chapters with the old indexing and passes with the fix (72 tests pass).

## r64 (2026-11-30) — question audio plays on its own when the question appears

- Ahmed asked for the books' questions to speak automatically, without pressing play. They were designed to (openQuiz -> speakQuestion), but the spread effect re-ran the moment the quiz opened — quizSpread is one of its deps — and its first act was stopPlayback(), pausing the question clip in the same instant it started; a question only ever spoke after tapping the sound button. The effect now returns early while the quiz overlay is open (the quiz owns the audio: question clip, then the right/wrong/win sounds), and page narration order is untouched. Verified by the full gate (72 tests) and live: the question voice starts by itself when the overlay appears.

## r65 (2026-11-30) — reader control bar: prev/next buttons swap places

- At Ahmed's request the two page-turn buttons in the book reader's control bar traded places: "Previous page" now sits first in the bar and "Next page" last. Each button moved as a whole — same handler, same aria-label, same direction-aware icon — and nothing else in the bar (play/pause, mute, page counter) or the reader changed. The bar is shared by every book and locale, so the swap applies to all books in English and Arabic alike.

## r66 (2026-11-30) — the logo always opens the landing page

- At Ahmed's request, clicking the Looply logo anywhere now lands on the public landing page. Before: the site-nav and child-header logos linked to /{locale}, which bounced signed-in users straight back into the app, and the dashboard logos (parent + admin, sidebar and mobile bar) were not links at all. The logos now link to /{locale}?from=logo, and the landing page honours that marker: it renders the landing even for a signed-in user instead of redirecting into the app. Opening the site fresh (no marker) still goes straight into the app exactly as before. Covered: site nav (landing/login/register), dashboard shell sidebar + mobile bar (parent and admin), the child-area header, and the 404 page's wordmark and home button.

## r67 (2026-11-30) — landing page: real SVG icons instead of emoji glyphs

- At Ahmed's request, the landing page no longer uses emoji characters as icons. The blue ▶️ on the island-card play buttons (Happy / Blue / Flash) and the hero's Explore Islands button is now a white inline SVG play icon in the button's own colour; the three hero ★ decorations are brand-yellow SVG stars with the same drop shadow; and the plan cards' ✓ text bullets are now SVG check bullets in the brand palm green. The same treatment was applied to the two ★ markers on the register page stepper (a trivial swap). Text arrows (→/←) in link labels stay as-is: they are plain text arrows, and the Arabic labels live in text-only swap attributes that cannot hold markup.
