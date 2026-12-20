import {verifyProof} from '../verifier/check.js';
import {available,nodes,proficiency} from '../content/proficiencies.js';
import {canHelp} from './journey.js';
import {taskResult} from './tasks.js';

// The verifier sees only the mathematics. The game assigns credit after
// acceptance, and rechecks the task if the player left while it was pending.
export async function submitDraft(state,id,statement,proof,check=verifyProof) {
  const node=nodes.find(n=>n.id===id);
  const original=state.proofs[id];
  const villager=original?original.villager:state.task;
  if(!node || !available(state,node) || (!original && !canHelp(state,villager)))
    return {accepted:false,message:'This page is still sealed.'};

  const submission={id,statement,proof};
  const result=await check(submission);
  if(!result.accepted)return result;
  if(state.proofs[id]!==original || (!original && (villager!==state.task || !canHelp(state,villager))))
    return {accepted:false,message:'The page has changed. Please try again.'};

  const before=proficiency(state);
  state.proofs[id]={...submission,villager};
  const draft=state.drafts[id];
  if(draft?.statement===statement && draft.proof===proof)delete state.drafts[id];
  if(original)return result;
  state.task=null;
  return {...result,dialog:taskResult(state,villager,proficiency(state)-before)};
}
