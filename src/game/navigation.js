import {onDeck,sameLevel} from './platforms.js';
import {types} from '../content/entities.js';
import {canSail,objective} from './journey.js';

function footprint(o) {
  const [w,h] = types[o.id].size || [.83,.46];
  return {x:o.x, y:o.y-h/2, w:w/2+.15, h:h/2+.2};
}

function distance(p,o) {
  if(!types[o.id].solid || types[o.id].group==='characters')return Math.hypot(p.x-o.x,p.y-o.y);
  const f=footprint(o);
  return Math.hypot(Math.max(Math.abs(p.x-f.x)-f.w,0),Math.max(Math.abs(p.y-f.y)-f.h,0));
}

export const inBounds=(map,x,y)=>x>=1&&x<=map.width-1&&y>=1&&y<=map.height-1;

// Static terrain can be checked separately for patrols and saved positions;
// actual player movement also considers the moving characters on that level.
export function canStand(map,s,x,y,{characters=true}={}) {
  if(!inBounds(map,x,y))return false;
  if(s.deck){
    if(!onDeck(s.deck,x,y))return false;
  }else{
    if(map.cliff?.(x,y)<=0)return false;
    if (map.water(x,y) && !canSail(s)) return false;
  }
  for(const o of map.near(x,y,4)){
    const t=types[o.id];
    if(o.hidden || !t.solid || (!characters && t.group==='characters') || s.removed.has(o.uid) || !sameLevel(s.deck,o.deck))continue;
    const f=footprint(o);
    if(Math.abs(f.x-x)<f.w&&Math.abs(f.y-y)<f.h)return false;
  }
  return true;
}

export const withinReach=(p,o)=>distance(p,o)<=1.52;
export function closest(map,s) {
  if(s.climb)return;
  let best,dist=1.52,priority=-1;
  const targets=s.passage!=null?objective(s).targets:null;
  for(const o of map.near(s.player.x,s.player.y,6)){
    if (!sameLevel(s.deck,o.deck))continue;
    if (o.hidden || s.removed.has(o.uid) || types[o.id].scenery || ['fence','rock'].includes(o.id)) continue;
    const d=distance(s.player,o);
    // Nearby conversation takes priority over harvesting dense vegetation.
    const rank=targets?.includes(o.name||o.id)?2:types[o.id].talkative?1:0;
    if(d<=1.52 && (rank>priority || rank===priority && d<=dist)){
      best=o;dist=d;priority=rank;
    }
  }
  return best;
}

// A bounded breadth-first search on a half-tile grid. The live controller
// rechecks each step because a destination may have changed while walking.
export function routeTo(map,s,goal,interact=false) {
  const u=Math.round(s.player.x*2), v=Math.round(s.player.y*2);
  const cols=map.width*2, size=cols*map.height*2, start=v*cols+u;
  const queue=new Int32Array(size), parent=new Int32Array(size).fill(-1);
  let read=0,write=0;
  queue[write++]=start;parent[start]=start;
  const blocked=new Int8Array(size), afloat=canSail(s);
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
    for(const delta of [1,-1,cols,-cols,cols+1,cols-1,-cols+1,-cols-1]){
      const next=id+delta;
      if(parent[next]!==-1||!clear(next))continue;
      if(Math.abs(delta)>1&&Math.abs(delta)!==cols) {
        const dy=Math.sign(delta)*cols;
        if(!clear(id+dy)||!clear(next-dy))continue;
      }
      // A curved coast can cross between two otherwise walkable grid points.
      if(map.cliff && !s.deck){
        const mx=(x+next%cols/2)/2,my=(y+Math.floor(next/cols)/2)/2;
        if((!afloat&&map.depth(mx,my)<.15) || map.cliff(mx,my)<.15)continue;
      }
      parent[next]=id;
      queue[write++]=next;
    }
  }
  return null;
}

export function move(map,s,dx,dy,dt,run,walkSpeed) {
  const p=s.player, manual=dx||dy;
  if(manual){s.route=[];s.target=null;}
  const next=s.route[0];
  if(next){dx=next.x-p.x;dy=next.y-p.y;}
  const len=Math.hypot(dx,dy);
  p.moving=false;
  if(len===0){if(next)s.route.shift();return;}
  const speed = (walkSpeed ?? (map.water(p.x,p.y) ? 7.5 : run ? 9 : 6.4))*(s.bay?.poisoned ? .52 : 1);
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
