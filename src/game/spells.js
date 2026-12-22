import {currentTrial,trialAvailable,trialResult} from './master.js';
import {trials} from '../content/master.js';
import {start,advance} from '../verifier/editor.js';
import {verifyProof} from '../verifier/check.js';
import {available,missedPage,nodes,proficiency} from '../content/proficiencies.js';
import {lessonFor} from '../content/lessons.js';
import {canHelp} from './journey.js';
import {taskResult} from './tasks.js';

// Temporary story testing switch. Set false to remove the buttons and
// disable the bypass. Skipped pages are recorded without mathematical evidence.
export const STORY_SKIP_ENABLED=false;
export function skipDraft(state,id){
  if(!STORY_SKIP_ENABLED)return {accepted:false,message:'Proof skipping is disabled.'};
  return submitPage(state,id,[],verifyProof,true);
}
export function submitDraft(state,id,proof,check=verifyProof){
  return submitPage(state,id,proof,check,false);
}

// The game resolves a trusted problem by page ID and checks the active task
// again after verification. The player cannot supply a replacement theorem.
async function submitPage(state,id,proof,check,skipped){
  const trial=trials.find(n=>n.id===id);
  const node=trial||nodes.find(n=>n.id===id);
  const original=state.proofs[id],draft=state.drafts[id];
  const practice=!trial&&node&&missedPage(state,node);
  const villager=original?original.villager:practice?node.task:state.task;
  const eligible=()=>trial?trialAvailable(state,trial):
    node&&available(state,node)&&(original||practice||(villager===state.task&&canHelp(state,villager)));
  if(!eligible()||!skipped&&trial&&!draft?.actions)
    return {accepted:false,message:'This page is still sealed.'};
  const evidence=structuredClone(proof);
  const problem=lessonFor(id);
  // Forward and backward solutions can produce identical proof lines.
  // Recheck the player's recorded actions before awarding story credit.
  if(!skipped&&draft?.actions){
    try{
      const replay=draft.actions.reduce((s,a)=>advance(problem,s,a),start(problem));
      if(!replay.done||JSON.stringify(replay.lines)!==JSON.stringify(evidence))
        return {accepted:false,message:'Finish the current page before submitting.'};
    }catch(error){return {accepted:false,message:error.message};}
  }
  const result=skipped?{accepted:true,message:'Page skipped for story testing.'}:await check({problem,proof:evidence});
  if(!result.accepted)return result;
  if(state.proofs[id]!==original||!eligible())
    return {accepted:false,message:'The page has changed. Please try again.'};
  const before=proficiency(state);
  state.proofs[id]={id,...(skipped?{skipped:true}:{proof:evidence}),villager:trial?'master':villager};
  if(state.drafts[id]===draft)delete state.drafts[id];
  if(original||practice)return result;
  if(trial&&currentTrial(state)===trial)return {...result,dialog:trialResult(state,trial)};
  if(trial)return result;
  state.task=null;
  return {...result,dialog:taskResult(state,villager,proficiency(state)-before)};
}
