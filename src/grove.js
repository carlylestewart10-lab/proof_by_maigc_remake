// Isolated renderer study. No campaign loading, storage or quest triggers.
import {upperGrove,lowerGrove} from './content/places/grove.js';
import {renderer} from './art/scene.js';
import {surface} from './art/pixels.js';
import {paintTurn} from './art/turn.js';
import {opposite} from './game/correspondence.js';
import {makeMap} from './game/terrain.js';
import {canStand,move,routeTo} from './game/navigation.js';
import {newGame} from './game/state.js';

const canvas=document.getElementById('grove'),g=canvas.getContext('2d');
const title=document.getElementById('place'),button=document.getElementById('turn');
const keys=new Set(),reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
const sides=[lowerGrove,upperGrove].map(place=>{
  const map=makeMap(place),state=newGame(map);
  state.inventory.book=1;
  return {map,state,scene:renderer(canvas,map)};
});
const frame=()=>surface(canvas.width,canvas.height);
const before=frame(),after=frame();
let side=0,turn,last=performance.now();

// A mirrored point may be inside the other side's larger footprint.
function landing(map,state,point){
  if(canStand(map,state,point.x,point.y))return point;
  for(let ring=1;ring<=12;ring++)for(let i=0;i<16;i++){
    const angle=i*Math.PI/8,x=point.x+ring*.25*Math.cos(angle),y=point.y+ring*.25*Math.sin(angle);
    if(canStand(map,state,x,y))return {x,y};
  }
  return map.spawn;
}
function flip(){
  if(turn)return;
  const now=performance.now(),previous=sides[side],next=sides[1-side];
  const {map,state,scene}=next;
  keys.clear();
  before.putImageData(g.getImageData(0,0,canvas.width,canvas.height),0,0);
  const point=opposite(map,previous.state.player);
  Object.assign(state.player,landing(map,state,point),{moving:false});
  state.route=[];
  scene.draw(state,now/1000);
  after.putImageData(g.getImageData(0,0,canvas.width,canvas.height),0,0);
  turn={start:performance.now(),duration:reduced.matches?220:1550};
  button.disabled=true;
}
button.onclick=flip;
canvas.addEventListener('click',e=>{
  if(turn)return;
  const {scene,map,state}=sides[side],p=scene.screenPoint(e.offsetX,e.offsetY);
  if(canStand(map,state,p.x,p.y))state.route=routeTo(map,state,p)||[];
});
window.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.altKey||e.metaKey)return;
  if(e.code==='Space'){
    e.preventDefault();
    if(!e.repeat)flip();
  }else if(['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code)){
    e.preventDefault();if(!turn)keys.add(e.code);
  }
});
window.addEventListener('keyup',e=>keys.delete(e.code));
window.addEventListener('blur',()=>keys.clear());
const down=(a,b)=>Number(keys.has(a)||keys.has(b));
function draw(now){
  const dt=Math.min(.05,(now-last)/1000);last=now;
  if(turn){
    const p=(now-turn.start)/turn.duration;
    paintTurn(g,before.canvas,after.canvas,p,side?-1:1,reduced.matches);
    title.textContent=sides[p<.5?side:1-side].map.name;
    if(p>=1){side=1-side;turn=null;button.disabled=false;}
  }else{
    const {scene,map,state}=sides[side];
    move(map,state,down('KeyD','ArrowRight')-down('KeyA','ArrowLeft'),
      down('KeyS','ArrowDown')-down('KeyW','ArrowUp'),dt);
    scene.draw(state,now/1000);
  }
  requestAnimationFrame(draw);
}
draw(performance.now());
