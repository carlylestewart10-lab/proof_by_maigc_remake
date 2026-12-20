// The shared catalogue. Unspecified flags are false. Footprints are in tiles
// and extend up from the base of the sprite. Visual shadows never block walking.
const flags = {
  solid: false, talkative: false, openable: false, choppable: false,
  gatherable: false, portable: false, buoyant: false
};

export const groups = {
  characters: {
    player: {name: 'Traveller'},
    elder: {name: 'Elder Orin', solid: true, talkative: true},
    farmer: {name: 'Mara', solid: true, talkative: true},
    fisher: {name: 'Edric', solid: true, talkative: true}
  },
  animals: {
    hen: {name: 'Hen'},
    cow: {name: 'Cow', solid: true, size: [1.95, 0.76]}
  },
  nature: {
    oak: {name: 'Oak', solid: true, choppable: true},
    pine: {name: 'Pine', solid: true, choppable: true},
    birch: {name: 'Birch', solid: true, choppable: true},
    snag: {name: 'Weathered tree', solid: true},
    rock: {name: 'Boulder', solid: true, size: [1.5, 0.7]},
    driftwood: {name: 'Driftwood', gatherable: true, yields: 'wood'},
    bush: {name: 'Bramble', gatherable: true, yields: 'fibre'},
    reeds: {name: 'Reeds', gatherable: true, yields: 'fibre'},
    barley: {name: 'Barley', gatherable: true, yields: 'grain'}
  },
  structures: {
    tent: {name: 'Hide tent', solid: true, size: [4.5, 2.15]},
    lodge: {name: 'Pole tent', solid: true, size: [3.65, 1.93]},
    well: {name: 'Village well', solid: true, size: [2.1, 1.1]},
    fire: {name: 'Hearth', solid: true, size: [1.38, 0.8]},
    fence: {name: 'Wattle fence', solid: true, size: [1.08, 0.22]},
    grave: {name: 'Father’s grave', solid: true},
    chest: {name: 'Father’s chest', solid: true, openable: true}
  },
  tools: {
    axe: {name: 'Hand axe', portable: true, info: 'Select a tree to chop it for timber.'},
    book: {name: 'Father’s book', portable: true, info: 'An old book of sorcery. The cover smells of salt and woodsmoke.'}
  },
  supplies: {
    wood: {name: 'Timber', portable: true, info: 'Collect driftwood or cut a tree for timber.'},
    fibre: {name: 'Fibre', portable: true, info: 'Gather reeds along the shore or pull tough stems from brambles.'},
    grain: {name: 'Grain', portable: true, info: 'A handful of barley. Approach a hen or a cow to feed it.'}
  },
  vehicles: {
    raft: {name: 'Raft', portable: true, buoyant: true, info: 'Walk into shallow water to launch. Step ashore to pack the raft.'}
  }
};

export const types = {};
for (const [group, rows] of Object.entries(groups)) {
  for (const [id, data] of Object.entries(rows)) {
    if (types[id]) throw Error('Duplicate entity ' + id);
    for (const [key, value] of Object.entries(data)) {
      if (['name', 'size', 'info', 'yields'].includes(key)) continue;
      if (!(key in flags) || typeof value !== 'boolean') throw Error('Bad flag on ' + id);
    }
    types[id] = Object.freeze({id, group, ...flags, ...data});
  }
}
