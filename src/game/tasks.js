import {scenes} from '../content/passage.js';
import {passageResult} from './passage.js';
import {tasks} from '../content/dialogue.js';
import {nextPage,proficiency} from '../content/proficiencies.js';
import {types} from '../content/entities.js';
import {canHelp} from './journey.js';
import {giveReward} from './inventory.js';

export const taskSpeaker=id=>tasks[id]?.speaker||id;
export function activeTarget(s,o){
  const target=s.task&&s.task===scenes[s.passage]?.[0]?scenes[s.passage][2]:taskSpeaker(s.task);
  return !!target&&(target===o.id||target===o.name);
}
export const taskName=id=>types[taskSpeaker(id)]?.name||'';

export function offer(s,id,title) {
  const task=tasks[id], resume=s.task===id;
  const note='Complete the next proof to earn '+nextPage(s).weight+'% in Propositional Logic.';
  return {
    title,speaker:taskSpeaker(id),text:task.ask,
    note:s.task && !resume ? 'This switches tasks and keeps your draft. '+note : note,
    action:resume?'Resume proof':task.action,
    accept(){
      if(!canHelp(s,id))return false;
      s.task=id;
      return true;
    }
  };
}

export function taskResult(s,id,gain) {
  if(s.exploring&&s.passage!=null)return passageResult(s,id,gain);
  if(id==='fisher')s.sailing=true;
  if(id==='extractVenom'||id==='venomWard')s.bay.poisoned=false;
  if(id==='venomWard'){s.visits.healer=0;s.passage=0;}
  const reward=id==='fisher'?'Sailing learned':id==='extractVenom'?'Venom removed':id==='venomWard'?'Venom protection learned':giveReward(s,id);
  const note=[reward,gain && '+'+gain+'% Propositional Logic',proficiency(s)+'%'].filter(Boolean).join(' · ');
  return {title:id==='woodcutter'?'A steady hand':taskName(id),
    speaker:id==='woodcutter'?null:taskSpeaker(id),text:tasks[id].done,note,
    ...(id==='extractVenom'&&canHelp(s,'venomWard')?{next:()=>offer(s,'venomWard',taskName('venomWard'))}:{})};
}
