import {craftRaft} from './inventory.js';
import {verifyProof} from '../verifier/check.js';
import {available,nodes} from '../content/proficiencies.js';

// The game controls access and progression. Only Part B decides validity.
export async function submitDraft(state,id,statement,proof,check=verifyProof) {
  const node = nodes.find(n => n.id === id);
  if (!node || !available(state,node)) {
    return {accepted:false, message:'This page is still sealed.'};
  }
  const submission = {id,statement,proof};
  const result = await check(submission);
  if (result.accepted) {
    state.proofs[id] = submission;
    const draft = state.drafts[id];
    if (draft?.statement === statement && draft.proof === proof) delete state.drafts[id];
    if(state.building && craftRaft(state))return {...result,message:'Your raft is ready.'};
  }
  return result;
}
