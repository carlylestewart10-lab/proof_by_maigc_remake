# Editing Proof by Magic

[Architecture diagram and file index](../README.md#architecture) · [Roadmap](roadmap.md)

## Follow an action

Click a tree. [Scene](../src/art/scene.js) checks the visible pixels and identifies the object. [Controls](../src/ui/controls.js) passes it to [play](../src/game/play.js). When the player gets close enough, the tree’s `choppable` flag leads to [collection](../src/game/inventory.js). That adds timber and records the tree’s ID in the removed set. The next frame, the map and the next save all read that same set.

Keep actions in the game layer so walking, clicking and tapping apply the same rules. A story interaction can return a short message or a dialogue with a title, text and optional note.

## Change the destination

[Greyhaven](../src/content/places/greyhaven.js) owns the island outline, paths, spawn point, garden and population. Coordinates increase right and down. A tile spans 16 source pixels. An object stands on its bottom centre. Put important objects in the hand-placed group before the seeded vegetation.

[Terrain](../src/game/terrain.js) builds one shared model. Depth is positive on land and negative at sea. The painter and navigation read the same coastline. Movement and automatic routes share collision tests. The camera and the inventory map use the same artwork.

[Crescent Bay](../src/content/places/crescent.js) supplies a second coast, paths, population and a cliff boundary. Only the selected destination loads. The main loop changes the URL fragment and reloads on departure. Each map keeps a separate save. Crescent Bay can import the departing player's name, inventory, proofs and drafts from Greyhaven. The two saves then progress independently. [State](../src/game/state.js) loads the destination and imports the departure data; restarting Crescent Bay clears only its save key and reloads through that same path. No story-specific reset list needs maintenance.

[Platforms](../src/game/platforms.js) owns movement-controlled climbing and connected deck surfaces. A deck network is a list of landing rectangles and bridge spans; each connected treehouse shares the same network. Residents patrol on their assigned level, and bridge geometry is shared by navigation and [jungle art](../src/art/jungle.js). The player enters a ladder by moving vertically at its entrance. Only held vertical movement changes the rung; the player switches collision planes at either end. Saves record the landing ID or the ladder ID and exact position, not the network. Rebuilt Crescent Bay saves retain inventory and proofs but start at the new shoreline if the original layout is obsolete.

Crescent Bay gives each resident a stable appearance number. The [cast](../src/content/characters.js) uses it to select the same clothes and face in every view. The map selects banyans for small animated monkeys, which have no separate collision area. Seeded canopy placement mixes banyans, kapoks and palms; a separate understory pass fills gaps with ferns and solid broadleaf thickets while protecting paths, ladders and ground patrols. Three resident snakes use the shared patrol routine and [wildlife art](../src/art/wildlife.js). Static map objects are spatially indexed, while residents are queried live. Solid characters block player movement only on the same ground or deck level; ladder entrances and exits also check occupancy. [Occlusion](../src/art/occlusion.js) uses one cached radial mask over the combined foreground. Opacity starts at 8% inside 21 pixels of the player and smoothly reaches 100% at 38 pixels. Only scenery drawn in front of the player can enter this mask, including elevated decks. Characters and animals never receive the fade, and ordinary foreground sprites preserve draw order. Pixels outside the mask remain fully opaque. Boatsmen and named islanders use the shared conversation interface; the unlocked gate switches to the [master’s cave](../src/content/places/cave.js) in memory. The [cave floor](../src/art/cave.js) and movement share the same boundary. Ordinary islanders draw from the [chatter catalogue](../src/content/bay-chatter.js) without replacement. Keep its line IDs stable when editing: the bay save records which IDs have been heard, so new lines can be appended without replaying the old ones. An exhausted pool produces only a status message; special characters keep their own scripted conversations.

[Encounter](../src/game/encounter.js) is the Crescent Bay story event: the camera bounds choose a snake spawn above the visible screen, targeting moves it toward the player on land at a slow slither, and the first bite applies the poison effect. A nearby resident temporarily uses the shared pathfinder and movement controller at a walking pace to approach, then walks back to the exact point where their patrol paused. The bay save records the encounter phase, shore conversations, temporary snake and poison status. Adaria has two separate task IDs with the same speaker; she assigns pages 8 and 9 even in a direct preview. The second successful proof prevents further bites.

Residents have a second activity point as the fifth argument to `put`. [Routines](../src/game/routines.js) moves them along that segment and pauses selected residents. The ID always uses the original position; multiple objects sharing a starting point receive distinct suffixes. Check the whole segment for obstacles.

## Add an entity

1. Choose a group in the [catalogue](../src/content/entities.js). A new tree could use `willow: {name:'Willow', solid:true, choppable:true}`. Missing flags default to false. Set `choppable: true` for trees that yield timber with an axe, or `gatherable: true, yields: 'fibre'` for plants that can be gathered. The same interaction and removal rules work on every island. Use `solid` to block movement and `scenery` to exclude an object from clicks and nearby actions. Tents and wells use both.
2. Register its image in [sprites](../src/art/sprites.js), for instance by reusing the oak art with a different variant. Portable items use [inventory icons](../src/art/icons.js).
3. Place the tree with `put('willow', x, y)` at a clear point on land. Its type and coordinates determine the ID used in saves. Moving an object can give it a new identity.
4. Check the new object with keyboard and pointer controls. The tests cover catalogue consistency, placement and reachability.

## Inventory and travelling between places

Portable types define generic `info` in the catalogue. A destination can override specific item descriptions with `itemNotes: {raft: '...'}`; keep local quest instructions there rather than in shared item definitions.

The destination's optional `arrivalConsumes` list removes spent provisions from imported and older destination saves without modifying the origin save. Greyhaven's crossing requires the raft, biscuits, sea chart and sailing lesson. Crescent Bay allows the carried raft for local travel; both pointer routes and manual movement use the same collision and boundary checks. The map's `destination` field is what enables onward travel.

## Build a character

The [cast](../src/content/characters.js) is the single source for world sprites and dialogue portraits. For a named NPC, register the ID in the characters group in the entity catalogue, then add an entry under that same ID in `cast`. For example, a new courier could use

```js
courier:character({
  gender:'female', shape:'long', skin:skins[1], hair:hair[4], style:'braids',
  hat:'wrap', hatColor:dyes[2], outfit:'satchel', coat:dyes[0], height:1
}),
```

Set `gender` in the cast or the island roster. The female preset adds a softer jaw and lashes. Set `feminine` explicitly to override that default. Resting faces have neutral mouths across both islands. Hair, clothing and tools remain independent. The original oval template keeps its own expression strokes.

Place the character with `put('courier', x, y)` and pass `speaker:'courier'` in their dialogue. Give a new speaking role its own conversation rule. For an ordinary resident, reuse `put('islander', x, y, variant)` and pass the same ID and variant to speech. The variant selects a stable combination without changing when the character moves.

- [Faces](../src/art/heads.js) define the eye spacing, jaw and mouth offset for compact, round, broad, long and oval heads. The compact preset preserves the traveller’s and Greyhaven men’s original narrow eyes and hairline in the world. Compact portraits lift the fringe and leave more room for the mouth. Greyhaven women use the same round, broad and long templates as Crescent Bay’s residents. Side views keep a skin-coloured gap between the eyes. Hair, beards, earrings and hats are separate layers. The oval template retains Adaria’s original fine expression strokes.
- [Composition](../src/art/islanders.js) combines the outfit, head and equipment. Clothing and skin palettes use shadow, base and highlight colours. Hat colour defaults to the coat palette. Hair uses a base and highlight.
- [Portraits](../src/art/portraits.js) frame the same front-facing sprite around the eye row. Expressions are drawn relative to that row. The feather crown gets extra space above the eyes.

Run `node --test tests/characters.test.js` to check distinct portraits, mouth placement and the original Adaria frames. When adding a new shape or hat, also inspect its silhouette and the edges of the crop.

## Give a villager a voice

Write each character’s phrasing in [dialogue](../src/content/dialogue.js), including their requests, reactions and replies. Keep directions and other gameplay messages easy to scan. Use the villager’s entity ID in the `speaker` field on every spoken page. Leave it out for narration.

A dialogue’s `next()` returns the following page when the player advances. Georg grants the primer in this step so closing his greeting early keeps his diamond and introductory lesson available. The lesson uses `spotlight: 'proficiency'` to highlight the bar until the player continues or closes the panel.

[Speech](../src/ui/speech.js) handles pacing, punctuation, skipping and reduced motion. [Portraits](../src/art/portraits.js) use flat backgrounds and coarse native pixels, matching the Crescent Bay dialogue style. All are enlarged without smoothing into the shared 40-pixel dialogue canvas. Speech animates the mouth and eyes; completed favours use the same neutral resting expression. Check the resting, speaking and blinking frames when adding a character.

## Change the proof journey

[The tree definition](../src/content/proficiencies.js) gives each vertex a stable internal ID, a position in percentages, a positive weight and a list of prerequisite IDs. A join requires every incoming page. The same list drives the connecting lines and the submission rules. Keep the graph acyclic and preserve IDs for existing pages.

[Georg](../src/game/story.js) grants the primer. [Journey](../src/game/journey.js) derives the current objective from the bag, accepted proofs and sailing lesson. Its targets determine who gets a diamond and who can offer a new page. The scene renderer uses those same targets and the camera viewport to draw gold arrows for off-screen objectives. The same instructions feed the top strip, inventory and help. Mara and Tess are available together. Switching between them keeps the draft for the same page.

[Dialogue](../src/content/dialogue.js) defines each request and reply. [Task rules](../src/game/tasks.js) handle acceptance and completion. For a new errand, add the dialogue, set its place in the journey and define any ingredient costs and reward in [inventory](../src/game/inventory.js). Give new items a catalogue entry and a [pixel icon](../src/art/icons.js). Keep mathematical statements in page order, independent of dialogue.

[Lesson data](../src/content/lessons.js) assigns a problem, instructions and available editor actions to each of the first seven pages. [The tree controller](../src/ui/tree.js) opens the instructions and then the shared scroll in separate views. It saves drafts as replayable editor actions, separate from accepted proof evidence. [Submission](../src/game/spells.js) checks access, resolves the trusted problem by page ID and passes `{problem, proof}` to Part B. On acceptance, it checks that the task is still current, links the new proof to the villager and grants the reward. A revision preserves the original link and gives no additional reward. Each of the seven new pages adds its weight, bringing a fresh player to 35%.

[Island lessons](../src/content/logic.js) follow Greyhaven. Each row supplies a task key, assumptions, goal, permitted methods, short explanation and guidance. A string supplies continuous hints; an array supplies only the opening hints, one per successful action (levels 16–25). Undo and replay restore the appropriate hint without saving extra state. Feedback for invalid actions and required methods remains available. The shared editor enforces the method during play and draft replay on guided pages. From level 16, each available connective supports both directions of reasoning and the editor no longer imposes a scripted sequence. Submission replays the recorded actions because different methods can produce identical proof lines. Use the same scene key on consecutive rows for a pair, and add a response in [interludes](../src/content/passage.js). The [passage controller](../src/game/passage.js) keeps the current scene in place until the final proof is accepted. Only then does it apply the original story outcome. The first crossing at the hollow triggers the gravity animation automatically. Later turns use G.

Pages 1–9 grant 5% each, pages 10–18 grant 3% and pages 19–25 grant 4%. When adding pages, adjust the weights to sum to 100%. Players with older saves may complete missed island pages directly in the tree without replaying scene rewards. Starting directly on Crescent Bay skips Greyhaven credits.

Earlier v3 saves retain their gear and proof credits. Legacy free-text drafts cannot be replayed in the new editor. If a proof was already linked to a villager, speaking to them at the appropriate step claims the reward without a second proof. Nell can secure a raft built with the old recipe. Very early proofs with no villager attached still count towards proficiency. They do not complete favours.

The [destination](../src/content/places/greyhaven.js) tags broken rails with Mara’s entity ID. The [sprite cache](../src/art/sprites.js) uses her completion state to draw the mended fence in both views.

## Rendering a paired destination

Use [the two groves](../src/content/places/grove.js) as a small working example. The [study controller](../src/grove.js) holds two small maps in memory for instant switching. The adventure builds the other side incrementally using `mapSteps` and `sceneSteps`. It caches both terrain canvases and draws only the active scene. [Gravity travel](../src/game/gravity.js) transfers carried items and chapter progress in memory, checks the landing, then animates between two viewport snapshots. The map and scene objects passed to controls retain their identity across turns.

[Passage scenes](../src/content/passage.js) define the target, objective, dialogue and action for each step. Use the named `order` keys for [story changes](../src/game/passage.js) and [the procession](../src/game/procession.js). When reordering scenes, update the save migration. Mark out clearings before planting, allowing space to the south for tall canopies. Objects are sorted by walking level and foot position. Scenery obscuring the player is composited into a single layer with a localized radial cutaway. Hit testing uses that same order in reverse. Story dialogue uses the same parchment and speaker portraits throughout. The [monkey chase](../src/game/monkey.js) moves a single actor between the branch, basket and cage. The second escape opens the banana prompt on arrival. The [mango](../src/art/mango.js) uses a shared outline for two views of the same fruit. Its inland site and canopy exclusion are defined in Crescent Bay and reflected into Underhaven.

- Keep coast and path coordinates in the surface frame. Set `inverted: true` on an equally sized underside to rotate those fields and their noise by 180°. Both maps draw upright. Use [opposite](../src/game/correspondence.js) for world positions and `pairedSites` for named points. A site may specify its own `underside` coordinates. Place objects in local coordinates. Check the destination footprint with `canStand` before landing. Authored cliff functions and gardens use local coordinates.
- [Plant spacing](../src/game/growth.js) takes a candidate generator and planting callback. Return `{x,y,gap}` in tiles or skip a candidate. The resulting `crowded` query also protects the trunks while filling the understory. Use the same seeds and exclusion zones for linked trees, separate seeds for decorative plants.
- Configure each place’s `environment`. The optional `ground` object sets sea, rock, earth and turf ramps from dark to light, plus grass, leaf and flower colours. The existing terrain canvas is painted once. `shadow` scales the cached silhouette opacity. `tint`, `edge` and `shade` control the wash and vignette.
- [Lights](../src/art/light.js) are arrays keyed by entity ID. Each entry has a pixel radius `r`, optional RGB triplet, strength, pulse speed and pixel offsets `x,y` from the bottom centre. Use `ground:true` for light below shadows, `behind:true` for light just behind its owner, or neither for a visible source on its face. Set `pulse:0` for steady lamps. The glow texture is shared per colour. Foreground lights are masked along with their scenery.
- Each [air layer](../src/art/air.js) has a seed, approximate spacing in pixels, drift multiplier, colour and size. Set `front:true` for bright foreground insects. Otherwise the particles pass behind scenery. Use the [turn painter](../src/art/turn.js) with progress from zero to one, direction ±1 and the reduced-motion preference. Freeze walking and clicks until the new camera is active.

## Before a change ships

- Trace the action through its input, game rule, persistent state and visible result. Remove obsolete paths and catalogue rows in the same change.
- Use static relative imports. Run `node --test` and `node tools/pack.mjs`. The packer reports unreachable JavaScript modules and circular dependencies. These checks cannot spot every unused line within a module.
- Open the standalone game and try the changed interaction. Check saving, resuming and the smaller screen layout. Keep the README diagram and file index current.

## Proof engine

The [parchment](../parchment.html) is a separate client of the browser-independent JavaScript modules in `src/verifier/`. [Levels 8–25](../src/content/logic.js) use the same problems and rule controls as the adventure. The standalone viewer never reads or updates game saves. To try a new level, add a statement to [exercises](../src/parchment/exercises.js) or use **New exercise** in the test page. Work persists across exercise switches for the current page session.

- [Formula](../src/verifier/formula.js) parses a single-sorted language with propositions, predicates, named objects, equality, ∧, ∨, →, ⊥ and ∀. The parser expands ¬P to P → ⊥. [Terms](../src/verifier/terms.js) keep mathematics expressions as trees. A problem with `theory: "peano"` also admits numerals, successor S, addition and multiplication. Each predicate takes a fixed number of arguments. Bound arguments store their distance from the binding quantifier. This lets the engine compare formulas up to renaming and avoid variable capture. A dot after a quantifier extends its scope to the right. Without a dot it binds the next atom, quantifier or parenthesised formula.
- [Editor](../src/verifier/editor.js) creates snapshots with `start(problem)` and `step(problem, snapshot, action)`. Lines carry evidence. The active goal and pending inferences describe the unfinished part of the proof. Selecting an implication goal and pressing → opens an assumption. Assume opens a forward bracket without changing the goal. Select its last line and press → to discharge it before working on the goal again. The explicit match action checks the last fact against the current goal and discharges the pending inferences.
- [Conjunctions](../src/verifier/conjunction.js) share the lines before the split. Each part keeps its own later lines, goal and pending rules. Either part can be proved first. Once both are finished, the editor joins them in formula order and adjusts references and bracket numbers.
- Proof by cases uses the same tabs. Each case assumes one disjunct and proves the shared goal. The editor discharges both assumptions separately. The shared parchment labels the corresponding assumption lines Case 1 and Case 2 using the completed inference references. The kernel checks that the resulting implications cover the disjunction and have the same conclusion.
- [Kernel](../src/verifier/kernel.js) replays the evidence in sequence. It checks availability by line number inside nested scopes. Equality reflexivity requires identical terms. The kernel independently checks every definition and equality substitution. A universal introduction requires a fresh local object. Universal elimination uses the object explicitly selected by the player. A closed scope removes its local facts and objects.
- [Rewrites](../src/verifier/rewrite.js) enumerate single-occurrence replacements in formulas. Equality permits both directions. [Peano definitions](../src/verifier/peano.js) supply elementary recursive equations and numeral notation; they are enabled only by the trusted theory ID. Goals may be simplified backwards, with the corresponding inverse inference recorded after a match. Induction and the rest of Peano arithmetic are future work.
- [Shared editor](../src/parchment/view.js) owns selection, undo history and rule presentation. Both the game and [sandbox](../src/parchment/main.js) use it. The [proof view](../src/parchment/proof.js) draws the tabs, lines and a continuous bracket with both caps for each scope. Clicking a fact selects it; Restate explicitly writes it again. On a match, the proof view collapses the gap and goal rows of the same grid using the same easing curve, shortening the surrounding brackets before committing the next snapshot. Both the dialogue and proof interface use [the shared paper style](../paper.css). New proof rows, assumptions and conjunction tabs unfold through the grid; switching tabs and undo/redo fade in. Reduced-motion preferences skip animations. The interface uses the same modules as the [tests](../tests/verifier.test.js).

For game integration, resolve a trusted problem `{objects, givens, goal, theory?}` from the level ID, then call `verify(problem, snapshot.lines)`. The result is `{accepted, message?}`. Never take a problem definition or a completion flag from a submitted proof. The game now uses this exact verification flow through [check.js](../src/verifier/check.js). Crescent Bay temporarily reuses the first two exercises until its own curriculum is defined.

## Cutscenes and the master's trials

Add a clip in [films](../src/content/films.js). Set its duration in seconds. A camera key contains time, world x, world y and the visible height in source pixels. Actor keys use time, world x, world y, optional facing and optional standing state. Repeat the same coordinates at the next key to hold. Use an object's UID to distinguish between actors of the same kind. Effects use start and end times, a name and optional parameters. Sound cues run in time order.

[Timeline](../src/game/timeline.js) samples the tracks without moving live actors. [Cinema](../src/art/cinema.js) asks the world renderer to paint the shot, then adds its props, lighting and lettering. [Playback](../src/ui/cutscenes.js) pauses controls and handles skipping. Return a dialogue page with a film name and an after callback. Make permanent changes in that callback so skipping and watching have the same outcome. Return another dialogue from the callback to wait for input before the next clip. A reload during a film resumes at the last saved story step.

[Master checkpoints](../src/game/master.js) follow the passage. The primer can be lost without losing the stored proof record. [Trial data](../src/content/master.js) supplies the eight extra pages. Submission replays their actions and checks the proof before moving the checkpoint. Pages 26 and 27 require a bracket and record the button used to open the goal or apply a fact. The editor checks it against the written connective during replay. Pages 28–33 expand negations throughout the proof and hide the negation button. Only the first two practice pages provide hints.
