import {boatmen,healerChatter,healerAfterChatter,healerFarewell} from '../content/bay-dialogue.js';
import {islandChatter} from '../content/bay-chatter.js';
import {greeting,proficiencyIntro,directions,bram,chatter,reactions} from '../content/dialogue.js';
import {canHelp,helped,lead,objective,bayTask} from './journey.js';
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

export function conversation(s,id,title,voiceName,person) {
  if(id==='boatman'){
    const lines=boatmen[voiceName],seen=s.bay.shore.includes(voiceName);
    if(!seen)s.bay.shore.push(voiceName);
    const leadIn=s.bay.shore.length>=2 && s.bay.phase==='unseen';
    return {title,speaker:{id,variant:person?.variant||0},text:(seen?lines.again:lines.first)+(leadIn?'\n\n'+lines.lead:'')};
  }
  if(id==='islander'&&!s.bay){
    const lines=['Mind the roots. They grow where they please.','The caps are particularly bright today.','I prefer the quiet parts of the village.','Good evening. Or morning. Hard to tell down here.','I was just on my way to the market.','The damp gets into everything.'];
    const key=person?.uid||title,index=s.visits[key]||0;
    s.visits[key]=index+1;
    return {title,speaker:{id,variant:person?.variant||0},text:lines[(index+(person?.variant||0))%lines.length]};
  }
  if(id==='islander'){
    const seen=new Set(s.bay.chatterSeen);
    const choices=Object.keys(islandChatter).filter(key=>!seen.has(key));
    if(!choices.length)return 'This villager has nothing new to say.';
    const key=choices[Math.floor(Math.random()*choices.length)];
    s.bay.chatterSeen.push(key);
    return {title,speaker:{id,variant:person?.variant||0},text:islandChatter[key]};
  }
  if(id==='healer'){
    const task=bayTask(s);
    if(task){
      // A direct exploration preview may not have arrived with Georg's book.
      if(!s.inventory.book)s.inventory.book=1;
      return offer(s,task,title);
    }
    const n=s.visits.healer||0;
    // Once the lessons are done, the final reply does not loop back.
    const finished=s.passage!=null||helped(s,'venomWard');
    const lines=finished?healerAfterChatter:healerChatter;
    s.visits.healer=finished?Math.min(n+1,lines.length):(n+1)%lines.length;
    return {title,speaker:id,text:lines[n]??healerFarewell};
  }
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
export const observations={
  gate:{title:'The rootbound passage',text:'Ancient roots wind through the stone. The carved symbols glow faintly, but the narrow passage will not open.'},
  fire:'The pine logs settle into the coals.',
  fence:'Strips of bark hold the woven willow in place.',
  rock:'A seam of salt runs through the stone.'
};
