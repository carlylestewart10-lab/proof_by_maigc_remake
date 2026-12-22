import test from 'node:test';
import assert from 'node:assert/strict';
import {crescent} from '../src/content/places/crescent.js';
import {underhaven} from '../src/content/places/underhaven.js';
import {makeMap} from '../src/game/terrain.js';
import {cross} from '../src/game/gravity.js';
import {newGame,packSave,loadGame,restoreJourney} from '../src/game/state.js';
import {positionMonkey} from '../src/game/monkey.js';
import {interact} from '../src/game/play.js';
import {closest} from '../src/game/navigation.js';
import {stageActors} from '../src/game/procession.js';
import {order,scenes} from '../src/content/passage.js';
import {passageInteraction,doorOpen,bootsOn} from '../src/game/passage.js';
import {routeTo} from '../src/game/navigation.js';
import {solveLesson} from './lesson-proofs.js';
import {nextPage,proficiency,available} from '../src/content/proficiencies.js';
import {submitDraft} from '../src/game/spells.js';
import {objective} from '../src/game/journey.js';

test('each passage target is reachable and a scene waits for all of its proofs',async()=>{
  const pages=[],maps={crescent:makeMap(crescent),underhaven:makeMap(underhaven)};
  const states={crescent:newGame(maps.crescent),underhaven:newGame(maps.underhaven)};
  let map=maps.crescent,s=states.crescent;
  s.inventory.book=1;
  for(let i=1;i<=7;i++)s.proofs['p'+i]={proof:solveLesson('p'+i)};
  s.bay.phase='referred';
  const healer=map.objects.find(o=>o.id==='healer');
  Object.assign(s.player,{x:healer.x,y:healer.y+1});
  let offer=interact(s,healer);
  for(const id of ['p8','p9']){
    assert.ok(offer.accept());
    const result=await submitDraft(s,id,solveLesson(id));
    assert.ok(result.accepted);
    offer=result.dialog.next?.();
  }
  assert.equal(proficiency(s),45);
  for(const [i,[key,side,target]] of scenes.entries()){
    if(side!==map.id){
      assert.ok(bootsOn(s));
      map=maps[side];
      cross(map,states[side],s);
      s=states[side];
    }
    assert.equal(s.passage,i);
    stageActors(map,s);positionMonkey(map,s);
    assert.deepEqual(objective(s).targets,[target]);
    const matches=map.objects.filter(o=>(o.name||o.id)===target);
    assert.equal(matches.length,1,target);
    const [o]=matches;
    assert.ok(routeTo(map,s,o,true),target+' on '+side);
    let page;
    if(key==='chase'||key==='bait'){
      Object.assign(s.player,{x:o.x,y:o.y+1});
      assert.equal(closest(map,s),o);
      assert.equal(interact(s,o),undefined);
      const start=o.x;
      assert.equal(positionMonkey(map,s,.7),undefined);
      assert.notEqual(o.x,start);
      assert.equal(positionMonkey(map,s,1),key==='chase'?'arrived':'prompt');
      if(key==='chase')continue;
      assert.deepEqual(objective(s).targets,['basket']);
      page=passageInteraction(s,{id:'basket'});
      assert.match(page.action,/banana slices/);
    }else page=passageInteraction(s,o);
    assert.equal(s.passage,i);
    let reply=page;
    while(s.passage===i){
      if(reply.accept){
        assert.ok(reply.accept());
        const node=nextPage(s);
        assert.equal(node.task,key);
        assert.ok(available(s,node));
        const restored=loadGame(packSave(s),map);
        assert.equal(restored.task,key);
        assert.equal((await submitDraft(s,node.id,[])).accepted,false);
        assert.equal(s.passage,i);
        if(key==='trunk')assert.ok(s.inventory.boots&&!bootsOn(s));
        const proof=solveLesson(node.id);
        const result=await submitDraft(s,node.id,proof);
        assert.ok(result.accepted,result.message);
        pages.push(node.id);
        reply=result.dialog;
        const stage=s.passage;
        assert.equal((await submitDraft(s,node.id,proof)).dialog,undefined);
        assert.equal(s.passage,stage);
        if(key==='trunk')assert.equal(reply.crossing,true);
      }else reply=reply.choices?reply.choices[0].next():reply.next();
    }
    if(key==='bait')assert.equal(positionMonkey(map,s,2),'arrived');
    assert.equal(loadGame(packSave(s),map).passage,i+1);
    if(i===scenes.length-1){
      assert.equal(reply.film,'gate');
      assert.equal(passageInteraction(s,{id:'gate'}).destination,'cave');
    }
  }
  assert.ok(doorOpen(s));
  assert.equal(proficiency(s),100);
  assert.equal(s.inventory.seal,1);
  assert.equal(s.inventory.boots,1);
  assert.deepEqual(pages,Array.from({length:16},(_,i)=>'p'+(10+i)));
});

test('the cave has a walkable entrance, an inspectable room and a return to the open gate',async()=>{
  const {cave}=await import('../src/content/places/cave.js');
  const map=makeMap(cave),s=newGame(map);
  s.passage=scenes.length;
  assert.deepEqual(objective(s).targets,['master']);
  for(const o of map.objects)assert.ok(routeTo(map,s,o,true),o.id);
  const see=id=>passageInteraction(s,map.objects.find(o=>o.id===id));
  assert.match(see('sketches').text,/father/);
  assert.match(see('master').next().next().text,/Forty-seven/);
  assert.equal(see('caveExit').destination,'crescent');
  assert.deepEqual(objective(loadGame(packSave(s),map)).targets,['master']);
  assert.equal(passageInteraction({...s,cave:false,bay:{}},{id:'gate'}).destination,'cave');
});

test('older saves can fill missed pages without changing the current task or its reward',async()=>{
  const s=newGame(crescent);
  s.inventory.book=1;s.passage=order.release;s.task='release';
  assert.equal(nextPage(s).id,'p15');
  assert.ok((await submitDraft(s,'p14',solveLesson('p14'))).accepted);
  assert.equal(s.passage,order.release);
  assert.equal(s.task,'release');
  assert.equal(s.inventory.boots,undefined);
  assert.equal((await submitDraft(s,'p16',solveLesson('p16'))).accepted,false);
  assert.equal((await submitDraft(s,'p25',solveLesson('p25'))).accepted,false);
  const other=newGame(underhaven);
  other.passage=order.moths;other.inventory={book:1,boots:1};
  other.proofs={...s.proofs,p17:{proof:solveLesson('p17'),villager:'trunk'}};
  restoreJourney(s,JSON.parse(packSave(other)));
  assert.equal(s.passage,order.moths);
  assert.ok(s.proofs.p17&&s.inventory.boots);
  assert.equal(s.task,null);
});
