# Proof by Magic

Simplicity of interface and mechanics, but complexity in possibilities.

- Part A handles play, progression, persistence and presentation. Part B only checks proof submissions. Keep the verifier free of browser, storage and gameplay dependencies.
- Keep the world, inventory, proficiency tree and dialogue as the main surfaces. The scroll belongs inside its tree. Discuss additional panels when an existing one cannot serve the feature.
- Extend content tables and existing behaviours first. Define object kinds once in src/content/entities.js. Put placement in src/content/island.js. Keep individual object changes in player state.
- Mathematics unlocks capabilities across the world. Regions are geographical. Keep unrestricted placeholder bars and the permissive checker until the mathematics milestone.
- Keep the offline build small. Avoid runtime downloads and dependencies that a player must install.
- Keep the README diagram and docs/guide.md consistent with module boundaries. Update docs/roadmap.md when the milestone changes.
- Run node --test and node tools/pack.mjs after changes. Check the affected interactions in a browser when available. Edit the source, never the generated dist file.
