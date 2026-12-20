import test from 'node:test';
import assert from 'node:assert/strict';
import {greyhaven} from '../src/content/places/greyhaven.js';
import {types} from '../src/content/entities.js';
import {nodes,proficiency,available} from '../src/content/proficiencies.js';
import {makeMap} from '../src/game/terrain.js';
import {newGame,loadGame,packSave,saveKey} from '../src/game/state.js';
import {closest,canStand,withinReach} from '../src/game/navigation.js';
import {walkTo,advance,interact,verb} from '../src/game/play.js';
import {canCraftRaft,craftRaft} from '../src/game/inventory.js';
import {submitDraft} from '../src/game/spells.js';
import {sprites} from '../src/art/sprites.js';
import {reflection} from '../src/art/water.js';

const map=makeMap(greyhaven);
const objects=id=>map.objects.filter(o=>o.id===id);
const first=id=>objects(id)[0];

function walk(s,point,object=null) {
  let answer=walkTo(map,s,point,object);
  for(let step=0;step<600 && s.route.length;step++)answer=advance(map,s,0,0,.033);
  assert.equal(s.route.length,0,'Path did not finish');
  if(object)assert.ok(withinReach(s.player,object),object.uid+' is out of reach');
  else assert.ok(Math.hypot(point.x-s.player.x,point.y-s.player.y)<.6);
  return answer;
}
const use=(s,o)=>walk(s,o,o);
function start() {
  const s=newGame(map);
  use(s,first('chest'));
  use(s,first('elder'));
  return s;
}

test('every entity has consistent flags and every world object has art',()=>{
  const flags=Object.keys(types.player).filter(k=>typeof types.player[k]==='boolean');
  const active=new Set(['player',...map.objects.map(o=>o.id)]);
  for(const t of Object.values(types)){
    for(const key of flags)assert.equal(typeof t[key],'boolean',t.id+' '+key);
    if(t.gatherable)assert.ok(types[t.yields].portable);
    if(!t.portable)assert.ok(active.has(t.id),t.id+' is unused');
  }
  assert.deepEqual(new Set(Object.keys(sprites)),active);
  assert.ok(types.raft.buoyant);
});

test('one chest, four tents, livestock and a repeatable, dry starting world',()=>{
  assert.equal(objects('chest').length,1);
  assert.equal(objects('tent').length+objects('lodge').length,4);
  for(const id of ['well','barley','cow','hen','grave'])assert.ok(first(id));
  assert.deepEqual(map.objects,makeMap(greyhaven).objects);
  assert.equal(new Set(map.objects.map(o=>o.uid)).size,map.objects.length);
  for(const o of map.objects)assert.ok(!map.water(o.x,o.y),o.uid);
  const s=newGame(map);
  assert.ok(canStand(map,s,s.player.x,s.player.y));
  assert.equal(closest(map,s),first('chest'));
  assert.deepEqual(s.inventory,{axe:1});
});

test('each interaction target can be reached on foot from the starting point',()=>{
  for(const o of map.objects) {
    if(['fence','snag','rock'].includes(o.id))continue;
    const s=newGame(map);
    assert.ok(use(s,o),o.uid);
    assert.ok(canStand(map,s,s.player.x,s.player.y));
  }
});

test('the player needs the book and a subsequent conversation with Orin',async()=>{
  const s=newGame(map);
  assert.equal(interact(s,first('elder')),undefined);
  assert.match(use(s,first('elder')).text,/chest/);
  assert.equal(s.initiated,false);
  use(s,first('chest'));use(s,first('chest'));
  assert.equal(s.inventory.book,1);
  assert.equal((await submitDraft(s,'a','','')).accepted,false);
  use(s,first('farmer'));
  assert.equal(s.initiated,false);
  assert.ok(nodes.every(n=>!available(s,n)));
  use(s,first('elder'));
  assert.equal(s.initiated,true);
  assert.equal(proficiency(s),0);
  assert.deepEqual(nodes.filter(n=>available(s,n)),[nodes[0]]);
});

test('unnamed vertices form a fork and join, with no repeat credit or bypass',async()=>{
  const s=start();
  assert.ok(nodes.every(n=>!n.name));
  assert.equal((await submitDraft(s,'d','','')).accepted,false);
  assert.equal((await submitDraft(s,'invalid','','')).accepted,false);
  assert.ok((await submitDraft(s,'a','','')).accepted);
  await submitDraft(s,'a','revised','example');
  assert.equal(s.proofs.a.statement,'revised');
  assert.equal(proficiency(s),25);
  await submitDraft(s,'c','','');
  assert.equal(proficiency(s),50);
  assert.equal((await submitDraft(s,'d','','')).accepted,false);
  await submitDraft(s,'b','','');
  assert.equal(proficiency(s),75);
  await submitDraft(s,'d','','');
  assert.equal(proficiency(s),100);
  use(s,first('elder'));
  assert.equal(proficiency(s),100);
});

test('an unsuccessful check leaves the draft and previously accepted page intact',async()=>{
  const s=start();
  await submitDraft(s,'a','first','kept');
  const draft=s.drafts.a={statement:'edit',proof:'again'};
  const result=await submitDraft(s,'a','edit','again',async input=>{
    assert.deepEqual(input,{id:'a',...draft});
    return {accepted:false,message:'Try again.'};
  });
  assert.equal(result.accepted,false);
  assert.equal(s.drafts.a,draft);
  assert.equal(s.proofs.a.proof,'kept');
  assert.equal(proficiency(s),25);
});

test('barley feeds each animal once and collected resources cannot be duplicated',()=>{
  const s=newGame(map), hen=first('hen');
  for(const o of objects('barley').slice(0,2)){
    use(s,o);assert.equal(interact(s,o),undefined);
  }
  assert.equal(s.inventory.grain,2);
  assert.equal(verb(hen,s),'Feed');
  use(s,hen);use(s,hen);
  assert.equal(s.inventory.grain,1);
  use(s,first('cow'));
  assert.equal(s.inventory.grain,0);
  assert.equal(s.fed.size,2);
});

test('a complete voyage earns and spends the recipe, then sails only in the shallows',async()=>{
  const s=newGame(map);
  const shallows={x:39,y:29.5},ocean={x:44,y:29.5};
  assert.match(walkTo(map,s,shallows),/raft/);
  for(const o of [first('oak'),first('birch'),first('bush'),first('reeds')])use(s,o);
  assert.equal(s.inventory.wood,4);
  assert.equal(s.inventory.fibre,2);
  assert.equal(craftRaft(s),false);
  use(s,first('chest'));use(s,first('elder'));
  for(const node of nodes){
    assert.equal(craftRaft(s),false);
    await submitDraft(s,node.id,'','');
  }
  assert.ok(canCraftRaft(s));
  assert.ok(craftRaft(s));
  assert.equal(s.inventory.wood+s.inventory.fibre,0);
  assert.equal(craftRaft(s),false);
  walk(s,shallows);
  assert.ok(map.water(s.player.x,s.player.y));
  assert.match(walkTo(map,s,ocean),/fog/);
  assert.equal(canStand(map,s,ocean.x,ocean.y),false);
  const restored=loadGame(packSave(s),map);
  assert.equal(restored.player.x,s.player.x);
  walk(restored,map.spawn);
});

test('proficiency alone does not provide building materials',async()=>{
  const s=start();
  for(const n of nodes)await submitDraft(s,n.id,'','');
  assert.equal(craftRaft(s),false);
});

test('saving keeps book, position, fed animals, proofs and drafts, excluding queued actions',async()=>{
  const s=start();
  use(s,first('barley'));use(s,first('hen'));
  await submitDraft(s,'a','one','two');
  s.drafts.b={statement:'draft',proof:'<em>plain text</em>'};
  walkTo(map,s,first('grave'),first('grave'));
  assert.ok(s.route.length);
  const saved=packSave(s),copy=loadGame(saved,map);
  assert.equal(packSave(copy),saved);
  assert.equal(copy.target,null);
  assert.deepEqual(copy.route,[]);
  assert.equal(proficiency(copy),25);
  assert.equal(copy.drafts.b.proof,'<em>plain text</em>');
  assert.ok(copy.removed.has(first('barley').uid) && copy.fed.has(first('hen').uid));
  assert.match(saveKey(map),/greyhaven/);
  assert.throws(()=>loadGame('{"version":1}',map));
});

test('movement is faster, running still helps and manual input interrupts a path',()=>{
  const s=newGame(map),x=s.player.x;
  walkTo(map,s,first('elder'),first('elder'));
  advance(map,s,1,0,.05);
  assert.equal(s.route.length,0);
  assert.equal(s.target,null);
  assert.ok(s.player.x-x>.31);
  advance(map,s,1,0,.05,true);
  assert.ok(s.player.x-x>.76);
});

test('surface light drifts continuously and stays anchored to world coordinates',()=>{
  const a=Array.from({length:1000},(_,i)=>reflection(i%50,Math.floor(i/50),2));
  assert.ok(a.some(v=>v>.2));
  assert.ok(a.filter(v=>!v).length>500);
  const i=a.findIndex(v=>v>.2), x=i%50, y=Math.floor(i/50);
  assert.equal(a[i],reflection(x,y,2));
  assert.ok(Math.abs(a[i]-reflection(x,y,2.05))<.12);
  assert.notEqual(a[i],reflection(x,y,6));
});
