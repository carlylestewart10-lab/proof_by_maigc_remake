# Proof by Magic

Your father, Greyhaven’s finest sorcerer, left for the Zermelo Islands more than three years ago. To follow him across the Falla-sea you must first find a master.

[Architecture diagram](#architecture) · [Where to edit](#where-to-edit) · [Content guide](docs/guide.md) · [Roadmap](docs/roadmap.md)

## Play Greyhaven

Open the standalone **Proof-by-Magic.html** in a current browser. It includes the game, artwork and audio. The first chapter takes place in a single island village. You begin in ordinary clothes with an empty bag.

1. Follow the gold diamond to **Georg** by the fire. He gives you the primer and introduces the empty Propositional Logic bar. The diamond then moves to **Bram** in red west of the fire. Steady his axe with the first proof, then talk to him again to borrow it.
2. Pick a villager with a gold diamond and choose **Offer help**. Read the request and accept it to open the next page. You can close the book and resume later or switch favours without losing the draft.
3. Each task can be completed once. The first five, including Bram’s, each earn 5%. Every route through the village gives you the same sequence of proofs.
4. At **20%**, chop two trees in the northwest forest, gather two bundles of fibre from brambles or reeds, then build the raft in your inventory. You can collect materials earlier.
5. At **25%**, you can sail away. Hollow diamonds mark optional tasks. The remaining villagers still respond to your help and their proofs stay in the book. They grant no extra proficiency on this island.

**Practice mode** accepts any entry, including an empty page. The twenty vertices are unnamed. Seven can be completed in a fresh Greyhaven playthrough. Revising a proof never completes a second task.

| Control | Action |
| --- | --- |
| Click or tap the ground, WASD or arrows | Walk |
| Hold Shift while moving | Run |
| Click or tap an object | Walk within reach and interact |
| E, Space or the action prompt | Interact nearby |
| Tap a line or portrait, choose Show all, or press E while a villager speaks | Reveal the rest of the line without advancing |
| I, Tab or the bag | Inspect items, check the next clue or craft |
| M or the compass | View the island and choose a walking destination |
| P or the bar | Open the tree and scroll after receiving Georg’s primer |
| Mouse wheel or + / − | Zoom |
| Gear in the upper right | Open Settings for help or a fresh start |
| H or ? | Show controls and the next clue |
| Escape | Close a panel or stop walking |

To start over, choose **Settings → Clear progress → Clear and restart**. This deletes only the current Greyhaven save in this browser. Cancel keeps your progress.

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
    Play -->|Conversation| Tasks["Villager tasks"]
    Tasks -->|Active task| Submit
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
| Villager voices, favours and completion | [Dialogue](src/content/dialogue.js) · [Task rules](src/game/tasks.js) |
| Dialogue pacing, expressions and colours | [Speech](src/ui/speech.js) · [Portraits](src/art/portraits.js) · [Clothing](src/art/actors.js) |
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
