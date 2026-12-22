import {canHelp} from './journey.js';
import {opposite} from './correspondence.js';
import {canStand} from './navigation.js';
import {paintTurn} from '../art/turn.js';
import {surface} from '../art/pixels.js';

// The paired maps share equipment and keep separate local residents and scenery.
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
export function cross(map,state,source){
  const {passage,inventory,proofs,drafts,name,player}=source;
  Object.assign(state,{masterStage:source.masterStage,passage,inventory,proofs,drafts,name,deck:null,climb:null,route:[],target:null});
  if(state.task&&!canHelp(state,state.task))state.task=null;
  Object.assign(state.player,gravityLanding(map,state,player),{moving:false});
}
export function snapshot(canvas){
  const g=surface(canvas.width,canvas.height);
  g.drawImage(canvas,0,0);
  return g.canvas;
}
export function animateArrival(canvas,from,direction){
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const g=canvas.getContext('2d'),after=snapshot(canvas);
  const start=performance.now(),duration=reduced?140:720;
  return new Promise(resolve=>{
    function frame(now){
      const p=Math.min(1,(now-start)/duration);
      paintTurn(g,from,after,p,direction,reduced);
      if(p<1)requestAnimationFrame(frame);else resolve();
    }
    requestAnimationFrame(frame);
  });
}
