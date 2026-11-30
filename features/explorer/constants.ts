/** Play-time rules shared by the server check and the EN/AR dashboard copy. */
export const DAILY_PLAY_MINUTES = 20;
export const REST_HOURS = 24;

/**
 * Sentinel returned as `timeLeftMs` for allowlisted demo accounts: a full
 * day of runway, so the kick-out timer never fires within a visit and the
 * HUD hides its countdown instead of showing a huge minute count.
 */
export const UNLIMITED_PLAY_MS = 24 * 60 * 60 * 1000;
