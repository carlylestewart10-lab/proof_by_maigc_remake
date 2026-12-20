import {makeIsland,spawn} from './content/island.js';
import {types} from './content/entities.js';
import {renderer} from './art/scene.js';
import {closest} from './game/navigation.js';
import {newGame,loadGame,packSave,belt,advance,walkTo,interact,verb,spark,eat} from './game/play.js';
import {interfaceFor} from './game/interface.js';

const canvas=document.getElementById('world'),hover=document.getElementById('hover');
const map=makeIsland(),scene=renderer(canvas,map);
const saveKey='proof-by-magic.bramblewick.v1';
let s,storage=true;
try {s=loadGame(localStorage.getItem(saveKey),map);}
catch {s=newGame();storage=false;}
function save() {
  if(!storage)return;
  try {localStorage.setItem(saveKey,packSave(s));}
  catch {storage=false;ui.toast('Storage unavailable. This session is temporary.');}
}

let audio,enabled=true;
function sound(event='tick') {
  if(!enabled||!window.AudioContext)return;
  audio??=new AudioContext();
  if(audio.state==='suspended')audio.resume().catch(()=>{});
  const notes=event==='win'?[523,659,784,1047]:event==='item'?[440,659]:[392];
  notes.forEach((f,i)=>{
    const o=audio.createOscillator(),g=audio.createGain(),at=audio.currentTime+i*.073;
    o.frequency.value=f;o.type='sine';o.connect(g);g.connect(audio.destination);
    g.gain.setValueAtTime(.0001,at);g.gain.exponentialRampToValueAtTime(.05,at+.01);
    g.gain.exponentialRampToValueAtTime(.0001,at+.26);o.start(at);o.stop(at+.28);
  });
}
function cancelWalk(){s.target=null;s.route=[];s.player.moving=false;}
function handle(message) {
  if(!message)return;
  if(typeof message==='string')ui.toast(message);
  else ui.dialog(message.title,message.text);
  sound(s.beacons===3&&message.title?'win':'item');
  ui.sync();save();
}
function select(i) {
  const id=belt[i];
  if(!s.inventory[id])return;
  if(s.active===id&&id==='berries'){handle(eat(s));return;}
  s.active=id;ui.sync();sound();
}
function travel(site) {
  // Travel stops in front of a waystone. Lighting it is a separate action.
  const destination=site.kind==='beacon'?{x:site.x,y:site.y+1.5}:site.landing??site;
  if(site.needsRaft&&!s.inventory.raft){ui.toast('Craft a raft to reach Wisp Isle.');return;}
  const message=walkTo(map,s,destination);
  if(message)handle(message);
  else if(s.route.length)ui.toast('Walking to '+site.name);
}
const ui=interfaceFor(s,map,scene,{
  save,sound,select,travel,
  home:()=>{cancelWalk();Object.assign(s.player,spawn);},
  toggleSound:()=>{enabled=!enabled;if(enabled)sound();return enabled;}
});
if(!storage)ui.toast('Storage unavailable. This session is temporary.');

const keys=new Set();
let zoom=1,focus=null;
function resize() {
  const w=canvas.clientWidth,h=canvas.clientHeight;
  const scale=Math.min(5,Math.max(1.65,Math.min(w/465,h/262)))*zoom;
  canvas.width=Math.min(1180,Math.round(w/scale));
  canvas.height=Math.min(900,Math.round(h/scale));
}
function zoomBy(factor){zoom=Math.max(.52,Math.min(2.1,zoom*factor));resize();}
window.addEventListener('resize',resize);resize();
canvas.addEventListener('wheel',e=>{e.preventDefault();zoomBy(e.deltaY>0?1/1.12:1.12);},{passive:false});

function useItem() {
  const p=s.player;
  if(s.active==='berries')return handle(eat(s));
  const near=closest(map,s);
  if(near)return handle(interact(s,near));
  const [a,b]=({down:[0,1],up:[0,-1],left:[-1,0],right:[1,0]})[p.face];
  const point={x:p.x+1.45*a,y:p.y+1.45*b};
  if(s.active==='staff'){spark(s,point,'#81fff1');sound('item');}
  else if(s.active==='stone'&&map.water(point.x,point.y))skip(point);
  else ui.toast(({axe:'Find a tree.',pick:'Find a boulder.',pumpkin:'Find a hen.',stone:'Face the water.'})[s.active]);
}
function skip(point){
  if(!s.inventory.stone)return;
  if(!--s.inventory.stone)s.active='staff';
  for(let i=1;i<=3;i++)setTimeout(()=>spark(s,{
    x:s.player.x+(point.x-s.player.x)*i/3,y:s.player.y+(point.y-s.player.y)*i/3+.58
  },'#e1ffff'),i*90);
  handle('Three skips!');
}
function hideHover(){focus=null;hover.hidden=true;canvas.style.cursor='crosshair';}
canvas.onpointermove=e=>{
  if(e.pointerType==='touch')return;
  focus=scene.hit(e.clientX,e.clientY);
  if(!focus)return hideHover();
  hover.textContent=verb(focus,s)+' · '+types[focus.id].name;
  hover.hidden=false;canvas.style.cursor='pointer';
  hover.style.left=Math.min(innerWidth-hover.offsetWidth-8,e.clientX+16)+'px';
  hover.style.top=Math.max(6,e.clientY-43)+'px';
};
canvas.onpointerleave=hideHover;
canvas.onclick=e=>{
  if(ui.mode)return;
  const p=scene.screenPoint(e.clientX,e.clientY),o=scene.hit(e.clientX,e.clientY);
  hideHover();
  if(!o&&s.active==='stone'&&map.water(p.x,p.y)&&Math.hypot(p.x-s.player.x,p.y-s.player.y)<7)return skip(p);
  handle(walkTo(map,s,p,o));
};
canvas.oncontextmenu=e=>{
  e.preventDefault();
  const o=scene.hit(e.clientX,e.clientY);
  if(!o)return;
  const t=types[o.id];
  ui.dialog(t.name,o.text||t.name+' · '+t.group+'. '+verb(o,s)+' by clicking, or press E while nearby.');
};
window.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.metaKey||e.altKey)return;
  const k=e.key.toLowerCase();
  if(ui.mode) {
    if(e.target.tagName==='TEXTAREA')return;
    if(k==='escape'||(k==='i'&&ui.mode==='pack')||(k==='m'&&ui.mode==='map')||(k==='h'&&ui.mode==='help')){
      e.preventDefault();ui.close();
    }
    return;
  }
  if(k==='tab'||k.startsWith('arrow')||k===' ')e.preventDefault();
  keys.add(k);
  if(e.repeat)return;
  if(k==='tab'||k==='i')ui.inventory();
  if(k==='m')ui.chart();
  if(k==='h'||k==='?')ui.help();
  if(k==='escape'){cancelWalk();hideHover();}
  if(k==='e'){cancelWalk();handle(interact(s,closest(map,s))||'Move closer to an object.');}
  if(k===' '){cancelWalk();useItem();}
  if(k==='='||k==='+')zoomBy(1.12);
  if(k==='-')zoomBy(1/1.12);
  if(/^[1-6]$/.test(k))select(Number(k)-1);
});
window.addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));
window.addEventListener('blur',()=>{keys.clear();save();});
window.addEventListener('pagehide',save);
document.addEventListener('visibilitychange',()=>{if(document.hidden){keys.clear();save();}});
const down=(...names)=>Number(names.some(name=>keys.has(name)));
let last=performance.now(),checkpoint=last;
function frame(now) {
  const dt=Math.min((now-last)/1000,.05);last=now;
  if(ui.mode){keys.clear();requestAnimationFrame(frame);return;}
  const x=down('d','arrowright')-down('a','arrowleft'),y=down('s','arrowdown')-down('w','arrowup');
  handle(advance(map,s,x,y,dt,down('shift')));
  if(s.player.moving||s.removed.has(focus?.uid))hideHover();
  if(now-checkpoint>3500){save();checkpoint=now;}
  scene.draw(s,now/1000,focus);
  const near=closest(map,s);
  ui.update(near,near&&verb(near,s));
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
