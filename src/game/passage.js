import {passage} from '../content/passage.js';

export const bootsOn=s=>s.passage>=5;
export const doorOpen=s=>s.passage>=(s.bay?passage.length:passage.length-1);
export function passageObjective(s){
  const step=passage[s.passage];
  if(!step)return {text:''};
  const [side,target,text]=step;
  const here=side===(s.bay?'crescent':'underhaven');
  return here?{text,targets:[target]}:{text:'G / ↻ · Turn over to '+(s.bay?'Underhaven':'Crescent Bay')+'.'};
}
function line([title,variant],text){
  return {title,text,speaker:variant===undefined?undefined:{id:'islander',variant}};
}
export function passageInteraction(s,o){
  const i=s.passage,step=passage[i];
  if(step && passageObjective(s).targets?.includes(o.name||o.id)){
    const [,,,voice,text,action,result,last,ending]=step;
    return {...line(voice,text),action,next(){
      s.passage=i+1;
      const reply=line(voice,result);
      if(last)return {...reply,next:()=>line(last,ending)};
      return {...reply,note:passageObjective(s).text};
    }};
  }
  if(o.id==='gate'&&doorOpen(s)){
    const [,,,,,,,last,ending]=passage.at(-1);
    return s.bay?line(last,ending):{title:'The lower door',text:'The lower half of the seal shines in the stone.'};
  }
  switch(o.id){
    case 'coffin':return line(['Oswald',0],i>=10?'I miss the clucking.':'Shh. They’re getting to the good bit about me.');
    case 'grave':return {title:'Fresh earth',text:'A faint smell of fried onions rises from the hole.'};
    case 'inventor':return line(['Bartholomew',2],bootsOn(s)?'I’m going to invent a chair next. A nice low one.':'If my wife asks, I’m fixing the roof.');
    case 'folio':return {title:'Reading desk',text:'A moth is making short work of the index.'};
    case 'mango':return {title:'The mango',text:i>=12?'Two little flags fly over a freshly planted stone.':'Someone has drawn a border in the peel.'};
    case 'ambassador':return {title:'Diplomatic post',text:'A row of leaves bears the same official stamp.'};
  }
}
