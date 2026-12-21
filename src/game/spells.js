import {verifyProof} from '../verifier/check.js';
import {available,nodes,proficiency} from '../content/proficiencies.js';
import {lessonFor} from '../content/lessons.js';
import {canHelp} from './journey.js';
import {taskResult} from './tasks.js';

// The game resolves a trusted problem by page ID and checks the active task
// again after verification. The player cannot supply a replacement theorem.
export async function submitDraft(state,id,proof,check=verifyProof){
  const node=nodes.find(n=>n.id===id);
  const original=state.proofs[id],draft=state.drafts[id];
  const villager=original?original.villager:state.task;
  if(!node||!available(state,node)||(!original&&!canHelp(state,villager)))
    return {accepted:false,message:'This page is still sealed.'};
  const evidence=structuredClone(proof);
  const result=await check({problem:lessonFor(id),proof:evidence});
  if(!result.accepted)return result;
  if(state.proofs[id]!==original||(!original&&(villager!==state.task||!canHelp(state,villager))))
    return {accepted:false,message:'The page has changed. Please try again.'};
  const before=proficiency(state);
  state.proofs[id]={id,proof:evidence,villager};
  if(state.drafts[id]===draft)delete state.drafts[id];
  if(original)return result;
  state.task=null;
  return {...result,dialog:taskResult(state,villager,proficiency(state)-before)};
}
