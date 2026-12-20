import {types,recipes} from '../content/entities.js';
import {spawn} from '../content/island.js';
import {withinReach,routeTo,move} from './navigation.js';

export const belt=['staff','axe','pick','berries','stone','pumpkin'];
export function newGame() {
  return {
    player:{...spawn,face:"down",moving:false},
    inventory:{staff:1,axe:1,pick:1,berries:3},
    active:'staff', removed:new Set(), changed:new Set(), beacons:0,
    drafts:{}, proofs:{}, boost:0, route:[], target:null, effects:[]
  };
}
export function packSave(s) {
  const {player,inventory,active,removed,changed,drafts,proofs}=s;
  return JSON.stringify({version:1,player,inventory,active,removed:[...removed],changed:[...changed],drafts,proofs});
}
export function loadGame(text,map) {
  const s=newGame();
  if(!text)return s;
  const saved=JSON.parse(text);
  if(saved.version!==1)throw Error('Unknown save format');
  const {player,inventory,active,removed,changed,drafts,proofs}=saved;
  if(!Number.isFinite(player.x)||!Number.isFinite(player.y)||!inventory?.staff)throw Error('Missing game data');
  Object.assign(s,{player,inventory,active,removed:new Set(removed),changed:new Set(changed),drafts,proofs});
  s.beacons=map.objects.filter(o=>o.id==='beacon'&&s.changed.has(o.uid)).length;
  return s;
}
export function canMake(s,id){
  return !s.inventory[id]&&Object.entries(recipes[id]).every(([key,n])=>(s.inventory[key]||0)>=n);
}
export function craft(s,id) {
  if(!canMake(s,id))return false;
  for(const [key,n] of Object.entries(recipes[id]))s.inventory[key]-=n;
  s.inventory[id]=1;
  return true;
}
export function spark(s,point,color='#fff395'){
  s.effects.push({x:point.x,y:point.y-.58,age:0,color});
}
export function eat(s) {
  if(!s.inventory.berries)return 'Look for red berry bushes.';
  s.inventory.berries--;s.boost=12;spark(s,s.player,'#ff8866');
  if(!s.inventory.berries)s.active='staff';
  return 'Fleet feet for 12 seconds';
}
export function verb(o,s) {
  const t=types[o.id];
  if(t.readable)return o.id==='sign'?'Read':'Examine';
  if(t.talkative)return o.id==='hen'&&s.inventory.pumpkin&&!s.changed.has(o.uid)?'Feed':'Talk';
  if(t.openable)return s.changed.has(o.uid)?'Check':'Open';
  if(t.choppable)return 'Chop';
  if(t.mineable)return 'Mine';
  if(t.gatherable)return 'Gather';
  if(t.ignitable)return o.id==='lamp'?(s.changed.has(o.uid)?'Light':'Dim'):s.changed.has(o.uid)?'Examine':'Light';
  return 'Examine';
}
function collect(s,o,id,count=1) {
  s.inventory[id]=(s.inventory[id]||0)+count;
  spark(s,o);
  return '+'+count+' '+types[id].name;
}

// Interactions return short text for a toast, or a title and text for dialogue.
// Generic rules check capabilities. Only individual story effects need an ID.
export function interact(s,o) {
  if(!o||s.removed.has(o.uid)||!withinReach(s.player,o))return;
  const t=types[o.id];
  const title=t.name;
  if(t.readable||o.id==='keeper')return {title,text:o.text};
  if(t.talkative){
    if(s.inventory.pumpkin&&!s.changed.has(o.uid)){
      s.inventory.pumpkin--;if(!s.inventory.pumpkin&&s.active==='pumpkin')s.active='staff';s.changed.add(o.uid);return 'A happy hen!  '+collect(s,o,'star');
    }
    return s.changed.has(o.uid)?'A contented cluck.':'This hen is eyeing the pumpkins.';
  }
  if(t.openable){
    if(s.changed.has(o.uid))return 'Empty';
    s.changed.add(o.uid);
    if(o.id==='crate')return collect(s,o,'wood',2)+'   '+collect(s,o,'fibre');
    return collect(s,o,'star')+'   '+collect(s,o,'berries',2);
  }
  if(t.choppable||t.mineable||t.gatherable) {
    if(t.choppable)s.active='axe';
    if(t.mineable)s.active='pick';
    s.removed.add(o.uid);
    return collect(s,o,t.choppable?'wood':t.mineable?'stone':t.yieldId,t.choppable||t.mineable?2:1);
  }
  if(t.ignitable){
    s.active='staff';spark(s,o,'#77ffea');
    if(o.id==='lamp'){
      if(s.changed.delete(o.uid))return 'Lantern lit';
      s.changed.add(o.uid);return 'Lantern dimmed';
    }
    if(s.changed.has(o.uid))return 'The stone is humming.';
    s.changed.add(o.uid);s.beacons++;
    return s.beacons===3?{title:'The three waystones',text:'Three notes sound across the water. A band of starlight settles on your hat. The island is yours to explore.'}:
      'Waystone lit  ·  '+s.beacons+' of 3';
  }
  return o.id==='pillar'?'Stars are carved into the stone.':'A weathered wooden fence.';
}

export function walkTo(map,s,point,o=null) {
  s.target=null;s.route=[];
  if(o&&withinReach(s.player,o))return interact(s,o);
  if(!o&&map.water(point.x,point.y)&&!s.inventory.raft)return 'Craft a raft in your pack to cross water.';
  const route=routeTo(map,s,o||point,!!o);
  if(!route)return 'No clear path. Try another approach.';
  s.target=o;s.route=route;
}

export function advance(map,s,dx,dy,dt,run=false) {
  s.boost=Math.max(0,s.boost-dt);
  s.effects=s.effects.filter(effect=>(effect.age+=dt)<.6);
  const message=move(map,s,dx,dy,dt,run);
  if(s.target&&!s.route.length) {
    const obj=s.target;s.target=null;
    return interact(s,obj);
  }
  return message;
}
