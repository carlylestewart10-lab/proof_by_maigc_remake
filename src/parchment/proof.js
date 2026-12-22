function make(tag,cls,text=''){
  const node=document.createElement(tag);
  node.className=cls;node.textContent=text;
  return node;
}

function drawTabs(host,pending,switchPart,display){
  host.replaceChildren();
  pending.forEach((frame,index)=>{
    if(!frame.parts)return;
    const tabs=make('div','parts');
    tabs.setAttribute('role','group');
    tabs.setAttribute('aria-label','Prove both parts of '+display(frame.result));
    frame.parts.forEach((text,side)=>{
      const active=frame.side===side;
      const complete=active?frame.complete:frame.other.complete;
      const tab=make('button','part'+(active?' active':''));
      tab.setAttribute('aria-pressed',String(active));
      tab.setAttribute('aria-controls','ed-proof');
      const label=make('span','part-label',(frame.kind==='∨E'?'Case ':'Part ')+(side+1)+(complete?'  ✓':''));
      tab.append(label,make('span','math',display(text)));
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
  const display=ui.display||((text)=>text);
  drawTabs(tabs,s.pending,ui.switchPart,display);
  area.replaceChildren();
  // Recover case labels from the checked inference references. This also
  // works for nested cases and cases completed in reverse tab order.
  const cases=new Map();
  for(const line of s.lines){
    if(line.rule!=='∨E')continue;
    line.refs.slice(1).forEach((ref,side)=>{
      const assumption=s.lines[ref-1]?.start;
      if(assumption)cases.set(assumption,'Case '+(side+1));
    });
  }
  const stack=[];
  let rows=0;
  function place(node){
    node.style.gridRow=String(++rows);
    area.append(node);
  }
  function finishBracket(){
    const start=stack.pop();
    const bar=make('i','branch');
    bar.setAttribute('data-start',start);
    bar.style.gridRow=start+' / '+(rows+1);
    bar.style.marginLeft='calc(var(--margin) + var(--indent) * '+stack.length+')';
    area.append(bar);
  }
  function row(cls,text,num,click){
    const line=make(click?'button':'div','line '+cls);
    if(click)line.onclick=click;
    if(num)line.setAttribute('data-line',num);
    line.append(make('span','num',num));
    const math=make('span','math',num&&s.lines[num-1].rule==='let'?text:display(text));
    math.style.paddingLeft='calc(var(--indent) * '+stack.length+')';
    line.append(math);
    if(cases.has(num))line.append(make('span','case-label',cases.get(num)));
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
    // A forward bracket encloses only the facts written under its assumption.
    for(const frame of [...s.pending].reverse()){
      if(frame.kind!=='manual')break;
      finishBracket();
    }
    const gap=make('div','gap'),space=make('span','');
    space.style.marginLeft='calc(var(--margin) + var(--indent) * '+stack.length+')';
    gap.append(space);place(gap);
    if(s.goal)row('goal'+(ui.onGoal?' selected':''),s.goal,'',ui.selectGoal);
    for(const frame of [...s.pending].reverse()){
      if(frame.kind==='manual')continue;
      if(frame.start)finishBracket();
      if(frame.kind!=='∨E')row('future',frame.result,'');
    }
  }
  // A completed part can be reviewed inside a still-open outer scope.
  while(stack.length)finishBracket();
}


// Collapse the actual grid rows. Every line and bracket below the gap
// follows the changing layout. The gap, goal row and letters share one
// easing curve so the expressions meet without an intermediate pause.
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
  const options={duration:900,easing:'ease-in-out',fill:'forwards'};
  const collapse=(node,height)=>node.animate([{height},{height:'0px'}],options);
  const closeGap=collapse(gap,space);
  const closeRow=collapse(row,height);
  const dx=a.left-b.left,dy=a.top-b.top+h;
  const translate=p=>'translate('+(dx*p)+'px,'+(dy*p)+'px)';
  const overlap=goal.animate([
    {transform:translate(0),opacity:1},
    {transform:translate(.9),opacity:1,offset:.9},
    {transform:translate(1),opacity:0}
  ],options);
  const light=fact.animate([
    {textShadow:'none'},
    {textShadow:'none',offset:.85},
    {textShadow:'0 0 3px #fff9dc, 0 0 9px #fff3a6',color:'#a36c2a',offset:.97},
    {textShadow:'none'}
  ],options);
  return Promise.allSettled([closeGap.finished,closeRow.finished,overlap.finished,light.finished]);
}


// Actual row heights are animated so all enclosing brackets follow. The
// animation has no lasting inline styles and never changes proof state.
export function animateEdit(area,tabs,before,after,type){
  if(!area.animate||window.matchMedia('(prefers-reduced-motion: reduce)').matches)return null;
  const options={duration:240,easing:'ease-out'};
  const motions=[];
  const play=(node,frames)=>{if(node?.animate)motions.push(node.animate(frames,options).finished);};
  const unfold=node=>{
    if(!node?.animate)return;
    const css=getComputedStyle(node),height=node.getBoundingClientRect().height+'px';
    play(node,[
      {height:'0px',minHeight:'0px',paddingBlock:'0px',borderBlockWidth:'0px',overflow:'hidden',opacity:0},
      {height,minHeight:'0px',paddingBlock:css.paddingBlock,borderBlockWidth:css.borderBlockWidth,overflow:'hidden',opacity:1}
    ]);
  };
  if(type==='switch'||type==='match'){
    if(type==='switch'||after.goal)play(area,[{opacity:.35},{opacity:1}]);
  }else{
    const opening=after.lines.length>before.lines.length&&
      ['assume','let'].includes(after.lines.at(-1).rule);
    const splitting=type==='cases'||type==='intro'&&after.pending.at(-1)?.kind==='∧I';
    if(opening||splitting)options.duration=440;
    if(splitting){
      unfold(tabs.lastElementChild);
      unfold(area.querySelector('.goal'));
    }else if(type!=='assume'&&after.pending.length>before.pending.length){
      unfold(area.querySelector('.goal'));
    }
    for(let n=before.lines.length+1;n<=after.lines.length;n++)
      unfold(area.querySelector('[data-line="'+n+'"]'));
    if(opening){
      const bar=area.querySelector('[data-start="'+after.lines.length+'"]');
      play(bar,[{opacity:0,transform:'scaleY(.12)',transformOrigin:'top'},
        {opacity:1,transform:'scaleY(1)',transformOrigin:'top'}]);
    }
  }
  return motions.length?Promise.allSettled(motions):null;
}
