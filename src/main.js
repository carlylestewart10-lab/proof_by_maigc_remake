import {director} from './ui/cutscenes.js';
import {stageMaster} from './game/master.js';
import {scenes} from './content/passage.js';
import {positionMonkey} from './game/monkey.js';
import {stageActors} from './game/procession.js';
import {bootsOn,passageInteraction} from './game/passage.js';
import {intro} from './content/dialogue.js';
import {updateEncounter} from './game/encounter.js';
import {routines} from './game/routines.js';
import {gravityDestination,cross,snapshot,animateArrival} from './game/gravity.js';
import {underhaven} from './content/places/underhaven.js';
import {cave} from './content/places/cave.js';
import {crescent,passageSite} from './content/places/crescent.js';
import {greyhaven} from './content/places/greyhaven.js';
import {renderer,sceneSteps} from './art/scene.js';
import {makeMap,mapSteps} from './game/terrain.js';
import {closest} from './game/navigation.js';
import {nearLadder} from './game/platforms.js';
import {newGame,loadDestination,loadGame,packSave,saveKey,restoreJourney} from './game/state.js';
import {advance,walkTo,interact,stop} from './game/play.js';
import {panels} from './ui/panels.js';
import {controls} from './ui/controls.js';
import {sound,toggleSound} from './ui/sound.js';

const canvas=document.getElementById('world');
const places={greyhaven,crescent,underhaven,cave};
const requested=window.location?.hash?.slice(1);
const selected=Object.hasOwn(places,requested)?places[requested]:places[document.body?.dataset.start]||greyhaven;
const first=makeMap(selected);
const map={...first},scene=renderer(canvas,first);
const sides=new Map([[first.id,{map:first,scene:{...scene}}]]);
// Yield between strips so preparing the far side never requires a page reload.
function* prepare(place){
  const map=yield* mapSteps(place);
  const scene=yield* sceneSteps(canvas,map);
  sides.set(place.id,{map,scene});
}
function warm(place){
  const steps=prepare(place);
  return new Promise((resolve,reject)=>{
    function slice(){
      try{
        const end=performance.now()+(turning?14:5);
        do {if(steps.next().done){resolve();return;}}while(performance.now()<end);
        setTimeout(slice,4);
      }catch(error){reject(error);}
    }
    setTimeout(slice,40);
  });
}
function replace(target,value){
  for(const k of Object.keys(target))if(!(k in value))delete target[k];
  Object.assign(target,value);
}
function visit(id){
  if(id==='cave'||s.cave&&id==='crescent')return throughDoor(id);
  save();
  window.location.hash=id;
  window.location.reload();
}
const preview=document.body.dataset.story==='yes';
const cavePreview=preview&&document.body.dataset.start==='cave';
const gatePreview=document.body.dataset.story==='gate';
const keyFor=place=>(gatePreview?'gate-preview.':cavePreview?'cave-preview.':preview?'story2.':'')+saveKey(place);
let key=keyFor(map);
let s,storage=true;
try {
  const origin=map.id==='underhaven'&&localStorage.getItem(saveKey(crescent))?crescent:greyhaven;
  s=(preview||gatePreview)?loadGame(localStorage.getItem(key),map):loadDestination(localStorage,map,origin);
  // Opening the original file again may start on the opposite side.
  if(map.exploring){
    if(!s.cave)restoreJourney(s,JSON.parse(localStorage.getItem(keyFor(cave))||'null'));
    const other=map.id==='crescent'?underhaven:crescent;
    const saved=JSON.parse(localStorage.getItem(keyFor(other))||'null');
    restoreJourney(s,saved);
  }
}
catch {s=newGame(map);storage=false;}

if(cavePreview&&s.cave&&s.passage==null){
  s.passage=scenes.length;
  Object.assign(s.inventory,{boots:1,seal:1,book:1});
}
if(gatePreview&&s.bay&&s.passage==null){
  s.bay.phase='healed';s.passage=scenes.length-1;
  Object.assign(s.inventory,{boots:1,seal:1,book:1});
  Object.assign(s.player,{x:passageSite.x,y:passageSite.y+1.3,face:'up'});
}
if(s.cave&&!s.masterStage)s.inventory.book=1;
const freshPreview=preview&&s.bay&&s.bay.phase==='unseen';
if(freshPreview){
  s.inventory.book=1;
  s.bay.phase='healed';
  s.passage??=0;
  Object.assign(s.player,{x:98,y:64});
}
let turning=false;
const other=gravityDestination(map);
let warming=other?warm(places[other]):null;
// Return visits reuse the same terrain, sprite caches and local NPC state.
const surfaceReady=s.cave?warm(crescent):null;
function switchTo(id,land){
  const next=sides.get(id);
  let state=next.state;
  if(!state){
    try{state=loadGame(localStorage.getItem(keyFor(next.map)),next.map);}
    catch{state=newGame(next.map);}
  }
  sides.get(map.id).state={...s};
  land(next.map,state,s);
  replace(map,next.map);replace(scene,next.scene);replace(s,state);
  key=keyFor(map);
  window.location.hash=id;
  stageActors(map,s);positionMonkey(map,s);stageMaster(map,s);
  ui.sync();ui.hint(null);save();
}
async function throughDoor(id){
  if(turning)return;
  stop(s);save();
  if(id==='cave'&&!sides.has(id)){
    const room=makeMap(cave);
    sides.set(id,{map:room,scene:renderer(canvas,room)});
  }
  if(!sides.has(id)){
    turning=true;
    try{await surfaceReady;}finally{turning=false;}
  }
  switchTo(id,(destination,state,source)=>{
    const {inventory,proofs,drafts,name,passage}=source;
    if(passage!=null)Object.assign(state,{inventory,proofs,drafts,name,passage,masterStage:source.masterStage});
    state.deck=null;state.climb=null;
    stop(state);
    if(state.bay&&passage>=scenes.length&&state.bay.phase==='unseen')state.bay.phase='healed';
    const start=id==='cave'?destination.spawn:{x:passageSite.x,y:passageSite.y+1,face:'down'};
    Object.assign(state.player,start,{moving:false});
  });
  if(id==='crescent'&&!warming)warming=warm(underhaven);
  input.changePlace();
  scene.draw(s,performance.now()/1000);
}
async function gravity(firstCrossing=false){
  if(turning||ui.mode||s.flight||!gravityDestination(map))return;
  if(s.bay&&!bootsOn(s)){ui.toast(s.inventory.boots?'Make your first crossing through the hollow tree.':'You need Bartholomew’s boots.');return;}
  if(firstCrossing){
    const hollow=map.objects.find(o=>o.id==='hollow');
    s.deck=s.climb=null;
    Object.assign(s.player,{x:hollow.x,y:hollow.y+1});
    scene.draw(s,performance.now()/1000);
  }else if(s.deck||s.climb||map.water(s.player.x,s.player.y)){ui.toast('Stand on solid ground before turning over.');return;}
  turning=true;
  try{
    stop(s);save();
    const id=gravityDestination(map),from=snapshot(canvas);
    if(!sides.has(id)){ui.toast('The roots are stirring…');await warming;}
    switchTo(id,cross);
    scene.draw(s,performance.now()/1000);
    await animateArrival(canvas,from,map.id==='underhaven'?1:-1);
  }finally{turning=false;}
}

function save() {
  if(!storage)return;
  try {localStorage.setItem(key,packSave(s));}
  catch {storage=false;ui.toast('Could not save. This session is temporary.');}
}
function restart() {
  try {
    localStorage.removeItem(key);
    if(map.exploring)for(const place of [crescent,underhaven,cave])localStorage.removeItem(keyFor(place));
  }
  catch {if(storage)return false;}
  // Reload fires blur, visibilitychange and pagehide. None may restore the old save.
  storage=false;
  if(map.id==='underhaven'||s.cave)window.location.hash='crescent';
  window.location.reload();
  return true;
}
window.addEventListener('storage',event=>{
  if(event.key===key && event.newValue===null){
    storage=false;
    ui.toast('Progress was cleared in another tab. Reload to start again.');
  }
});

function handle(message) {
  if(!message)return;
  if(message.destination)return visit(message.destination);
  if(typeof message==='string')ui.toast(message);
  else ui.dialog(message);
  ui.sync();
  save();
  sound('item');
}
function use() {
  if(s.climb || (map.exploring && nearLadder(map,s)))return;
  stop(s);
  const o=closest(map,s);
  handle(o?interact(s,o):'Move closer to an object.');
}

const films=director(canvas,scene,map,s,sound);
function stage(){
  stageMaster(map,s);
  input.changePlace();
  scene.draw(s,performance.now()/1000);
}
const ui=panels(s,map,scene,{
  stage,playFilm:(id,finish)=>films.play(id,finish),
  visit,save,restart,sound,toggleSound,use,firstCrossing:()=>gravity(true),travel:point=>handle(walkTo(map,s,point))
});
const gravityButton=document.getElementById('gravity-turn');
gravityButton.onclick=()=>gravity();
const input=controls(canvas,map,scene,s,ui,{handle,save,use,gravity,locked:()=>turning||films.playing});
stageActors(map,s);positionMonkey(map,s);stageMaster(map,s);scene.draw(s,0);
if(freshPreview&&s.passage===0)handle(passageInteraction(s,{id:'healer'}));
if(!s.started)ui.dialog(intro);
if(!storage)ui.toast('Could not open local storage. This session is temporary.');

let last=performance.now(),checkpoint=last;
function frame(now) {
  const dt=Math.min((now-last)/1000,.05);
  last=now;
  if(films.playing){films.tick(dt);return requestAnimationFrame(frame);}
  const keys=turning?null:input.read();
  if(keys) {
    const [x,y,run]=keys;
    const arrival=positionMonkey(map,s,dt);
    if(arrival){
      ui.sync();save();
      if(arrival==='prompt'){
        handle(passageInteraction(s,{id:'basket'}));
        scene.draw(s,now/1000);
        return requestAnimationFrame(frame);
      }
    }
    stageActors(map,s,dt);
    routines(map,s,dt);
    handle(advance(map,s,x,y,dt,run));
    if(!ui.mode)handle(updateEncounter(map,s,dt,scene.viewport()));
    if(now-checkpoint>3500){save();checkpoint=now;}
    scene.draw(s,now/1000,input.hover());
    ui.hint(closest(map,s));
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
