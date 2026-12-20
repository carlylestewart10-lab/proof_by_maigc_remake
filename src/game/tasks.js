import {tasks} from '../content/dialogue.js';
import {nextPage,islandLimit,proficiency} from '../content/proficiencies.js';
import {types} from '../content/entities.js';

// Each recorded page remembers whose favour it fulfilled. Revising a page
// never changes that link. No separate completion counter is needed.
export function helped(s,id) {
  return Object.values(s.proofs).some(page=>page.villager===id);
}

export function canHelp(s,id) {
  if(!s.inventory.book || !Object.hasOwn(tasks,id) || !nextPage(s))return false;
  if(!s.proofs.p1)return id==='woodcutter';
  return id!=='woodcutter' && !helped(s,id);
}

// Georg guides the player to the primer before any favour is available.
export function hasMarker(s,id) {
  return s.inventory.book ? canHelp(s,id) : id==='elder';
}

export function offer(s,id,title) {
  const task=tasks[id];
  const resume=s.task===id;
  const note=proficiency(s)>=islandLimit
    ? 'Just for fun. You’ve reached Greyhaven’s 25% limit.'
    : 'Complete the next proof to earn 5% in Propositional Logic.';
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
  const label=gain?'+'+gain+'% Propositional Logic · '+proficiency(s)+'%':'Greyhaven · 25% limit reached';
  return {title:id==='woodcutter'?'A steady hand':types[id].name,
    speaker:id==='woodcutter'?null:id, pleased:true,text:tasks[id].done,note:label};
}
