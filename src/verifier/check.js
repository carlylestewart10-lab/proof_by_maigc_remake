import {verify} from './kernel.js';

// Part B checks the trusted problem and the player's sequence of evidence.
export async function verifyProof({problem,proof}){
  if(!Array.isArray(proof))return {accepted:false,message:'Write a proof on the parchment.'};
  const result=verify(problem,proof);
  return result.accepted?{accepted:true,message:'Proof recorded.'}:result;
}
