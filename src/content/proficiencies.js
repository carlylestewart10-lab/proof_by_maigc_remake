// Page IDs and order stay the same whichever route the player takes.
export const nodes=Array.from({length:20},(_,i)=>{
  const row=Math.floor(i/4), col=i%4;
  return {id:'p'+(i+1),weight:5,requires:i?['p'+i]:[],
    at:[12.5+25*(row%2?3-col:col),10+20*row]};
});

export const islandLimit=25;

export function proficiency(s) {
  const total=nodes.reduce((n,page)=>n+(s.proofs[page.id]?page.weight:0),0);
  return s.inventory.book ? Math.min(islandLimit,total) : 0;
}

export const nextPage=s=>nodes.find(n=>!s.proofs[n.id]);

export function available(s,node) {
  if(!s.inventory.book || !node.requires.every(id=>s.proofs[id]))return false;
  return !!s.proofs[node.id] || (!!s.task && node===nextPage(s));
}
