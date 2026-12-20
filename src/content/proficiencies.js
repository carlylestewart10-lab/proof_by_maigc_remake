// Keys are stable save IDs and never appear as theorem names. Positions are
// percentages within the tree. Each join needs all incoming proofs.
export const nodes = [
  {id:'a', at:[50,13], weight:25, requires:[]},
  {id:'b', at:[24,49], weight:25, requires:['a']},
  {id:'c', at:[76,49], weight:25, requires:['a']},
  {id:'d', at:[50,86], weight:25, requires:['b','c']}
];

export function proficiency(state) {
  const total = nodes.reduce((sum,n) => sum+n.weight, 0);
  const earned = nodes.reduce((sum,n) => sum+(state.proofs[n.id] ? n.weight : 0), 0);
  return state.initiated ? Math.floor(100*earned/total) : 0;
}

export function available(state, node) {
  return state.initiated && node.requires.every(key => state.proofs[key]);
}
