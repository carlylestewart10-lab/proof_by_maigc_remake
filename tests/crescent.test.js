import test from 'node:test';
import assert from 'node:assert/strict';
import {types} from '../src/content/entities.js';
import {crescent} from '../src/content/places/crescent.js';
import {makeMap} from '../src/game/terrain.js';
import {newGame,packSave,loadGame} from '../src/game/state.js';
import {canStand,closest,withinReach} from '../src/game/navigation.js';
import {walkTo,interact,advance,verb} from '../src/game/play.js';
import {ladderPoint,onDeck} from '../src/game/platforms.js';
import {routines} from '../src/game/routines.js';
import {itemDescription} from '../src/game/inventory.js';
import {canSail} from '../src/game/journey.js';
import {greyhaven} from '../src/content/places/greyhaven.js';

const map=makeMap(crescent);
const homes=map.objects.filter(o=>o.id==='treehouse');
function finish(s){
  for(let i=0;i<3000 && (s.route.length);i++)advance(map,s,0,0,.04);
}
function hold(s,dy,until){
  for(let i=0;i<100&&!until();i++)advance(map,s,0,dy,.04);
  assert.ok(until());
}
test('every ladder is reachable but requires held movement; deck network persists',()=>{
  assert.ok(homes.length>9);
  for(const home of homes){
    let s=newGame(map);
    assert.equal(walkTo(map,s,ladderPoint(home,false)),undefined,home.uid);
    finish(s);
    assert.ok(!s.deck && !s.climb);
    assert.equal(interact(s,home),undefined);
    assert.notEqual(closest(map,s),home);
    hold(s,-1,()=>s.deck===home);
    s=loadGame(packSave(s),map);
    assert.equal(s.deck,home);
    walkTo(map,s,{x:home.x-2,y:home.y-5.5});
    finish(s);
    assert.ok(s.deck);
    walkTo(map,s,ladderPoint(home,true));
    finish(s);
    assert.equal(s.deck,home);
    assert.equal(interact(s,home),undefined);
    hold(s,1,()=>!s.deck&&!s.climb);
    assert.ok(canStand(map,s,s.player.x,s.player.y));
  }
});
test('a player can cross every bridge and descend at the other end',()=>{
  for(const bridge of map.objects.filter(o=>o.id==='bridge')){
    const [a,b,c,d]=bridge.span;
    const s=newGame(map);s.deck=bridge.deck;
    Object.assign(s.player,{x:a-.5,y:b-.7});
    assert.ok(canStand(map,s,s.player.x,s.player.y));
    assert.ok(onDeck(s.deck,c,d));
    assert.equal(walkTo(map,s,{x:c+3.2,y:d+.7}),undefined);
    finish(s);
    assert.ok(Math.hypot(s.player.x-c-3.2,s.player.y-d-.7)<.5);
    const other=homes.find(o=>Math.abs(o.x-(c+3.2))<.01);
    assert.ok(other);
    walkTo(map,s,ladderPoint(other,true));
    finish(s);
    hold(s,1,()=>!s.deck&&!s.climb);
    assert.ok(!s.deck);
  }
});
test('characters block the player at ground and deck height without blocking the other level',()=>{
  const s=newGame(map);
  const ground=map.residents.find(o=>o.id==='boatman');
  Object.assign(s.player,{x:ground.x-2,y:ground.y});
  assert.ok(canStand(map,s,s.player.x,s.player.y));
  for(let i=0;i<30;i++)advance(map,s,1,0,.04);
  assert.ok(s.player.x<ground.x-.3);
  assert.ok(!canStand(map,s,ground.x,ground.y));
  const raised=map.residents.find(o=>o.id==='islander'&&o.deck);
  s.deck=raised.deck;
  assert.ok(!canStand(map,s,raised.x,raised.y));
  assert.ok(canStand(map,{...s,deck:null},raised.x,raised.y)===
    canStand(map,{...s,deck:null},raised.x,raised.y,{characters:false}));
  s.deck=null;
  Object.assign(s.player,{x:ground.x,y:ground.y});
  const restored=loadGame(packSave(s),map);
  assert.ok(canStand(map,restored,restored.player.x,restored.player.y));
  assert.ok(Math.hypot(restored.player.x-ground.x,restored.player.y-ground.y)<2);
});
test('residents stay on their own level and cliffs block travel',()=>{
  const s=newGame(map);
  assert.ok(!canStand(map,s,94,3));
  assert.ok(!canStand(map,s,94,126));
  for(let i=0;i<180;i++){
    routines(map,s,.05);
    for(const o of map.residents)assert.ok(canStand(map,{...s,deck:o.deck},o.x,o.y,{characters:false}),o.uid+' at '+o.x+','+o.y);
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
  assert.ok(!map.objects.some(o=>o.id==='cow'));
  assert.ok(map.objects.filter(o=>o.id==='canoe').length>=3);
  assert.ok(map.objects.filter(o=>o.id==='banyan'&&o.monkey).length>=6);
  const people=map.residents;
  assert.equal(new Set(people.map(o=>o.variant)).size,people.length);
  assert.deepEqual(makeMap(crescent).residents.map(o=>o.variant),people.map(o=>o.variant));
});

test('dense jungle mixes several tree species and thickets, with exactly three snakes',()=>{
  const fauna=map.objects.filter(o=>o.id==='snake');
  assert.equal(fauna.length,3);
  assert.ok(fauna.every(o=>o.routine && types[o.id].scenery));
  for(const id of ['banyan','kapok','palm'])assert.ok(map.objects.filter(o=>o.id===id).length>50,id);
  const thickets=map.objects.filter(o=>o.id==='broadleaf');
  assert.ok(thickets.length>500);
  assert.ok(thickets.every(o=>map.path(o.x,o.y)>1.3));
  const plant=thickets[0];
  assert.ok(!canStand(map,newGame(map),plant.x,plant.y-.4));
  // The same shared routine animates the snakes, with no hostile interactions.
  const start=fauna.map(o=>[o.x,o.y]);
  for(let i=0;i<90;i++)routines(map,newGame(map),.05);
  assert.notDeepEqual(fauna.map(o=>[o.x,o.y]),start);
});
test('climbing pauses, reverses, and resumes at the same rung after loading',()=>{
  const home=homes[0];let s=newGame(map);
  Object.assign(s.player,{x:home.x,y:home.y+2});
  hold(s,-1,()=>s.climb===home);
  for(let i=0;i<8;i++)advance(map,s,0,-1,.04);
  assert.equal(s.climb,home);
  const y=s.player.y;
  for(let i=0;i<20;i++)advance(map,s,0,0,.04);
  assert.equal(s.player.y,y);
  assert.equal(s.player.moving,false);
  assert.equal(interact(s,home),undefined);
  assert.equal(closest(map,s),undefined);
  s=loadGame(packSave(s),map);
  assert.equal(s.climb,home);
  assert.equal(s.player.y,y);
  for(let i=0;i<4;i++)advance(map,s,0,1,.04);
  assert.ok(s.player.y>y && s.climb===home);
  hold(s,-1,()=>s.deck===home);
  for(let i=0;i<6;i++)advance(map,s,0,-1,.04);
  assert.equal(s.deck,home);
  walkTo(map,s,ladderPoint(home,true));finish(s);
  hold(s,1,()=>s.climb===home);
  hold(s,1,()=>!s.climb&&!s.deck);
  for(let i=0;i<8;i++)advance(map,s,0,1,.04);
  assert.ok(s.player.y>ladderPoint(home,false).y);
});

test('old saves retain gear and begin at the new shoreline',()=>{
  const original=JSON.parse(packSave(newGame(map)));delete original.layout;
  original.inventory={axe:1,book:1};
  original.proofs={p1:{text:'test'}};
  const migrated=loadGame(JSON.stringify(original),map);
  assert.equal(migrated.inventory.axe,1);
  assert.equal(migrated.player.x,map.spawn.x);
  assert.equal(migrated.player.y,map.spawn.y);
  assert.ok(!migrated.deck);
});


test('a carried raft launches, steers, saves at sea and beaches inside Crescent Bay',()=>{
  let s=newGame(map);
  const sea={x:94,y:120};
  assert.ok(map.water(sea.x,sea.y));
  assert.match(walkTo(map,s,sea),/raft/);
  assert.ok(!canStand(map,s,sea.x,sea.y));
  s.inventory={raft:1};
  assert.ok(canSail(s));
  // No biscuits, sea map or new sailing lesson is needed for local travel.
  assert.equal(walkTo(map,s,sea),undefined);
  finish(s);
  assert.ok(Math.hypot(s.player.x-sea.x,s.player.y-sea.y)<.5);
  assert.ok(map.water(s.player.x,s.player.y));
  s=loadGame(packSave(s),map);
  assert.ok(map.water(s.player.x,s.player.y));
  for(let i=0;i<150;i++){
    assert.equal(advance(map,s,0,1,.04),undefined);
  }
  assert.ok(s.player.y>sea.y && s.player.y<=map.height-1);
  assert.ok(!s.departed);
  assert.equal(walkTo(map,s,{x:94,y:map.height}), 'You cannot travel beyond this map.');
  assert.ok(!canStand(map,s,0,120) && !canStand(map,s,94,3));
  assert.equal(walkTo(map,s,map.spawn),undefined);
  finish(s);
  assert.ok(Math.hypot(s.player.x-map.spawn.x,s.player.y-map.spawn.y)<.5);
  assert.ok(!map.water(s.player.x,s.player.y));
  // Walking straight into the shallows also launches it.
  for(let i=0;i<50;i++)advance(map,s,0,1,.04);
  assert.ok(map.water(s.player.x,s.player.y));
});

test('leftover provisions disappear from existing destination saves but other gear remains',()=>{
  const s=newGame(map);
  s.inventory={biscuits:3,axe:1,raft:1,book:1,wood:8};
  const saved=packSave(s);
  assert.deepEqual(loadGame(saved,map).inventory,{axe:1,raft:1,book:1,wood:8});
  assert.equal(s.inventory.biscuits,3);
});

test('inventory descriptions use generic item information except for local quest guidance',()=>{
  for(const t of Object.values(types).filter(t=>t.portable)){
    assert.ok(itemDescription(map,t.id),t.id);
    assert.ok(!/Bram|Nell|Mara|Otto|Edric|Buttercup/i.test(itemDescription(map,t.id)),t.id);
  }
  assert.match(itemDescription(greyhaven,'raft'),/biscuits.*Edric/);
  assert.match(itemDescription(map,'raft'),/water.*launch/);
  assert.match(itemDescription(greyhaven,'wood'),/Bram/);
  assert.equal(itemDescription(map,'axe'),itemDescription(greyhaven,'axe'));
});

test('Crescent Bay trees require an axe; thickets and ferns yield fibre and stay harvested',()=>{
  let s=newGame(map);
  // Use the actual reachable foliage and both keyboard-style and pointer
  // interactions. Treehouses are protected by their scenery flag.
  for(const id of ['banyan','kapok','palm','broadleaf','fern']){
    const plant=map.objects.filter(o=>o.id===id).sort((a,b)=>
      Math.hypot(a.x-s.player.x,a.y-s.player.y)-Math.hypot(b.x-s.player.x,b.y-s.player.y))
      .find(o=>!withinReach(s.player,o)&&walkTo(map,s,o,o)===undefined);
    assert.ok(plant,id);
    finish(s);
    assert.ok(withinReach(s.player,plant),id);
    const t=types[id];
    if(t.choppable){
      // A click without the axe did not remove it or add timber.
      assert.ok(!s.removed.has(plant.uid));
      assert.equal(verb(plant,s),'Examine');
      assert.match(interact(s,plant),/axe/);
      const before=s.inventory.wood||0;
      s.inventory.axe=1;
      assert.equal(verb(plant,s),'Chop');
      assert.match(interact(s,plant),/\+2 timber/);
      assert.equal(s.inventory.wood,before+2);
      delete s.inventory.axe;
    }else{
      assert.equal(verb(plant,s),'Gather');
      assert.ok(s.inventory.fibre>0);
    }
    assert.ok(s.removed.has(plant.uid),id);
    assert.equal(interact(s,plant),undefined);
    s=loadGame(packSave(s),map);
    assert.ok(s.removed.has(plant.uid));
  }
  assert.equal(s.inventory.wood,6);
  assert.equal(s.inventory.fibre,2);
  assert.ok(types.treehouse.scenery&&!types.treehouse.choppable);
});


test('nearby villagers take priority over the newly harvestable plants',()=>{
  const s=newGame(map);
  s.inventory.axe=1;
  const plant={id:'fern',uid:'test-fern',x:s.player.x+.2,y:s.player.y};
  const npc={id:'boatman',uid:'test-boatman',x:s.player.x+1.4,y:s.player.y};
  assert.equal(closest({near:()=>[plant,npc]},s),npc);
  assert.equal(closest({near:()=>[npc,plant]},s),npc);
  assert.equal(closest({near:()=>[plant]},s),plant);
});
