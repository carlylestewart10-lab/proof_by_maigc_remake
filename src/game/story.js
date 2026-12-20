import {proficiency,islandLimit} from '../content/proficiencies.js';
import {intro,greeting,directions,bram,chatter,tasks,reactions} from '../content/dialogue.js';
import {hasMaterials} from './inventory.js';
import {canHelp,offer} from './tasks.js';
import {types} from '../content/entities.js';

export function lead(s) {
  if(!s.inventory.book)return intro.note;
  if(s.task)return types[s.task].name+' · '+tasks[s.task].action+'. Open the book to resume your proof.';
  if(!s.proofs.p1)return 'Ask Bram, the woodcutter in red, for his axe on the west side of the clearing.';
  if(!s.inventory.axe)return 'Return to Bram to borrow his axe.';
  if(proficiency(s)<20)return 'Help villagers marked with a gold diamond. You need 20% to build a raft.';
  if(!s.inventory.raft) {
    if(!hasMaterials(s))return 'Chop two trees in the northwest forest and gather two bundles of fibre from brambles or reeds.';
    return 'Open your inventory and build a raft.';
  }
  if(proficiency(s)<islandLimit)return 'Help one more villager to learn to steer the raft.';
  return s.departed?'The search for a master continues in the next chapter.':'Sail away from shore to begin your search for a master.';
}

function smallTalk(s,id) {
  const animal=id==='farmer'?'hen':id==='herder'?'cow':null;
  const trigger=animal ? [...s.fed].some(uid=>uid.startsWith(animal+'@')) : s.inventory.raft;
  if(trigger && reactions[id] && !s.reacted.includes(id)){
    s.reacted.push(id);
    return reactions[id];
  }
  const lines=chatter[id];
  const index=s.visits[id] || 0;
  s.visits[id]=(index+1)%lines.length;
  return lines[index];
}

export function conversation(s,id,title) {
  const voice={title,speaker:id};
  if(id==='elder' && !s.inventory.book){
    s.inventory.book=1;
    return {...voice,text:greeting(s.name),next:{...voice,text:directions,note:lead(s)}};
  }
  if(id==='woodcutter'){
    if(!s.inventory.book)return {...voice,text:bram.early};
    if(!s.proofs.p1){
      s.task=id;
      return {...offer(s,id,title),action:'Steady the blade',note:'Complete the first proof, then come back to Bram.'};
    }
    if(!s.inventory.axe){
      s.inventory.axe=1;
      return {...voice,text:bram.lend,note:'Help villagers marked with a gold diamond to learn more spells.'};
    }
  }
  const line={...voice,text:smallTalk(s,id)};
  if(canHelp(s,id)){
    line.action=s.task===id?'Resume task':'Offer help';
    line.next=offer(s,id,title);
  }else if(id==='elder')line.note=lead(s);
  return line;
}

export const launchLesson={title:'Into the current',text:'The raft holds together, but you can’t steer it yet. Help one more villager to reach 25% in Propositional Logic.'};
export const departure={title:'Beyond Greyhaven',text:'The voices by the fire fade. Somewhere beyond this mist is a master who can teach you to cross the Falla-sea.',note:'End of this chapter. You can keep exploring Greyhaven.'};
export const observations={
  well:'A wooden bucket knocks against the stone.',
  tent:'Rain ticks against the patched hide.',
  lodge:'The hides are drawn tight against the wind.',
  fire:'The pine logs settle into the coals.',
  fence:'Strips of bark hold the woven willow in place.',
  rock:'A seam of salt runs through the stone.'
};
