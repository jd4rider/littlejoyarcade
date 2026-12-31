# Original game soundscapes

`soundscape.mjs` is a self-contained Web Audio score and foley instrument. There
are ten original musical palettes (harbor, garden, kitchen, reading nook,
puzzle, retro, flight, sports, tabletop, space). Each game's title deterministically
varies its motif. Room noise, waves and wind are synthesized locally; all note
patterns and sound effects are original. No external audio, network stream or
third-party music is used. Existing Arcade WAV effects remain as a legacy fallback.

The gear controls for sound effects, music, ambient sounds and particles are
independent. Three audio volume sliders are persisted locally under
`lja:soundscape:v1` and existing `lja:game-effects:v1` settings are preserved.
A previous muted setting defaults new music and atmosphere to off. Music
starts after a real player gesture; play is suspended when the game loses
focus, the document becomes hidden, or the player leaves. No game simulation
or save key has been altered by the shared soundscape.
