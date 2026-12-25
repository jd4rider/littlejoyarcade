# Game feedback and settings

The Dec. 24, 2026 catalogue snapshot contains 214 games. Of these, 171 editable
bundled games use the shared effects system. Jade Mahjong and Copper Chess use
their own independent preferences. The remaining 41 catalogue entries have a
different release/source boundary (including the compiled Purrfect Territory 3D
Godot export); they have **not** been modified or certified by this batch.

## Shared effects

`public/games/_effects/effects.mjs` exposes `createEffects({host})`. Mount once,
after the game has mounted its header. For games that replace the header during
render, call `effects.attach(newHeader)` after rendering. A gear exposes sound
and particle settings, saved with a shared same-origin preference. Accessibility
reduced-motion always suppresses shared particles. Existing individual sound
choices remain effective in games that had them already.

Call `effects.emit(kind, target, options)` from a real gameplay transition, not
a generic click listener. The supported cue kinds are `select`, `match`,
`blocked`, and `complete`. Target is an element or viewport point
`{x,y}`. Optional `{sound:false}` or `{particles:false}` avoids duplicating a
game's own feedback. Native canvas particles can use
`effects.particlesEnabled()`; original sound code can check
`effects.soundEnabled()`.

The shared sound clips are the four original local WAVs attributed in
`public/games/jade-mahjong/sounds/CREDITS.md`, played as decoded samples after
a genuine player gesture. No network sound dependency or new audio recording
is introduced. Sound playback respects browser autoplay policy, and the game
continues if audio or storage is unavailable. The visual layer has no hit
testing and never captures gameplay gestures. Preference changes are applied
across same-origin documents via storage events. Optional effects are not
game-state or game-progress changes.

## Separate release/source boundary (not modified)

The non-bundled catalogue entries on this snapshot are:

- galactic-gadgeteer
- jetstep-jam
- switchshot-adventures
- bubblewrap
- stackstorm
- neon-rivals
- fruit-fusion-frenzy
- slingstorm
- fluff-frenzy
- pipe-dreams
- jewel-match
- pixel-stitch
- sand-sort-studio
- lighthouse-keeper
- laser-logic
- circuit-crafter
- rumble-rally
- whisker-grid
- blocked-in
- bubble-spiral
- hexodus
- purrfect-squares
- skipping-stones
- mini-golf-garden
- prism-party
- bus-jam-bonanza
- gear-garden
- traffic-tangle
- cannon-clash-3d
- wrecking-yard
- bridge-buddies
- brick-blitz
- trailblazer-dash
- breakout-royale
- wonderguard-3d
- purrfect-territory-3d
- gemstorm-3d
- doodle-rescue-3d
- orb-sort-3d
- orb-blast-3d
- strike-circus-3d

These games need an audit in their own editable source and deployment process;
a portal overlay cannot honestly certify or replace internal gameplay feedback.
