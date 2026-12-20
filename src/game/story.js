import {proficiency} from '../content/proficiencies.js';
import {canCraftRaft} from './inventory.js';

// The next lead lives in the pack. There is no second quest counter to save.
export function lead(s) {
  if (!s.inventory.book) return 'Search your father’s chest outside his tent.';
  if (!s.initiated) return 'Show the book to Elder Orin by the well.';
  if (s.inventory.raft) return 'Try your raft in the shallows. The open sea lies beyond this chapter.';
  if (proficiency(s)<100) return 'Open the book at the lower left. Complete the four proofs to learn how to bind the raft.';
  if (!canCraftRaft(s)) return 'Collect timber from trees or driftwood and fibre from reeds or brambles.';
  return 'You have everything you need. Build the raft in your pack.';
}

export function openChest(s) {
  if (s.inventory.book) return 'Only his coat remains. It still smells of smoke.';
  s.inventory.book = 1;
  return {
    title:'Father’s chest',
    text:'Under the coat he wore on the day he died, you find an old book of sorcery. Your father stitched a scrap of sailcloth into the cover.\n\nIn his hand, a single line. “Orin knows where I went that winter.”',
    note:'Take the book to Elder Orin by the well.'
  };
}

export function conversation(s,id) {
  if (id==='farmer') return {
    title:'Mara',
    text:'Your father used to take the first watch. I still wake up expecting to hear him split wood for the fire.',
    note:'You can gather barley from the plot and feed the animals.'
  };
  if (id==='fisher') return {
    title:'Edric',
    text:'I hauled his raft in with the nets. The ropes had all been cut. Every last one.',
    note:'Driftwood washes up along this shore. The reeds yield strong fibre.'
  };
  const title = 'Elder Orin';
  if (!s.inventory.book) return {
    title, text:'I kept his chest dry for you. It’s beside the hide tent, west of the fire. Come back when you’ve looked inside.'
  };
  if (!s.initiated) {
    s.initiated = true;
    return {
      title, text:'I taught him the first binding. He made me promise I’d teach you, too.\n\nHe went across the strait that winter. If you want to know why, you’ll need a raft. These four marks show how he bound the timbers.',
      note:'Open the bar at the lower left. Each proof fills a quarter of it.'
    };
  }
  return {title, text:s.inventory.raft ? 'Stay close to the shore until the fog lifts.' :
    'Start with the mark at the top. The two beneath it lead to the last one.', note:lead(s)};
}

export const observations = {
  grave:'The stone is still pale where you cut your father’s name. Someone has tied his old scarf to the tree.',
  well:'The rope creaks. Far below, a wooden bucket knocks against stone.',
  tent:'Rain ticks against stretched hide. Someone has patched the seams with oiled cloth.',
  lodge:'The hides are drawn tight against the wind.',
  fire:'The last of the pine logs settles into the coals.',
  fence:'Woven willow, held together with strips of bark.',
  rock:'A seam of salt runs through the stone.',
  snag:'There’s a hollow where the branches split.'
};
