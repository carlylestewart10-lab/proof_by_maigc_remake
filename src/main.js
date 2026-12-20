import {intro} from './content/dialogue.js';
import {updateEncounter} from './game/encounter.js';
import {routines} from './game/routines.js';
import {crescent} from './content/places/crescent.js';
import {greyhaven} from './content/places/greyhaven.js';
import {renderer} from './art/scene.js';
import {makeMap} from './game/terrain.js';
import {closest} from './game/navigation.js';
import {nearLadder} from './game/platforms.js';
import {newGame,loadGame,packSave,saveKey} from './game/state.js';
import {advance,walkTo,interact,stop} from './game/play.js';
import {panels} from './ui/panels.js';
import {controls} from './ui/controls.js';
import {sound,toggleSound} from './ui/sound.js';

const canvas=document.getElementById('world');
const places={greyhaven,crescent};
const requested=window.location?.hash?.slice(1);
const selected=Object.hasOwn(places,requested)?places[requested]:places[document.body?.dataset.start]||greyhaven;
const map=makeMap(selected),scene=renderer(canvas,map);
function visit(id){
  save();
  window.location.hash=id;
  window.location.reload();
}
const key=saveKey(map);
let s,storage=true;
try {
  const saved=localStorage.getItem(key);
  s=loadGame(saved,map);
  if(map.exploring && !s.inventory.book){
    const origin=JSON.parse(localStorage.getItem(saveKey(greyhaven)) || 'null');
    if(origin?.departed)Object.assign(s,{name:origin.name,inventory:origin.inventory,proofs:origin.proofs,drafts:origin.drafts});
  }
}
catch {s=newGame(map);storage=false;}

function save() {
  if(!storage)return;
  try {localStorage.setItem(key,packSave(s));}
  catch {storage=false;ui.toast('Could not save. This session is temporary.');}
}
function restart() {
  try {localStorage.removeItem(key);}
  catch {if(storage)return false;}
  // Reload fires blur, visibilitychange and pagehide. None may restore the old save.
  storage=false;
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
const input=controls(canvas,map,scene,s,ui,{handle,save,use});
scene.draw(s,0);
if(!s.started)ui.dialog(intro);
if(!storage)ui.toast('Could not open local storage. This session is temporary.');

let last=performance.now(),checkpoint=last;
function frame(now) {
  const dt=Math.min((now-last)/1000,.05);
  last=now;
  const keys=input.read();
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
