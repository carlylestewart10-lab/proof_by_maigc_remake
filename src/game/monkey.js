import {order} from '../content/passage.js';

// The base point stays on the ground for reach checks. Lift is in pixels.
export const branch={x:39,y:83,lift:35};
export const fruit={x:48,y:86,lift:18};
export const cage={x:42,y:82,lift:0};
export function attempt(s){
  if(!s.flight)s.flight={elapsed:0,returning:s.passage===order.bait,lured:s.passage===order.seal};
}

// Persist only completed runs. Reloading during a run retries that attempt.
export function positionMonkey(map,s,dt=0){
  const o=map.monkey;
  if(!o)return;
  const {chase,bait,seal}=order;
  o.hidden=![chase,bait,seal].includes(s.passage);
  if(o.hidden)return;
  const run=s.flight;
  if(!run){
    const at=s.passage===seal?cage:s.passage===bait&&!s.bay.monkeyFled?fruit:branch;
    Object.assign(o,at,{moving:false,face:'down'});
    return;
  }
  const t=Math.min(1,(run.elapsed+=dt)/1.65);
  const [from,to]=run.lured?[branch,cage]:run.returning?[fruit,branch]:[branch,fruit];
  o.moving=true;o.face=run.returning?'left':'right';
  o.x=from.x+(to.x-from.x)*t;
  o.y=from.y+(to.y-from.y)*t+1.1*Math.sin(Math.PI*t);
  const drop=Math.max(0,1-t*4),rise=Math.max(0,t*4-3);
  o.lift=Math.round(from.lift*drop+to.lift*rise+Math.abs(Math.sin(t*Math.PI*4))*(drop||rise?10:4));
  if(t<1)return;
  s.flight=null;
  if(run.returning)s.bay.monkeyFled=true;
  else if(!run.lured)s.passage=bait;
  positionMonkey(map,s);
  return run.returning?'prompt':'arrived';
}
