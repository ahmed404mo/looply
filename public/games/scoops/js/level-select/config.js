/* Level Select — configuration.
   To add a level: append an entry to LEVELS. Position is where the icon's
   bottom-centre sits, in % of the 16:9 stage. `height` is the icon height in
   cqw (1cqw = 1% of stage width). The sprinkle trail is one fixed image, so
   place new levels along it (or swap the trail art). */
window.Scoops = window.Scoops || {};

Scoops.CONFIG = {
  START_SCREEN_URL: 'index.html',      // Back button target
  STORAGE_KEY: 'scoops.progress.v1',
  MUTE_KEY: 'scoops.muted',
  MAX_STARS: 3,
  SHOW_EMPTY_STARS: true,              // false = only earned stars, as in the reference screenshots
  ASSETS: {
    iconUnlocked: 'assets/level_icon.webp',
    iconLocked:   'assets/level_icon_locked.webp',
    starFilled:   'assets/star_filled.webp',
    starEmpty:    'assets/star_empty.webp',
    soundOn:      'assets/btn_sound_on.webp',
    soundOff:     'assets/btn_sound_off.webp'
  }
};

Scoops.LEVELS = [
  { id: 1, label: 'LEVEL 1', x: 14.6, y: 65.9, height: 11.0 },
  { id: 2, label: 'LEVEL 2', x: 50.7, y: 50.0, height: 12.0 },
  { id: 3, label: 'LEVEL 3', x: 91.9, y: 67.2, height: 11.7 }
];
