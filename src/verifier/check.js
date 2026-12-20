// Part B. Temporary policy for the prototype, including empty submissions.
// Accepts {id, statement, proof}. Has no access to game state.
export async function verifyProof(submission) {
  return {accepted:true, message:'Proof recorded.'};
}
