import {verifyProof} from '../verifier/check.js';

// Only this boundary calls Part B. A failed submission preserves both the
// last accepted proof and its pending revision.
export async function submitDraft(s,id,statement,proof,check=verifyProof) {
  const submission={id,statement,proof};
  const result=await check(submission);
  if(result.accepted) {
    s.proofs[id]=submission;
    if(s.drafts[id]?.statement===statement&&s.drafts[id]?.proof===proof)delete s.drafts[id];
  }
  return result;
}
