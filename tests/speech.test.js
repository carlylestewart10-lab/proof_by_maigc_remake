import test from 'node:test';
import assert from 'node:assert/strict';
import {speech} from '../src/ui/speech.js';
import {conversation} from '../src/game/story.js';
import {types} from '../src/content/entities.js';
import {tasks} from '../src/content/dialogue.js';

test('the primer introduces the bar between Georg’s speeches and villagers keep their portraits',()=>{
  const state={inventory:{},proofs:{},name:'Ada',visits:{},reacted:[],fed:new Set()};
  const talk=id=>conversation(state,id,types[id].name);
  const greeting=talk('elder');
  assert.equal(greeting.speaker,'elder');
  assert.ok(!state.inventory.book);
  const tutorial=greeting.next();
  assert.equal(state.inventory.book,1);
  assert.equal(tutorial.spotlight,'proficiency');
  assert.equal(tutorial.speaker,undefined);
  assert.match(tutorial.text,/proficiency bar.*propositional logic/);
  const directions=tutorial.next();
  assert.equal(directions.speaker,'elder');
  assert.match(directions.note,/Bram/);
  assert.ok(!talk('elder').next);
  const bram=talk('woodcutter');
  assert.equal(bram.speaker,'woodcutter');
  assert.match(bram.text,/book o’ urs/);
  state.proofs.p1={villager:'woodcutter'};
  state.task=null;
  assert.equal(talk('woodcutter').speaker,'woodcutter');
  for(const id of Object.keys(tasks).filter(id=>!tasks[id].speaker)){
    const line=talk(id);
    assert.equal(line.speaker,id);
  }
});

test('speech pauses, finishes, skips, stops and supports reduced motion',t=>{
  const elements={};
  let reduced=false,queued;
  const ctx={drawImage(){},fillRect(){}};
  globalThis.window={matchMedia:()=>({matches:reduced})};
  globalThis.document={
    getElementById:id=>elements[id]??={getContext:()=>ctx,setAttribute(){},dataset:{}},
    createElement:()=>{const canvas={};canvas.getContext=()=>({...ctx,canvas});return canvas;}
  };
  t.after(()=>{delete globalThis.window;delete globalThis.document;});
  t.mock.method(globalThis,'setTimeout',(fn,ms)=>{queued={fn,ms};return queued;});
  t.mock.method(globalThis,'clearTimeout',id=>{if(id===queued)queued=null;});

  const voice=speech();
  for(const speaker of [...new Set(Object.entries(tasks).map(([id,task])=>task.speaker||id)),{id:'boatman',variant:52},{id:'islander',variant:7}]){
    voice.play({speaker,text:'A, B.'});
    assert.equal(elements.words.textContent,'A');
    assert.equal(elements.continue.textContent,'Show all');
    assert.equal(elements.remaining.textContent,', B.');
    const pace=queued.ms;
    queued.fn();
    assert.ok(queued.ms>pace);
    for(let i=0;i<3;i++)queued.fn();
    assert.equal(elements.words.textContent,'A, B.');
    assert.equal(elements.continue.textContent,'>>');
    assert.equal(voice.reveal(),false);
    assert.ok(!queued);
  }
  voice.play({speaker:'elder',text:'Wait…',action:'Offer help'});
  assert.equal(elements.continue.textContent,'Show all');
  assert.equal(voice.reveal(),true);
  assert.equal(elements.continue.textContent,'Offer help >>');
  assert.equal(elements.words.textContent,'Wait…');
  assert.ok(!queued);
  assert.equal(voice.reveal(),false);
  voice.play({speaker:'farmer',text:'I saw that.'});
  voice.stop();
  assert.ok(!queued && elements.portrait.hidden);
  voice.play({text:'Greyhaven'});
  assert.equal(elements.words.textContent,'Greyhaven');
  assert.ok(elements.portrait.hidden);
  reduced=true;
  voice.play({speaker:'fisher',text:'Aye, lad.'});
  assert.equal(elements.words.textContent,'Aye, lad.');
  assert.ok(!queued && !elements.portrait.hidden);
});
