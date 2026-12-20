# A short guide to changing the game

[Architecture diagram](../README.md#architecture) · [Roadmap](roadmap.md)

## Follow one click

A click on a tree passes through four places.

1. [The renderer](../src/art/scene.js) checks the pixels under the cursor and returns the tree on the island.
2. [The input handler](../src/main.js) asks the game to walk to the tree. [Navigation](../src/game/navigation.js) uses the same collision check for walking keys and automatic movement.
3. [The game](../src/game/play.js) reads the tree’s `choppable` flag. It selects the axe, records the tree as removed, and adds timber to the inventory.
4. The renderer skips the removed tree on the next frame. The inventory and save use the same state.

## Add a world object

Start in the [catalogue](../src/content/entities.js). Each row contains a name, flags and, for a gatherable plant or loose resource, the item it yields. All omitted flags default to false. The catalogue checks flag names and types when the game loads.

For example, add a willow under `nature`.

```js
willow: ['Willow', {solid:true, choppable:true}],
```

Add a leaf colour ramp for `willow` in [nature.js](../src/art/nature.js), initially matching the oak. Add a `put('willow', x, y)` in [island.js](../src/content/island.js) before the scattered vegetation. Choose an unused plot on dry land. It will inherit chopping and collision behaviour. Run the tests to verify its placement.

A new category such as clothing is another key in `groups`. Add a new flag only when there is a rule for it. The current `portable` and `buoyant` flags describe the items. The raft is the sole implemented vehicle. Timber alone cannot transport the player.

## Edit the island

Coordinates are measured in tiles, increasing to the right and down. A tile is 16 pixels before camera zoom. The position of a tree or person is at its feet. The 184 × 144 map combines hand-placed routes, landmarks, gardens and bridges with repeatable woodland placement. The seed comes from [random.js](../src/random.js).

A site may have a separate landing point for walking, for instance on the shore beside a lake. Put the player in a clear spot when choosing a destination. Waystones use a spot 1.5 tiles south of their base. The stamp used to save a placed object includes its type and coordinates. Moving it changes its identity, so review the save format before making sweeping map changes.

## Add a proficiency

Add an entry to `fields` in [proficiencies.js](../src/content/proficiencies.js). Its ID selects an icon in [actors.js](../src/art/actors.js) and a colour class in [style.css](../style.css). Give each node a unique ID across all trees, a title, positive weight, statement and list of prerequisite IDs. List parents before their children. Multiple parents are allowed.

Clicking a node opens a scroll in the tree. Drafts persist separately from accepted proofs. The prototype allows all nodes to be edited. The default `fullBars` setting displays 100%. Set it to false to see the percentage of total weight already proved. No equipment is locked by these values yet.

## Replace the verifier

Part A calls [submitDraft](../src/game/spells.js). That function passes `{id, statement, proof}` to [verifyProof](../src/verifier/check.js), which resolves to `{accepted, message}`. The result controls whether a proof is learned. The verifier does not access the document, map, inventory or save file. The test suite exercises a rejected revision as well as the current accept-all stub.

## Check a change

Run `node --test` and `node tools/pack.mjs`. Play the source and standalone versions in a browser. Test walking along a bank, entering the bridge, harvesting once, crafting the raft, crossing water, saving a draft and refreshing. Check the map and the quick items at narrow and wide window sizes. Check that all panels close and that typing on a scroll does not move the player.
