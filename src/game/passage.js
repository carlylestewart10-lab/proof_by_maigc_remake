import {stages,masterObjective,meetMaster} from './master.js';
import {types} from '../content/entities.js';
import {attempt} from './monkey.js';
import {nextPage,proficiency} from '../content/proficiencies.js';
import {scenes,voices,order,interludes} from '../content/passage.js';

export const bootsOn=s=>s.passage>order.trunk;
export const doorOpen=s=>s.passage>=(s.bay?scenes.length:order.upper);
export function passageObjective(s){
  const step=scenes[s.passage];
  if(s.cave)return masterObjective(s);
  if(s.bay&&s.passage>=scenes.length&&s.masterStage!==stages.done)return {text:'Enter the passage.',targets:['gate']};
  if(!step)return {text:''};
  if(s.flight)return {text:s.flight.lured?'Wait for the monkey beside the cage.':'Follow the monkey.'};
  if(s.passage===order.bait&&s.bay?.monkeyFled)return {text:'Lay a trail of banana slices from the basket.',targets:['basket']};
  const [,side,target,text]=step;
  return side===(s.bay?'crescent':'underhaven')?{text,targets:[target]}:
    {text:'G / ↻ · Turn over to '+(s.bay?'Underhaven':'Crescent Bay')+'.'};
}
function speech(s,[title,text]){
  const v=voices[title];
  return {title,text:text.replace('{name}',s.name||'I’m from Greyhaven. Georg sent me.'),speaker:typeof v==='number'?{id:'islander',variant:v}:v};
}
function sequence(s,lines,end={}){
  const [first,...rest]=lines;
  return {...speech(s,first),...(rest.length?{next:()=>sequence(s,rest,end)}:end)};
}
const asides={
  Physician:'If he were alive, I should be the first to know.',
  Reader:'I was told there would be no interruptions.',
  Gravedigger:'Six feet. Measured twice.',
  'Aunt Ida':'He always said he wanted a small funeral. I should have asked him this morning.',
  'Pallbearer':'He’s been shifting his weight all the way here.',
  'Florist':'He picked those lilies himself on Tuesday.',
  'Old friend':'I owed him three silver pieces. A difficult afternoon for me.',
  'Neighbour':'I could swear I heard him ask for a pillow.',
  'Mourner':'Do you think he knows we can hear him?'
};
export function passageTask(s){
  const step=scenes[s.passage];
  if(!step||s.cave||step[1]!== (s.bay?'crescent':'underhaven'))return null;
  return nextPage(s)?.task??null;
}

function proofOffer(s,key,action){
  const node=nextPage(s);
  return {
    action:s.task===key?'Resume proof':action,
    note:'Page '+node.id.slice(1)+' · +'+node.weight+'% Propositional Logic',
    accept(){
      if(passageTask(s)!==key||nextPage(s)!==node)return false;
      s.inventory.book=1;
      s.task=key;
      return true;
    }
  };
}

function finish(s){
  const scene=scenes[s.passage],key=scene[0],result=scene.slice(6);
  s.passage++;
  if(key==='bait')attempt(s);
  if(key==='release'){s.inventory.boots=1;s.fallTime=0;}
  if(key==='seal')s.inventory.seal=1;
  if(key==='voice')return {film:'gate',after:()=>null};
  if(key==='trunk')return {...sequence(s,result),crossing:true};
  return sequence(s,result,{note:passageObjective(s).text});
}

export function passageResult(s,key,gain){
  const note='+'+gain+'% Propositional Logic · '+proficiency(s)+'%';
  if(passageTask(s)===key){
    const offer=proofOffer(s,key,'Continue');
    s.task=key;
    return {...speech(s,interludes[key]),...offer,note};
  }
  const reply=finish(s);
  return {...reply,note:[note,reply.note].filter(Boolean).join(' · ')};
}

export function passageInteraction(s,o){
  if(s.cave){
    if(o.id==='caveExit')return {destination:'crescent'};
    if(o.id==='master'||o.id==='study'&&s.masterStage>=stages.desk)return meetMaster(s);
    const notes={
      seaChest:s.masterStage===stages.done?'There’s a line of dried salt along the bottom.':'A brass lock holds the lid shut.',
      sketches:'Two charcoal drawings hang side by side. The first is of your father. The other is of you, just as you look today. Both sheets have yellowed with age.',
      study:'A shallow groove runs across the desk where the old man rests his wrist. There’s still wet ink on the nib.',
      shelf:'The bindings are brittle. Several volumes bear the stamp of the municipal library in Underhaven.',
      cot:'A woollen blanket lies folded over a narrow bed.',
      fire:'The last log has burned down to embers.'
    };
    if(notes[o.id])return {title:types[o.id].name,text:notes[o.id]};
  }
  const i=s.passage,step=scenes[i];
  if(step && passageObjective(s).targets?.includes(o.name||o.id)){
    const [key,,,,lines,action]=step;
    if(key==='chase'||(key==='bait'&&!s.bay.monkeyFled)){
      attempt(s);
      return;
    }
    const end=passageTask(s)===key?proofOffer(s,key,action):{action,next:()=>finish(s)};
    if(s.task===key&&end.accept)return {...speech(s,lines.at(-1)),...end};
    if(key==='treaty'){
      const choices=[
        ['Sign together','Beatrice','One pen each. On the count of three.'],
        ['Turn the treaty sideways','Oswald','Neither of us is above the other. That’s scandalously sensible.'],
        ['Award the island to the chicken','Beatrice','She’s already eaten the first draft. Try again.']
      ];
      const negotiate=()=>({...speech(s,lines[2]),choices:choices.map(([label,who,text],j)=>({
        label,next:()=>({...speech(s,[who,text]),...(j===2?{action:'Try again',next:negotiate}:end)})
      }))});
      return sequence(s,lines.slice(0,2),{next:negotiate});
    }
    return sequence(s,lines,end);
  }
  if(o.funeral && asides[o.name])return {title:o.name,speaker:{id:'islander',variant:o.variant},text:asides[o.name]};
  if(o.name==='Oswald')return speech(s,['Oswald',i>=order.treaty?'I’ve been practising my signature.':'If the doctor comes back, tell him I’ve made a full recovery.']);
  if(o.id==='healer'&&i>=order.library&&!s.visits.downstairs){
    s.visits.downstairs=1;
    return sequence(s,[['Adaria','Ah, you’ve been downstairs. Did you see my sister?'],['You','Which one was she?'],['Adaria','Me.']]);
  }
  if(o.id==='gate'&&doorOpen(s))return s.bay?{destination:'cave'}:{title:'The lower door',text:'The lower half of the seal shines in the stone.'};
  const hints={coffin:'The empty coffin lies beside the grave.',grave:'A ladder leads down between the roots.',inventor:'Mind the plumb bob.',folio:'A moth sleeps on the index.',mango:'The skin is warm to the touch. The rest of the fruit is buried in the earth.',hollow:'The trunk hums under your fingers.',basket:'A basket of ripe bananas.',plumb:'The weight points upwards.',mirror:'The writing runs backwards.',colonel:'The Colonel inspects the guard.'};
  if(hints[o.id])return {title:o.name||({mango:'The mango',inventor:'Bartholomew'}[o.id])||(s.bay?'Crescent Bay':'Underhaven'),text:hints[o.id]};
}
