# Proof by Magic

Simplicity of interface and mechanics, but complexity in possibilities.

- Start with the architecture diagram and file index in README.md. Trace the affected path through the source before editing. Extend the existing behaviour, and delete superseded code, artwork, tests and documentation in the same change.
- Part A owns gameplay, progression, persistence and presentation. Part B only checks proof submissions. Keep the verifier free of browser, storage and gameplay dependencies.
- Keep the world, inventory with map, proficiency tree with scroll and dialogue as the main surfaces.
- Define kinds and flags in src/content/entities.js. Give each playable destination its own file under src/content/places. Keep placement separate from player state and use the shared map builder.
- Mathematical skills unlock abilities across geography. Greyhaven currently has one empty bar unlocked by receiving Georg’s primer. Bram opens the first proof. Every subsequent new page needs a different villager’s task. All seven favours are required. Each grants its page’s weight, currently 5% for a total of 35%. Keep theorem order independent of whether the player helps Mara or Tess first. Derive objectives, markers and offers from src/game/journey.js. Its anonymous vertices resolve trusted lessons from src/content/lessons.js and must pass the mathematical verifier. Keep tutorial text and available actions in lesson data, and share the parchment editor between game and sandbox.
- Keep the offline build small and self-contained. Edit source files, then run node --test and node tools/pack.mjs. Check affected interactions in a browser when available.
- Keep README.md and docs/guide.md consistent with the module boundaries. Update docs/roadmap.md when the milestone changes.
