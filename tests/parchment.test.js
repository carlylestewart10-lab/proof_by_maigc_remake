import test from 'node:test';
import assert from 'node:assert/strict';
import {exercises} from '../src/parchment/exercises.js';
import {start,step} from '../src/verifier/editor.js';
import {drawProof,animateMatch} from '../src/parchment/proof.js';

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

test('the match animation moves the goal to the last fact and flashes the letters',async t=>{
  globalThis.window={matchMedia:()=>({matches:false})};
  t.after(()=>{delete globalThis.window;});
  const effects=[];
  function math(top){
    return {
      getBoundingClientRect(){return {left:40,top};},
      animate(frames,options){effects.push({frames,options});return {finished:Promise.resolve()};}
    };
  }
  const fact=math(30),goal=math(155);
  const area={querySelector:selector=>selector.startsWith('[data-line=')?fact:goal};
  await animateMatch(area,1);
  assert.equal(effects.length,2);
  assert.equal(effects[0].frames.at(-1).transform,'translate(0px,-125px)');
  assert.equal(effects[0].frames.at(-1).opacity,0);
  assert.match(effects[1].frames[2].textShadow,/#fff9dc/);
  window.matchMedia=()=>({matches:true});
  assert.equal(animateMatch(area,1),null);
  assert.equal(effects.length,2);
});
