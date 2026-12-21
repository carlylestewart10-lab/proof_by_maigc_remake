import test from 'node:test';
import assert from 'node:assert/strict';
import {exercises} from '../src/parchment/exercises.js';
import {logic} from '../src/parchment/logic.js';
import {start,step} from '../src/verifier/editor.js';
import {drawProof,animateMatch,animateEdit} from '../src/parchment/proof.js';

function element(){
  return {
    style:{},children:[],
    append(...nodes){this.children.push(...nodes);},
    replaceChildren(){this.children=[];},
    setAttribute(name,value){this[name]=value;}
  };
}

test('the Composition bracket spans the fact, gap and plain goal in one stroke',t=>{
  globalThis.document={createElement:element};
  t.after(()=>{delete globalThis.document;});
  const p=exercises.find(x=>x.name==='Composition');
  const s=step(p,start(p),{type:'intro'});
  const area=element();
  drawProof(area,element(),s,{selected:[],available:()=>true});
  const bars=area.children.filter(x=>x.className.includes('branch'));
  assert.equal(bars.length,1);
  assert.equal(bars[0].style.gridRow,'1 / 4');
  const rows=area.children.filter(x=>x.className.startsWith('line'));
  assert.deepEqual(rows.map(x=>x.className),['line fact','line goal','line future']);
  assert.ok(rows.every(r=>r.children.length===2));
  assert.equal(rows[1].children[0].textContent,'');
});

test('all brackets use the same capped stroke while pending and after a match',t=>{
  globalThis.document={createElement:element};
  t.after(()=>{delete globalThis.document;});
  const problem=exercises.find(x=>x.name==='Keep a premise');
  const intro={type:'intro'};
  const ready=[intro,intro,{type:'copy',refs:[1]}].reduce((s,a)=>step(problem,s,a),start(problem));
  const area=element(),tabs=element();
  const draw=s=>{
    drawProof(area,tabs,s,{selected:[],available:()=>true});
    return area.children.filter(x=>x.className==='branch').map(x=>x.style.gridRow);
  };
  assert.deepEqual(draw(ready),['2 / 6','1 / 7']);
  assert.deepEqual(draw(step(problem,ready,{type:'match'})),['2 / 4','1 / 5']);
});

test('completed case brackets are labelled even when the second case is solved first',t=>{
  globalThis.document={createElement:element};
  t.after(()=>{delete globalThis.document;});
  const p=logic.find(x=>x.level===10);
  const actions=[{type:'given',index:0},{type:'cases',refs:[1]},
    {type:'switch',index:0},{type:'match'},{type:'match'}];
  const s=actions.reduce((state,a)=>step(p,state,a),start(p));
  assert.ok(s.done);
  const area=element();
  drawProof(area,element(),s,{selected:[],available:()=>false});
  const labels=area.children.filter(x=>x.children.some(c=>c.className==='case-label'));
  assert.deepEqual(labels.map(x=>[x['data-line'],x.children.at(-1).textContent]),
    [[2,'Case 1'],[4,'Case 2']]);
});

test('matching contracts the grid rows and overlaps the formulas in one continuous motion',async t=>{
  globalThis.window={matchMedia:()=>({matches:false})};
  t.after(()=>{delete globalThis.window;});
  const effects=[];
  function node(name,top,height){
    return {
      style:{},clientLeft:1,
      getBoundingClientRect(){return {left:40,top,height,width:100};},
      animate(frames,options){effects.push({name,frames,options});return {finished:Promise.resolve()};}
    };
  }
  const fact=node('fact',30,29),goal=node('goal',125,29);
  const row=node('row',119,39),gap=node('gap',63,56);
  const area={querySelector:selector=>({
    '[data-line="1"] .math':fact,'.goal .math':goal,'.goal':row,'.gap':gap
  })[selector]};
  await animateMatch(area,1);
  assert.equal(effects.length,4);
  const [fold,contract,overlap,light]=effects;
  assert.equal(fold.name,'gap');
  assert.equal(fold.frames[0].height,'56px');
  assert.equal(fold.frames.at(-1).height,'0px');
  assert.equal(contract.name,'row');
  assert.equal(contract.frames.at(-1).height,'0px');
  assert.deepEqual(fold.frames,[{height:'56px'},{height:'0px'}]);
  assert.deepEqual(contract.frames,[{height:'39px'},{height:'0px'}]);
  assert.equal(goal.style.position,'absolute');
  assert.equal(row.style.minHeight,'0');
  assert.equal(overlap.frames[0].transform,'translate(0px,0px)');
  const middle=overlap.frames[1];
  assert.equal(middle.offset,.9);
  assert.equal(parseFloat(middle.transform.split(',')[1]),-39*middle.offset);
  assert.equal(overlap.frames.at(-1).transform,'translate(0px,-39px)');
  assert.equal(overlap.frames.at(-1).opacity,0);
  assert.match(light.frames[2].textShadow,/#fff9dc/);
  assert.ok(effects.every(e=>e.options.duration===900&&e.options.easing==='ease-in-out'));
  window.matchMedia=()=>({matches:true});
  assert.equal(animateMatch(area,1),null);
  assert.equal(effects.length,4);
});

test('a click on an earlier matching atom selects it without adding a line',async t=>{
  const nodes=new Map();
  function node(){
    return Object.assign(element(),{
      style:{setProperty(){}},value:'',
      add(child){this.append(child);},
      querySelector(selector){return selector.startsWith('#ed-')?el(selector.slice(4)):null;},
      getContext(){return {fillRect(){},createLinearGradient(){return {addColorStop(){}}}};},
      scrollIntoView(){}
    });
  }
  const el=id=>{
    if(!nodes.has(id))nodes.set(id,node());
    return nodes.get(id);
  };
  const globals={
    document:{getElementById:el,createElement:node},
    window:{addEventListener(){}},Option:node,innerWidth:1000,innerHeight:700
  };
  Object.assign(globalThis,globals);
  t.after(()=>{for(const name of Object.keys(globals))delete globalThis[name];});
  await import('../src/parchment/main.js');
  const index=exercises.findIndex(x=>x.name==='Keep a premise');
  el('lesson').onchange({target:{value:index}});
  for(let i=0;i<2;i++){
    el('proof').children.find(e=>e.className==='line goal').onclick();
    el('imp').onclick();
  }
  const facts=()=>el('proof').children.filter(x=>x['data-line']);
  assert.equal(facts().length,2);
  facts()[0].onclick();
  assert.equal(facts().length,2);
  assert.equal(facts()[0].className,'line selected');
  assert.equal(el('copy').disabled,false);
  assert.equal(el('match').disabled,true);
  el('copy').onclick();
  assert.equal(facts().length,3);
  assert.equal(el('match').disabled,false);
  el('match').onclick();
  assert.equal(el('next').hidden,false);
  const arithmetic=exercises.findIndex(x=>x.name==='Peano · Add zero');
  el('lesson').onchange({target:{value:arithmetic}});
  assert.equal(el('arithmetic').hidden,false);
  assert.equal(el('equal').disabled,true);
  el('definition').onclick();
  el('choices').children.find(x=>x.textContent==='a = a').onclick();
  assert.equal(el('equal').disabled,false);
  el('equal').onclick();
  el('match').onclick();
  assert.equal(el('next').hidden,false);
  const rewriting=exercises.findIndex(x=>x.name==='Peano · Rewrite an equality');
  el('lesson').onchange({target:{value:rewriting}});
  el('givens').children[0].onclick();el('givens').children[1].onclick();
  assert.equal(el('rewrite').disabled,false);
  el('rewrite').onclick();
  el('choices').children.find(x=>x.textContent==='b + 0 = c').onclick();
  facts()[2].onclick();el('definition').onclick();
  el('choices').children.find(x=>x.textContent==='b = c').onclick();
  el('match').onclick();
  assert.equal(el('next').hidden,false);
});


test('new scopes, conjunction tabs and added facts unfold through layout heights',async t=>{
  const effects=[];
  globalThis.window={matchMedia:()=>({matches:false})};
  globalThis.getComputedStyle=()=>({paddingBlock:'5px',borderBlockWidth:'1px'});
  t.after(()=>{delete globalThis.window;delete globalThis.getComputedStyle;});
  const node=name=>({
    getBoundingClientRect:()=>({height:39}),
    animate(frames,options){effects.push({name,frames,options:{...options}});return {finished:Promise.resolve()};}
  });
  const area={...node('area'),querySelector:selector=>node(selector)};
  const tabs={lastElementChild:node('tab')};
  const p=exercises.find(x=>x.name==='Pairing');
  let s=start(p),next=step(p,s,{type:'intro'});
  await animateEdit(area,tabs,s,next,'intro');
  assert.equal(effects.length,3);
  assert.ok(effects.some(e=>e.name==='[data-start="1"]'&&e.frames[0].transform==='scaleY(.12)'));
  assert.ok(effects.filter(e=>e.frames[0].height).every(e=>e.frames[0].height==='0px'));
  s=step(p,next,{type:'intro'});next=step(p,s,{type:'intro'});
  effects.length=0;
  await animateEdit(area,tabs,s,next,'intro');
  assert.deepEqual(effects.map(e=>e.name),['tab','.goal']);
  assert.ok(effects.every(e=>e.frames[0].height==='0px'&&e.options.duration===440));
  effects.length=0;
  const written=step(p,next,{type:'copy',refs:[1]});
  await animateEdit(area,tabs,next,written,'copy');
  assert.deepEqual(effects.map(e=>e.name),['[data-line="3"]']);
});
