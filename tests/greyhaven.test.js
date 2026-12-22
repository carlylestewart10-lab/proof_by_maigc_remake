import {cave} from '../src/content/places/cave.js';
import {lowerGrove} from "../src/content/places/grove.js";
import {solveLesson} from './lesson-proofs.js';
import {underhaven} from '../src/content/places/underhaven.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {crescent} from '../src/content/places/crescent.js';
import {greyhaven} from '../src/content/places/greyhaven.js';
import {types} from '../src/content/entities.js';
import {nodes,proficiency,available} from '../src/content/proficiencies.js';
import {makeMap} from '../src/game/terrain.js';
import {newGame,loadGame,packSave,saveKey} from '../src/game/state.js';
import {canStand,closest,withinReach} from '../src/game/navigation.js';
import {walkTo,advance,interact,verb} from '../src/game/play.js';
import {routines} from '../src/game/routines.js';
import {craftRaft} from '../src/game/inventory.js';
import {canHelp,canSail,helped,objective,lead} from '../src/game/journey.js';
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
  const active=new Set(['player',...[...map.objects,...makeMap(crescent).objects,...makeMap(lowerGrove).objects,...makeMap(underhaven).objects,...makeMap(cave).objects].map(o=>o.id)]);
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
      assert.ok(canStand(m,s,o.x,o.y,{characters:false}),o.uid);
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
  const marked=state=>objective(state).targets;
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
  assert.equal((await submitDraft(s,'p1',solveLesson('p1'))).accepted,false);
  const tree=first('oak');
  assert.match(use(s,tree),/axe/);
  assert.ok(!s.removed.has(tree.uid));
  use(s,first('elder')).next();
  assert.equal(proficiency(s),0);
  assert.equal(nodes.length,25);
  assert.equal((await submitDraft(s,'p1',solveLesson('p1'))).accepted,false);
  assert.ok(nodes.every(n=>!available(s,n)));
  assert.ok(!use(s,first('farmer')).next);
  assert.ok(use(s,first('woodcutter')).accept());
  assert.deepEqual(nodes.filter(n=>available(s,n)),[nodes[0]]);
  await submitDraft(s,'p1',solveLesson('p1'));
  await submitDraft(s,'p1',solveLesson('p1'));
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
  await submitDraft(s,'p1',solveLesson('p1'));
  const draft=s.drafts.p1={statement:'edit',proof:'again'};
  const result=await submitDraft(s,'p1',solveLesson('p1'),async input=>{
    assert.deepEqual(input.proof,solveLesson('p1'));
    return {accepted:false,message:'Try again.'};
  });
  assert.equal(result.accepted,false);
  assert.equal(s.drafts.p1,draft);
  assert.deepEqual(s.proofs.p1.proof,solveLesson('p1'));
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
  await submitDraft(s,'p1',solveLesson('p1'));
  use(s,first('woodcutter'));
  return s;
}
function accept(s,id) {
  const line=use(s,first(id));
  assert.equal(line.speaker,id);
  const offer=line.next();
  assert.equal(offer.speaker,id);
  assert.ok(offer.accept(),id);
  return offer;
}

async function finish(s,id) {
  const index=Object.keys(s.proofs).length,page=nodes[index].id;
  assert.ok(canHelp(s,id),id);
  assert.equal((await submitDraft(s,page,solveLesson(page))).accepted,false);
  const offer=accept(s,id);
  assert.deepEqual(nodes.filter(n=>available(s,n)&&!s.proofs[n.id]).map(n=>n.id),[page]);
  assert.equal((await submitDraft(s,nodes[index+1].id,[])).accepted,false);
  const result=await submitDraft(s,page,solveLesson(page));
  assert.ok(result.accepted);
  assert.equal(result.dialog.speaker,id);
  assert.match(result.dialog.note,/\+5%/);
  assert.equal(proficiency(s),(index+1)*5);
  assert.equal(s.proofs[page].villager,id);
  assert.ok(helped(s,id));
  assert.equal(offer.accept(),false);
  assert.equal(s.task,null);
  assert.ok(!canHelp(s,id));
  const bag={...s.inventory};
  await submitDraft(s,page,solveLesson(page));
  assert.deepEqual(s.inventory,bag);
  assert.equal(proficiency(s),(index+1)*5);
  return result.dialog;
}

async function raftReady() {
  const s=await apprentice();
  for(const o of [...objects('pine').slice(0,2),...objects('bush').slice(0,2)])use(s,o);
  await finish(s,'weaver');
  assert.ok(craftRaft(s));
  return s;
}

test('Nell trades only after wood, fibre and a successful proof, then the rope binds one raft',async()=>{
  const s=await apprentice();
  assert.match(lead(s),/Timber 0\/4/);
  assert.ok(!use(s,first('weaver')).next);
  use(s,first('pine'));
  assert.match(lead(s),/Timber 2\/4/);
  use(s,first('oak'));
  assert.match(lead(s),/Fibre 0\/2/);
  use(s,first('reeds'));
  assert.ok(!canHelp(s,'weaver'));
  use(s,first('bush'));
  assert.match(lead(s),/Nell/);
  assert.ok(!craftRaft(s));
  accept(s,'weaver');
  assert.match(lead(s),/Open the book/);
  const fail=await submitDraft(s,'p2',solveLesson('p2'),async()=>({accepted:false}));
  assert.ok(!fail.accepted);
  assert.equal(s.inventory.fibre,2);
  assert.ok(!s.inventory.rope);
  await submitDraft(s,'p2',solveLesson('p2'));
  assert.equal(s.inventory.fibre,0);
  assert.equal(s.inventory.rope,1);
  assert.match(lead(s),/Build/);
  assert.ok(!canHelp(s,'farmer'));
  assert.ok(craftRaft(s));
  assert.ok(!craftRaft(s));
  assert.equal(s.inventory.rope+s.inventory.wood,0);
  assert.equal(s.inventory.raft,1);
  assert.ok(!canSail(s));
});

test('both ingredient orders require all seven villagers and award 35% before departure',async()=>{
  const ocean={x:58,y:24};
  for(const order of [['farmer','herder'],['herder','farmer']]){
    let s=await raftReady();
    assert.deepEqual(objective(s).targets,['farmer','herder']);
    use(s,first('barley'));
    assert.ok(!use(s,first('cook')).next);
    for(const id of [...order,'cook','elder','fisher']){
      assert.ok(!canSail(s));
      assert.ok(!canStand(map,s,ocean.x,ocean.y));
      assert.equal(walkTo(map,s,ocean).text,lead(s));
      if(id!==order[0])assert.deepEqual(objective(s).targets,[id]);
      const answer=await finish(s,id);
      if(id==='farmer'){
        assert.equal(s.inventory.barleySack,1);
        use(s,first('hen'));
        assert.equal(s.inventory.grain,0);
        assert.equal(s.inventory.barleySack,1);
      }
      if(id==='herder')assert.equal(s.inventory.milk,1);
      if(id==='cook'){
        assert.equal(s.inventory.barleySack+s.inventory.milk,0);
        assert.equal(s.inventory.biscuits,1);
      }
      if(id==='elder')assert.equal(s.inventory.seaChart,1);
      if(id==='fisher')assert.match(answer.text,/Steer/);
      s=loadGame(packSave(s),map);
      assert.ok(!use(s,first(id)).next);
    }
    assert.equal(proficiency(s),35);
    assert.equal(Object.keys(s.proofs).length,7);
    assert.ok(!nodes.some(n=>available(s,n)&&!s.proofs[n.id]));
    assert.ok(canSail(s));
    for(const id of ['seaChart','biscuits','raft']){
      s.inventory[id]=0;
      assert.ok(!canSail(s));
      s.inventory[id]=1;
    }
    walkTo(map,s,ocean);
    let travel;
    for(let i=0;i<500 && s.route.length;i++)travel=advance(map,s,0,0,.05);
    assert.equal(travel.destination,'crescent');
    assert.ok(s.departed && map.water(s.player.x,s.player.y));
    s=loadGame(packSave(s),map);
    assert.match(lead(s),/Crescent Bay/);
    walk(s,map.spawn);
  }
});

test('switching ingredient tasks preserves the draft and cancels an outstanding check',async()=>{
  let s=await raftReady();
  use(s,first('farmer'));
  assert.equal(s.task,null);
  accept(s,'farmer');
  s.drafts.p3={statement:'A',proof:'pending'};
  s=loadGame(packSave(s),map);
  assert.equal(s.task,'farmer');
  const pending=submitDraft(s,'p3',solveLesson('p3'),async()=>({accepted:true}));
  accept(s,'herder');
  assert.equal((await pending).accepted,false);
  await submitDraft(s,'p1',solveLesson('p1'));
  assert.equal(s.task,'herder');
  assert.equal(s.proofs.p1.villager,'woodcutter');
  assert.equal(s.drafts.p3.proof,'pending');
  await submitDraft(s,'p3',solveLesson('p3'));
  assert.ok(!s.drafts.p3);
  assert.equal(s.inventory.milk,1);
  assert.ok(!s.inventory.barleySack);
  const gap=objects('fence').find(o=>o.repair==='farmer');
  assert.match(use(s,gap),/gap/);
  await finish(s,'farmer');
  assert.match(use(s,gap),/hold firm/);
});

test('old saves keep their gear, unassigned proofs and drafts, and can claim past favours once',async()=>{
  const old={version:3,player:map.spawn,inventory:{axe:1,book:1,raft:1},removed:[],fed:[],
    started:true,proofs:{p1:{id:'p1'},p2:{id:'p2'},p3:{id:'p3',villager:'fisher'},
    p4:{id:'p4',villager:'cook'},p5:{id:'p5',villager:'farmer'}},drafts:{p6:{proof:'unfinished'}}};
  const s=loadGame(JSON.stringify(old),map);
  assert.equal(proficiency(s),25);
  assert.ok(helped(s,'woodcutter'));
  assert.ok(!canSail(s));
  assert.deepEqual(objective(s).targets,['weaver']);
  assert.equal(s.drafts.p6.proof,'unfinished');
  await finish(s,'weaver');
  assert.equal(s.inventory.raft,1);
  use(s,first('farmer'));
  assert.equal(s.inventory.barleySack,1);
  await finish(s,'herder');
  use(s,first('cook'));
  assert.equal(s.inventory.biscuits,1);
  use(s,first('farmer'));
  assert.ok(!s.inventory.barleySack);
  await finish(s,'elder');
  assert.ok(!canSail(s));
  assert.match(use(s,first('fisher')).text,/Steer/);
  assert.ok(canSail(s));
  assert.equal(Object.keys(s.proofs).length,8);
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

test('hidden objects cannot block walking or the interaction prompt',()=>{
  const m=makeMap(greyhaven),s=newGame(m),o=m.objects.find(o=>o.id==='woodcutter');
  assert.ok(!canStand(m,s,o.x,o.y));
  Object.assign(s.player,{x:o.x,y:o.y});
  o.hidden=true;
  assert.ok(canStand(m,s,o.x,o.y));
  assert.notEqual(closest(m,s),o);
  o.hidden=false;
  assert.ok(!canStand(m,s,o.x,o.y));
});
