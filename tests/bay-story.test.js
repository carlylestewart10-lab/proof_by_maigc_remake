import {solveLesson} from './lesson-proofs.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {crescent} from '../src/content/places/crescent.js';
import {greyhaven} from '../src/content/places/greyhaven.js';
import {makeMap} from '../src/game/terrain.js';
import {newGame,packSave,loadGame,loadDestination,clearDestination,saveKey} from '../src/game/state.js';
import {conversation} from '../src/game/story.js';
import {healerAfterChatter,healerFarewell} from '../src/content/bay-dialogue.js';
import {islandChatter} from '../src/content/bay-chatter.js';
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
      assert.ok(h.y<view.top, "Snake enters from above the screen");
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
  const rejected=await submitDraft(s,'p8',solveLesson('p8'),async()=>({accepted:false,message:'Try again'}));
  assert.equal(rejected.accepted,false);assert.ok(s.bay.poisoned);
  let answer=await submitDraft(s,'p8',solveLesson('p8'));
  assert.ok(answer.accepted&&!s.bay.poisoned);
  assert.equal(proficiency(s),40);
  assert.ok(helped(s,'extractVenom')&&canHelp(s,'venomWard'));
  assert.ok(answer.dialog.next().accept());
  assert.equal(nextPage(s).id,'p9');
  answer=await submitDraft(s,'p9',solveLesson('p9'));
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


test('restarting Crescent Bay retains Greyhaven’s departure save and resets the entire local story',async()=>{
  const home=newGame(greyhaven);
  Object.assign(home,{name:'Ada',departed:true,started:true,sailing:true,inventory:{book:1,axe:1,raft:1,biscuits:1,seaChart:1}});
  ['woodcutter','farmer','herder','weaver','cook','elder','fisher'].forEach((villager,i)=>home.proofs['p'+(i+1)]={villager,proof:'old'});
  home.drafts.p3={statement:'original',proof:'draft'};
  home.removed.add('tree');
  const homeKey=saveKey(greyhaven),bayKey=saveKey(map),homeSave=packSave(home);
  const data=new Map([[homeKey,homeSave],['unrelated','keep']]);
  const storage={getItem:key=>data.get(key)??null,removeItem:key=>data.delete(key)};
  let s=loadDestination(storage,map,greyhaven);
  assert.equal(proficiency(s),35);
  assert.deepEqual(s.inventory,{book:1,axe:1,raft:1,seaChart:1});
  assert.equal(home.inventory.biscuits,1);
  s.bay.phase='referred';s.bay.poisoned=true;s.bay.shore=['Soren','Ilya'];
  s.task='extractVenom';
  await submitDraft(s,'p8',solveLesson('p8'));
  s.task='venomWard';
  await submitDraft(s,'p9',solveLesson('p9'));
  s.player={x:87,y:78,face:'up'};
  s.inventory.wood=5;s.drafts.p9={proof:'local edit'};
  s.visits.healer=2;s.removed.add('local tree');
  data.set(bayKey,packSave(s));
  assert.equal(proficiency(loadDestination(storage,map,greyhaven)),45);
  clearDestination(storage,map);
  assert.equal(data.get(homeKey),homeSave);
  assert.equal(data.get('unrelated'),'keep');
  assert.ok(!data.has(bayKey));
  s=loadDestination(storage,map,greyhaven);
  assert.deepEqual(s,{...newGame(map),name:home.name,inventory:{book:1,axe:1,raft:1,seaChart:1},proofs:home.proofs,drafts:home.drafts});
  assert.equal(proficiency(s),35);
  assert.equal(nextPage(s).id,'p8');
  assert.equal(objective(s).text,'');
  assert.equal(snakeBite(s),true);
});

test('standalone Crescent Bay reset also restores a fresh arrival, not a Greyhaven introduction',async()=>{
  const data=new Map(),storage={getItem:k=>data.get(k)??null,removeItem:k=>data.delete(k)};
  const s=loadDestination(storage,map,greyhaven);
  s.bay.phase='referred';s.bay.poisoned=true;s.inventory.book=1;s.task='extractVenom';
  await submitDraft(s,'p1',solveLesson('p1'));
  s.task='venomWard';
  await submitDraft(s,'p2',solveLesson('p2'));
  data.set(saveKey(map),packSave(s));
  const loaded=loadDestination(storage,map,greyhaven);
  assert.ok(helped(loaded,'extractVenom')&&helped(loaded,'venomWard'));
  clearDestination(storage,map);
  assert.deepEqual(loadDestination(storage,map,greyhaven),newGame(map));
});

test('the pursuing snake moves at less than half of normal walking speed',()=>{
  const s=newGame(map);
  s.bay.phase='pursuit';
  s.player={x:93,y:86};
  s.bay.hunter={x:93,y:82,id:'snake'};
  updateEncounter(map,s,.1);
  const distance=Math.hypot(s.bay.hunter.x-93,s.bay.hunter.y-82);
  assert.ok(distance>.2 && distance<.32, 'Snake covers '+distance+' tiles in 0.1 seconds');
});


test('the witness walks to the poisoned player and back without snapping to the patrol',()=>{
  const map=makeMap(crescent),s=newGame(map);
  assert.equal(new Set(map.objects.map(o=>o.uid)).size,map.objects.length);
  s.bay.phase='aid';s.bay.poisoned=true;
  // Stand inland, a few tiles from the nearest villager.
  s.player={x:87,y:78};
  const dt=.04;
  let dialog,aid,approachDistance=0,returnDistance=0;
  for(let i=0;i<1400;i++){
    routines(map,s,dt);
    const before=new Map(map.residents.map(o=>[o.uid,{x:o.x,y:o.y}]));
    const message=updateEncounter(map,s,dt);
    if(s.bayAid)aid=s.bayAid;
    if(!aid)continue;
    const actor=map.residents.find(o=>o.uid===aid.uid),old=before.get(aid.uid);
    const distance=Math.hypot(actor.x-old.x,actor.y-old.y);
    assert.ok(distance<=2.4*dt+1e-7,'Witness moved '+distance+' tiles in a single step');
    if(!dialog)approachDistance+=distance;
    else returnDistance+=distance;
    if(message)dialog=message;
    if(dialog&&!s.bayAid){
      assert.ok(Math.hypot(actor.x-aid.origin.x,actor.y-aid.origin.y)<.03);
      // Resuming the frozen patrol clock also stays within a normal step.
      const x=actor.x,y=actor.y;
      routines(map,s,dt);
      assert.ok(Math.hypot(actor.x-x,actor.y-y)<=.03+.85*dt+1e-7);
      break;
    }
  }
  assert.ok(dialog && !s.bayAid, 'Witness walked over and returned');
  assert.ok(approachDistance>.1 && returnDistance>.1);
});


test('Adaria has five post-lesson quips, then a permanent farewell even after reload',async()=>{
  const healer=map.objects.find(o=>o.id==='healer');
  let s=newGame(map);
  talk(s,healer);talk(s,healer);
  assert.equal(s.visits.healer,2);
  s.bay.phase='referred';s.bay.poisoned=true;
  assert.ok(talk(s,healer).accept());
  const cure=await submitDraft(s,'p1',solveLesson('p1'));
  assert.ok(cure.dialog.next().accept());
  await submitDraft(s,'p2',solveLesson('p2'));
  assert.equal(s.visits.healer,0);
  assert.equal(healerAfterChatter.length,5);
  for(const line of healerAfterChatter)assert.equal(talk(s,healer).text,line);
  assert.equal(talk(s,healer).text,healerFarewell);
  s=loadGame(packSave(s),map);
  assert.equal(talk(s,healer).text,healerFarewell);
  assert.equal(talk(s,healer).text,healerFarewell);
  assert.equal(s.visits.healer,healerAfterChatter.length);
});


test('ordinary villagers draw 100 distinct random lines without replacement, including across reloads',t=>{
  let s=newGame(map);
  const villagers=map.residents.filter(o=>o.id==='islander');
  const lines=Object.values(islandChatter);
  assert.equal(lines.length,100);
  assert.equal(new Set(lines).size,100);
  // Select the last available line, demonstrating selection is not based
  // on a resident's appearance or on their previous conversation.
  const random=t.mock.method(Math,'random',()=>.999);
  const first=talk(s,villagers[0]);
  assert.equal(first.text,lines.at(-1));
  assert.deepEqual(first.speaker,{id:'islander',variant:villagers[0].variant});
  const heard=new Set([first.text]);
  for(let i=1;i<lines.length;i++){
    if(i===50)s=loadGame(packSave(s),map);
    const dialogue=talk(s,villagers[i%villagers.length]);
    assert.equal(dialogue.text,lines.at(-1-i));
    assert.ok(!heard.has(dialogue.text));
    heard.add(dialogue.text);
  }
  assert.equal(random.mock.callCount(),100);
  assert.equal(s.bay.chatterSeen.length,100);
  assert.deepEqual(heard,new Set(lines));
  s=loadGame(packSave(s),map);
  assert.equal(talk(s,villagers[0]),'This villager has nothing new to say.');
  assert.equal(s.bay.chatterSeen.length,100);
  // Named quest characters still use their own conversations.
  const boat=map.residents.find(o=>o.id==='boatman');
  assert.equal(typeof talk(s,boat).text,'string');
  const healer=map.objects.find(o=>o.id==='healer');
  s.bay.phase='referred';s.bay.poisoned=true;
  assert.equal(talk(s,healer).action,'Extract the poison');
  assert.equal(s.bay.chatterSeen.length,100);
});

test('older saves and a fresh island reset start with all ordinary conversations available',()=>{
  const s=newGame(map),old=JSON.parse(packSave(s));
  delete old.bay.chatterSeen;
  const loaded=loadGame(JSON.stringify(old),map);
  assert.deepEqual(loaded.bay.chatterSeen,[]);
  assert.ok(talk(loaded,map.residents.find(o=>o.id==='islander')).text);
  assert.equal(loaded.bay.chatterSeen.length,1);
  assert.deepEqual(newGame(map).bay.chatterSeen,[]);
});


test('land encounters wait for the traveller to come ashore',()=>{
  const s=newGame(map);
  s.inventory.raft=1;
  s.player={x:94,y:101};
  assert.ok(map.water(s.player.x,s.player.y));
  s.bay.phase='pursuit';
  s.bay.hunter={x:94,y:100.2,id:'snake'};
  for(let i=0;i<50;i++)assert.equal(updateEncounter(map,s,.05),undefined);
  assert.ok(!s.bay.poisoned && s.bay.hunter);
  s.bay.phase='aid';
  s.bay.poisoned=true;
  for(let i=0;i<50;i++)assert.equal(updateEncounter(map,s,.05),undefined);
  assert.ok(!s.bayAid);
});
