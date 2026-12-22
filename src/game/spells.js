import {currentTrial,trialAvailable,trialResult} from './master.js';
import {trials} from '../content/master.js';
import {start,advance} from '../verifier/editor.js';
import {verifyProof} from '../verifier/check.js';
import {available,missedPage,nodes,proficiency} from '../content/proficiencies.js';
import {lessonFor} from '../content/lessons.js';
import {canHelp} from './journey.js';
import {taskResult} from './tasks.js';

// The game resolves a trusted problem by page ID and checks the active task
// again after verification. The player cannot supply a replacement theorem.
export async function submitDraft(state,id,proof,check=verifyProof){
  const trial=trials.find(n=>n.id===id);
  const node=trial||nodes.find(n=>n.id===id);
  const original=state.proofs[id],draft=state.drafts[id];
  const practice=!trial&&node&&missedPage(state,node);
  const villager=original?original.villager:practice?node.task:state.task;
  const eligible=()=>trial?trialAvailable(state,trial):
    node&&available(state,node)&&(original||practice||(villager===state.task&&canHelp(state,villager)));
  if(!eligible()||trial&&!draft?.actions)
    return {accepted:false,message:'This page is still sealed.'};
  const evidence=structuredClone(proof);
  const problem=lessonFor(id);
  // Forward and backward solutions can produce identical proof lines.
  // Recheck the player's recorded actions before awarding story credit.
  if(draft?.actions){
    try{
      const replay=draft.actions.reduce((s,a)=>advance(problem,s,a),start(problem));
      if(!replay.done||JSON.stringify(replay.lines)!==JSON.stringify(evidence))
        return {accepted:false,message:'Finish the current page before submitting.'};
    }catch(error){return {accepted:false,message:error.message};}
  }
  const result=await check({problem,proof:evidence});
  if(!result.accepted)return result;
  if(state.proofs[id]!==original||!eligible())
    return {accepted:false,message:'The page has changed. Please try again.'};
  const before=proficiency(state);
  state.proofs[id]={id,proof:evidence,villager:trial?'master':villager};
  if(state.drafts[id]===draft)delete state.drafts[id];
  if(original||practice)return result;
  if(trial&&currentTrial(state)===trial)return {...result,dialog:trialResult(state,trial)};
  if(trial)return result;
  state.task=null;
  return {...result,dialog:taskResult(state,villager,proficiency(state)-before)};
}
