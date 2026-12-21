// Playground only. Level numbers follow the adventure, independently of
// the original sandbox's exercise numbers.
export const logic=[
  [['P'],'P ∨ Q','Write P, select its line and press ∨. Enter Q and choose P on the left. Either side alone is enough to establish a disjunction.'],
  [['Q'],'P ∨ Q','Select the goal and press ∨. Choose the side you can prove, then write it from the assumptions.'],
  [['P ∨ P'],'P','Write P ∨ P. Select its line and press ∨ to open two cases. Each case gives you P. Match both tabs.'],
  [['P ∨ Q','P → R','Q → R'],'R','Open cases on P ∨ Q. In each tab, use the implication whose premise you have.'],
  [['P ∨ Q'],'Q ∨ P','Which half of the goal you can prove depends on which case you are in.'],
  [['P','¬P'],'⊥','¬P means P implies a contradiction, written ⊥. Write both assumptions, select both lines and press ¬.'],
  [['P'],'¬¬P','To prove a negation, assume what it negates and derive ⊥. Select the goal and press ¬. What contradicts ¬P?'],
  [['P → Q','¬Q'],'¬P','Open the negated goal. Write ¬Q, then select that line and the goal ⊥. Press ¬ to work backwards to Q.'],
  [['P','¬P'],'Q','From a contradiction you can infer any statement. Select Q below the gap and press ⊥. Now derive the contradiction.'],
  [['P ∨ Q','¬P'],'Q','Consider each case separately. What can you do in the case that contradicts ¬P?'],
  [['¬P ∧ ¬Q'],'¬(P ∨ Q)','What would contradict the assumption that at least one of P and Q holds?'],
  [['¬(P ∧ Q)'],'P → ¬Q','What would follow if you had both P and Q?'],
  [['P ∨ Q','¬(P ∧ Q)'],'(P ∧ ¬Q) ∨ (Q ∧ ¬P)','At least one holds, and they cannot both hold. Show exactly one holds.']
].map(([givens,goal,tip],i)=>({level:i+8,givens,goal,tip,objects:[]}));
