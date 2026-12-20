import {width,height} from '../content/island.js';
import {types} from '../content/entities.js';

const sizes = {cottage:[2.9,3.5],mill:[1.8,3.2],tower:[1.8,3.2],fence:[.62,.34],
  beacon:[.93,.72],pillar:[.87,.58],lamp:[.34,.32],sign:[.4,.35],keeper:[.49,.44]};

export function footprint(o) {
  const [w,h]=sizes[o.id]||[.64,.58];
  return {x:o.x,y:o.y+.16-h/2,w,h:h/2+.17};
}

function distance(p,o) {
  if(!types[o.id].solid)return Math.hypot(p.x-o.x,p.y-o.y);
  const f=footprint(o);
  return Math.hypot(Math.max(Math.abs(p.x-f.x)-f.w,0),Math.max(Math.abs(p.y-f.y)-f.h,0));
}

export function canStand(map,s,x,y) {
  if(x<1||x>width-1||y<1||y>height-1||(!s.inventory.raft&&map.water(x,y)))return false;
  for(const o of map.near(x,y,4)){
    if(!types[o.id].solid||s.removed.has(o.uid))continue;
    const f=footprint(o);
    if(Math.abs(f.x-x)<f.w&&Math.abs(f.y-y)<f.h)return false;
  }
  return true;
}

export const withinReach=(p,o)=>distance(p,o)<=1.52;
export function closest(map,s) {
  let best,dist=1.53;
  for(const o of map.near(s.player.x,s.player.y,6)){
    if(s.removed.has(o.uid)||o.id==='fence'||o.id==='pillar'||
       (types[o.id].openable&&s.changed.has(o.uid))) continue;
    const d=distance(s.player,o);
    if(d<dist) {best=o;dist=d;}
  }
  return best;
}

// A bounded breadth-first search on a half-tile grid. The live controller
// rechecks each step because a destination may have changed while walking.
export function routeTo(map,s,goal,interact=false) {
  const u=Math.round(s.player.x*2), v=Math.round(s.player.y*2);
  const cols=width*2, size=cols*height*2, start=v*cols+u;
  const queue=new Int32Array(size), parent=new Int32Array(size).fill(-1);
  let read=0,write=0;
  queue[write++]=start;parent[start]=start;
  const limit=Math.hypot(goal.x-s.player.x,goal.y-s.player.y)+16;
  const blocked=new Int8Array(size);
  function clear(i) {
    if(!blocked[i])blocked[i]=canStand(map,s,i%cols/2,Math.floor(i/cols)/2)?1:-1;
    return blocked[i]===1;
  }
  while(read<write){
    const id=queue[read++], x=id%cols/2, y=Math.floor(id/cols)/2;
    if(interact ? distance({x,y},goal)<1.21 : Math.hypot(x-goal.x,y-goal.y)<.45) {
      const path=[];
      for(let k=id;k!==start;k=parent[k])path.push({x:k%cols/2,y:Math.floor(k/cols)/2});
      return path.reverse();
    }
    if(Math.abs(x-s.player.x)>limit||Math.abs(y-s.player.y)>limit)continue;
    for(const delta of [1,-1,cols,-cols,cols+1,cols-1,-cols+1,-cols-1]){
      const next=id+delta;
      if(parent[next]!==-1||!clear(next))continue;
      if(Math.abs(delta)>1&&Math.abs(delta)!==cols) {
        const dy=Math.sign(delta)*cols;
        if(!clear(id+dy)||!clear(next-dy))continue;
      }
      parent[next]=id;
      queue[write++]=next;
    }
  }
  return null;
}

export function move(map,s,dx,dy,dt,run) {
  const p=s.player, manual=dx||dy;
  if(manual){s.route=[];s.target=null;}
  const next=s.route[0];
  if(next){dx=next.x-p.x;dy=next.y-p.y;}
  const len=Math.hypot(dx,dy);
  p.moving=false;
  if(len===0){if(next)s.route.shift();return;}
  const speed=(s.boost>0?7.8:run?6.5:4.4)*(map.water(p.x,p.y)?1.24:1);
  const dist=Math.min(len,dt*speed);
  const ax=dist*dx/len,ay=dist*dy/len;
  const x=p.x,y=p.y;
  if(canStand(map,s,x+ax,y+ay)){p.x+=ax;p.y+=ay;}
  else {
    if(canStand(map,s,x+ax,y))p.x+=ax;
    if(canStand(map,s,p.x,y+ay))p.y+=ay;
  }
  p.moving=Math.hypot(x-p.x,y-p.y)>.00001;
  p.face=Math.abs(dx)>Math.abs(dy)?dx>0?'right':'left':dy>0?'down':'up';
  if(next){
    if(!p.moving){s.route=[];s.target=null;return 'Something blocks the way.';}
    if(Math.hypot(next.x-p.x,next.y-p.y)<.03)s.route.shift();
  }
}
