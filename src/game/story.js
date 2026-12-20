import {greeting,proficiencyIntro,directions,bram,chatter,reactions} from '../content/dialogue.js';
import {canHelp,helped,lead,objective} from './journey.js';
import {offer,taskResult} from './tasks.js';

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
    return {...voice,text:greeting(s.name),next(){
      s.inventory.book=1;
      return {...proficiencyIntro,spotlight:'proficiency',
        next:()=>({...voice,text:directions,note:lead(s)})};
    }};
  }
  if(id==='woodcutter'){
    if(!s.inventory.book)return {...voice,text:bram.early};
    if(!s.proofs.p1){
      s.task=id;
      return {...offer(s,id,title),action:'Steady the blade',note:'Complete the first proof, then come back to Bram.'};
    }
    if(!s.inventory.axe){
      s.inventory.axe=1;
      return {...voice,text:bram.lend,note:lead(s)};
    }
  }
  // Older saves may have solved a favour before it offered a reward.
  if(helped(s,id) && objective(s).targets?.includes(id))return taskResult(s,id,0);
  const line={...voice,text:smallTalk(s,id)};
  if(canHelp(s,id)){
    line.action=s.task===id?'Resume task':'Offer help';
    line.next=()=>offer(s,id,title);
  }else if(id==='elder')line.note=lead(s);
  return line;
}

export const launchLesson=s=>({title:'Before you sail',text:lead(s)});
export const departure={title:'Beyond Greyhaven',text:'The voices by the fire fade. Somewhere beyond this mist is a master who can teach you to cross the Falla-sea.',note:'End of this chapter. You can keep exploring Greyhaven.'};
export const observations={
  fire:'The pine logs settle into the coals.',
  fence:'Strips of bark hold the woven willow in place.',
  rock:'A seam of salt runs through the stone.'
};
