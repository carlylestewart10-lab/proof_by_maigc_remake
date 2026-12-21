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
