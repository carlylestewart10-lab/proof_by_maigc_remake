# Editing Proof by Magic

[Architecture diagram and file index](../README.md#architecture) · [Roadmap](roadmap.md)

## Follow an action

Click a tree. [Scene](../src/art/scene.js) checks the visible pixels and identifies the object. [Controls](../src/ui/controls.js) passes it to [play](../src/game/play.js). When the player gets close enough, the tree’s `choppable` flag leads to [collection](../src/game/inventory.js). That adds timber and records the tree’s ID in the removed set. The next frame, the map and the next save all read that same set.

Keep actions in the game layer so walking, clicking and tapping apply the same rules. A story interaction can return a short message or a dialogue with a title, text and optional note.

## Change the destination

[Greyhaven](../src/content/places/greyhaven.js) owns the island outline, paths, spawn point, garden and population. Coordinates increase right and down. A tile spans 16 source pixels. An object stands on its bottom centre. Put important objects in the hand-placed group before the seeded vegetation.

[Terrain](../src/game/terrain.js) builds one shared model. Depth is positive on land and negative at sea. The painter and navigation read the same coastline. Movement and automatic routes share collision tests. The camera and the inventory map use the same artwork.

For a later crossing, give the destination its own file in [places](../src/content/places) and use the same map builder. Keep the book, inventory and proofs with the traveller. Local changes such as harvested plants belong to each island. Only Greyhaven is loaded today. Introduce cross-island persistence and departure rules with the second playable landing.

Residents have a second activity point as the fifth argument to `put`. [Routines](../src/game/routines.js) moves them along that segment and pauses selected residents. The ID always uses the original position. Check the whole segment for obstacles.

## Add an entity

1. Choose a group in the [catalogue](../src/content/entities.js). A new tree could use `willow: {name:'Willow', solid:true, choppable:true}`. Missing flags default to false. Use `solid` to block movement and `scenery` to exclude an object from clicks and nearby actions. Tents and wells use both.
2. Register its image in [sprites](../src/art/sprites.js), for instance by reusing the oak art with a different variant. Portable items use [inventory icons](../src/art/icons.js).
3. Place the tree with `put('willow', x, y)` at a clear point on land. Its type and coordinates determine the ID used in saves. Moving an object can give it a new identity.
4. Check the new object with keyboard and pointer controls. The tests cover catalogue consistency, placement and reachability.

## Give a villager a voice

Write each character’s phrasing in [dialogue](../src/content/dialogue.js), including their requests, reactions and replies. Keep directions and other gameplay messages easy to scan. Use the villager’s entity ID in the `speaker` field on every spoken page. Leave it out for narration.

A dialogue’s `next()` returns the following page when the player advances. Georg grants the primer in this step so closing his greeting early keeps his diamond and introductory lesson available. The lesson uses `spotlight: 'proficiency'` to highlight the bar until the player continues or closes the panel.

[Speech](../src/ui/speech.js) handles pacing, punctuation, skipping and reduced motion. [Portraits](../src/art/portraits.js) share coat colours with [walking sprites](../src/art/actors.js). The `pleased` flag changes the expression after a favour. Check the resting and speaking frames when adding a character.

## Change the proof journey

[The tree definition](../src/content/proficiencies.js) gives each vertex a stable internal ID, a position in percentages, a positive weight and a list of prerequisite IDs. A join requires every incoming page. The same list drives the connecting lines and the submission rules. Keep the graph acyclic and preserve IDs for existing pages.

[Georg](../src/game/story.js) grants the book. Bram opens the first page. After that, accepting a favour through [the dialogue panel](../src/ui/panels.js) assigns the next unproved page to one villager. Changing your mind before submission keeps the draft, since the page is the same for every villager. Crafting and launching the raft only check existing progress.

[Dialogue](../src/content/dialogue.js) defines each villager’s request, action and reply. The key is the villager’s entity ID. [Task rules](../src/game/tasks.js) derive completion from the villager stored on each accepted proof. To add a favour for a new resident, add their chatter and task together. Keep mathematical statements in page order, independent of dialogue.

[The scroll](../src/ui/tree.js) keeps drafts separate from accepted proofs. [Submission](../src/game/spells.js) checks access and passes only `{id, statement, proof}` to [Part B](../src/verifier/check.js). A successful check links the page to its villager and clears the active task. Revising a proof preserves the original link. Failed checks leave the task open. Earlier v3 saves retain accepted pages, inventory and drafts. Old raft pages have no assigned villager.

Greyhaven caps the sum of page weights at 25%. Additional tasks can still change the village. For example, the [destination](../src/content/places/greyhaven.js) tags broken rails with Mara’s entity ID. The [sprite cache](../src/art/sprites.js) uses her completion state to draw the mended fence in both views.

## Before a change ships

- Trace the action through its input, game rule, persistent state and visible result. Remove obsolete paths and catalogue rows in the same change.
- Use static relative imports. Run `node --test` and `node tools/pack.mjs`. The packer reports unreachable JavaScript modules and circular dependencies. These checks cannot spot every unused line within a module.
- Open the standalone game and try the changed interaction. Check saving, resuming and the smaller screen layout. Keep the README diagram and file index current.
