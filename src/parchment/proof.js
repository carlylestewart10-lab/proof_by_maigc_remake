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
  function finishBracket(){
    const start=stack.pop();
    const bar=make('i','branch');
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
    if(l.start)finishBracket();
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
      if(frame.start)finishBracket();
      row('future',frame.result,'');
    }
  }
  // A completed part can be reviewed inside a still-open outer scope.
  while(stack.length)finishBracket();
}


// Collapse the actual grid rows. Every line and bracket below the gap
// follows the changing layout. Only the final overlap moves the letters
// independently, after the empty space has already folded away.
export function animateMatch(area,n){
  const fact=area.querySelector('[data-line="'+n+'"] .math');
  const goal=area.querySelector('.goal .math');
  const row=area.querySelector('.goal');
  const gap=area.querySelector('.gap');
  if(!fact?.animate||!goal?.animate||!row?.animate||!gap?.animate||
     window.matchMedia('(prefers-reduced-motion: reduce)').matches)return null;
  const a=fact.getBoundingClientRect(),b=goal.getBoundingClientRect();
  const r=row.getBoundingClientRect(),h=gap.getBoundingClientRect().height;
  const height=r.height+'px',space=h+'px';
  // Keep the goal's text in its original place while its grid row contracts.
  // It will overlay the conclusion precisely when the two rows come together.
  Object.assign(goal.style,{
    position:'absolute',left:(b.left-r.left-row.clientLeft)+'px',
    top:(b.top-r.top)+'px',width:b.width+'px'
  });
  Object.assign(row.style,{height,minHeight:'0',paddingBlock:'0',borderBlockWidth:'0',overflow:'visible'});
  const duration=900,fold=.70,merge=.90;
  const options={duration,fill:'forwards'};
  const closeGap=gap.animate([
    {height:space,easing:'ease-in-out'},
    {height:'0px',offset:fold},{height:'0px'}
  ],options);
  const closeRow=row.animate([
    {height},{height,offset:fold,easing:'ease-in-out'},
    {height:'0px',offset:merge},{height:'0px'}
  ],options);
  const offset='translate('+(a.left-b.left)+'px,'+(a.top-b.top+h)+'px)';
  const overlap=goal.animate([
    {transform:'none',opacity:1},
    {transform:'none',opacity:1,offset:fold,easing:'ease-in-out'},
    {transform:offset,opacity:1,offset:merge},
    {transform:offset,opacity:0}
  ],options);
  const light=fact.animate([
    {textShadow:'none'},
    {textShadow:'none',offset:.83},
    {textShadow:'0 0 3px #fff9dc, 0 0 9px #fff3a6',color:'#a36c2a',offset:merge},
    {textShadow:'none'}
  ],options);
  return Promise.allSettled([closeGap.finished,closeRow.finished,overlap.finished,light.finished]);
}
