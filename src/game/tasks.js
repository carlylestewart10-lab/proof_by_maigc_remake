import {tasks} from '../content/dialogue.js';
import {nextPage,proficiency} from '../content/proficiencies.js';
import {types} from '../content/entities.js';
import {canHelp} from './journey.js';
import {giveReward} from './inventory.js';

export function offer(s,id,title) {
  const task=tasks[id], resume=s.task===id;
  const note='Complete the next proof to earn '+nextPage(s).weight+'% in Propositional Logic.';
  return {
    title,speaker:id,text:task.ask,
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
  if(id==='fisher')s.sailing=true;
  const reward=id==='fisher'?'Sailing learned':giveReward(s,id);
  const note=[reward,gain && '+'+gain+'% Propositional Logic',proficiency(s)+'%'].filter(Boolean).join(' · ');
  return {title:id==='woodcutter'?'A steady hand':types[id].name,
    speaker:id==='woodcutter'?null:id, pleased:true,text:tasks[id].done,note};
}
