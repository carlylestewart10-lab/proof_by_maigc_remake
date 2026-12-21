import {types} from '../content/entities.js';
import {attempt} from './monkey.js';
import {scenes,voices,order,revelation} from '../content/passage.js';

export const bootsOn=s=>s.passage>order.trunk;
export const doorOpen=s=>s.passage>=(s.bay?scenes.length:order.upper);
export function passageObjective(s){
  const step=scenes[s.passage];
  if(s.cave)return s.visits.master?{text:''}:{text:'Speak to the old man beside the fire.',targets:['master']};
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
export function passageInteraction(s,o){
  if(s.cave){
    if(o.id==='caveExit')return {destination:'crescent'};
    if(o.id==='master'){
      s.visits.master=1;
      return sequence(s,revelation);
    }
    const notes={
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
    const [key,,,,lines,action,...result]=step;
    if(key==='chase'||(key==='bait'&&!s.bay.monkeyFled)){
      attempt(s);
      return;
    }
    function finish(){
      s.passage=i+1;
      if(key==='bait')attempt(s);
      if(key==='release'){s.inventory.boots=1;s.fallTime=0;}
      if(key==='seal')s.inventory.seal=1;
      if(key==='voice')return sequence(s,result,{action:'Enter the cave',next:()=>({destination:'cave'})});
      return sequence(s,result,{note:passageObjective(s).text});
    }
    if(key==='treaty'){
      const choices=[
        ['Sign together','Beatrice','One pen each. On the count of three.'],
        ['Turn the treaty sideways','Oswald','Neither of us is above the other. That’s scandalously sensible.'],
        ['Award the island to the chicken','Beatrice','She’s already eaten the first draft. Try again.']
      ];
      const negotiate=()=>({...speech(s,lines[2]),choices:choices.map(([label,who,text],j)=>({
        label,next:()=>({...speech(s,[who,text]),action:j===2?'Try again':action,next:j===2?negotiate:finish})
      }))});
      return sequence(s,lines.slice(0,2),{next:negotiate});
    }
    return sequence(s,lines,{action,next:finish});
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
