function make(tag,cls,text=''){
  const node=document.createElement(tag);
  node.className=cls;node.textContent=text;
  return node;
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
  function row(cls,text,num,click){
    const line=make(click?'button':'div','line '+cls);
    if(click)line.onclick=click;
    if(num)line.setAttribute('data-line',num);
    line.append(make('span','num',num));
    const math=make('span','math',text);
    math.style.paddingLeft='calc(var(--indent) * '+stack.length+')';
    line.append(math);
    place(line);
  }
  s.lines.forEach((l,i)=>{
    const n=i+1;
    if(l.start)finishBracket(true);
    if(l.rule==='assume'||l.rule==='let')stack.push(rows+1);
    const live=ui.available(n);
    const past=!live&&!s.done&&!s.pending.at(-1)?.complete&&l.rule!=='let';
    row(ui.selected.includes(n)?'selected':past?'past':'fact',
        l.rule==='let'?'Let '+l.object+' be arbitrary.':l.text,n,live?()=>ui.selectLine(n):null);
  });
  if(!s.done&&!s.pending.at(-1)?.complete){
    const gap=make('div','gap'),space=make('span','');
    space.style.marginLeft='calc(var(--margin) + var(--indent) * '+stack.length+')';
    gap.append(space);place(gap);
    if(s.goal)row('goal'+(ui.onGoal?' selected':''),s.goal,'',ui.selectGoal);
    for(const frame of [...s.pending].reverse()){
      if(frame.start)finishBracket(false);
      row('future',frame.result,'');
    }
  }
  // A completed part can be reviewed inside a still-open outer scope.
  while(stack.length)finishBracket(false);
}


// Glide the active goal up to the final fact before committing the editor
// snapshot. The flash belongs to the letters and never covers the parchment.
export function animateMatch(area,n){
  const fact=area.querySelector('[data-line="'+n+'"] .math');
  const goal=area.querySelector('.goal .math');
  if(!fact?.animate||!goal?.animate||window.matchMedia('(prefers-reduced-motion: reduce)').matches)return null;
  const a=fact.getBoundingClientRect(),b=goal.getBoundingClientRect();
  const travel=goal.animate([
    {transform:'translate(0,0)',opacity:1},
    {transform:'translate('+(a.left-b.left)+'px,'+(a.top-b.top)+'px)',opacity:.85,offset:.66},
    {transform:'translate('+(a.left-b.left)+'px,'+(a.top-b.top)+'px)',opacity:0}
  ],{duration:370,easing:'cubic-bezier(.35,0,.2,1)',fill:'forwards'});
  const light=fact.animate([
    {textShadow:'none'},
    {textShadow:'none',offset:.55},
    {textShadow:'0 0 3px #fff9dc, 0 0 9px #fff3a6',color:'#a36c2a',offset:.78},
    {textShadow:'none'}
  ],{duration:370});
  return Promise.allSettled([travel.finished,light.finished]);
}
