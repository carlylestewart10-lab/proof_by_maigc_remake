# Proof by Magic

An apprentice magician lives on an island where a proof can become a spell. Start at the cottage in Bramblewick and follow the old paths to the three waystones.

**First playable world** · [Architecture diagram](#architecture) · [Entity catalogue](src/content/entities.js) · [Adding content](docs/guide.md) · [Development plan](docs/roadmap.md)

The original aim is a remake of Proof by Magic that can eventually include quantifiers and levels on the first-order theory of arithmetic. This build concentrates on exploration. All three proficiency bars are full and the verifier accepts everything, including an empty scroll.

## Architecture

The arrows show how input, content and results move through the game. Part A owns everything except the decision about whether a proof is valid.

```mermaid
flowchart TD
    subgraph A["Part A · Game"]
      Input["Controls and game loop"] --> Rules["Actions and movement"]
      Content["Island and entity catalogue"] --> Rules
      Rules --> State["Player and world state"]
      Content --> World["World renderer"]
      State --> World
      State --> UI["Inventory, dialogue and trees"]
      UI -->|Use or craft| Rules
      Trees["Proficiencies and weights"] --> UI
      UI -->|Scroll| Spells["Spell submissions"]
      Spells -->|Accepted spell| State
      State <-->|Save and restore| Save["Browser storage"]
    end
    subgraph B["Part B · Proof verifier"]
      Check["verifyProof"]
    end
    Spells -->|Statement and proof| Check
    Check -->|Decision and feedback| Spells
```

| I want to change… | Start here |
| --- | --- |
| What exists and which properties it has | [Entity types, flags, recipes](src/content/entities.js) |
| Places, rivers, paths, inhabitants or dialogue | [Island layout](src/content/island.js) |
| What happens when the player uses an object | [Interactions and state](src/game/play.js) |
| Walking, collisions or automatic routes | [Navigation](src/game/navigation.js) |
| How the game looks | [World rendering](src/art/scene.js), [terrain](src/art/ground.js), [sprites](src/art), [interface styling](style.css) |
| Buttons, pack, map, trees and scrolls | [Interface](src/game/interface.js) |
| The starting point for code execution | [Input and game loop](src/main.js) |
| Proficiency names, dependencies and weights | [Tree content](src/content/proficiencies.js) |
| How results become spells | [Submissions](src/game/spells.js) |
| What counts as a proof | [Verifier](src/verifier/check.js) |

## Play

Open the standalone **Proof-by-Magic.html** build in a current browser. It contains the artwork, sound effects and code. You can play offline. Progress is saved locally when the browser permits storage. Keep the same file path and browser. Moving the file, clearing site data or changing devices may separate you from an existing save.

1. Read the sign by the cottage. Try the chest and talk to Orin by the bridge.
2. Chop two trees and collect two bundles of fibre from brambles or reeds. Craft a raft in your pack. It launches when you walk into water.
3. Find the three diamonds on the map. Select a destination to walk there, then interact with each waystone. Wisp Isle lies off the southeast coast.
4. Try feeding a pumpkin to a hen, skipping a stone or following the shore to a hidden chest.

| Control | Action |
| --- | --- |
| WASD, arrows, click or tap | Walk |
| Shift | Run while moving |
| Click an object or press E nearby | Interact with an appropriate tool |
| Right-click | Examine |
| Tab or I | Open inventory |
| M or compass | Open map and choose a route |
| 1–6 and Space | Select and use a quick item |
| Scroll wheel or + / − | Zoom |
| Click a proficiency bar | Open its tree and select a scroll |
| H or ? | Show controls or return to the cottage |
| Escape | Close a panel or stop walking |

## Run from source

The game uses browser JavaScript modules, Canvas 2D and CSS. No packages or fonts need downloading. Serve the repository root with any static server. With Python 3, run `python3 -m http.server 8000 --bind 127.0.0.1` and open [the local game](http://127.0.0.1:8000/).

With a recent Node.js, run `node --test` for the game tests and `node tools/pack.mjs` to create `dist/Proof-by-Magic.html`. The packer embeds the modules and CSS in a single file. The source remains in this repository. Opening the source index directly from disk can block module loading.
