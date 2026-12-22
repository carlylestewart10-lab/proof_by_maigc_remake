import test from 'node:test';
import assert from 'node:assert/strict';
import {fixture} from './dom-fixture.js';
import {lessonActions} from './lesson-proofs.js';
import {greyhaven} from '../src/content/places/greyhaven.js';
import {crescent} from '../src/content/places/crescent.js';
import {underhaven} from '../src/content/places/underhaven.js';
import {cave,handover} from '../src/content/places/cave.js';
import {makeMap} from '../src/game/terrain.js';
import {newGame,loadGame,loadDestination,packSave,saveKey} from '../src/game/state.js';
import {walkTo,advance,stop} from '../src/game/play.js';
import {routines} from '../src/game/routines.js';
import {cross} from '../src/game/gravity.js';
import {craftRaft} from '../src/game/inventory.js';
import {updateEncounter} from '../src/game/encounter.js';
import {stageActors} from '../src/game/procession.js';
import {positionMonkey} from '../src/game/monkey.js';
import {objective} from '../src/game/journey.js';
import {bootsOn} from '../src/game/passage.js';
import {scenes} from '../src/content/passage.js';
import {stages,stageMaster,currentTrial} from '../src/game/master.js';
import {proficiency,nextPage} from '../src/content/proficiencies.js';
import {lessonFor} from '../src/content/lessons.js';
import {proofTree} from '../src/ui/tree.js';
import {verify} from '../src/verifier/kernel.js';
import {filmFor} from '../src/content/films.js';
import {timeline} from '../src/game/timeline.js';
import {skipDraft} from '../src/game/spells.js';

test('complete adventure from a fresh village save, through all 33 pages and the farewell',async t=>{
  const el=fixture(t);
  const maps=Object.fromEntries([greyhaven,crescent,underhaven,cave].map(p=>[p.id,makeMap(p)]));
  let map=maps.greyhaven;
  const s=newGame(map),storage=new Map(),parked=new Map(),completed=[],films=[];
  let reply,mode;
  const show=id=>{mode=id;for(const panel of ['tree','proof-info','scroll','speech'])el(panel).hidden=panel!==id;};
  const save=()=>storage.set(saveKey(map),packSave(s));
  const replace=next=>{for(const k of Object.keys(s))delete s[k];Object.assign(s,next);};
  const reload=()=>{save();replace(loadGame(storage.get(saveKey(map)),map));stageActors(map,s);positionMonkey(map,s);stageMaster(map,s);};
  const tree=proofTree(s,{show,save,sync(){},sound(){},dialog(message){reply=message;show('speech');}});
  const click=id=>{assert.ok(!el(id).hidden&&!el(id).disabled,id+' unavailable');el(id).onclick();};
  const goal=()=>el('proof').children.find(e=>e.className==='line goal');
  const line=n=>el('proof').children.find(e=>e['data-line']===n);
  const use=id=>walk(map.objects.find(o=>!o.hidden&&!s.removed.has(o.uid)&&(o.id===id||o.name===id)),true);
  function walk(point,object=false){
    assert.ok(point,'Missing destination');
    let result=walkTo(map,s,point,object?point:null);
    for(let i=0;s.route.length&&i<5000;i++)result=advance(map,s,0,0,.05)||result;
    assert.equal(s.route.length,0,'Path did not finish: '+(point.name||point.id||JSON.stringify(point)));
    assert.notEqual(result,'No clear path. Try another approach.',point.name||point.id);
    if(object)assert.ok(Math.hypot(s.player.x-point.x,s.player.y-point.y)<8,'Out of reach');
    return result;
  }
  function read(page){
    for(let i=0;i<100&&page?.next;i++)page=page.next();
    return page;
  }
  function film(page,id){
    assert.equal(page.film,id);
    let ended=0;
    const clip=filmFor(id,map,s),player=timeline(clip,()=>{},()=>{},()=>ended++);
    for(let time=0;time<=clip.duration+.2;time+=.05)player.tick(.05);
    assert.equal(ended,1);films.push(id);
    return page.after();
  }
  async function solve(id){
    const problem=lessonFor(id);
    if(!problem.trial)tree.active();
    else tree.select(problem);
    if(mode==='proof-info')click('begin-proof');
    assert.equal(mode,'scroll',id);
    assert.ok(el('skip-info-proof').hidden&&el('skip-scroll-proof').hidden);
    assert.equal((await skipDraft(s,id)).accepted,false);
    const expected=lessonActions(id);
    reply=undefined;
    for(const [index,a] of expected.entries()){
      const formula=goal()?.children[1]?.textContent;
      const refs=(a.refs||[]).map(n=>line(n)?.children[1]?.textContent);
      for(const n of a.refs||[])line(n).onclick();
      switch(a.type){
        case 'given':el('givens').children[a.index].onclick();break;
        case 'intro':
          goal().onclick();
          click(a.symbol==='¬'||!problem.hideNegationButton&&formula.startsWith('¬')?'not':formula.includes('∧')&&!formula.includes('→')?'and':'imp');
          break;
        case 'pair':case 'split':click('and');break;
        case 'cases':click('or');break;
        case 'choose':goal().onclick();click('or');el('choices').children[a.side].onclick();break;
        case 'either':click('or');el('choices').children[0].value=a.text;el('choices').children[1+a.side].onclick();break;
        case 'mp':case 'apply':
          if(a.type==='apply')goal().onclick();
          click(a.symbol==='¬'||!problem.hideNegationButton&&refs.some(f=>f.startsWith('¬'))?'not':'imp');
          break;
        case 'explode':goal().onclick();click('bottom');break;
        case 'match':click('match');break;
        default:throw Error('Missing UI action '+a.type);
      }
      if(index!==expected.length-1)assert.equal(s.drafts[id]?.actions.length,index+1,id+' '+a.type+' '+el('hint').textContent);
    }
    await new Promise(resolve=>setImmediate(resolve));
    assert.ok(s.proofs[id]?.proof,id+' '+el('hint').textContent);
    assert.equal(verify(problem,s.proofs[id].proof).accepted,true,id);
    completed.push(id);
    reload();
    return reply;
  }
  async function task(page){
    const offer=read(page);assert.ok(offer.accept(),offer.title);
    return solve(nextPage(s).id);
  }
  s.started=true;s.name='Ada';
  use('elder').next();
  await task(use('woodcutter'));use('woodcutter');
  for(const id of ['pine','pine','bush','bush'])use(id);
  await task(use('weaver'));assert.ok(craftRaft(s));
  for(const id of ['farmer','herder','cook','elder','fisher'])await task(use(id));
  assert.equal(proficiency(s),35);
  assert.equal(walk({x:58,y:24}).destination,'crescent');save();
  map=maps.crescent;replace(loadDestination({getItem:key=>storage.get(key)},map,maps.greyhaven));
  assert.equal(s.inventory.biscuits,undefined);assert.equal(proficiency(s),35);
  const boatmen=map.residents.filter(o=>o.id==='boatman');
  for(const o of boatmen.slice(0,2))walk(o,true);
  assert.equal(objective(s).text,'Explore the jungle.');
  walkTo(map,s,{x:87,y:78});
  let aid;
  for(let i=0;i<1500&&!aid;i++){
    routines(map,s,.04);advance(map,s,0,0,.04);
    const p=s.player,view={left:p.x-16,right:p.x+16,top:p.y-9,bottom:p.y+9};
    const message=updateEncounter(map,s,.04,view);
    if(message&&typeof message!=='string')aid=message;
  }
  assert.ok(aid&&s.bay.poisoned);stop(s);
  reply=await task(use('healer'));await task(reply.next());
  assert.equal(proficiency(s),45);assert.equal(s.bay.poisoned,false);
  for(const [index,[key,side,target]] of scenes.entries()){
    if(map.id!==side){
      assert.ok(bootsOn(s));
      parked.set(map.id,structuredClone(s));
      const next=parked.get(side)||newGame(maps[side]);
      cross(maps[side],next,s);map=maps[side];replace(next);
    }
    assert.equal(s.passage,index,key);
    stageActors(map,s);positionMonkey(map,s);
    assert.deepEqual(objective(s).targets,[target],key);
    let page=use(target);
    if(key==='funeral'){
      const lines=[];
      let current=page;
      while(current?.next&&s.passage===index){lines.push(current.text);current=current.next();}
      assert.ok(lines.includes('I can’t see! I’m in a coffin!'));
      assert.equal(current.text,'Very well then, if you’ll excuse me.');
      page=current;
    }
    if(key==='chase'||key==='bait'){
      assert.ok(s.flight,key);
      assert.equal(positionMonkey(map,s,2),key==='chase'?'arrived':'prompt');
      if(key==='chase')continue;
      page=use('basket');
    }
    for(let n=0;s.passage===index&&n<100;n++){
      assert.ok(page,key+' missing reply');
      if(page.choices)page=page.choices[0].next();
      else if(page.accept){assert.ok(page.accept(),key);page=await solve(nextPage(s).id);}
      else page=page.next();
    }
    assert.equal(s.passage,index+1,key);
    if(key==='bait')positionMonkey(map,s,2);
    if(page?.film)film(page,'gate');
    reload();
  }
  assert.equal(proficiency(s),100);
  assert.equal(use('gate').destination,'cave');
  const next=newGame(maps.cave);
  Object.assign(next,{inventory:s.inventory,proofs:s.proofs,drafts:s.drafts,name:s.name,passage:s.passage});
  map=maps.cave;replace(next);
  reply=film(read(use('master')),'burn');
  reply=read(reply);
  for(let n=26;n<=33;n++){
    const trial=currentTrial(s);
    assert.equal(trial.level,n);
    reply=await solve(trial.id);
    if(n<33&&reply)reply=read(reply);
  }
  const book=film(read(reply),'parcel');
  assert.match(book.text,/Ada/);
  assert.match(book.next().text,/ship leaving Underhaven soon/);
  assert.equal(s.masterStage,stages.done);
  assert.equal(s.inventory.returnedBook,1);
  assert.equal(s.inventory.book,undefined);
  reload();
  assert.equal(s.masterStage,stages.done);
  assert.deepEqual([s.player.x,s.player.y],[handover.player.x,handover.player.y]);
  const master=map.objects.find(o=>o.id==='master');
  assert.deepEqual([master.x,master.y],[handover.master.x,handover.master.y]);
  assert.ok(master.standing);
  assert.match(use('master').text,/ship leaving Underhaven soon/);
  assert.deepEqual(films,['gate','burn','parcel']);
  assert.deepEqual(completed,Array.from({length:33},(_,i)=>'p'+(i+1)));
  assert.equal(proficiency(s),100);
});
