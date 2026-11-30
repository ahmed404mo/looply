# Swimming Girl (Blue Island game)

Standalone HTML5 canvas game, served as-is from `public/games/swimming/`
and linked from the Blue Island room's Games tile.

Source: the `swaming_game_modern` Drive delivery (2026-11-30). Only the
files the game actually loads are kept here (104 files): `index.html`,
`style.css`, `audio.js`, `game.js`, the `assets/Files/...` art named in
the `ASSETS` manifest in `game.js`, the `assets/hd` swim/fast frames, the
`assets/rival` frames, the nine `assets/sounds` tracks and the two logos.
The delivery's unused raw art (extra crops, spritesheets, alternate
folders, ~60MB) is not shipped.

Images were size-capped at 1280px and recompressed in place (same file
names and formats, so no code changes were needed): the shipped folder is
~32MB instead of ~49MB.

Looply change on top of the delivery: an exit button (top corner of
`index.html` / `style.css`) that goes back to the island room, matching
the other games.
