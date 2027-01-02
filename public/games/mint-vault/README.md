# Mint Vault
Original casual 3D cash-sorting puzzle created for Little Joy Arcade. Cosmetic toy notes have no cash value. There is no gambling, real currency, payment, ad, energy limit or time pressure.

- **Sort:** select a tray (or drag from it), then a matching top colour/value or empty tray. The accessible consecutive run transfers up to the five-note capacity. The last front note determines the accessible colour.
- **Deal:** draw the next reserve packet intact into an empty tray. Tap the deck then an empty tray to choose its destination, or press the Deal button for the first free tray.
- **Merge:** bank all full, five-of-one-colour trays in the chest. The tray empties, leaving room for sorting. Clear every note and reserve packet to finish.
- Undo up to 30 moves; hint highlights a verified witness next step when on its route, or a short legal search for progress. Restart and level picker are always free. Every stage is selectable.
- 1,536 distinct deterministic boards. Each generator accepts only reverse scrambles that reproduce the prior position via the actual forward rules, then moves whole scrambled bundles into the reserve. The constructive witness is exercised in tests for every level.
- Canvas and DOM input are scoped to the portal playfield; 3D geometry, banknote art, chest, shadows and animation are original procedural assets. Local Three.js r180 subset under its included MIT license; Canvas 2D fallback available. Shared optional sound and particle settings, reduced-motion mode, and local stage/history saves.
