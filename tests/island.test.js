import test from 'node:test';
import assert from 'node:assert/strict';
import {makeIsland,sites,spawn,bridges,river} from '../src/content/island.js';
import {types,items} from '../src/content/entities.js';
import {fields,proficiency} from '../src/content/proficiencies.js';
import {newGame,advance,interact,walkTo,loadGame,packSave,canMake,craft,eat} from '../src/game/play.js';
import {closest,canStand,withinReach,routeTo} from '../src/game/navigation.js';
import {submitDraft} from '../src/game/spells.js';

const island=makeIsland();
const objects=id=>island.objects.filter(o=>o.id===id);
function walk(s,p,o=null) {
  let message=walkTo(island,s,p,o);
  for(let k=0;k<4000 && s.route.length;k++)message=advance(island,s,0,0,.033);
  assert.equal(s.route.length,0,'Movement should finish');
  if(o)assert.ok(withinReach(s.player,o),'Unreachable '+o.uid+' '+message);
  else assert.ok(Math.hypot(s.player.x-p.x,s.player.y-p.y)<.6,'Did not arrive '+p.x+' '+p.y);
  return message;
}

test('the catalogue provides the same boolean flags for every kind',()=>{
  for(const t of Object.values(types))for(const k of Object.keys(types.mage)){
    if(typeof types.mage[k]==='boolean')assert.equal(typeof t[k],'boolean',t.id+' '+k);
  }
  for(const item of Object.keys(items))assert.ok(types[item].portable,item);
  for(const t of Object.values(types))if(t.gatherable)assert.ok(types[t.yieldId].portable);
  assert.equal(types.raft.buoyant,true);
  assert.equal(types.hen.mineable,false);
});

test('the starting point is clear, all IDs are stable and no entities spawn in water',()=>{
  const ids=island.objects.map(o=>o.uid);
  assert.equal(new Set(ids).size,ids.length);
  assert.deepEqual(makeIsland().objects.map(o=>o.uid),ids);
  for(const o of island.objects)assert.ok(!island.water(o.x,o.y),o.uid);
  const s=newGame();
  assert.ok(canStand(island,s,spawn.x,spawn.y));
  assert.equal(closest(island,s).id,'sign');
  assert.equal(canStand(island,s,76.5,70),false);
  for(const y of bridges)assert.equal(canStand(island,s,river(y),y),true);
  assert.equal(canStand(island,s,river(81),81),false);
});

test('all named mainland stops are reachable on foot and travel never lights a stone',()=>{
  for(const site of sites.filter(n=>!n.needsRaft)) {
    const s=newGame();
    const goal=site.kind==='beacon'?{x:site.x,y:site.y+1.5}:site.landing??site;
    walk(s,goal);
    if(site.kind==='beacon')assert.equal(closest(island,s).id,'beacon');
    assert.equal(s.beacons,0);
  }
});

test('small steps cannot walk through the river bank and manual movement cancels travel',()=>{
  const s=newGame();
  walkTo(island,s,sites[3]);
  assert.ok(s.route.length);
  advance(island,s,1,0,.02);
  assert.equal(s.route.length,0);
  const x=river(81);
  Object.assign(s.player,{x:x-4,y:81});
  for(let i=0;i<35;i++)advance(island,s,1,0,.05,true);
  assert.ok(s.player.x<x);
  assert.equal(island.water(s.player.x,s.player.y),false);
});

test('a tree and a bush can be harvested only once, and rafting consumes exact resources',()=>{
  const s=newGame();
  assert.equal(craft(s,'raft'),false);
  for(const o of [objects('oak')[2],objects('lime')[1],objects('bush')[0],objects('reeds')[0]]){
    walk(s,o,o);
    assert.ok(s.removed.has(o.uid));
    assert.equal(interact(s,o),undefined);
  }
  assert.equal(s.inventory.wood,4);assert.equal(s.inventory.fibre,2);
  assert.equal(canMake(s,'raft'),true);
  assert.ok(craft(s,'raft'));
  assert.equal(s.inventory.wood,0);assert.equal(s.inventory.fibre,0);
  assert.ok(canStand(island,s,river(81),81));
  assert.equal(craft(s,'raft'),false);
});

test('an island crossing needs a raft and completing the three waystones survives a reload',()=>{
  let s=newGame();
  const off=objects('beacon').find(o=>o.x===157);
  assert.equal(routeTo(island,s,off,true),null);
  for(const o of objects('crate').slice(0,2))walk(s,o,o);
  assert.equal(craft(s,'raft'),true);
  for(const o of objects('beacon')){
    walk(s,o,o);
    interact(s,o);
    s=loadGame(packSave(s),island);
  }
  assert.equal(s.beacons,3);
  assert.equal(s.inventory.raft,1);
  assert.ok(s.changed.has(off.uid));
});

test('all eleven hidden chests can be opened and cannot be farmed by reloading',()=>{
  let s=newGame();
  s.inventory.raft=1;
  for(const o of objects('chest')){
    walk(s,o,o);
    s=loadGame(packSave(s),island);
    interact(s,o);
  }
  assert.equal(s.inventory.star,11);
});

test('feeding a hen, eating berries and gathering stone use the inventory',()=>{
  const s=newGame();
  for(const id of ['pumpkin','hen','boulder']){
    const o=objects(id)[0];walk(s,o,o);
  }
  assert.equal(s.inventory.star,1);
  assert.equal(s.inventory.pumpkin,0);
  assert.equal(s.inventory.stone,2);
  eat(s);
  assert.equal(s.boost,12);assert.equal(s.inventory.berries,2);
});

test('proof drafts and learned spells stay separate from the percentage override',async()=>{
  const field=fields[0], id=field.nodes[0].id;
  const s=newGame();
  assert.equal(proficiency(field,s.proofs),100);
  assert.equal(proficiency(field,s.proofs,false),0);
  const accepted=await submitDraft(s,id,'','');
  assert.equal(accepted.accepted,true);
  assert.equal(proficiency(field,s.proofs,false),10);
  s.drafts[id]={statement:'A',proof:'try again'};
  const refused=await submitDraft(s,id,'A','try again',async()=>({accepted:false,message:'Example'}));
  assert.equal(refused.accepted,false);
  const copy=loadGame(packSave(s),island);
  assert.equal(copy.drafts[id].proof,'try again');
  assert.equal(copy.proofs[id].proof,'');
  await submitDraft(copy,id,'A','try again');
  assert.equal(copy.proofs[id].proof,'try again');
  assert.ok(!copy.drafts[id]);
});
