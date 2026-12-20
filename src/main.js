import {intro} from './content/dialogue.js';
import {routines} from './game/routines.js';
import {greyhaven} from './content/places/greyhaven.js';
import {renderer} from './art/scene.js';
import {makeMap} from './game/terrain.js';
import {closest} from './game/navigation.js';
import {newGame,loadGame,packSave,saveKey} from './game/state.js';
import {advance,walkTo,interact,stop} from './game/play.js';
import {panels} from './ui/panels.js';
import {controls} from './ui/controls.js';
import {sound,toggleSound} from './ui/sound.js';

const canvas=document.getElementById('world');
const map=makeMap(greyhaven),scene=renderer(canvas,map);
const key=saveKey(map);
let s,storage=true;
try {s=loadGame(localStorage.getItem(key),map);}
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
  if(typeof message==='string')ui.toast(message);
  else ui.dialog(message);
  ui.sync();
  save();
  sound('item');
}
function use() {
  stop(s);
  handle(interact(s,closest(map,s)) || 'Move closer to an object.');
}

const ui=panels(s,map,scene,{
  save,restart,sound,toggleSound,use,travel:point=>handle(walkTo(map,s,point))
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
    if(now-checkpoint>3500){save();checkpoint=now;}
    scene.draw(s,now/1000,input.hover());
    ui.hint(closest(map,s));
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
