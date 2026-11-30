/**
 * Shared audio cache for the story books (client-side only).
 *
 * One module-level cache of HTMLAudioElements, keyed by src, shared by the
 * chapter-select screen (which warms it before the child even opens the
 * reader) and the reader itself. Clips are created with preload="auto", so
 * a warmed clip plays instantly on a page turn instead of waiting on the
 * network; the HTTP cache headers on /ebooks make the warm-up itself cheap
 * on repeat visits.
 */
const cache = new Map<string, HTMLAudioElement>();
let mutedAll = false;

export function getCachedAudio(src: string): HTMLAudioElement {
  let el = cache.get(src);
  if (!el) {
    el = new Audio();
    el.preload = "auto";
    el.src = src;
    el.muted = mutedAll;
    cache.set(src, el);
  }
  return el;
}

/** Start downloading clips now so they are ready before they are played. */
export function preloadAudio(srcs: Iterable<string>): void {
  for (const src of srcs) {
    if (src) getCachedAudio(src).load();
  }
}

export function setCachedAudioMuted(muted: boolean): void {
  mutedAll = muted;
  cache.forEach((el) => {
    el.muted = muted;
  });
}
