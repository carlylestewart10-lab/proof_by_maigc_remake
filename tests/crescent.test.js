import test from 'node:test';
import assert from 'node:assert/strict';
import {crescent} from '../src/content/places/crescent.js';
import {makeMap} from '../src/game/terrain.js';
import {newGame,packSave,loadGame} from '../src/game/state.js';
import {canStand,closest} from '../src/game/navigation.js';
import {walkTo,interact,advance} from '../src/game/play.js';
import {routines} from '../src/game/routines.js';

const map=makeMap(crescent);
const homes=map.objects.filter(o=>o.id==='treehouse');
function finish(s){
  for(let i=0;i<1600 && (s.route.length||s.climb);i++)advance(map,s,0,0,.04);
}
test('all ladders connect the pasture to walkable, bounded, persistent decks',()=>{
  assert.equal(homes.length,9);
  for(const home of homes){
    let s=newGame(map);
    assert.equal(walkTo(map,s,home,home),undefined);
    finish(s);
    assert.equal(s.deck?.uid,home.uid);
    const dest={x:home.x+3,y:home.y-6};
    walkTo(map,s,dest,home);
    finish(s);
    assert.equal(s.player.x,dest.x);
    for(let i=0;i<20;i++)advance(map,s,1,0,.04);
    assert.ok(s.player.x<=home.x+3.6);
    s=loadGame(packSave(s),map);
    assert.equal(s.deck,home);
    interact(s,closest(map,s));
    finish(s);
    assert.ok(!s.deck && !s.climb);
    assert.ok(canStand(map,s,s.player.x,s.player.y));
    walkTo(map,s,map.spawn);
    finish(s);
    assert.ok(Math.hypot(s.player.x-62,s.player.y-41)<.5,home.uid);
  }
});
test('residents stay on their own level and cliffs block travel',()=>{
  const s=newGame(map);
  assert.ok(!canStand(map,s,62,3));
  assert.ok(!canStand(map,s,62,58));
  assert.equal(map.residents.filter(o=>o.deck).length,homes.length);
  for(let i=0;i<180;i++){
    routines(map,s,.05);
    for(const o of map.residents)assert.ok(canStand(map,{...s,deck:o.deck},o.x,o.y),o.uid);
  }
});

test('Crescent Bay has individual residents, six occupied banyans and no cows',()=>{
  assert.ok(!map.objects.some(o=>o.id==='cow'));
  const people=map.residents.filter(o=>o.id==='islander');
  assert.equal(people.length,34);
  assert.equal(new Set(people.map(o=>o.variant)).size,people.length);
  assert.equal(map.objects.filter(o=>o.id==='banyan' && o.monkey).length,6);
  const original=people.map(o=>o.variant);
  routines(map,newGame(map),.05);
  assert.deepEqual(people.map(o=>o.variant),original);
  assert.deepEqual(makeMap(crescent).residents.map(o=>o.variant),original);
});
