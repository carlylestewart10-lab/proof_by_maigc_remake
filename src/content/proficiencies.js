// Twenty equally weighted pages. Later lessons await the next chapter.
export const nodes=Array.from({length:20},(_,i)=>{
  const row=Math.floor(i/4), col=i%4;
  return {id:'p'+(i+1),weight:5,requires:i?['p'+i]:[],
    at:[12.5+25*(row%2?3-col:col),10+20*row]};
});

export function proficiency(s) {
  return s.inventory.book ? nodes.reduce((n,page)=>n+(s.proofs[page.id]?page.weight:0),0) : 0;
}

export function available(s,node) {
  if(!s.inventory.book || !node.requires.every(id=>s.proofs[id]))return false;
  switch(node.id) {
    case 'p1':return true;
    case 'p2':case 'p3':case 'p4':return !!s.inventory.axe && (s.building || !!s.inventory.raft);
    case 'p5':return !!s.inventory.raft;
    default:return false;
  }
}
