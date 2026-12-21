import test from 'node:test';
import assert from 'node:assert/strict';
import {exercises} from '../src/parchment/exercises.js';
import {start,step} from '../src/verifier/editor.js';
import {drawProof} from '../src/parchment/proof.js';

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
  assert.deepEqual(area.children.filter(x=>x.className.startsWith('line')).map(x=>x.className),
    ['line fact','line goal','line future']);
});
