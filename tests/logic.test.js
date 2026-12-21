import test from 'node:test';
import assert from 'node:assert/strict';
import {logic} from '../src/parchment/logic.js';
import {makeSession} from '../src/parchment/view.js';
import {verify} from '../src/verifier/kernel.js';

const act=(type,...refs)=>({type,refs}), given=index=>({type:'given',index});
const G=given(0),H=given(1),M=act('match'),I=act('intro');
const cases=n=>act('cases',n),mp=(...refs)=>act('mp',...refs),pair=(...refs)=>act('pair',...refs);
const L={type:'choose',side:0},R={type:'choose',side:1},E={type:'explode',goal:true};
const solutions=[
  [G,{type:'either',refs:[1],side:0,text:'Q'},M],
  [R,G,M],
  [G,cases(1),M,M],
  [G,cases(1),H,mp(2,3),M,given(2),mp(2,3),M],
  [G,cases(1),R,M,L,M],
  [G,H,mp(1,2),M],
  [I,G,mp(1,2),M],
  [I,H,act('apply',2),G,mp(1,3),M],
  [E,G,H,mp(1,2),M],
  [G,cases(1),E,H,mp(2,3),M,M],
  [G,act('split',1),I,cases(4),mp(2,5),M,mp(3,5),M],
  [I,I,G,pair(1,2),mp(3,4),M],
  [G,H,cases(1),L,I,M,I,pair(3,4),mp(2,5),M,R,I,M,I,pair(4,3),mp(2,5),M]
];
logic.forEach((problem,i)=>test('Logic level '+problem.level,()=>{
  const {now}=makeSession(problem,solutions[i]);
  assert.ok(now.done);
  assert.deepEqual(verify(problem,now.lines),{accepted:true});
}));

test('One conditional cannot stand in for both distinct cases',()=>{
  const {lines}=makeSession(logic[3],solutions[3]).now;
  const join=lines.at(-1);
  join.refs[2]=join.refs[1];
  assert.equal(verify(logic[3],lines).accepted,false);
});

test('An ordinary fact cannot justify explosion',()=>{
  const {lines}=makeSession(logic[8],solutions[8]).now;
  lines.at(-1).refs=[1];
  assert.equal(verify(logic[8],lines).accepted,false);
});
