import {aidLine} from '../content/bay-dialogue.js';
import {helped} from './journey.js';
import {routeTo,move} from './navigation.js';

// Story-only snake: ordinary wildlife remains in the shared map catalogue.
const dry=(map,x,y)=>x>1&&y>1&&x<map.width-1&&y<map.height-1&&map.depth(x,y)>.2&&map.cliff(x,y)>.2;
function spawnHunter(map,p,view){
  const {left,right,top}=view||{left:p.x-16,right:p.x+16,top:p.y-10};
  const candidates=[];
  for(const gap of [2,4,8]){
    // Only emerge from the jungle ahead, never from the shore or sides.
    for(let x=left;x<=right;x+=2)candidates.push({x,y:top-gap});
  }
  const pos=candidates.filter(o=>dry(map,o.x,o.y)).sort((a,b)=>
    Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(b.x-p.x,b.y-p.y))[0];
  return pos&&{...pos,id:'snake',uid:'bay-encounter-snake',variant:0,face:'down',moving:true};
}

export function snakeBite(s){
  if(!s.bay||s.bay.poisoned||helped(s,'venomWard'))return false;
  s.bay.poisoned=true;s.biteFlash=.45;
  return true;
}
function chase(map,s,dt){
  const snake=s.bay.hunter,p=s.player;
  if(!snake)return;
  if(s.climb||s.deck||map.water(p.x,p.y)){snake.moving=false;return;}
  const dx=p.x-snake.x,dy=p.y-snake.y,d=Math.hypot(dx,dy);
  if(d<1.05){
    s.bay.hunter=null;
    if(snakeBite(s)){
      s.bay.phase='aid';
      return 'A snake bites your ankle! You feel dizzy.';
    }
    return;
  }
  // The snake travels at a deliberate slither, well below walking speed.
  const a=Math.atan2(dy,dx),step=Math.min(d,2.8*dt);
  // A snake can slide through undergrowth, but not through the sea or cliffs.
  snake.moving=false;
  for(const offset of [0,.55,-.55,1.1,-1.1,1.57,-1.57]){
    const u=Math.cos(a+offset),v=Math.sin(a+offset),x=snake.x+u*step,y=snake.y+v*step;
    if(!dry(map,x,y))continue;
    snake.x=x;snake.y=y;snake.moving=true;
    snake.face=Math.abs(u)>Math.abs(v)?u>0?'right':'left':v>0?'down':'up';
    break;
  }
}

// A witness borrows the ordinary pathfinder and locomotion for a short
// approach, then walks back to the original patrol rather than teleporting.
function actorState(s,o,route=[]){
  return {...s,bay:undefined,inventory:{},deck:null,climb:null,player:o,route,target:null,removed:new Set([...s.removed,o.uid])};
}
function witness(map,s,dt){
  const p=s.player;
  const approaching=s.bay.phase==='aid';
  if(approaching&&(s.deck||s.climb||map.water(p.x,p.y)))return;
  let aid=s.bayAid;
  if(!aid&&approaching){
    const options=map.residents.filter(o=>o.id==='islander'&&!o.deck&&!o.funeral)
      .sort((a,b)=>Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(b.x-p.x,b.y-p.y));
    for(const o of options.slice(0,8)){
      const route=routeTo(map,actorState(s,o),{...p,id:'player'},true);
      if(route){
        aid=s.bayAid={uid:o.uid,origin:{x:o.x,y:o.y},route,timer:.5};
        break;
      }
    }
  }
  if(!aid)return;
  const o=map.residents.find(o=>o.uid===aid.uid);
  if(!o){s.bayAid=null;return;}
  if(approaching&&Math.hypot(p.x-o.x,p.y-o.y)<=1.5){
    o.moving=false;
    s.bay.phase='referred';
    aid.route=[];aid.timer=0;
    return {title:o.name||'Villager',speaker:{id:'islander',variant:o.variant},text:aidLine};
  }
  if(!approaching&&Math.hypot(o.x-aid.origin.x,o.y-aid.origin.y)<.03){s.bayAid=null;return;}
  aid.timer-=dt;
  if(aid.timer<=0){
    const route=routeTo(map,actorState(s,o),approaching?{...p,id:'player'}:aid.origin,approaching);
    // The half-tile path stops near its goal. Walk the final fraction of
    // a tile to the exact paused patrol position instead of snapping back.
    aid.route=route||[];
    if(!approaching&&route)aid.route.push(aid.origin);
    aid.timer=.55;
  }
  if(aid.route.length){
    const actor=actorState(s,o,aid.route);
    move(map,actor,0,0,dt,false,2.4);
    aid.route=actor.route;
  }else o.moving=false;
}

export function updateEncounter(map,s,dt,view){
  if(!map.encounterArea||!s.bay)return;
  if(s.biteFlash>0)s.biteFlash=Math.max(0,s.biteFlash-dt);
  const bay=s.bay,p=s.player;
  if(bay.phase==='unseen'&&!s.deck&&!s.climb&&map.encounterArea(p.x,p.y)&&map.depth(p.x,p.y)>7){
    const hunter=spawnHunter(map,p,view);
    if(hunter){bay.phase='pursuit';bay.hunter=hunter;}
  }
  if(bay.phase==='pursuit')return chase(map,s,dt);
  if(bay.phase==='aid'||s.bayAid){
    const message=witness(map,s,dt);
    if(message)return message;
  }
  // After the first lesson, contact with a wild snake is harmless once the
  // ward is learned. Until then, another bite can cause the same condition.
  if(bay.phase==='referred'&&!s.climb&&!s.deck&&!map.water(p.x,p.y)&&!bay.poisoned&&!helped(s,'venomWard')){
    if(map.residents.some(o=>o.id==='snake'&&Math.hypot(o.x-p.x,o.y-p.y)<.8)&&snakeBite(s))
      return 'Another snake bites you. You need Adaria’s protection spell.';
  }
}
