import {meeting,ashes,lesson,gift,ending,trials,afterTrial} from '../content/master.js';

// The stage advances after a clip ends or a trial is verified.
export const stages={meeting:0,ashes:1,desk:2,first:3,gift:5,lens:6,ending:12,done:13};
export function currentTrial(s){
  if(!s.cave)return;
  const n=s.masterStage;
  if(n>=stages.first&&n<stages.gift)return trials[n-stages.first];
  if(n>=stages.lens&&n<stages.ending)return trials[2+n-stages.lens];
}
export function masterObjective(s){
  const n=s.masterStage||0;
  if(n===stages.done)return {text:''};
  const text=n===stages.meeting?'Speak to the old man beside the fire.':n===stages.ashes?'Speak to the master by the fire.':
    n===stages.desk?'Join the master at his desk.':currentTrial(s)?'Complete page '+currentTrial(s).level+' with the master.':
    n===stages.gift?'Take the lens from the master.':'Ask the master what came ashore.';
  return {text,targets:['master']};
}
export function stageMaster(map,s){
  if(!s.cave)return;
  const man=map.objects.find(o=>o.id==='master');
  const desk=s.masterStage>=stages.desk;
  man.readingDone=!!s.masterStage;
  Object.assign(man,desk?{x:25.2,y:13.6,standing:true,face:'down'}:{x:18.1,y:14,standing:false,face:'down'});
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
function receive(s){
  return talk(gift,{action:'Take the lens',next:()=>film('lens',()=>{
    s.inventory.lens=1;s.masterStage=stages.lens;
    return talk([['Master','Hold the Lens of Unbinding over the parchment. Try the same two pages again, without the sign for negation.']],invitation(s));
  })});
}
function reveal(s){
  return talk(ending,{action:'Follow him',next:()=>film('parcel',()=>{
    s.masterStage=stages.done;s.inventory.returnedBook=1;
    const name=s.name?'\n\n'+s.name:'';
    return {title:'The second primer',text:'The same red leather. The same burn on the spine. Beneath the salt stains, in your father’s hand, you read your own name.'+name};
  })});
}
export function meetMaster(s){
  switch(s.masterStage||0){
    case stages.meeting:return talk(meeting,{action:'Hand over the book',next:()=>film('burn',()=>{
      delete s.inventory.book;s.masterStage=stages.ashes;
      Object.assign(s.player,{x:19.3,y:15.9,face:'right'});
      return meetMaster(s);
    })});
    case stages.ashes:return talk(ashes,{action:'Step aside',next:()=>film('desk',()=>{s.masterStage=stages.desk;})});
    case stages.desk:return talk(lesson,{action:'Take the parchment',next:()=>{
      s.masterStage=stages.first;return {trial:currentTrial(s)};
    }});
    case stages.gift:return receive(s);
    case stages.ending:return reveal(s);
    case stages.done:return talk([['Master','Keep the lens close. And give your father my regards. You can leave out the bit about the fire.']]);
    default:return talk([['Master','Your parchment is here.']],invitation(s));
  }
}
export function trialResult(s,trial){
  s.masterStage++;
  if(s.masterStage===stages.gift)return receive(s);
  if(s.masterStage===stages.ending)return reveal(s);
  return talk(afterTrial[trial.level-26],invitation(s));
}
