# Prism Pulse Run

Original portrait-first toy target runner for Little Joy Arcade. All targets are inanimate toys, bullseyes, wooden crates or energy prisms. Six original exaggerated colourful sci-fi toy forms, non-redeemable tokens, no ads, network requests from the game, monetisation or real-world weapon data. Locally bundled Three.js 0.180.0 MIT from the existing Arcade bundle (see THREE-LICENSE.txt).

Swipe to begin and slide left or right, or use the Run button and arrows. Energy pulses automatically hit a nearby object in the current lane. Pulsing a gate charges its value: positive gates can grow, negative trade-offs can be softened. Blue gates grant an evolution or activate twin pulses. Every four destroyed objects also grants an evolution. A fixed-goal stage completes if enough targets are destroyed before the finish flag, and failures still earn earned toy tokens.

Select unlocked forms in the garage and upgrade Power, Pulse Rate and Reach permanently. The initial course rotates through eight distinct sky palettes. 1,000 deterministic, numbered, verified-completable stages; all are solvable from a fresh profile when following the beneficial path. Progress, highest evolved form, selected form, coins and upgrades are persisted locally. Touch, desktop keyboard, reduced-motion effects, shared local sound and particles settings and WebGL fallback are supported.

Files: engine.mjs deterministic logic, scene.mjs 3D rendering, fallback.mjs simple Canvas fallback, game.mjs controls and persistence.
