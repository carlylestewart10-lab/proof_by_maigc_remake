import test from 'node:test';
import assert from 'node:assert/strict';
import {proofEditor,makeSession} from '../src/parchment/view.js';
import {proofTree} from '../src/ui/tree.js';
import {lessons} from '../src/content/lessons.js';
import {verify} from '../src/verifier/kernel.js';
import {newGame} from '../src/game/state.js';
import {greyhaven} from '../src/content/places/greyhaven.js';
import {makeMap} from '../src/game/terrain.js';
import {submitDraft} from '../src/game/spells.js';

function fixture(t){
  const nodes=new Map();
  const el=id=>{
    if(!nodes.has(id))nodes.set(id,node());
    return nodes.get(id);
  };
  function node(){
    return {style:{},children:[],append(...kids){this.children.push(...kids);},
      replaceChildren(){this.children=[];},setAttribute(k,v){this[k]=v;},
      querySelector(q){return q.startsWith('#ed-')?el(q.slice(4)):null;},focus(){},value:"",scrollIntoView(){}};
  }
  globalThis.document={getElementById:el,createElement:node};
  globalThis.window={addEventListener(){}};
  t.after(()=>{delete globalThis.document;delete globalThis.window;});
  return el;
}

test('all seven lessons can be solved through the shared tutorial controls',t=>{
  const el=fixture(t);
  let finished;
  const editor=proofEditor(el('editor'),{autoSelectGivens:false,completed:s=>finished=s});
  const click=id=>{assert.ok(!el(id).hidden&&!el(id).disabled,id);el(id).onclick();};
  const given=i=>el('givens').children[i].onclick();
  const line=n=>el('proof').children.find(e=>e['data-line']===n).onclick();
  const goal=()=>el('proof').children.find(e=>e.className==='line goal').onclick();
  const flows=[
    ()=>{given(0);click('match');},
    ()=>{given(0);given(1);line(1);line(2);click('and');click('match');},
    ()=>{goal();click('and');assert.equal(el('parts').children.length,1);given(0);click('match');given(1);click('match');},
    ()=>{given(0);line(1);click('and');click('match');},
    ()=>{given(0);given(1);line(1);line(2);click('imp');click('match');},
    ()=>{given(1);line(1);goal();click('imp');given(0);click('match');},
    ()=>{
      goal();click('imp');given(0);line(1);line(2);click('and');click('match');
    }
  ];
  lessons.forEach((p,i)=>{
    finished=null;const session=makeSession(p);editor.open(p,session);
    assert.equal(el('copy').hidden,!p.actions.includes('copy'));
    assert.equal(el('match').disabled,true);
    flows[i]();
    assert.ok(finished?.done,'Page '+(i+1));
    assert.ok(verify(p,finished.lines).accepted);
    assert.deepEqual(makeSession(p,session.actions).now,finished);
  });
});

test('page seven accepts both directions after opening the implication',t=>{
  const el=fixture(t),editor=proofEditor(el('editor'),{autoSelectGivens:false});
  const goal=()=>el('proof').children.find(e=>e.className==='line goal').onclick();
  for(const backwards of [false,true]){
    editor.open(lessons[6]);
    assert.ok(el('assumption').hidden&&el('givens').children[0].disabled);
    goal();el('imp').onclick();
    if(backwards){
      goal();el('and').onclick();el('match').onclick();el('givens').children[0].onclick();
    }else{
      el('givens').children[0].onclick();
      for(const n of [1,2])el('proof').children.find(e=>e['data-line']===n).onclick();
      el('and').onclick();
    }
    el('match').onclick();
    assert.ok(editor.snapshot.done);
  }
});

test('backward conjunction only splits a selected goal, in the tutorial and sandbox',t=>{
  const el=fixture(t),editor=proofEditor(el('editor'));
  for(const problem of [lessons[2],{givens:['P','Q'],goal:'P ∧ Q'}]){
    const session=makeSession(problem);
    editor.open(problem,session);
    const goal=()=>el('proof').children.find(e=>e.className.startsWith('line goal'));
    const rejectUnselected=()=>{
      el('and').onclick();
      assert.equal(el('parts').children.length,0);
      assert.equal(editor.snapshot.goal,'P ∧ Q');
      assert.equal(session.actions.length,0);
      assert.match(el('hint').textContent,/Select the goal/);
    };
    rejectUnselected();
    goal().onclick();goal().onclick();
    rejectUnselected();
    goal().onclick();el('and').onclick();
    assert.equal(el('parts').children.length,1);
    assert.equal(editor.snapshot.goal,'P');
  }
});

test('the game separates tree, instructions and editor and grants credit only for checked proofs',async t=>{
  const el=fixture(t),s=newGame(makeMap(greyhaven));
  s.inventory.book=1;s.task='woodcutter';
  let shown,reply;
  const tree=proofTree(s,{show(id){shown=id;for(const mode of ['tree','proof-info','scroll'])el(mode).hidden=mode!==id;},sync(){},save(){},sound(){},dialog(x){reply=x;}});
  tree.tree();assert.equal(shown,'tree');
  assert.equal((await submitDraft(s,'p1',[])).accepted,false);
  el('graph').children[0].onclick();assert.equal(shown,'proof-info');
  assert.deepEqual(el('lesson-copy').children.map(p=>p.textContent),lessons[0].info);
  el('begin-proof').onclick();assert.equal(shown,'scroll');assert.ok(el('tree').hidden);
  el('givens').children[0].onclick();assert.equal(s.drafts.p1.actions.length,1);
  el('help').onclick();assert.equal(shown,'proof-info');
  el('begin-proof').onclick();assert.equal(el('match').disabled,false);
  el('proof-tree-back').onclick();assert.equal(shown,'tree');
  tree.active();el('begin-proof').onclick();assert.equal(el('match').disabled,false);
  el('match').onclick();await new Promise(resolve=>setImmediate(resolve));
  assert.equal(s.proofs.p1.villager,'woodcutter');
  assert.equal(s.drafts.p1,undefined);
  assert.equal(reply.title,'A steady hand');
});

test('every island lesson is solvable with the controls on its parchment',async t=>{
  const {logic}=await import('../src/content/logic.js');
  const {solutions}=await import('./bay-proofs.js');
  const el=fixture(t),editor=proofEditor(el('editor'),{autoSelectGivens:false});
  const click=id=>{assert.ok(!el(id).hidden&&!el(id).disabled,id);el(id).onclick();};
  for(const [i,p] of logic.entries()){
    editor.open(p);
    for(const action of solutions[i]){
      const {type,refs=[],side,text}=action;
      if(type==='given'){el('givens').children[action.index].onclick();continue;}
      for(const n of refs)el('proof').children.find(e=>e['data-line']===n).onclick();
      if(['intro','apply','explode','choose'].includes(type))
        el('proof').children.find(e=>e.className==='line goal').onclick();
      const goal=editor.snapshot.goal;
      const op=type==='intro'?(goal.startsWith('¬')?'not':goal.includes('→')?'imp':'and'):
        type==='mp'?(refs.some(n=>editor.snapshot.lines[n-1].text.startsWith('¬'))?'not':'imp'):
        {apply:'not',explode:'bottom',pair:'and',split:'and',cases:'or',either:'or',choose:'or',match:'match'}[type];
      click(op);
      if(text)el('choices').children[0].value=text;
      if(side!=null)el('choices').children[side+(text?1:0)].onclick();
    }
    assert.ok(editor.snapshot.done,'Page '+p.level);
  }
});


test('opening hints taper off after level fifteen and resume on undo',async t=>{
  const {logic}=await import('../src/content/logic.js');
  const el=fixture(t),editor=proofEditor(el('editor'));
  const goal=()=>el('proof').children.find(e=>e.className==='line goal').onclick();
  const hint=()=>el('hint').textContent;
  const given=i=>el('givens').children[i].onclick();
  const level=n=>logic.find(p=>p.level===n);
  editor.open(level(15));assert.ok(hint());
  goal();el('not').onclick();given(0);assert.ok(hint());
  const late=level(16);
  editor.open(late);assert.equal(hint(),late.openingHints[0]);
  goal();el('not').onclick();assert.equal(hint(),'');
  given(1);assert.equal(hint(),'');
  el('not').onclick();assert.equal(el('hint').className,'bad');
  editor.undo();assert.equal(hint(),'');
  editor.undo();assert.equal(hint(),late.openingHints[0]);
  editor.undo(true);assert.equal(hint(),'');
  editor.undo(true);assert.equal(hint(),'');
  const single=level(17);
  editor.open(single);assert.equal(hint(),single.openingHints[0]);
  goal();el('bottom').onclick();assert.equal(hint(),'');
  for(const n of [18,19,20]){editor.open(level(n));assert.equal(hint(),'');}
  editor.open(late,makeSession(late,[{type:'intro'},{type:'given',index:1}]));
  assert.equal(hint(),'');
});


test('late lessons keep their original rule buttons',async t=>{
  const {logic}=await import('../src/content/logic.js');
  const el=fixture(t),editor=proofEditor(el('editor'));
  const buttons=['imp','and','or','not','bottom','all','assumption'];
  const expected=[
    ['imp','not'],['not','bottom'],['or','not','bottom'],['or','not'],
    ['and','or','not'],['and','not'],['and','not'],['imp','and','not'],
    ['and','not'],['and','or','not']
  ];
  for(const [i,visible] of expected.entries()){
    editor.open(logic[i+8]);
    assert.deepEqual(buttons.filter(id=>!el(id).hidden),visible);
  }
});

test('the lens changes a live proof without changing its evidence or selection',async t=>{
  const {trials}=await import('../src/content/master.js');
  const el=fixture(t),editor=proofEditor(el('editor'));
  const goal=()=>el('proof').children.find(e=>e.className==='line goal');
  const math=node=>node.children[1].textContent;
  editor.open(trials[0]);
  assert.equal(math(goal()),'P → ⊥');
  assert.equal(el('givens').children[0].textContent,'¬P');
  assert.equal(el('lens').hidden,true);
  const session=makeSession(trials[2]);
  editor.open(trials[2],session);
  assert.equal(el('not').hidden,true);
  el('givens').children[0].onclick();
  assert.ok(el('match').disabled);
  const copy=structuredClone(session);
  el('lens').onclick();
  assert.deepEqual(session,copy);
  assert.equal(el('givens').children[0].textContent,'P → ⊥');
  assert.equal(el('match').disabled,false);
  el('match').onclick();
  assert.ok(editor.snapshot.done);
  editor.open(trials[5]);
  assert.equal(math(goal()),'(P → ⊥) → ⊥');
  goal().onclick();el('imp').onclick();
  assert.equal(editor.snapshot.goal,'⊥');
  el('givens').children[0].onclick();
  for(const n of [1,2])el('proof').children.find(e=>e['data-line']===n).onclick();
  el('imp').onclick();el('match').onclick();
  assert.ok(editor.snapshot.done);
});
