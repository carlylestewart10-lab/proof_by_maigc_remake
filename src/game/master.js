import {masterSeat,handover} from '../content/places/cave.js';
import {meeting,ashes,discovery,ending,farewell,trials} from '../content/master.js';

// The stage advances after a clip ends or a trial is verified.
export const stages={meeting:0,ashes:1,first:3,discovery:5,practice:6,ending:12,done:13};
export function currentTrial(s){
  if(!s.cave)return;
  const n=s.masterStage;
  if(n>=stages.first&&n<stages.discovery)return trials[n-stages.first];
  if(n>=stages.practice&&n<stages.ending)return trials[2+n-stages.practice];
}
// Already reached pages stay available for practice after curriculum updates.
export function trialAvailable(s,trial){
  const index=trials.indexOf(trial);
  const stage=index<2?stages.first+index:stages.practice+index-2;
  return !!s.proofs[trial.id]||index>=0&&(s.masterStage>stage||currentTrial(s)===trial);
}
export function masterObjective(s){
  const n=s.masterStage||0;
  if(n===stages.done)return {text:''};
  const text=n===stages.meeting?'Speak to the old man beside the fire.':n<stages.first?'Speak to the master by the fire.':
    currentTrial(s)?'Complete page '+currentTrial(s).level+' with the master.':
    n===stages.discovery?'Show the master both proofs.':'Ask the master what came ashore.';
  return {text,targets:['master']};
}
export function stageMaster(map,s){
  if(!s.cave)return;
  const man=map.objects.find(o=>o.id==='master');
  Object.assign(man,s.masterStage===stages.done?handover.master:masterSeat,{moving:false,readingDone:!!s.masterStage});
}
function talk(lines,end={}){
  const [[title,text],...rest]=lines;
  return {title,text,speaker:title==='You'?'player':'master',...(rest.length?{next:()=>talk(rest,end)}:end)};
}
const film=(name,after)=>({film:name,after});
function invitation(s){
  const trial=currentTrial(s);
  return {action:s.drafts[trial.id]?'Resume proof':'Take the parchment',next:()=>({trial})};
}
function compare(s){
  return talk(discovery,{action:'Take the parchment',next:()=>{
    s.masterStage=stages.practice;
    return {trial:currentTrial(s)};
  }});
}
function reveal(s){
  return talk(ending,{action:'Follow him',next:()=>film('parcel',()=>{
    s.masterStage=stages.done;s.inventory.returnedBook=1;
    Object.assign(s.player,handover.player,{moving:false});
    const name=s.name?'\n\n'+s.name:'';
    return {title:'The second primer',text:'It’s another copy of the book you just watched burn. On the first page, in your father’s handwriting, is your name.'+name,
      next:()=>talk(farewell)};
  })});
}
export function meetMaster(s){
  switch(s.masterStage||0){
    case stages.meeting:return talk(meeting,{action:'Hand over the book',next:()=>film('burn',()=>{
      delete s.inventory.book;s.masterStage=stages.ashes;
      Object.assign(s.player,{x:19.3,y:15.9,face:'right'});
      return meetMaster(s);
    })});
    case 2: // Saves made after the former walk to the desk.
    case stages.ashes:return talk(ashes,{action:'Take the parchment',next:()=>{
      s.masterStage=stages.first;return {trial:currentTrial(s)};
    }});
    case stages.discovery:return compare(s);
    case stages.ending:return reveal(s);
    case stages.done:return talk(farewell);
    default:return talk([['Master','Your parchment is here.']],invitation(s));
  }
}
export function trialResult(s,trial){
  s.masterStage++;
  if(s.masterStage===stages.discovery)return compare(s);
  if(s.masterStage===stages.ending)return reveal(s);
  if(trial===trials[0])return talk([['Master','Good. Now turn the parchment over and prove it the other way round.']],invitation(s));
  return {trial:currentTrial(s)};
}
