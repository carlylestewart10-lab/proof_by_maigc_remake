import {proficiency} from '../content/proficiencies.js';
import {hasMaterials} from './inventory.js';

export const intro={
  title:'The Zermelo Islands',
  text:'More than three years ago, your father left on an expedition to the Zermelo Islands. He was the finest sorcerer in Greyhaven. He never returned.\n\nYou were too young for him to teach you. If you want to see him again, you’ll have to learn on your own. Only the most skilled sorcerers survive the crossing of the Great Sea.\n\nElder Georg has a book to get you started. To cross the sea, you’ll need to find a true master.',
  note:'Look for Georg beside the fire pit.'
};

export function lead(s) {
  if(!s.inventory.book)return intro.note;
  if(!s.inventory.axe)return 'Ask Bram, the woodcutter in red, for his axe on the west side of the clearing.';
  if(s.building)return 'Finish binding the raft in the book at the lower left.';
  if(!s.inventory.raft) {
    if(!hasMaterials(s))return 'Chop two trees in the northwest forest and gather two bundles of fibre from brambles or reeds.';
    return 'Open your inventory and build a raft.';
  }
  if(proficiency(s)<25)return 'Try launching your raft at the shore.';
  return s.departed?'The search for a master continues in the next chapter.':'Sail away from shore to begin your search for a master.';
}

const chatter={
  farmer:['The barley’s nearly ready. Keep an eye on those hens.','Take a handful of barley if you’d like to feed the cows.'],
  fisher:['Best time to fish is just before the mist lifts.','The tide left a tangle of reeds on the beach. Good strong fibre.'],
  herder:['The brown cow knows when I’ve got grain in my pocket.','I’ve mended that fence twice this week.'],
  cook:['I’m keeping the coals hot for supper.','If you fetch water, mind the loose stone by the well.'],
  weaver:['A little rain makes the hides easier to stretch.','I soak the reeds overnight before I twist them into rope.']
};
export function conversation(s,id,title) {
  if(id==='elder'){
    if(s.inventory.book)return {title,text:'A raft will carry you as far as the next coast. Leave the Great Sea for another day.',note:lead(s)};
    s.inventory.book=1;
    return {title,text:'Here, take my primer on propositional logic. It will teach you the first few spells.\n\nTo find a master you’ll have to leave Greyhaven. Build a raft for the short crossing. Bram can lend you his axe.',note:lead(s)};
  }
  if(id==='woodcutter'){
    if(!s.inventory.book)return {title,text:'Looking for tools? Speak to Georg by the fire first.'};
    if(!proficiency(s))return {title,text:'You can borrow my axe once you know the first spell in Propositional Logic. It keeps the blade steady.',note:'Complete the first proof, then come back to Bram.',lesson:true};
    if(!s.inventory.axe){
      s.inventory.axe=1;
      return {title,text:'That’ll do. Here’s my axe. Take what you need from the forest, and leave the young trees standing.',note:lead(s)};
    }
    return {title,text:'Cut with the grain. It’ll save you a sore shoulder.'};
  }
  const lines=chatter[id];
  return {title,text:lines[Math.floor(Math.random()*lines.length)]};
}

export const launchLesson={title:'Into the current',text:'The raft holds together, but you can’t steer it yet. Complete one more proof to reach 25% in Propositional Logic.',lesson:true};
export const departure={title:'Beyond Greyhaven',text:'The voices by the fire fade. Somewhere beyond this mist is a master who can teach you to cross the Great Sea.',note:'End of this chapter. You can keep exploring Greyhaven.'};
export const observations={
  well:'A wooden bucket knocks against the stone.',
  tent:'Rain ticks against the patched hide.',
  lodge:'The hides are drawn tight against the wind.',
  fire:'The pine logs settle into the coals.',
  fence:'Strips of bark hold the woven willow in place.',
  rock:'A seam of salt runs through the stone.'
};
