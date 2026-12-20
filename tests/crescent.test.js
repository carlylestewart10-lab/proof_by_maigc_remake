import test from 'node:test';
import assert from 'node:assert/strict';
import {crescent} from '../src/content/places/crescent.js';
import {makeMap} from '../src/game/terrain.js';
import {newGame,packSave,loadGame} from '../src/game/state.js';
import {canStand,closest} from '../src/game/navigation.js';
import {walkTo,interact,advance} from '../src/game/play.js';
import {ladderPoint,onDeck} from '../src/game/platforms.js';
import {routines} from '../src/game/routines.js';

const map=makeMap(crescent);
const homes=map.objects.filter(o=>o.id==='treehouse');
function finish(s){
  for(let i=0;i<3000 && (s.route.length||s.climb);i++)advance(map,s,0,0,.04);
}
test('every ladder is reachable and automatically ascends; network persists',()=>{
  assert.ok(homes.length>9);
  for(const home of homes){
    let s=newGame(map);
    assert.equal(walkTo(map,s,ladderPoint(home,false)),undefined,home.uid);
    finish(s);
    assert.equal(s.deck?.uid,home.uid);
    s=loadGame(packSave(s),map);
    assert.equal(s.deck,home);
    walkTo(map,s,{x:home.x-2,y:home.y-5.5});
    finish(s);
    assert.ok(s.deck);
    // Walk back to the ladder without pressing an interaction key.
    walkTo(map,s,ladderPoint(home,true));
    finish(s);
    assert.ok(!s.deck && !s.climb,home.uid);
    assert.ok(canStand(map,s,s.player.x,s.player.y));
  }
});
test('a player can cross every bridge and descend at the other end',()=>{
  for(const bridge of map.objects.filter(o=>o.id==='bridge')){
    const [a,b,c,d]=bridge.span;
    const s=newGame(map);s.deck=bridge.deck;
    Object.assign(s.player,{x:a,y:b});
    assert.ok(onDeck(s.deck,c,d));
    assert.equal(walkTo(map,s,{x:c,y:d}),undefined);
    finish(s);
    assert.ok(Math.hypot(s.player.x-c,s.player.y-d)<.5);
    const other=homes.find(o=>Math.abs(o.x-(c+3.2))<.01);
    assert.ok(other);
    walkTo(map,s,ladderPoint(other,true));
    finish(s);
    assert.ok(!s.deck);
  }
});
test('residents stay on their own level and cliffs block travel',()=>{
  const s=newGame(map);
  assert.ok(!canStand(map,s,94,3));
  assert.ok(!canStand(map,s,94,126));
  for(let i=0;i<180;i++){
    routines(map,s,.05);
    for(const o of map.residents)assert.ok(canStand(map,{...s,deck:o.deck},o.x,o.y),o.uid+' at '+o.x+','+o.y);
  }
});
test('the shore has talkative boatmen and the inland gate is reachable but closed',()=>{
  const s=newGame(map);
  for(const person of map.residents.filter(o=>o.id==='boatman')){
    walkTo(map,s,person,person);finish(s);
    assert.equal(closest(map,s)?.id,'boatman');
    assert.equal(interact(s,person)?.title,person.name);
  }
  const gate=map.objects.find(o=>o.id==='gate');
  assert.equal(walkTo(map,s,gate,gate),undefined);finish(s);
  assert.equal(interact(s,gate)?.title,'The rootbound passage');
  assert.ok(!canStand(map,s,gate.x,gate.y-.5));
});
test('Crescent Bay has a larger jungle, distinct residents and small canopy wildlife',()=>{
  assert.ok(map.width*map.height>124*84*2);
  assert.ok(!map.forest(map.spawn.x,map.spawn.y));
  assert.ok(map.forest(90,48));
  assert.ok(!map.objects.some(o=>o.id==='cow'));
  assert.ok(map.objects.filter(o=>o.id==='canoe').length>=3);
  assert.ok(map.objects.filter(o=>o.id==='banyan'&&o.monkey).length>=6);
  const people=map.residents;
  assert.equal(new Set(people.map(o=>o.variant)).size,people.length);
  assert.deepEqual(makeMap(crescent).residents.map(o=>o.variant),people.map(o=>o.variant));
});

test('keyboard walking triggers ladders without immediately reversing, and old saves retain gear',()=>{
  const home=homes[0],s=newGame(map);
  Object.assign(s.player,{x:home.x,y:home.y+2});
  for(let i=0;i<100&&!s.deck;i++)advance(map,s,0,-1,.04);
  assert.equal(s.deck,home);
  for(let i=0;i<8;i++)advance(map,s,0,-1,.04);
  assert.equal(s.deck,home);
  const original=JSON.parse(packSave(s));delete original.layout;
  original.inventory={axe:1,book:1};
  original.proofs={p1:{text:'test'}};
  const migrated=loadGame(JSON.stringify(original),map);
  assert.equal(migrated.inventory.axe,1);
  assert.equal(migrated.player.x,map.spawn.x);
  assert.equal(migrated.player.y,map.spawn.y);
  assert.ok(!migrated.deck);
});
