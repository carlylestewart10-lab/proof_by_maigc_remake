# Proof by Magic

Your father, Greyhaven’s finest sorcerer, left for the Zermelo Islands more than three years ago. To follow him across the Great Sea you must first find a master.

[Architecture diagram](#architecture) · [Where to edit](#where-to-edit) · [Content guide](docs/guide.md) · [Roadmap](docs/roadmap.md)

## Play Greyhaven

Open the standalone **Proof-by-Magic.html** in a current browser. It includes the game, artwork and audio. The first chapter takes place in a single island village. You begin in ordinary clothes with an empty bag.

1. Speak to **Elder Georg** beside the central fire. He gives you a primer on Propositional Logic.
2. Ask **Bram**, the woodcutter in red west of the fire, for his axe. Choose **»** to open the first proof. At 5%, speak to him again to borrow it.
3. Chop two trees in the northwest forest. Gather two bundles of fibre from reeds or brambles.
4. Choose **Build raft** in your inventory. Complete three more proofs to bind the raft at 20%.
5. Try to launch it at the shore. Complete one last proof to reach 25%, then sail out to sea. The chapter ends as you leave Greyhaven.

**Practice mode** accepts any entry, including an empty page. Each unnamed vertex contributes 5% once. Five of the twenty pages are playable in this chapter.

| Control | Action |
| --- | --- |
| Click or tap the ground, WASD or arrows | Walk |
| Hold Shift while moving | Run |
| Click or tap an object | Walk within reach and interact |
| E, Space or the action prompt | Interact nearby |
| I, Tab or the bag | Inspect items, check the next clue or craft |
| M or the compass | View the island and choose a walking destination |
| P or the bar | Open the tree and scroll after receiving Georg’s primer |
| Mouse wheel or + / − | Zoom |
| H or ? | Show controls and the next clue |
| Escape | Close a panel or stop walking |

Progress and unfinished drafts are saved in local browser storage when available. Keep the same browser and file path. Greyhaven uses its own save key and leaves the earlier island save untouched.

## Architecture

**Part A** runs the game and decides what a recorded proof unlocks. **Part B** receives a statement and proof and returns a decision with feedback. The diagram shows the main flow of data.

```mermaid
flowchart TD
  subgraph A["Part A · Game"]
    Place["Destination and catalogue"] --> Map["Terrain and objects"]
    Map --> Routines["Resident routines"]
    Routines --> Scene
    Map --> Play["Movement and interactions"]
    Controls["Game loop and controls"] --> Play
    Play --> State["Player and world state"]
    Map --> Scene["World renderer"]
    State --> Scene
    State <--> Save["Browser save"]
    State --> UI["Inventory, dialogue and tree"]
    UI -->|Craft| Play
    Nodes["Vertices and weights"] --> UI
    Nodes --> Submit["Submission rules"]
    UI -->|Scroll| Submit
    Submit -->|Accepted page| State
  end
  subgraph B["Part B · Proof verifier"]
    Check["verifyProof"]
  end
  Submit -->|Statement and proof| Check
  Check -->|Decision and feedback| Submit
```

## Where to edit

| Change | Start here |
| --- | --- |
| Island shape, paths, farm, tents and population | [Greyhaven](src/content/places/greyhaven.js) |
| Object categories, flags, footprints and yields | [Catalogue](src/content/entities.js) |
| Villager and animal movement | [Routines](src/game/routines.js) |
| Shoreline and walking rules | [Terrain](src/game/terrain.js) · [Navigation](src/game/navigation.js) |
| Actions, conversations and story conditions | [Interaction rules](src/game/play.js) · [Story](src/game/story.js) |
| Recipe, resource collection and sailing | [Inventory](src/game/inventory.js) |
| Vertices, weights, prerequisites and recording | [Proficiency](src/content/proficiencies.js) · [Submissions](src/game/spells.js) |
| What qualifies as a valid proof | [Verifier](src/verifier/check.js) |
| Save format or starting inventory | [State](src/game/state.js) |
| World graphics and animation | [Scene](src/art/scene.js) · [Sprites](src/art/sprites.js) · [Water](src/art/water.js) · [Light](src/art/light.js) |
| Controls, panels, inventory and scroll | [Controls](src/ui/controls.js) · [Panels](src/ui/panels.js) · [Pack](src/ui/pack.js) · [Tree](src/ui/tree.js) |
| Startup, markup and styling | [Game loop](src/main.js) · [HTML](index.html) · [CSS](style.css) |

## Run from source

Use any static server at the repository root. With Python 3, run `python3 -m http.server 8000 --bind 127.0.0.1` and open [the local game](http://127.0.0.1:8000/). Browsers may block the source modules if you open the raw index from disk.

With a recent Node.js, run `node --test` and then `node tools/pack.mjs`. No package installation is needed. The build follows imports from the game loop, checks for unused modules and cycles, then writes a self-contained file to `dist/Proof-by-Magic.html`. Edit the source files and rebuild to update it.
