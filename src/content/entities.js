// A row inherits all false flags. The catalogue is shared by physics, interaction
// prompts and the inventory. Location-specific details belong to the island.
const defaults = {
  solid: false, choppable: false, mineable: false, gatherable: false,
  readable: false, talkative: false, openable: false, ignitable: false,
  portable: false, buoyant: false
};

export const groups = {
  characters: {
    mage: ['Apprentice', {}],
    keeper: ['Orin', {solid:true, talkative:true}],
    hen: ['Hen', {talkative:true}]
  },
  nature: {
    oak: ['Oak', {solid:true, choppable:true}],
    lime: ['Linden', {solid:true, choppable:true}],
    birch: ['Birch', {solid:true, choppable:true}],
    pine: ['Pine', {solid:true, choppable:true}],
    red: ['Red maple', {solid:true, choppable:true}],
    amber: ['Golden maple', {solid:true, choppable:true}],
    dusk: ['Star plum', {solid:true, choppable:true}],
    boulder: ['Boulder', {solid:true, mineable:true}],
    pebble: ['Loose stones', {gatherable:true}, 'stone'],
    bush: ['Bramble', {gatherable:true}, 'fibre'],
    berryBush: ['Berry bush', {gatherable:true}, 'berries'],
    reeds: ['Reeds', {gatherable:true}, 'fibre'],
    pumpkin: ['Pumpkin', {gatherable:true, portable:true}, 'pumpkin']
  },
  structures: {
    cottage: ['Cottage', {solid:true, readable:true}],
    tower: ['Lighthouse', {solid:true, readable:true}],
    mill: ['Windmill', {solid:true, readable:true}],
    sign: ['Signpost', {solid:true, readable:true}],
    lamp: ['Lantern', {solid:true, ignitable:true}],
    fence: ['Fence', {solid:true}],
    pillar: ['Old stone', {solid:true}],
    beacon: ['Waystone', {solid:true, ignitable:true}],
    chest: ['Treasure chest', {solid:true, openable:true}],
    crate: ['Supply crate', {solid:true, openable:true}]
  },
  tools: {
    staff: ['Wand', {portable:true}],
    axe: ['Axe', {portable:true}],
    pick: ['Pickaxe', {portable:true}]
  },
  supplies: {
    stone: ['Stone', {portable:true}],
    wood: ['Timber', {portable:true, buoyant:true}],
    fibre: ['Fibre', {portable:true}],
    berries: ['Berries', {portable:true}],
    star: ['Star shard', {portable:true}]
  },
  vehicles: {raft:['Raft', {portable:true, buoyant:true}]}
};

export const types = {};
for (const [group, rows] of Object.entries(groups)) {
  for (const [id, [name, flags, yieldId]] of Object.entries(rows)) {
    if (types[id]) throw Error('Duplicate entity ' + id);
    for (const key of Object.keys(flags)) {
      if (!(key in defaults) || typeof flags[key] !== 'boolean') throw Error('Bad flag on '+id);
    }
    types[id] = Object.freeze({id, name, group, ...defaults, ...flags, yieldId});
  }
}

export const recipes = {
  raft: {wood:4, fibre:2}
};

export const items = {
  staff:'Light a waystone or toggle a lantern. Cast on the ground for a spark.',
  axe:'Cut a tree to collect timber. Each tree gives two pieces.',
  pick:'Break a boulder to collect stone.',
  wood:'Gather four pieces of timber and two bundles of fibre for a raft.',
  fibre:'Pull fibre from brambles or reeds. A raft needs two bundles.',
  berries:'Eat a handful for a short burst of speed.',
  pumpkin:'A gift for the hens. Choose a hen while carrying one.',
  stone:'Smooth island granite. A pebble skips across open water.',
  raft:'Walk into water to launch. Step onto land to pack it away.',
  star:'A piece of starlight from a chest or a hen. Try collecting them all.'
};
