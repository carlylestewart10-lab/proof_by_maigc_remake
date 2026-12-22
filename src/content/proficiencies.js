import {logic} from './logic.js';
import {order,scenes} from './passage.js';

// Five columns keep all 25 pages on the same tree. Greyhaven's seven
// favours can vary in order. Later pages belong to a particular story beat.
const columns=5, count=7+logic.length,rows=Math.ceil(count/columns);
export const nodes=Array.from({length:count},(_,i)=>{
  const row=Math.floor(i/columns), col=i%columns;
  return {id:'p'+(i+1),weight:i<9?5:i<18?3:4,requires:i?['p'+i]:[],
    task:logic[i-7]?.task,at:[((row%2?columns-1-col:col)+.5)*100/columns,(row+.5)*100/rows]};
});

export const hasLogic=s=>!!(s.inventory.book||s.masterStage);
export function proficiency(s) {
  const total=nodes.reduce((n,page)=>n+(s.proofs[page.id]?page.weight:0),0);
  return hasLogic(s) ? total : 0;
}

// Direct previews skip earlier chapters without granting their proof credit.
export function nextPage(s){
  if(!s.exploring)return nodes.find(n=>!s.proofs[n.id]);
  const task=scenes[s.passage]?.[0]??(s.passage==null?(s.proofs.p8?'venomWard':'extractVenom'):null);
  return nodes.find(n=>n.task===task&&!s.proofs[n.id]);
}

// An older story save may already be beyond a newly introduced lesson.
// These pages can be filled in from the tree without replaying scene rewards.
export function missedPage(s,node){
  return s.exploring&&s.passage!=null&&node.task&&(order[node.task]??-1)<s.passage&&!s.proofs[node.id];
}
export function available(s,node) {
  if(!hasLogic(s))return false;
  if(s.proofs[node.id]||missedPage(s,node))return true;
  if(!s.task||node!==nextPage(s))return false;
  return s.exploring?node.task===s.task:node.requires.every(id=>s.proofs[id]);
}
