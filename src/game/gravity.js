import {opposite} from './correspondence.js';
import {canStand} from './navigation.js';
import {paintTurn} from '../art/turn.js';
import {surface} from '../art/pixels.js';

// Temporary travel permission for exploration builds. Story can later
// supply the condition here without changing the animation or destination.
export function gravityDestination(map){
  return map.id==='crescent'?'underhaven':map.id==='underhaven'?'crescent':null;
}

export function gravityLanding(map,state,point){
  const p=opposite(map,point);
  const clear=(x,y)=>!map.water(x,y)&&canStand(map,state,x,y);
  if(clear(p.x,p.y))return p;
  for(let ring=1;ring<=24;ring++)for(let i=0;i<24;i++){
    const angle=i*Math.PI/12,x=p.x+ring*.5*Math.cos(angle),y=p.y+ring*.5*Math.sin(angle);
    if(clear(x,y))return {x,y};
  }
  return {...map.spawn};
}
const key='proof-by-magic.gravity-transfer';
export function writeGravityTransfer(storage,map,state,canvas){
  const destination=gravityDestination(map);
  if(!destination)return null;
  const {player,inventory,proofs,drafts,name}=state;
  // Local story and harvested scenery stay with each map.
  const transfer={passage:state.passage,destination,point:{x:player.x,y:player.y},inventory,proofs,drafts,name,snapshot:canvas.toDataURL('image/png')};
  storage.setItem(key,JSON.stringify(transfer));
  return destination;
}
export function takeGravityTransfer(storage,map){
  const raw=storage.getItem(key);
  if(!raw)return null;
  storage.removeItem(key);
  const data=JSON.parse(raw);
  return data.destination===map.id?data:null;
}
export function applyGravityTransfer(map,state,data){
  Object.assign(state,{passage:data.passage??state.passage,inventory:data.inventory,proofs:{...state.proofs,...data.proofs},drafts:{...state.drafts,...data.drafts},name:data.name||state.name});
  state.deck=null;state.climb=null;state.route=[];state.target=null;
  Object.assign(state.player,gravityLanding(map,state,data.point),{moving:false});
}
export function animateArrival(canvas,data,direction){
  const image=new Image();
  // The image is captured by the game immediately before travel.
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const g=canvas.getContext('2d'),after=surface(canvas.width,canvas.height);
  after.putImageData(g.getImageData(0,0,canvas.width,canvas.height),0,0);
  return new Promise(resolve=>{
    image.onerror=resolve;
    image.onload=()=>{
      const start=performance.now(),duration=reduced?220:1550;
      function frame(now){
        const p=Math.min(1,(now-start)/duration);
        paintTurn(g,image,after.canvas,p,direction,reduced);
        if(p<1)requestAnimationFrame(frame);else resolve();
      }
      requestAnimationFrame(frame);
    };
    image.src=data.snapshot;
  });
}
