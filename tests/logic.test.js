import test from 'node:test';
import assert from 'node:assert/strict';
import {logic} from '../src/content/logic.js';
import {makeSession} from '../src/parchment/view.js';
import {verify} from '../src/verifier/kernel.js';

import {solutions} from './bay-proofs.js';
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
  const {lines}=makeSession(logic[9],solutions[9]).now;
  lines.at(-1).refs=[1];
  assert.equal(verify(logic[9],lines).accepted,false);
});


test('Second cases exercise allows backward and mixed implication proofs',()=>{
  const problem=logic[3],given=index=>({type:'given',index});
  const action=(type,...refs)=>({type,refs});
  const start=[given(0),action('cases',1)];
  const match=action('match');
  const branch=(index,backwards)=>[given(index),...(backwards?
    [action('apply',3),action('copy',2),match]:[action('mp',2,3),match])];
  for(const left of [true,false])for(const right of [true,false]){
    const {now}=makeSession(problem,[...start,...branch(1,left),...branch(2,right)]);
    assert.ok(now.done);
    assert.equal(now.lines.at(-1).rule,'∨E');
    assert.deepEqual(verify(problem,now.lines),{accepted:true});
  }
});


test('late lessons accept alternative proof routes using their existing rule palette',()=>{
  const act=(type,...refs)=>({type,refs}),given=index=>({type:'given',index});
  const intro=act('intro'),match=act('match');
  const routes=[
    // Derive T first, then contradict ¬T.
    [16,[intro,given(0),act('mp',1,2),given(1),act('mp',3,4),match]],
    // Reach contradiction first, then use explosion forwards.
    [17,[given(0),given(1),act('mp',1,2),{type:'explode',refs:[3],text:'Q'},match]],
    // Open cases first, then split the given conjunction inside each bracket.
    [20,[intro,act('cases',1),given(0),act('split',3),act('mp',2,4),match,given(0),act('split',3),act('mp',2,5),match]],
  ];
  for(const [level,actions] of routes){
    const problem=logic[level-8];
    const {now}=makeSession(problem,actions);
    assert.ok(now.done,'Level '+level);
    assert.deepEqual(verify(problem,now.lines),{accepted:true});
  }
});
