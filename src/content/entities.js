// The shared catalogue. Unspecified flags are false. Footprints are in tiles
// and extend up from the base of the sprite. Visual shadows never block walking.
const flags = {
  solid: false, scenery: false, talkative: false, choppable: false,
  gatherable: false, portable: false, buoyant: false
};

export const groups = {
  characters: {
    master:{name:'The master',solid:true,talkative:true},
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
    monkey:{name:'Escaped monkey'},
    snake:{name:'Jungle snake',scenery:true},
    hen: {name: 'Hen'},
    cow: {name: 'Cow'}
  },
  nature: {
    rootSpire:{name:'Vault root',solid:true,scenery:true,size:[2.3,1.1]},
    glowcaps:{name:'Glowcaps',scenery:true},
    plume:{name:'Cave fern',scenery:true},
    banyan:{name:'Banyan',solid:true,choppable:true,size:[1.3,.8]},
    kapok:{name:'Kapok',solid:true,choppable:true,size:[1.35,.85]},
    palm:{name:'Palm',solid:true,choppable:true,size:[.85,.65]},
    broadleaf:{name:'Broadleaf thicket',solid:true,gatherable:true,yields:'fibre',size:[1.9,1.3]},
    fern:{name:'Fern',gatherable:true,yields:'fibre'},
    oak: {name: 'Oak', solid: true, choppable: true},
    pine: {name: 'Pine', solid: true, choppable: true},
    birch: {name: 'Birch', solid: true, choppable: true},
    rock: {name: 'Boulder', solid: true, size: [1.5, 0.7]},
    bush: {name: 'Bramble', gatherable: true, yields: 'fibre'},
    reeds: {name: 'Reeds', gatherable: true, yields: 'fibre'},
    barley: {name: 'Barley', gatherable: true, yields: 'grain'}
  },
  structures: {
    seaChest:{name:'Salt-stained chest',solid:true,size:[1.9,.7]},
    caveExit:{name:'Stairs to Crescent Bay'},
    sketches:{name:'Charcoal drawings',solid:true,size:[4,.4]},
    study:{name:'Writing table',solid:true,size:[3.6,1.4]},
    shelf:{name:'Bookshelf',solid:true,size:[3,.65]},
    cot:{name:'Cot',solid:true,size:[3.8,1.4]},
    rootHome:{name:'Root dwelling',solid:true,scenery:true,size:[4.5,2.15]},
    treehouse:{name:'Treehouse',solid:true,scenery:true,size:[2,1]},
    boatgear:{name:'Fishing gear',scenery:true},
    canoe:{name:'Dugout canoe',scenery:true},
    bridge:{name:'Rope bridge',scenery:true},
    lilies:{name:'Funeral lilies',scenery:true},
    plumb:{name:'Plumb bob'},mirror:{name:'Looking glass'},hollow:{name:'Hollow tree'},
    colonel:{name:'The Colonel'},basket:{name:'Fruit basket'},
    coffin:{name:'Oswald’s coffin',solid:true,size:[2,.7]},
    grave:{name:'Fresh grave'},
    inventor:{name:'Bartholomew',solid:true},
    mango:{name:'Disputed mango',solid:true,size:[4.6,1.1]},
    folio:{name:'Reading desk'},
    ambassador:{name:'Empty cage',scenery:true},
    slice:{name:'Banana slice',scenery:true},
    perch:{name:'Low branch',scenery:true},
    gate:{name:'Rootbound passage',solid:true,size:[3,1]},
    tent: {name: 'Hide tent', solid: true, scenery: true, size: [4.5, 2.15]},
    lodge: {name: 'Pole tent', solid: true, scenery: true, size: [3.65, 1.93]},
    well: {name: 'Village well', solid: true, scenery: true, size: [2.1, 1.1]},
    fire: {name: 'Hearth', solid: true, size: [1.38, 0.8]},
    fence: {name: 'Wattle fence', solid: true, size: [1.08, 0.22]},
  },
  tools: {
    boots:{name:'Gravity boots',portable:true,info:'Wear these through the hollow tree on your first crossing. Afterwards, press G on solid ground to turn over.'},
    seal:{name:'Master’s seal',portable:true,info:'The two cliff doors bear this same mark.'},
    axe: {name: 'Hand axe', portable: true, info: 'Select a tree to chop it for timber.'},
    seaChart: {name:'Sea map', portable:true, info:'A chart of the strait between Greyhaven and Crescent Bay.'},
    lens:{name:'Lens of Unbinding',portable:true,info:'Use the brass lens on a parchment to reveal what ¬ means. Carry it across the Falla-sea.'},
    returnedBook:{name:'The second primer',portable:true,info:'The pages are stiff with salt. Your name is written inside the cover in your father’s hand.'},
    book: {name: 'Father’s primer', portable: true, info: 'An introduction to Propositional Logic.'}
  },
  supplies: {
    wood: {name: 'Timber', portable: true, info: 'Lengths of timber cut with a hand axe.'},
    fibre: {name: 'Fibre', portable: true, info: 'Tough plant fibres used to make rope.'},
    rope: {name:'Rope', portable:true, info:'A length of twisted fibre for binding materials together.'},
    barleySack: {name:'Mara’s barley', portable:true, info:'A sack of clean barley, suitable for cooking.'},
    milk: {name:'Milk', portable:true, info:'Fresh milk.'},
    biscuits: {name:'Biscuits', portable:true, info:'A tin of barley biscuits.'},
    grain: {name:'Feed grain', portable:true, info:'Loose grain used as animal feed.'}
  },
  vehicles: {
    raft: {name: 'Raft', portable: true, buoyant: true, info: 'Walk into the water to launch your raft. Steer as you would on land.'}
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
