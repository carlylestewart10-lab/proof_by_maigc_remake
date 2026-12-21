import test from 'node:test';
import assert from 'node:assert/strict';
import {underhaven} from '../src/content/places/underhaven.js';
import {crescent} from '../src/content/places/crescent.js';
import {makeMap} from '../src/game/terrain.js';
import {opposite} from '../src/game/correspondence.js';
import {canStand,routeTo} from '../src/game/navigation.js';
import {newGame} from '../src/game/state.js';
import {gravityDestination,gravityLanding,writeGravityTransfer,takeGravityTransfer,applyGravityTransfer} from '../src/game/gravity.js';

const map=makeMap(underhaven);
test('Underhaven is the full reflected coast with distinct homes and reachable resident patrols',()=>{
  const s=newGame(map);
  assert.equal(map.width,crescent.width);
  assert.equal(map.height,crescent.height);
  assert.equal(map.objects.filter(o=>o.id==='rootHome').length,29);
  assert.equal(new Set(map.residents.map(o=>o.name)).size,38);
  assert.ok(canStand(map,s,map.spawn.x,map.spawn.y));
  for(const o of map.residents){
    const p=o.routine;
    for(let i=0;i<=20;i++)assert.ok(canStand(map,s,p.x+p.dx*i/20,p.y+p.dy*i/20,{characters:false}),o.name);
  }
  for(const [x,y] of [[98,63],[44,79],[43,45],[112,37],[153,52],[152,91]]){
    const p=opposite(map,{x,y});
    assert.ok(routeTo(map,s,p),'district at '+x+','+y);
  }
});
test('gravity travel carries equipment and proofs, with no change to local story',()=>{
  const surface=makeMap(crescent),a=newGame(surface),b=newGame(map);
  const point=opposite(surface,map.spawn);
  Object.assign(a.player,point);a.inventory={book:1,raft:1};a.proofs={p1:{villager:'woodcutter'}};
  const data=new Map(),storage={setItem:(k,v)=>data.set(k,v),getItem:k=>data.get(k),removeItem:k=>data.delete(k)};
  assert.equal(gravityDestination(surface),'underhaven');
  assert.equal(gravityDestination(map),'crescent');
  assert.equal(writeGravityTransfer(storage,surface,a,{toDataURL:()=> 'image'}),'underhaven');
  const transfer=takeGravityTransfer(storage,map);
  applyGravityTransfer(map,b,transfer);
  assert.deepEqual(b.inventory,a.inventory);
  assert.deepEqual(b.proofs,a.proofs);
  assert.deepEqual(b.player, {...map.spawn,face:'down',moving:false});
  assert.equal(b.bay,undefined);
  const returnPoint=gravityLanding(surface,a,b.player);
  assert.ok(canStand(surface,a,returnPoint.x,returnPoint.y));
  assert.equal(takeGravityTransfer(storage,map),null);
});
