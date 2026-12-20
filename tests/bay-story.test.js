import test from 'node:test';
import assert from 'node:assert/strict';
import {crescent} from '../src/content/places/crescent.js';
import {makeMap} from '../src/game/terrain.js';
import {newGame,packSave,loadGame} from '../src/game/state.js';
import {conversation} from '../src/game/story.js';
import {objective,canHelp,helped} from '../src/game/journey.js';
import {walkTo,advance,interact} from '../src/game/play.js';
import {routines} from '../src/game/routines.js';
import {updateEncounter,snakeBite} from '../src/game/encounter.js';
import {submitDraft} from '../src/game/spells.js';
import {nextPage,proficiency} from '../src/content/proficiencies.js';

const map=makeMap(crescent);
const talk=(s,o)=>conversation(s,o.id,o.name,o.voice,o);
test('the shore starts without a goal; two distinct conversations suggest exploring inland',()=>{
  const s=newGame(map),people=map.residents.filter(o=>o.id==='boatman');
  assert.equal(objective(s).text,'');
  assert.ok(!objective(s).targets);
  for(const o of [people[2],people[2]])talk(s,o);
  assert.equal(s.bay.shore.length,1);
  assert.equal(objective(s).text,'');
  assert.match(talk(s,people[0]).text,/inland/);
  assert.equal(objective(s).text,'Explore the jungle.');
  const saved=loadGame(packSave(s),map);
  assert.deepEqual(saved.bay.shore,s.bay.shore);
});

test('first jungle entry summons an off-screen snake, a bite slows movement, and a witness seeks the player',()=>{
  let s=newGame(map),view,spawned=false,bitten=false,dialog;
  assert.equal(walkTo(map,s,{x:87,y:78}),undefined);
  for(let i=0;i<700&&!dialog;i++){
    routines(map,s,.04);
    advance(map,s,0,0,.04);
    const p=s.player;
    view={left:p.x-16,right:p.x+16,top:p.y-9,bottom:p.y+9};
    const message=updateEncounter(map,s,.04,view);
    if(!spawned&&s.bay.phase==='pursuit'){
      spawned=true;
      const h=s.bay.hunter;
      assert.ok(h.x<view.left||h.x>view.right||h.y<view.top||h.y>view.bottom);
      s=loadGame(packSave(s),map);
      assert.equal(s.bay.hunter.uid,h.uid);
      walkTo(map,s,{x:87,y:78});
    }
    if(typeof message==='string'){
      bitten=true;
      assert.equal(s.bay.poisoned,true);
      assert.match(message,/snake bites/);
    }else if(message)dialog=message;
  }
  assert.ok(spawned&&bitten&&dialog);
  assert.match(dialog.text,/Adaria/);
  assert.equal(s.bay.phase,'referred');
  assert.deepEqual(objective(s).targets,['healer']);
  assert.equal(loadGame(packSave(s),map).bay.poisoned,true);
  // Compare ordinary vs poisoned walking on a clear shore.
  const a=newGame(map),b=newGame(map);b.bay.poisoned=true;
  advance(map,a,0,-1,.04);advance(map,b,0,-1,.04);
  assert.ok(b.player.y>a.player.y);
});
test('Adaria teaches two distinct proof tasks, continuing imported progression; the ward prevents further bites',async()=>{
  let s=newGame(map);s.bay.phase='referred';s.bay.poisoned=true;
  s.inventory.book=1;
  const previous=['woodcutter','farmer','herder','weaver','cook','elder','fisher'];
  previous.forEach((villager,i)=>s.proofs['p'+(i+1)]={villager,proof:'previous'});
  assert.equal(proficiency(s),35);
  const healer=map.objects.find(o=>o.id==='healer');
  assert.equal(walkTo(map,s,healer,healer),undefined);
  let dialog;
  for(let i=0;i<1200&&s.route.length;i++)dialog=advance(map,s,0,0,.04)||dialog;
  dialog=dialog||interact(s,healer);
  assert.equal(dialog.action,'Extract the poison');
  assert.ok(dialog.accept());
  assert.equal(nextPage(s).id,'p8');
  s=loadGame(packSave(s),map);
  assert.equal(s.task,'extractVenom');
  const rejected=await submitDraft(s,'p8','','',async()=>({accepted:false,message:'Try again'}));
  assert.equal(rejected.accepted,false);assert.ok(s.bay.poisoned);
  let answer=await submitDraft(s,'p8','test','test');
  assert.ok(answer.accepted&&!s.bay.poisoned);
  assert.equal(proficiency(s),40);
  assert.ok(helped(s,'extractVenom')&&canHelp(s,'venomWard'));
  assert.ok(answer.dialog.next().accept());
  assert.equal(nextPage(s).id,'p9');
  answer=await submitDraft(s,'p9','test','test');
  assert.match(answer.dialog.text,/cave/);
  assert.equal(proficiency(s),45);
  assert.equal(snakeBite(s),false);
  assert.ok(!s.bay.poisoned);
  assert.ok(!canHelp(s,'venomWard'));
  assert.match(objective(s).text,/sealed passage/);
  const restored=loadGame(packSave(s),map);
  assert.equal(snakeBite(restored),false);
});
test('standalone exploration can still get the two lessons without fabricating Greyhaven proofs',()=>{
  const s=newGame(map);
  s.bay.phase='referred';s.bay.poisoned=true;
  const healer=map.objects.find(o=>o.id==='healer');
  const offer=talk(s,healer);
  assert.equal(s.inventory.book,1);
  assert.equal(proficiency(s),0);
  assert.ok(offer.accept());
  assert.equal(nextPage(s).id,'p1');
});
