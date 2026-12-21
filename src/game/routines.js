import {sameLevel} from './platforms.js';
// Keep stable object IDs while residents walk. A selected resident waits
// for the player, so a click can never send them chasing a moving target.
export function routines(map,s,dt) {
  for(const o of map.residents){
    if(o.funeral||s.bayAid?.uid===o.uid)continue;
    const r=o.routine;
    if(s.target===o || (!s.climb && sameLevel(s.deck,o.deck) && Math.hypot(s.player.x-o.x,s.player.y-o.y)<1.45)){
      o.moving=false;
      continue;
    }
    r.time=(r.time+dt)%(2*r.period);
    const u=Math.min(1,(r.time%r.period)/r.duration);
    const returning=r.time>=r.period;
    const f=returning?1-u:u;
    o.x=r.x+r.dx*f;
    o.y=r.y+r.dy*f;
    o.moving=u<1;
    if(o.id==='snake'){
      if(o.moving)o.face=Math.abs(r.dx)>Math.abs(r.dy)?(returning?-r.dx:r.dx)<0?'left':'right':(returning?-r.dy:r.dy)<0?'up':'down';
    }else o.face=o.moving ? (returning?-r.dx:r.dx)<0?'left':'right' : 'down';
  }
}
