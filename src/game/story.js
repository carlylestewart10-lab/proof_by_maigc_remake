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

export function conversation(s,id,title,voiceName) {
  if(id==='boatman')return {title,text:boatmen[voiceName]};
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
const boatmen={
  Soren:'Mind the reef on your way in. Lost a good paddle to it just last week.',
  Ilya:'The tide is turning. I will mend the hull while we wait.',
  Tala:'If you go inland, look for the rope bridges. The paths vanish beneath those trees.'
};
export const observations={
  gate:{title:'The rootbound passage',text:'Ancient roots wind through the stone. The carved symbols glow faintly, but the narrow passage will not open.'},
  fire:'The pine logs settle into the coals.',
  fence:'Strips of bark hold the woven willow in place.',
  rock:'A seam of salt runs through the stone.'
};
