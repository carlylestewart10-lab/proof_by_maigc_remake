function make(tag,cls,text=''){
  const node=document.createElement(tag);
  node.className=cls;node.textContent=text;
  return node;
}

function explanation(l,n){
  const ref=l.refs?.join(', ');
  switch(l.rule){
    case 'let':return 'Arbitrary';
    case 'assume':return 'Assume';
    case 'given':return 'Given '+(l.index+1);
    case 'copy':return 'From '+ref;
    case '∀I':case '→I':return l.rule[0]+'  '+l.start+'–'+(n-1);
    case '∀E':return '∀  '+ref+' · '+l.object;
    default:return l.rule[0]+'  '+ref;
  }
}
function drawTabs(host,pending,switchPart){
  host.replaceChildren();
  pending.forEach((frame,index)=>{
    if(frame.kind!=='∧I')return;
    const tabs=make('div','parts');
    tabs.setAttribute('role','group');
    tabs.setAttribute('aria-label','Prove both parts of '+frame.result);
    frame.parts.forEach((text,side)=>{
      const active=frame.side===side;
      const complete=active?frame.complete:frame.other.complete;
      const tab=make('button','part'+(active?' active':''));
      tab.setAttribute('aria-pressed',String(active));
      tab.setAttribute('aria-controls','proof');
      const label=make('span','part-label','Part '+(side+1)+(complete?'  ✓':''));
      tab.append(label,make('span','math',text));
      if(!active)tab.onclick=()=>switchPart(index);
      tabs.append(tab);
    });
    host.append(tabs);
  });
  host.hidden=!host.children.length;
}

// Lines and brackets share one grid. Each scope is a single continuous
// border spanning its rows, independent of line padding and wrapping.
export function drawProof(area,tabs,s,ui){
  drawTabs(tabs,s.pending,ui.switchPart);
  area.replaceChildren();
  const stack=[];
  let rows=0;
  function place(node){
    node.style.gridRow=String(++rows);
    area.append(node);
  }
  function finishBracket(closed){
    const start=stack.pop();
    const bar=make('i','branch'+(closed?' closed':''));
    bar.style.gridRow=start+' / '+(rows+1);
    bar.style.marginLeft='calc(var(--margin) + var(--indent) * '+stack.length+')';
    area.append(bar);
  }
  function row(cls,text,reason,num,click){
    const line=make(click?'button':'div','line '+cls);
    if(click)line.onclick=click;
    line.append(make('span','num',num));
    const math=make('span','math',text);
    math.style.paddingLeft='calc(var(--indent) * '+stack.length+')';
    line.append(math);
    if(reason)line.append(make('span','reason',reason));
    place(line);
  }
  s.lines.forEach((l,i)=>{
    const n=i+1;
    if(l.start)finishBracket(true);
    if(l.rule==='assume'||l.rule==='let')stack.push(rows+1);
    const live=ui.available(n);
    const past=!live&&!s.done&&!s.pending.at(-1)?.complete&&l.rule!=='let';
    row(ui.selected.includes(n)?'selected':past?'past':'fact',
        l.rule==='let'?'Let '+l.object+' be arbitrary.':l.text,explanation(l,n),n,live?()=>ui.selectLine(n):null);
  });
  if(!s.done&&!s.pending.at(-1)?.complete){
    const gap=make('div','gap'),space=make('span','');
    space.style.marginLeft='calc(var(--margin) + var(--indent) * '+stack.length+')';
    gap.append(space);place(gap);
    if(s.goal)row('goal'+(ui.onGoal?' selected':''),s.goal,'Goal','',ui.selectGoal);
    for(const frame of [...s.pending].reverse()){
      if(frame.start)finishBracket(false);
      if(frame.kind==='free'){
        if(frame.resume)row('future',frame.resume,'Paused','');
      }else row('future',frame.result,frame.kind==='→E'?'→  '+frame.imp:frame.kind[0],'');
    }
  }
  // A completed part can be reviewed inside a still-open outer scope.
  while(stack.length)finishBracket(false);
}
