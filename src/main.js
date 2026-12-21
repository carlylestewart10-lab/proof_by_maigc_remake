import {bootsOn} from './game/passage.js';
import {intro} from './content/dialogue.js';
import {updateEncounter} from './game/encounter.js';
import {routines} from './game/routines.js';
import {gravityDestination,writeGravityTransfer,takeGravityTransfer,applyGravityTransfer,animateArrival} from './game/gravity.js';
import {underhaven} from './content/places/underhaven.js';
import {crescent} from './content/places/crescent.js';
import {greyhaven} from './content/places/greyhaven.js';
import {renderer} from './art/scene.js';
import {makeMap} from './game/terrain.js';
import {closest} from './game/navigation.js';
import {nearLadder} from './game/platforms.js';
import {newGame,loadDestination,loadGame,packSave,saveKey} from './game/state.js';
import {advance,walkTo,interact,stop} from './game/play.js';
import {panels} from './ui/panels.js';
import {controls} from './ui/controls.js';
import {sound,toggleSound} from './ui/sound.js';

const canvas=document.getElementById('world');
const places={greyhaven,crescent,underhaven};
const requested=window.location?.hash?.slice(1);
const selected=Object.hasOwn(places,requested)?places[requested]:places[document.body?.dataset.start]||greyhaven;
const map=makeMap(selected),scene=renderer(canvas,map);
function visit(id){
  save();
  window.location.hash=id;
  window.location.reload();
}
const preview=document.body.dataset.story==='yes';
const keyFor=place=>(preview?'preview.':'')+saveKey(place);
const key=keyFor(map);
let s,storage=true;
try {
  const origin=map.id==='underhaven'&&localStorage.getItem(saveKey(crescent))?crescent:greyhaven;
  s=preview?loadGame(localStorage.getItem(key),map):loadDestination(localStorage,map,origin);
  // Opening the original file again may start on the opposite side.
  if(map.exploring){
    const other=map.id==='crescent'?underhaven:crescent;
    const stage=JSON.parse(localStorage.getItem(keyFor(other))||'null')?.passage;
    if(stage!=null && stage>(s.passage??-1))s.passage=stage;
  }
}
catch {s=newGame(map);storage=false;}

if(preview&&s.bay&&s.bay.phase==='unseen'){
  s.bay.phase='healed';
  s.passage??=0;
  Object.assign(s.player,{x:98,y:64});
}
let transfer=null,turning=false;
try{
  transfer=takeGravityTransfer(sessionStorage,map);
  if(transfer)applyGravityTransfer(map,s,transfer);
}catch{transfer=null;}
function gravity(){
  if(turning||ui.mode||!gravityDestination(map))return;
  if(s.bay&&!bootsOn(s)){ui.toast('You need gravity boots.');return;}
  if(s.deck||s.climb||map.water(s.player.x,s.player.y)){ui.toast('Stand on solid ground before turning over.');return;}
  try{
    stop(s);
    const destination=writeGravityTransfer(sessionStorage,map,s,canvas);
    turning=true;
    visit(destination);
  }catch{ui.toast('Gravity travel needs browser session storage.');}
}

function save() {
  if(!storage)return;
  try {localStorage.setItem(key,packSave(s));}
  catch {storage=false;ui.toast('Could not save. This session is temporary.');}
}
function restart() {
  try {
    localStorage.removeItem(key);
    if(map.exploring) localStorage.removeItem(keyFor(map.id==='crescent'?underhaven:crescent));
  }
  catch {if(storage)return false;}
  // Reload fires blur, visibilitychange and pagehide. None may restore the old save.
  storage=false;
  if(map.id==='underhaven')window.location.hash='crescent';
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

const ui=panels(s,map,scene,{
  visit,save,restart,sound,toggleSound,use,travel:point=>handle(walkTo(map,s,point))
});
const gravityButton=document.getElementById('gravity-turn');
gravityButton.hidden=!gravityDestination(map)||(!!s.bay&&!bootsOn(s));
gravityButton.onclick=gravity;
const input=controls(canvas,map,scene,s,ui,{handle,save,use,gravity,locked:()=>turning});
scene.draw(s,0);
if(transfer){
  turning=true;
  animateArrival(canvas,transfer,map.id==='underhaven'?1:-1).finally(()=>{
    turning=false;scene.draw(s,performance.now()/1000);save();
  });
}
if(!s.started)ui.dialog(intro);
if(!storage)ui.toast('Could not open local storage. This session is temporary.');

let last=performance.now(),checkpoint=last;
function frame(now) {
  const dt=Math.min((now-last)/1000,.05);
  last=now;
  const keys=turning?null:input.read();
  if(keys) {
    const [x,y,run]=keys;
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
