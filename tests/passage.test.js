import test from 'node:test';
import assert from 'node:assert/strict';
import {crescent} from '../src/content/places/crescent.js';
import {underhaven} from '../src/content/places/underhaven.js';
import {makeMap} from '../src/game/terrain.js';
import {newGame,packSave,loadGame} from '../src/game/state.js';
import {positionMonkey} from '../src/game/monkey.js';
import {interact} from '../src/game/play.js';
import {closest} from '../src/game/navigation.js';
import {stageActors} from '../src/game/procession.js';
import {scenes} from '../src/content/passage.js';
import {passageInteraction,doorOpen} from '../src/game/passage.js';
import {routeTo} from '../src/game/navigation.js';
import {objective} from '../src/game/journey.js';

test('each passage target is unique and reachable, and the ending grants no proof credit',()=>{
  for(const place of [crescent,underhaven]){
    const map=makeMap(place),s=newGame(map);
    for(const [i,[key,side,target]] of scenes.entries()){
      if(side!==map.id)continue;
      s.passage=i;stageActors(map,s);positionMonkey(map,s);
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
      while(s.passage===i)reply=reply.choices?reply.choices[0].next():reply.next();
      if(key==='bait')assert.equal(positionMonkey(map,s,2),'arrived');
      assert.equal(loadGame(packSave(s),map).passage,i+1);
      if(i===scenes.length-1){
        assert.equal(reply.next().destination,'cave');
      }
    }
    assert.ok(doorOpen(s));
    assert.deepEqual(s.proofs,{});
  }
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
  assert.equal(objective(loadGame(packSave(s),map)).text,'');
  assert.equal(passageInteraction({...s,cave:false,bay:{}},{id:'gate'}).destination,'cave');
});
