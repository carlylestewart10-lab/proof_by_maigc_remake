// The active part uses the editor's normal lines and pending rules. The
// other part stores only its own work beyond the common prefix.
export function conjunction(goal,left,right,base){
  return {
    kind:'∧I',result:goal,parts:[left,right],base,side:0,complete:false,
    other:{lines:[],pending:[],goal:right,complete:false}
  };
}

export function switchPart(state,index){
  const frame=state.pending[index];
  if(frame?.kind!=='∧I')throw Error('Choose an open conjunction.');
  const next=frame.other;
  frame.other={
    lines:state.lines.splice(frame.base),pending:state.pending.splice(index+1),
    goal:state.goal,complete:frame.complete
  };
  frame.side=1-frame.side;
  frame.complete=next.complete;
  state.lines.push(...next.lines);
  state.pending.push(...next.pending);
  state.goal=next.goal;
}

// Write the left proof first regardless of which part was finished first.
// Only references within the right proof move. Shared facts keep their IDs.
export function joinParts(lines,frame){
  const own=lines.splice(frame.base);
  const [left,right]=frame.side===0?[own,frame.other.lines]:[frame.other.lines,own];
  const rebase=n=>n>frame.base?n+left.length:n;
  lines.push(...left);
  const first=lines.length;
  for(const line of right){
    if(line.start)line.start=rebase(line.start);
    if(line.refs)line.refs=line.refs.map(rebase);
    lines.push(line);
  }
  return [first,lines.length];
}
