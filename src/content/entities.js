// The shared catalogue. Unspecified flags are false. Footprints are in tiles
// and extend up from the base of the sprite. Visual shadows never block walking.
const flags = {
  solid: false, scenery: false, talkative: false, choppable: false,
  gatherable: false, portable: false, buoyant: false
};

export const groups = {
  characters: {
    islander:{solid:true, name:'Islander',talkative:true,speed:.85},
    healer:{solid:true,name:'Adaria',talkative:true},
    boatman:{solid:true, name:'Boatman',talkative:true},
    player: {name: 'Traveller'},
    elder: {solid:true, name: 'Elder Georg', talkative: true},
    woodcutter: {solid:true, name:'Bram', talkative:true},
    herder: {solid:true, name:'Tess', talkative:true},
    cook: {solid:true, name:'Otto', talkative:true},
    weaver: {solid:true, name:'Nell', talkative:true},
    farmer: {solid:true, name: 'Mara', talkative: true},
    fisher: {solid:true, name: 'Edric', talkative: true}
  },
  animals: {
    snake:{name:'Jungle snake',scenery:true},
    hen: {name: 'Hen'},
    cow: {name: 'Cow'}
  },
  nature: {
    banyan:{name:'Banyan',solid:true,scenery:true,size:[1.3,.8]},
    kapok:{name:'Kapok',solid:true,scenery:true,size:[1.35,.85]},
    palm:{name:'Palm',solid:true,scenery:true,size:[.85,.65]},
    broadleaf:{name:'Broadleaf thicket',solid:true,scenery:true,size:[1.9,1.3]},
    fern:{name:'Fern',scenery:true},
    oak: {name: 'Oak', solid: true, choppable: true},
    pine: {name: 'Pine', solid: true, choppable: true},
    birch: {name: 'Birch', solid: true, choppable: true},
    rock: {name: 'Boulder', solid: true, size: [1.5, 0.7]},
    bush: {name: 'Bramble', gatherable: true, yields: 'fibre'},
    reeds: {name: 'Reeds', gatherable: true, yields: 'fibre'},
    barley: {name: 'Barley', gatherable: true, yields: 'grain'}
  },
  structures: {
    treehouse:{name:'Treehouse',solid:true,scenery:true,size:[2,1]},
    mooring:{name:'Moored raft',scenery:true},
    boatgear:{name:'Fishing gear',scenery:true},
    canoe:{name:'Dugout canoe',scenery:true},
    bridge:{name:'Rope bridge',scenery:true},
    gate:{name:'Rootbound passage',solid:true,size:[3,1]},
    tent: {name: 'Hide tent', solid: true, scenery: true, size: [4.5, 2.15]},
    lodge: {name: 'Pole tent', solid: true, scenery: true, size: [3.65, 1.93]},
    well: {name: 'Village well', solid: true, scenery: true, size: [2.1, 1.1]},
    fire: {name: 'Hearth', solid: true, size: [1.38, 0.8]},
    fence: {name: 'Wattle fence', solid: true, size: [1.08, 0.22]},
  },
  tools: {
    axe: {name: 'Hand axe', portable: true, info: 'Select a tree to chop it for timber.'},
    seaChart: {name:'Sea map', portable:true, info:'Georg marked the way to the neighbouring island. The Falla-sea lies far beyond it.'},
    book: {name: 'Georg’s primer', portable: true, info: 'An introduction to Propositional Logic.'}
  },
  supplies: {
    wood: {name: 'Timber', portable: true, info: 'Chop a tree with Bram’s axe.'},
    fibre: {name: 'Fibre', portable: true, info: 'Gather reeds along the shore or pull tough stems from brambles.'},
    rope: {name:'Rope', portable:true, info:'Nell twisted the fibres into a rope strong enough to bind four lengths of timber.'},
    barleySack: {name:'Mara’s barley', portable:true, info:'A sack of clean barley for Otto’s biscuits.'},
    milk: {name:'Milk', portable:true, info:'Fresh from Buttercup. Take it to Otto with Mara’s barley.'},
    biscuits: {name:'Biscuits', portable:true, info:'A tin of Otto’s barley biscuits. It should last the whole crossing.'},
    grain: {name:'Feed grain', portable:true, info:'Loose grain for hens and cows. Ask Mara for baking barley.'}
  },
  vehicles: {
    raft: {name: 'Raft', portable: true, buoyant: true, info: 'Pack biscuits and a sea map, then learn to sail from Edric.'}
  }
};

export const types = {};
for (const [group, rows] of Object.entries(groups)) {
  for (const [id, data] of Object.entries(rows)) {
    if (types[id]) throw Error('Duplicate entity ' + id);
    for (const [key, value] of Object.entries(data)) {
      if (['name', 'size', 'info', 'yields', 'speed'].includes(key)) continue;
      if (!(key in flags) || typeof value !== 'boolean') throw Error('Bad flag on ' + id);
    }
    types[id] = Object.freeze({id, group, ...flags, ...data});
  }
}
