import test from 'node:test';
import assert from 'node:assert/strict';
import {greyhaven} from '../src/content/places/greyhaven.js';
import {types} from '../src/content/entities.js';
import {nodes,proficiency,available} from '../src/content/proficiencies.js';
import {makeMap} from '../src/game/terrain.js';
import {newGame,loadGame,packSave,saveKey} from '../src/game/state.js';
import {canStand,closest,withinReach} from '../src/game/navigation.js';
import {walkTo,advance,interact,verb} from '../src/game/play.js';
import {routines} from '../src/game/routines.js';
import {canSail,craftRaft} from '../src/game/inventory.js';
import {canHelp,hasMarker,helped} from '../src/game/tasks.js';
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

  use(s,first('elder')).next();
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

test('village, clearing and forest have stable land placements',()=>{
  assert.equal(objects('tent').length+objects('lodge').length,8);
  assert.equal(map.residents.length,13);
  assert.deepEqual(map.objects,makeMap(greyhaven).objects);
  assert.equal(new Set(map.objects.map(o=>o.uid)).size,map.objects.length);
  for(const o of map.objects){
    assert.ok(!map.water(o.x,o.y),o.uid);
    if(types[o.id].choppable)assert.ok(o.x<32 && o.y<19);
  }
  assert.equal(first('fire').x,map.clearing.x);
  assert.equal(first('fire').y,map.clearing.y);
});

test('residents follow clear routes and wait when selected',()=>{
  const m=makeMap(greyhaven),s=newGame(m),seen=new Set();
  for(let i=0;i<300;i++){
    routines(m,s,.05);
    for(const o of m.residents){
      assert.ok(canStand(m,s,o.x,o.y),o.uid);
      if(o.moving)seen.add(o.uid);
    }
  }
  assert.equal(seen.size,m.residents.length);
  s.target=m.residents[1];
  const x=s.target.x;
  routines(m,s,1);
  assert.equal(s.target.x,x);
});

test('each interaction target can be reached on foot from the starting point',()=>{
  for(const o of map.objects) {
    if(types[o.id].scenery || ['fence','rock'].includes(o.id))continue;
    const s=newGame(map);
    assert.ok(use(s,o),o.uid);
    assert.ok(canStand(map,s,s.player.x,s.player.y));
  }
});

test('solid scenery never competes with a nearby villager',()=>{
  const s=newGame(map);
  for(const id of ['tent','lodge','well']){
    const o=first(id);
    assert.ok(types[id].scenery && types[id].solid);
    assert.ok(!canStand(map,s,o.x,o.y));
    Object.assign(s.player,{x:o.x,y:o.y+.4});
    assert.ok(withinReach(s.player,o));
    assert.equal(interact(s,o),undefined);
    walkTo(map,s,o,o);
    assert.equal(s.target,null);
    const neighbour={...first('weaver'),x:o.x,y:o.y+1.5};
    assert.equal(closest({near:()=>[o,neighbour]},s),neighbour);
  }
});

test('the opening diamond moves from Georg to Bram when the primer is received',()=>{
  const s=newGame(map);
  const marked=state=>map.residents.filter(o=>hasMarker(state,o.id)).map(o=>o.id);
  assert.deepEqual(marked(s),['elder']);
  assert.ok(!canHelp(s,'elder'));
  const greeting=use(s,first('elder'));
  assert.deepEqual(marked(loadGame(packSave(s),map)),['elder']);
  greeting.next();
  const resumed=loadGame(packSave(s),map);
  assert.deepEqual(marked(resumed),['woodcutter']);
  assert.ok(!use(resumed,first('elder')).next);
});

test('only Georg gives the book and only Bram lends the axe after proof one',async()=>{
  const s=newGame(map);
  assert.deepEqual(s.inventory,{});
  use(s,first('woodcutter'));
  assert.ok(!s.inventory.axe);
  assert.equal((await submitDraft(s,'p1','','')).accepted,false);
  const tree=first('oak');
  assert.match(use(s,tree),/axe/);
  assert.ok(!s.removed.has(tree.uid));
  use(s,first('elder')).next();
  assert.equal(proficiency(s),0);
  assert.equal(nodes.length,20);
  assert.equal((await submitDraft(s,'p1','','')).accepted,false);
  assert.ok(nodes.every(n=>!available(s,n)));
  assert.ok(!use(s,first('farmer')).next);
  assert.ok(use(s,first('woodcutter')).accept());
  assert.deepEqual(nodes.filter(n=>available(s,n)),[nodes[0]]);
  await submitDraft(s,'p1','','');
  await submitDraft(s,'p1','updated','');
  assert.equal(proficiency(s),5);
  assert.ok(!s.inventory.axe);
  use(s,first('woodcutter'));
  assert.equal(s.inventory.axe,1);
  use(s,tree);
  assert.equal(s.inventory.wood,2);
  assert.equal(interact(s,tree),undefined);
});

test('an unsuccessful check leaves the draft and previously accepted page intact',async()=>{
  const s=start();
  use(s,first('woodcutter'));
  await submitDraft(s,'p1','first','kept');
  const draft=s.drafts.p1={statement:'edit',proof:'again'};
  const result=await submitDraft(s,'p1','edit','again',async input=>{
    assert.deepEqual(input,{id:'p1',...draft});
    return {accepted:false,message:'Try again.'};
  });
  assert.equal(result.accepted,false);
  assert.equal(s.drafts.p1,draft);
  assert.equal(s.proofs.p1.proof,'kept');
  assert.equal(proficiency(s),5);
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

async function apprentice(){
  const s=start();
  use(s,first('woodcutter')).accept();
  await submitDraft(s,'p1','','');
  use(s,first('woodcutter'));
  return s;
}
function accept(s,id){
  const offer=use(s,first(id)).next();
  assert.ok(offer?.accept(),id);
  return offer;
}

test('any villager order prompts exactly the same next page and stops credit at 25%',async()=>{
  const order=['farmer','fisher','elder','weaver','cook','herder'];
  for(const route of [order,[...order].reverse()]){
    let s=await apprentice();
    for(const [i,id] of route.entries()){
      const page='p'+(2+i);
      assert.equal((await submitDraft(s,page,'','')).accepted,false);
      assert.ok(canHelp(s,id));
      const offer=accept(s,id);
      assert.deepEqual(nodes.filter(n=>available(s,n)&&!s.proofs[n.id]).map(n=>n.id),[page]);
      assert.equal((await submitDraft(s,'p'+(3+i),'','')).accepted,false);
      const result=await submitDraft(s,page,'A','B',async input=>{
        assert.deepEqual(input,{id:page,statement:'A',proof:'B'});
        return {accepted:true};
      });
      assert.equal(result.dialog.title,types[id].name);
      assert.equal(proficiency(s),Math.min(25,10+5*i));
      assert.ok(helped(s,id));
      assert.equal(offer.accept(),false);
      assert.equal(s.task,null);
      s=loadGame(packSave(s),map);
      assert.ok(!canHelp(s,id));
      assert.ok(!use(s,first(id)).next);
      assert.equal(s.proofs[page].villager,id);
    }
    assert.equal(proficiency(s),25);
    assert.equal(Object.keys(s.proofs).length,7);
    assert.ok(!nodes.some(n=>available(s,n)&&!s.proofs[n.id]));
  }
});

test('declining and switching keep the same page, draft and completed tasks',async()=>{
  let s=await apprentice();
  use(s,first('farmer'));
  assert.equal(s.task,null);
  accept(s,'farmer');
  s.drafts.p2={statement:'A',proof:'pending'};
  const fail=await submitDraft(s,'p2','','',async()=>({accepted:false}));
  assert.equal(fail.accepted,false);
  assert.ok(!helped(s,'farmer'));
  s=loadGame(packSave(s),map);
  assert.equal(s.task,'farmer');
  accept(s,'fisher');
  await submitDraft(s,'p1','revision','');
  assert.equal(s.task,'fisher');
  assert.equal(s.proofs.p1.villager,'woodcutter');
  assert.equal(s.drafts.p2.proof,'pending');
  await submitDraft(s,'p2','A','pending');
  assert.ok(!s.drafts.p2);
  assert.ok(helped(s,'fisher'));
  assert.ok(canHelp(s,'farmer'));
  const gap=objects('fence').find(o=>o.repair==='farmer');
  assert.match(use(s,gap),/gap/);
  accept(s,'farmer');
  await submitDraft(s,'p3','','');
  assert.match(use(s,gap),/hold firm/);
});

test('an outstanding check cannot award the wrong task after switching',async()=>{
  const s=await apprentice();
  accept(s,'cook');
  const pending=submitDraft(s,'p2','','',async()=>({accepted:true}));
  accept(s,'weaver');
  assert.equal((await pending).accepted,false);
  assert.equal(s.task,'weaver');
  assert.equal(proficiency(s),5);
});

test('earlier v3 saves retain proofs, gear and unclaimed villagers',async()=>{
  const old={version:3,player:map.spawn,inventory:{axe:1,book:1},removed:[],fed:[],
    started:true,building:true,proofs:{p1:{id:'p1'},p2:{id:'p2'}},drafts:{p3:{proof:'unfinished'}}};
  const s=loadGame(JSON.stringify(old),map);
  assert.equal(proficiency(s),10);
  assert.equal(s.inventory.axe,1);
  assert.equal(s.task,null);
  assert.ok(helped(s,'woodcutter'));
  accept(s,'elder');
  assert.ok(available(s,nodes[2]));
  assert.equal(s.drafts.p3.proof,'unfinished');
});

test('craft at 20%, depart at 25%, neither action opens a new theorem',async()=>{
  let s=await apprentice();
  const ocean={x:58,y:24};
  for(const o of [...objects('pine').slice(0,2),...objects('bush').slice(0,2)])use(s,o);
  for(const [i,id] of ['cook','herder','elder'].entries()){
    assert.equal(craftRaft(s),false);
    accept(s,id);
    await submitDraft(s,'p'+(i+2),'','');
  }
  assert.equal(proficiency(s),20);
  assert.ok(craftRaft(s));
  assert.equal(craftRaft(s),false);
  assert.equal(s.inventory.wood+s.inventory.fibre,0);
  assert.match(walkTo(map,s,ocean).text,/villager/);
  assert.ok(!canSail(s));
  assert.equal((await submitDraft(s,'p5','','')).accepted,false);
  accept(s,'weaver');
  await submitDraft(s,'p5','','');
  assert.ok(canSail(s));
  walkTo(map,s,ocean);
  for(let i=0;i<500 && s.route.length;i++)advance(map,s,0,0,.05);
  assert.ok(s.departed);
  assert.ok(map.water(s.player.x,s.player.y));
  s=loadGame(packSave(s),map);
  assert.ok(s.departed);
  walk(s,map.spawn);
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
