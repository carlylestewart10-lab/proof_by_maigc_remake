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
