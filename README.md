# Proof by Magic

Your father, Greyhaven’s finest sorcerer, left for the Zermelo Islands more than three years ago. To follow him across the Falla-sea you must first find a master.

[Architecture diagram](#architecture) · [Where to edit](#where-to-edit) · [Content guide](docs/guide.md) · [Roadmap](docs/roadmap.md)

## Distribution

- **Windows (64-bit)** — run `bash tools/build-windows.sh` with Node.js, GCC and GNU binutils (including PE/COFF support) on Linux to build `dist/Proof-by-Magic.exe`. The executable contains the complete offline game. It extracts the embedded game to a stable local path and opens it in the default modern browser. Game data stays in the Windows user configuration directory. No installer or server is required. The executable is unsigned.
- **GitHub Pages** — publish the repository's `main` branch from `/(root)` in Settings → Pages. The existing index.html and modules work directly as a static site, and `.nojekyll` prevents preprocessing.

## Play Greyhaven

Open the standalone **Proof-by-Magic.html** in a current browser. It includes the game, artwork and audio. The first chapter takes place in a single island village. You begin in ordinary clothes with an empty bag.

1. Follow the gold diamond to **Georg** by the fire. He gives you the primer and introduces the empty Propositional Logic bar. The diamond then moves to **Bram** in red west of the fire. Steady his axe with the first proof, then talk to him again to borrow it.
2. Chop two trees in the northwest forest. Gather two bundles of fibre from reeds or brambles. Take the fibre to **Nell** near the well and help her bind a braid. Use her rope and four timber to build a raft in your inventory.
3. Mend **Mara’s** fence for a sack of barley and fix **Tess’s** latch for milk. You can do these in either order. Loose grain from the field is for the animals.
4. Bring both ingredients to **Otto** by the fire. Cast a love spell on his soup and he’ll bake biscuits for the voyage.
5. Check **Georg’s** notes for a sea map, then verify **Edric’s** tale on the east shore for a sailing lesson. Walk into the sea to launch the raft and steer away from shore.

The strip at the top shows your current objective. Gold diamonds mark villagers or objects to visit. A little gold arrow at the screen edge points towards an objective that is out of view. A blue diamond marks the active proof. Choose **Offer help** to read a request. You can close the book and resume later. Each of the seven favours earns 5% in Propositional Logic, taking you to **35%**.

The 25 vertices are unnamed. Seven can be completed in a fresh Greyhaven playthrough. Each has a tutorial page, followed by a separate parchment with the rules needed for that exercise. Click **?** on the parchment to reread the tutorial. Each proof must pass the mathematical verifier. Revising a proof never completes a second task.

| Control | Action |
| --- | --- |
| Click or tap the ground, WASD or arrows | Walk |
| Hold Shift while moving | Run |
| Click or tap an object | Walk within reach and interact |
| E, Space or the action prompt | Interact nearby |
| Tap a line or portrait, choose Show all, or press E while a villager speaks | Reveal the rest of the line without advancing |
| I, Tab or the bag | Inspect items, check the next clue or craft |
| M or the compass | View the island and choose a walking destination |
| P or the bar | Open the tree and scroll after Georg gives you your father’s primer |
| Mouse wheel or + / − | Zoom |
| Gear in the upper right | Open Settings for help or a fresh start |
| H or ? | Show controls and the next clue |
| Escape | Close a panel or stop walking |

To start over, choose **Settings → Clear progress → Clear and restart**. This deletes only the current Greyhaven save in this browser. Cancel keeps your progress.

Progress and unfinished drafts are saved in local browser storage when available. Keep the same browser and file path. Greyhaven uses its own save key and leaves the earlier island save untouched.

## Explore Crescent Bay

Sail away from Greyhaven to load the new island. For testing, use **Settings → Explore Crescent Bay** or build the direct preview with `node tools/pack.mjs --crescent`. Both builds include both maps. Settings lets you switch back. Each island remembers its own position. **Settings → Restart Crescent Bay → Clear and restart** resets this chapter to the landing, including the snake encounter and Adaria’s proofs. Greyhaven’s saved equipment, proficiency and progress are unaffected and restored on arrival if you have sailed from there, except that the biscuits are consumed during the crossing. A standalone preview with no completed Greyhaven save starts fresh.

Use your carried raft to sail around the bay by walking into the water, or click a point on the water. You cannot sail beyond this map. Chop banyans, kapoks and palms with your axe for timber, and gather fibre from leafy thickets and ferns. Treehouses and their bridges remain intact.

Arrive at the boat landing without a prescribed objective. Speak to any two boatsmen for a hint to explore the jungle, or venture inland independently. The jungle encounter leads to Adaria and two new Propositional Logic proofs: extracting venom and learning a protective spell. At a ladder, hold **W** (or ↑) to climb and **S** (or ↓) to descend; releasing the key stops you. Cross the rope bridges using normal movement. Ordinary villagers draw from 100 unique conversations that never repeat within a chapter, even after reload. Adaria reveals where the master lives. After the second lesson, speak to Adaria and follow the flowers west to Oswald’s funeral.

## Explore Underhaven

Underhaven is a full-sized, 192 × 132 underside of Crescent Bay with seven settlements, glowing roots, mushrooms, dark waterways, 29 dwellings and 38 wandering residents. Open the offline build with `node tools/pack.mjs --underhaven`, or press **G** / **↻** in Crescent Bay while standing on solid ground to turn over. The same control returns you to Crescent Bay. Equipment and proofs travel with you; local scenery and story progress stay with their island. Help Bartholomew reverse his spell and put on his boots. Proving the theorem inside the hollow tree takes you straight to Underhaven. After that, use **G** or **↻** on solid ground. The other side prepares in the background, so subsequent turns need no page reload. Restarting Crescent Bay resets both sides together. Build the standalone story preview with `node tools/pack.mjs --story` to open with Adaria’s invitation after her lessons. This preview has a separate save. The monkey and chicken ride on your shoulders until the conference.

## Automated playthrough

Run `node --test tests/playthrough.test.js` for a single fresh journey across all four maps. The test walks to each objective, operates the proof editor, submits all 33 real proofs, reloads saves after progression, and plays the three cutscene timelines. Run `node --test` for the entire regression suite.

## Temporary story testing

The proof skip feature is disabled. For future story testing, set `STORY_SKIP_ENABLED=true` in [spells.js](src/game/spells.js). Choose **Skip proof (test)** on a lesson page or parchment to receive the usual reward and continue the story. Skips count towards progression but are saved with a skipped flag and no proof evidence. They persist in that save. Use Settings to clear test progress before a mathematical playthrough. Set `STORY_SKIP_ENABLED=false` in [spells.js](src/game/spells.js) to disable both buttons and the bypass.

## Visit the master

After page 25, speak through the stone door and lay your hand on it. When the slabs part, press **E** again to enter. Speak to the master by the fire to begin the trials. Press **Esc** or **Skip scene** to finish an animation immediately. The southern stairs return to the cliff.

Pages 26–33 sit below the proficiency tree and add no extra percentage. On pages 26 and 27, use the symbol written on the goal or fact. The next six pages keep ¬ in the formulas. Use the → button for negation. Pages 28 and 29 offer guidance, then the remaining four are independent.

Build a separate preview with `node tools/pack.mjs --master` to start at the cliff door or `node tools/pack.mjs --cave` to start inside. Both previews use separate saves and skip earlier proof credit.

## Explore the two groves

Open [the rendering study](grove.html) from the local server or use the offline build `dist/Proof-by-Magic-Groves.html`. Click to walk or use WASD. Press Space or choose **Turn over** to see the corresponding point on the other side. This small pair of maps is separate from the adventure and never reads or writes saves. [Rendering guide](docs/guide.md#rendering-a-paired-destination)

## Island proofs

After Greyhaven, the next 18 pages bring Propositional Logic from 35% to 100%. Starting directly on the island leaves Greyhaven’s seven pages uncredited. A paired task offers its second page immediately. You can leave the scroll and return to the highlighted vertex without losing your work.

| Pages | Story | Practice |
| --- | --- | --- |
| 8–9 | Adaria | Prove a disjunction from either side |
| 10–12 | Floorboards and tin cups | Work by cases |
| 13–16 | Mirror and Bartholomew | Derive a contradiction and prove a negation |
| 17–18 | Hollow tree and library | Use a contradiction in a proof |
| 19–20 | Mango scar | Rule out both cases |
| 21–22 | Brass seal | Rule out Q given P, then P given Q |
| 23–25 | Treaty and two door wheels | Use negation within an implication, a conjunction and a proof by cases |

## Test the proof engine

Open [the separate parchment](parchment.html) from a static server, or open the built `dist/Proof-Parchment.html` directly. The viewer opens on **Level 26** for the master’s trials. Earlier levels are still available from the menu. From level 16, at most two opening hints are shown (none in levels 18–20). Players can use any valid proof method using the available rule buttons; the information page remains accessible. Levels 8–25 share the island curriculum and cover disjunction, cases, negation and contradiction. Select a written disjunction and press ∨ to open case tabs, or select a disjunction goal and press ∨ to choose a side.

The original exercises follow the levels in the menu. Select one or choose **New exercise**. Exercise 1 lets you specialise a universal statement at any of three named objects. Click the first given, press ∀ and choose an object. To try a split proof, choose **6. Pairing**, select each implication goal and press →, then select the conjunction goal and press ∧. Each part opens in its own tab. To repeat a fact, select it and press **Restate**. When the final fact agrees with the current goal, press **Match** to join them. Click **?** for the other controls. Exercises 18–24 introduce Peano arithmetic. Choose **Definition** on a fact or goal, then choose one replacement. Use **Rewrite** with an equality, and **=** to establish an equality of identical terms before matching.

[The engine](docs/guide.md#proof-engine) supports implication, conjunction, disjunction, negation, contradiction, universal quantification, equality and the elementary recursive definitions of Peano arithmetic. The adventure uses the same editor and verifier, with its own introductory exercises. The test page has no access to game saves.

## Architecture

**Part A** runs the game and decides what a recorded proof unlocks. **Part B** receives a statement and proof and returns a decision with feedback. The diagram shows the main flow of data.

```mermaid
flowchart TD
  subgraph A["Part A · Game"]
    Load["Select starting island"] --> Place
    Gravity["Gravity transfer and half turn"] --> Load
    State --> Gravity
    Place["Destination and catalogue"] --> Map["Terrain and objects"]
    Map --> Routines["Resident routines"]
    Routines --> Scene
    Cast["Character attributes"] --> Art["Body, face and clothing"]
    Art --> Scene
    Art --> Portrait["Dialogue portrait"]
    Portrait --> UI
    Map --> Play["Movement and interactions"]
    Play --> Deck["Ladders and connected deck networks"]
    Deck --> State
    Controls["Game loop and controls"] --> Play
    Play --> State["Player and world state"]
    Map --> Scene["World renderer"]
    Place --> Environment["Terrain palette, lights and particles"]
    Environment --> Scene
    Placement["Seeded plant spacing and paired sites"] --> Place
    State --> Scene
    Clips[Cutscene tracks] --> Timeline[Playback and skip] --> Scene
    Timeline --> Master[Master checkpoints] --> State
    State <--> Save["Browser save"]
    State --> UI["Inventory, dialogue and tree"]
    UI -->|Craft| Play
    State --> Journey["Current objective"]
    Journey -->|Diamonds| Scene
    Journey -->|Next step| UI
    Journey -->|Eligible villagers| Tasks["Villager tasks"]
    Play -->|Conversation| Tasks
    Tasks -->|Active task| Submit
    Nodes["Vertices and weights"] --> UI
    Nodes --> Submit["Submission rules"]
    Lessons["Lesson statements and instructions"] --> Editor["Shared parchment editor"]
    UI --> Editor
    Editor -->|Proof evidence| Submit
    Lessons --> Submit
    Submit -->|Accepted page and reward| State
  end
  subgraph B["Part B · Proof verifier"]
    Check["verifyProof"]
  end
  Submit -->|Trusted problem and proof| Check
  Check -->|Decision and feedback| Submit
```

## Where to edit

| Change | Start here |
| --- | --- |
| Island shape, paths, farm, tents and population | [Greyhaven](src/content/places/greyhaven.js) |
| Object categories, flags, footprints and yields | [Catalogue](src/content/entities.js) |
| Crescent Bay, dense tropical flora and walkable decks | [Map](src/content/places/crescent.js) · [Art](src/art/canopy.js) · [Bridges and gate art](src/art/jungle.js) · [Platforms](src/game/platforms.js) |
| Character appearance on both islands | [Cast and presets](src/content/characters.js) · [Layers](src/art/islanders.js) · [Faces and hats](src/art/heads.js) · [How to add a character](docs/guide.md#build-a-character) |
| Crescent Bay wildlife | [Canopy](src/art/canopy.js) · [Snakes](src/art/wildlife.js) |
| Villager and animal movement | [Routines](src/game/routines.js) |
| Shoreline and walking rules, NPC collisions | [Terrain](src/game/terrain.js) · [Navigation](src/game/navigation.js) |
| Scene rendering and overlapping scenery | [Scene](src/art/scene.js) · [Occlusion](src/art/occlusion.js) |
| Ordinary Crescent Bay villagers’ dialogue | [Chatter catalogue](src/content/bay-chatter.js) · [Conversation rules](src/game/story.js) |
| Crescent Bay snake encounter and witness approach | [Encounter](src/game/encounter.js) · [Dialogue](src/content/bay-dialogue.js) |
| Actions, conversations and story conditions | [Interaction rules](src/game/play.js) · [Story](src/game/story.js) |
| Villager voices, favours and completion | [Dialogue](src/content/dialogue.js) · [Task rules](src/game/tasks.js) |
| Dialogue pacing, expressions and colours | [Speech](src/ui/speech.js) · [Portraits](src/art/portraits.js) · [Clothing](src/art/actors.js) |
| Objectives, diamonds, task availability and sailing | [Journey](src/game/journey.js) |
| Item descriptions, recipes, resource collection and rewards | [Inventory](src/game/inventory.js) · [Catalogue](src/content/entities.js) · [Item icons](src/art/icons.js) |
| Vertices, weights, prerequisites and recording | [Proficiency](src/content/proficiencies.js) · [Submissions](src/game/spells.js) |
| Parchment prototype | [Interface](src/parchment/main.js) · [Island lessons](src/content/logic.js) · [Exercises](src/parchment/exercises.js) · [Proof editing](src/verifier/editor.js) |
| Mathematical proof checking | [Kernel](src/verifier/kernel.js) · [Formula syntax](src/verifier/formula.js) · [Terms](src/verifier/terms.js) · [Rewrites](src/verifier/rewrite.js) · [Peano definitions](src/verifier/peano.js) |
| In-game lessons and tutorials | [Lesson catalogue](src/content/lessons.js) · [Shared editor](src/parchment/view.js) · [Submission verifier](src/verifier/check.js) |
| Save format or starting inventory | [State](src/game/state.js) |
| Cutscenes | [Clip data](src/content/films.js) · [Timeline](src/game/timeline.js) · [Playback](src/ui/cutscenes.js) · [Effects](src/art/cinema.js) · [Speech bubbles](src/art/bubbles.js) |
| Master’s trials | [Dialogue and lessons](src/content/master.js) · [Story checkpoints](src/game/master.js) |
| Master’s cave | [Layout](src/content/places/cave.js) · [Interior art](src/art/cave.js) |
| Passage story and interactions | [Scenes](src/content/passage.js) · [Progress](src/game/passage.js) · [Props](src/art/passage.js) |
| Underhaven, settlement layout and gravity travel | [Map](src/content/places/underhaven.js) · [Cave palette](src/content/places/underhaven-style.js) · [Travel](src/game/gravity.js) |
| Two-sided rendering study | [Maps](src/content/places/grove.js) · [Camera turn](src/art/turn.js) · [Paired sites](src/game/correspondence.js) · [Plant spacing](src/game/growth.js) · [Roots](src/art/roots.js) · [Particles](src/art/air.js) |
| World graphics and animation | [Scene](src/art/scene.js) · [Sprites](src/art/sprites.js) · [Water](src/art/water.js) · [Light](src/art/light.js) |
| Controls, panels, inventory and scroll | [Controls](src/ui/controls.js) · [Panels](src/ui/panels.js) · [Pack](src/ui/pack.js) · [Tree](src/ui/tree.js) |
| Startup, markup and styling | [Game loop](src/main.js) · [HTML](index.html) · [CSS](style.css) · [Shared parchment style](paper.css) |

## Run from source

Use any static server at the repository root. With Python 3, run `python3 -m http.server 8000 --bind 127.0.0.1` and open [the local game](http://127.0.0.1:8000/). Browsers may block the source modules if you open the raw index from disk.

With a recent Node.js, run `node --test` and then `node tools/pack.mjs`. No package installation is needed. The build checks for unused modules and cycles across all three entry points. Each output contains only the modules it imports. Edit the source files and rebuild to update it.
