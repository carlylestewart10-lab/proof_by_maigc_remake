import test from 'node:test';
import assert from 'node:assert/strict';
import {trials} from '../src/content/master.js';
import {stages,currentTrial,meetMaster,stageMaster} from '../src/game/master.js';
import {cave} from '../src/content/places/cave.js';
import {scenes} from '../src/content/passage.js';
import {nodes,proficiency} from '../src/content/proficiencies.js';
import {makeMap} from '../src/game/terrain.js';
import {newGame,loadGame,packSave,restoreJourney} from '../src/game/state.js';
import {makeSession} from '../src/parchment/view.js';
import {submitDraft} from '../src/game/spells.js';
import {parse,print} from '../src/verifier/formula.js';
import {shotAt,timeline} from '../src/game/timeline.js';
import {filmFor} from '../src/content/films.js';
import {routeTo} from '../src/game/navigation.js';

const given=index=>({type:'given',index}),act=(type,...refs)=>({type,refs});
const g=given(0),h=given(1),i=act('intro'),m=act('match'),mp=(...r)=>act('mp',...r);
const routes=[
  [{...i,symbol:'→'},g,{...mp(1,2),symbol:'¬'},m],
  [{...i,symbol:'¬'},g,{...mp(1,2),symbol:'→'},m],
  [g,h,mp(1,2),m],[i,g,mp(1,2),m],
  [i,i,mp(1,2),m],[g,h,mp(1,2),given(2),mp(3,4),m],
  [i,g,mp(1,2),h,mp(3,4),m],
  [i,act('cases',1),g,mp(2,3),m,h,mp(2,3),m]
];
function read(page){
  while(page?.next)page=page.next();
  return page;
}

test('two distinct written forms, one formula and an initial bracket requirement',()=>{
  for(const t of trials.slice(0,2)){
    const first=makeSession(t,[g]).now;
    assert.notEqual(first.lines[0].text,first.goal);
    assert.throws(()=>makeSession(t,[g,m]),/bracket/);
  }
  assert.equal(print(parse('¬(P ∧ ¬Q)'),true),'(P ∧ (Q → ⊥)) → ⊥');
  assert.equal(print(parse('¬¬P'),true),'(P → ⊥) → ⊥');
});

test('the first two pages distinguish the button in both directions on replay',()=>{
  for(const [index,t] of trials.slice(0,2).entries()){
    const [intro,,use]=routes[index];
    assert.throws(()=>makeSession(t,[{...intro,symbol:use.symbol}]),/Use/);
    assert.throws(()=>makeSession(t,[intro,g,{...use,symbol:intro.symbol}]),/Use/);
    const back={type:'apply',refs:[2],symbol:use.symbol};
    assert.throws(()=>makeSession(t,[intro,g,{...back,symbol:intro.symbol}]),/Use/);
    assert.ok(makeSession(t,[intro,g,back,act('copy',1),m]).now.done);
  }
});

test('burn, eight verified trials and parcel survive saves',async()=>{
  const map=makeMap(cave);
  let s=newGame(map);
  s.passage=scenes.length;s.name='Ada';s.inventory.book=1;
  for(const n of nodes)s.proofs[n.id]={id:n.id};
  const save=()=>{s=loadGame(packSave(s),map);stageMaster(map,s);assert.equal(proficiency(s),100);};
  const film=(id,message)=>{
    assert.equal(message.film,id);
    const clip=filmFor(id,map,s);
    assert.ok(shotAt(clip,clip.duration/2).camera.height>0);
    return message.after();
  };
  film('burn',read(meetMaster(s)));save();
  assert.ok(!s.inventory.book);
  assert.ok(routeTo(map,s,map.objects.find(o=>o.id==='master'),true));
  let message=read(meetMaster(s));
  for(const [index,trial] of trials.entries()){
    assert.equal(message.trial,trial);
    assert.equal(currentTrial(s),trial);
    const actions=routes[index];
    s.drafts[trial.id]={actions};
    const proof=makeSession(trial,actions).now.lines;
    assert.equal((await submitDraft(s,trial.id,[])).accepted,false);
    const result=await submitDraft(s,trial.id,proof);
    assert.equal(result.accepted,true,result.message);
    message=read(result.dialog);
    save();
  }
  assert.equal(message.film,'parcel');
  assert.match(film('parcel',read(meetMaster(s))).text,/Ada/);save();
  assert.equal(s.masterStage,stages.done);
  const surface={passage:s.passage,proofs:{},inventory:{book:1}};
  restoreJourney(surface,JSON.parse(packSave(s)));
  assert.equal(surface.inventory.returnedBook,1);
  assert.ok(!surface.inventory.book);
  assert.ok(surface.proofs.p33);
});

test('skip and natural playback each finish once and the cast is sampled independently',()=>{
  const clip={duration:2,camera:[[0,4,5,120],[2,6,9,200]],cast:{player:[[0,1,1],[2,5,1]]},sounds:[[.5,'paper']]};
  assert.equal(shotAt(clip,1).cast.player.x,3);
  for(const skip of [false,true]){
    let count=0;
    const cues=[],player=timeline(clip,()=>{},cue=>cues.push(cue),()=>count++);
    player.tick(.55);player.tick(.1);
    if(skip)player.skip();
    player.tick(2);player.skip();
    assert.equal(count,1);assert.deepEqual(cues,['paper']);
  }
});
