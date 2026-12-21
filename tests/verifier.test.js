import test from 'node:test';
import assert from 'node:assert/strict';
import {exercises} from '../src/parchment/exercises.js';
import {start,step} from '../src/verifier/editor.js';
import {verify,inspect} from '../src/verifier/kernel.js';
import {print,same,parse,language,specialise} from '../src/verifier/formula.js';
import {definitionChoices,rewriteChoices} from '../src/verifier/rewrite.js';

const intro={type:'intro'},match={type:'match'};
const given=index=>({type:'given',index});
const use=(type,...refs)=>({type,refs});
const split=r=>use('split',r),copy=r=>use('copy',r),apply=r=>use('apply',r);
const instance=(r,object)=>({...use('specialise',r),object});
const pair=(a,b)=>use('pair',a,b),mp=(a,b)=>use('mp',a,b);
const solve=(problem,...steps)=>steps.reduce((s,action)=>step(problem,s,action),start(problem));
const def=text=>({type:'def',goal:true,text});
const refl={type:'refl'};
const solutions=[
  [given(0),instance(1,'b'),given(1),mp(2,3)],
  [intro],
  [intro,intro,copy(1)],
  [intro,split(1),copy(2)],
  [intro,split(1),pair(3,2)],
  [intro,intro,pair(1,2)],
  [intro,given(1),apply(2),given(0),mp(3,1)],
  [intro,split(1),intro,given(1),apply(4),given(0),mp(2,5),match,given(2),mp(4,3)],
  [intro,intro,intro,mp(1,3),mp(2,4)],
  [intro,split(1),split(3),pair(2,4),pair(6,5)],
  [intro,intro,split(2),mp(1,3),mp(5,4)],
  [intro,intro,intro,pair(2,3),mp(1,4)],
  [intro,intro,intro,intro,mp(1,3),match,mp(2,3)],
  [given(0),intro,{type:'switch',index:0},instance(1,'c'),match,instance(1,'a')],
  [given(0),instance(1,'b'),instance(2,'a')],
  [intro,given(0),instance(2,'u'),apply(3),given(1),instance(4,'u')],
  [intro,intro,split(2),pair(4,3)],
  [refl],
  [def('a = a'),refl],
  [def('S(a + 0) = S(a)'),def('S(a) = S(a)'),refl],
  [def('1 + S(0) = 2'),def('S(1 + 0) = 2'),def('S(1) = 2'),def('2 = 2'),refl],
  [def('0 = 0'),refl],
  [given(0),given(1),{type:'rewrite',refs:[1,2],text:'b + 0 = c'},{type:'def',refs:[3],text:'b = c'}],
  [intro,def('u = u'),refl]
];
assert.equal(solutions.length,exercises.length);
for(const [i,p] of exercises.entries()){
  test('Parchment · '+p.name,()=>{
    const ready=solve(p,...solutions[i]);
    assert.equal(ready.done,false);
    const s=step(p,ready,match);
    assert.deepEqual(s.pending,[]);
    assert.equal(s.done,true);
    const proof=JSON.parse(JSON.stringify(s.lines));
    assert.equal(verify(p,proof).accepted,true);
    proof.at(-1).text='FalseConclusion';
    assert.equal(verify(p,proof).accepted,false);
  });
}
test('the same universal premise may be used repeatedly for any named object',()=>{
  const p=exercises[0],s=solve(p,given(0),instance(1,'a'),instance(1,'c'),instance(1,'b'));
  assert.deepEqual(s.lines.slice(1).map(l=>l.text),['P(a) → Q(a)','P(c) → Q(c)','P(b) → Q(b)']);
  assert.throws(()=>step(p,s,instance(1,'d')));
  assert.equal(s.lines.length,4);
  assert.equal(verify(p,s.lines).accepted,false);
});
test('goal-directed brackets nest and close on an explicit match',()=>{
  const p=exercises[2],ready=solve(p,intro,intro,copy(1));
  assert.equal(ready.goal,'P');
  assert.equal(ready.done,false);
  assert.equal(verify(p,ready.lines).accepted,false);
  const s=step(p,ready,match);
  assert.ok(s.done);
  assert.deepEqual(s.lines.slice(-2).map(l=>l.start),[2,1]);
  assert.ok(!verify({givens:[],goal:'P'},[{rule:'assume',text:'P'}]).accepted);
});
test('matching checks only the last line, and never guesses a missing step',()=>{
  const p=exercises[3],s=solve(p,intro,split(1));
  assert.equal(s.goal,'P');
  assert.throws(()=>step(p,s,match),/last line/);
  assert.throws(()=>step(p,start(p),match),/last line/);
  const ready=step(p,s,copy(2));
  assert.equal(ready.done,false);
  const done=step(p,ready,match);
  assert.ok(done.done);
  assert.deepEqual(done.lines.map(l=>l.rule),['assume','∧E','∧E','copy','→I']);
});
test('backward obligations cannot serve as premises',()=>{
  const p=exercises[6],s=solve(p,intro,given(1),apply(2));
  assert.equal(s.goal,'Q');
  assert.deepEqual([...inspect(p,s.lines).facts.keys()],[1,2]);
  assert.throws(()=>step(p,s,copy(3)));
  assert.throws(()=>step(p,s,mp(1,2)));
});
test('a universal binder avoids capturing a named object and ignores bound spelling',()=>{
  const lang=language(['y']);
  const x=specialise(parse('forall x. forall y. R(x,y)',lang),'y');
  assert.ok(same(x,parse('∀z R(y,z)',lang)));
  assert.ok(same(x,parse(print(x),lang)));
  assert.ok(!same(x,parse('∀z R(z,z)',lang)));
  assert.throws(()=>parse('R(y)',lang));
  assert.throws(()=>parse('R(z,y)',lang));
  assert.throws(()=>parse('P ∧'));
});
test('the kernel rejects a fixed object as arbitrary, a forged premise, and a leaked local name',()=>{
  const p={objects:['a'],givens:['P(a)'],goal:'∀x P(x)'};
  const forged=[{rule:'let',object:'a'},{rule:'given',text:'P(a)',index:0},{rule:'∀I',text:p.goal,start:1}];
  assert.ok(!verify(p,forged).accepted);
  forged[0].object='u';forged[1].text='P(u)';
  assert.ok(!verify(p,forged).accepted);
  const q={objects:[],givens:['∀x R(x,x)'],goal:'∀x R(x,x)'};
  assert.throws(()=>inspect(q,[{rule:'let',object:'u'},{rule:'given',text:q.goal,index:0},
    {rule:'∀E',object:'u',refs:[2],text:'R(u,u)'},{rule:'∀I',start:1,text:'∀x R(x,u)'}]),/available object/);
});

const changePart=index=>({type:'switch',index});
test('each part has its own brackets, with shared facts and read-only review',()=>{
  const p={givens:['P'],goal:'(A → P) ∧ (B → P)'};
  const left=solve(p,given(0),intro,intro);
  const right=step(p,left,changePart(0));
  assert.deepEqual(right.lines.map(l=>l.text),['P']);
  assert.throws(()=>step(p,right,copy(2)));
  const back=step(p,step(p,step(p,right,intro),copy(1)),match);
  assert.deepEqual(back.lines,left.lines);
  const review=step(p,back,changePart(0));
  assert.equal(review.goal,null);
  assert.throws(()=>step(p,review,given(0)),/unfinished/);
  const done=step(p,step(p,step(p,review,changePart(0)),copy(1)),match);
  assert.ok(done.done);
  assert.deepEqual(done.lines.filter(l=>l.start).map(l=>l.start),[2,5]);
  assert.deepEqual(done.lines[5].refs,[1]);
  assert.deepEqual(done.lines.at(-1).refs,[4,7]);
  assert.equal(review.lines.at(-1).start,2);
});
test('switching outer parts preserves a nested split and rebases local references',()=>{
  const p={givens:['P','Q','R'],goal:'P ∧ (Q ∧ R)'};
  const s=solve(p,intro,changePart(0),intro,given(1),match,changePart(0),given(0),match);
  assert.equal(s.goal,'R');
  assert.equal(s.pending.length,2);
  const done=step(p,step(p,s,given(2)),match);
  assert.ok(done.done);
  assert.deepEqual(done.lines.slice(-2).map(l=>l.refs),[[2,3],[1,4]]);
});
test('a backward step stays inside the part where it was applied',()=>{
  const p={givens:['P → Q','P','R'],goal:'Q ∧ R'};
  const s=solve(p,intro,given(0),apply(1),changePart(0));
  assert.equal(s.goal,'R');
  assert.equal(s.lines.length,0);
  const back=step(p,step(p,s,given(2)),match);
  assert.equal(back.goal,'P');
  const done=step(p,step(p,back,given(1)),match);
  assert.ok(done.done);
  assert.deepEqual(done.lines.map(l=>l.rule),['given','given','→E','given','∧I']);
});

test('matching a shared last fact writes independent evidence in each conjunct',()=>{
  const p={givens:['P'],goal:'P ∧ P'};
  const s=solve(p,given(0),intro,match);
  assert.equal(s.done,false);
  assert.equal(s.goal,'P');
  const done=step(p,s,match);
  assert.ok(done.done);
  assert.deepEqual(done.lines.map(l=>l.rule),['given','copy','copy','∧I']);
  assert.deepEqual(done.lines.at(-1).refs,[2,3]);
});


test('arithmetical terms round trip, including nesting and bound variables',()=>{
  const lang=language(['a'],'peano');
  const f=parse('∀x ∀y (P(S(x),y + a) → (x * (y + 1) = S(a)))',lang);
  assert.ok(same(f,parse(print(f),lang)));
  const specialised=specialise(f,'1');
  assert.ok(same(specialised,parse('∀y (P(S(1),y + a) → (1 * (y + 1) = S(a)))',lang)));
  assert.throws(()=>parse('a + 0 = a',language(['a'])));
  assert.throws(()=>parse('a + b = a',lang),/available object/);
});

test('a rewrite changes exactly one occurrence and avoids capture under quantifiers',()=>{
  const lang=language(['a','b'],'peano');
  const eq=parse('a = b',lang),fact=parse('∀b P(a,b,a)',lang);
  const choices=rewriteChoices(fact,eq).map(m=>print(m.formula));
  assert.deepEqual(choices,['∀b1 P(b, b1, a)','∀b1 P(a, b1, b)']);
  const p={theory:'peano',objects:['a','b'],givens:['a = b','P(a,a)'],goal:'P(b,b)'};
  const ready=solve(p,given(0),given(1));
  assert.throws(()=>step(p,ready,{type:'rewrite',refs:[1,2],text:'P(b, b)'}),/available replacements/);
  assert.equal(verify(p,[...ready.lines,{rule:'rewrite',refs:[1,2],text:'P(b,b)'}]).accepted,false);
});

test('backward rewriting uses the equality in reverse when discharging the goal',()=>{
  const p={theory:'peano',objects:['a','b'],givens:['a = b'],goal:'S(a) = S(b)'};
  const s=solve(p,given(0),{type:'rewrite',goal:true,refs:[1],text:'S(b) = S(b)'},refl,match);
  assert.ok(s.done);
  assert.equal(s.lines.at(-1).rule,'rewrite');
  assert.deepEqual(s.lines.at(-1).refs,[1,2]);
  assert.ok(verify(p,s.lines).accepted);
});

test('definitions are local and theory-specific; arithmetic equality is never automatic',()=>{
  const lang=language(['a'],'peano');
  const f=parse('∀x (x + 0 = a + 0)',lang);
  assert.deepEqual(definitionChoices(f,lang).map(m=>print(m.formula)),['∀x x = a + 0','∀x x + 0 = a']);
  const p={theory:'peano',objects:['a'],givens:[],goal:'a + 0 = a'};
  assert.throws(()=>step(p,start(p),refl),/identical/);
  const done=solve(p,def('a = a'),refl,match);
  assert.ok(done.done);
  assert.ok(!verify({...p,goal:'a + 0 = 0'},[...done.lines.slice(0,-1),{rule:'def',refs:[1],text:'a + 0 = 0'}]).accepted);
  const q={objects:['a'],givens:['a = a'],goal:'a = a'};
  assert.throws(()=>step(q,solve(q,given(0)),{type:'def',refs:[1],text:'a = a'}),/available replacements/);
  const u={theory:'peano',objects:[],givens:['∀x (x + 0 = x)'],goal:'2 + 0 = 2'};
  assert.ok(solve(u,given(0),instance(1,'2'),match).done);
});

test('multiplication by a successor requires the actual recursive definition',()=>{
  const p={theory:'peano',objects:['a'],givens:[],goal:'a * S(0) = 0 + a'};
  const s=solve(p,def('(a · 0) + a = 0 + a'),def('0 + a = 0 + a'),refl,match);
  assert.ok(s.done);
});
