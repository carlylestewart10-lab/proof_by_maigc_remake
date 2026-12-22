import {canHelp} from './journey.js';
import {onLadder} from './platforms.js';
import {canStand} from './navigation.js';

// Keep each chapter's save separate from incompatible worlds and prototypes.
export const saveKey = map => 'proof-by-magic.' + map.id + '.v3';

// Voyage provisions are spent on arrival, including when importing an older
// destination save. Never change the saved departure inventory.
function arrivalInventory(map,inventory){
  const bag={...inventory};
  delete bag.lens;
  for(const id of map.arrivalConsumes||[])delete bag[id];
  return bag;
}

// Older cave saves used two pages for the retired item. The next two
// exercises are now pages 28 and 29. Keep their proofs and any later progress.
function migrateTrials(saved){
  if(!saved.inventory?.lens)return;
  delete saved.inventory.lens;
  for(const records of [saved.proofs,saved.drafts]){
    if(!records)continue;
    for(const [from,to] of [['p30','p28'],['p31','p29']]){
      delete records[to];
      if(records[from])records[to]={...records[from],id:to};
      delete records[from];
    }
  }
  if(saved.masterStage>=6&&saved.masterStage<10)
    saved.masterStage=Math.max(6,saved.masterStage-2);
}

// A saved position belongs to its own side, but a later chapter stage
// must bring its spellbook and inventory with it when reopening the file.
export function restoreJourney(state,saved){
  if(saved?.passageVersion!==2||saved.passage==null)return;
  migrateTrials(saved);
  const stage=state.passage??-1;
  if(saved.passage<stage)return;
  if(saved.passage===stage&&(saved.masterStage||0)<(state.masterStage||0))return;
  if(saved.passage===stage&&(saved.masterStage||0)===(state.masterStage||0)&&Object.keys(saved.proofs||{}).length<=Object.keys(state.proofs).length)return;
  state.passage=saved.passage;
  state.masterStage=saved.masterStage;
  if(saved.inventory?.book||saved.masterStage){
    for(const key of ['inventory','name','proofs','drafts'])state[key]=saved[key];
  }
  if(state.task&&!canHelp(state,state.task))state.task=null;
}

// A fresh destination imports the departure equipment and spellbook, not
// local story flags or position. Clearing a destination uses this same path.
export function loadDestination(storage,map,originMap) {
  const state=loadGame(storage.getItem(saveKey(map)),map);
  if(map.exploring && !state.inventory.book && !state.masterStage && originMap){
    const origin=JSON.parse(storage.getItem(saveKey(originMap)) || 'null');
    if(origin && (origin.departed || originMap.id==='crescent' && map.id==='underhaven'))Object.assign(state,{name:origin.name,inventory:arrivalInventory(map,origin.inventory),proofs:origin.proofs,drafts:origin.drafts});
  }
  return state;
}

export const clearDestination = (storage,map) => storage.removeItem(saveKey(map));

export function newGame(map) {
  return {
    player:{face:'down',...map.spawn,moving:false},
    inventory:{}, removed:new Set(), fed:new Set(),
    cave:map.id==='cave',bay:map.id==='crescent'?{phase:'unseen',shore:[],poisoned:false,chatterSeen:[]}:undefined,
    exploring:!!map.exploring,started:!!map.exploring, name:'', task:null, visits:{}, reacted:[], sailing:false, departed:false, drafts:{}, proofs:{}, route:[], target:null
  };
}

export function packSave(state) {
  const {player,inventory,removed,fed,started,name,task,visits,reacted,sailing,departed,drafts,proofs} = state;
  // Preserve the exact rung when a player pauses or exits mid-climb.
  const {x,y,face}=player;
  return JSON.stringify({version:3,layout:state.exploring?2:undefined, player:{x,y,face:face||'down'},deck:state.deck?.uid,ladder:state.climb?.uid, inventory,
    passageVersion:2,masterStage:state.masterStage,passage:state.passage,bay:state.bay,removed:[...removed], fed:[...fed], started,name,task,visits,reacted,sailing,departed, drafts, proofs});
}

export function loadGame(text,map) {
  const state = newGame(map);
  if (!text) return state;
  const saved = JSON.parse(text);
  if (saved.version !== 3 || !saved.inventory) throw Error('Incompatible save');
  migrateTrials(saved);
  const {player,inventory,removed,fed,started,name,task,visits,reacted,sailing,departed,drafts,proofs} = saved;
  state.inventory = arrivalInventory(map,inventory);
  state.removed = new Set(removed);
  state.fed = new Set(fed);
  Object.assign(state,{started,sailing:!!sailing,departed,name:name || '',visits:visits || {},reacted:reacted || []});
  if(map.exploring)state.passage=(saved.passageVersion===2?saved.passage:[0,3,4,5,6,11,12,13,14,16,17,20,22,23,26][saved.passage])??(state.bay&&Object.values(proofs||{}).some(p=>p.villager==='venomWard')?0:undefined);
  if(state.bay && saved.bay)state.bay={...state.bay,...saved.bay};
  if(map.exploring)state.masterStage=saved.masterStage;
  if (inventory.book||state.masterStage) {
    state.drafts = drafts||{};
    state.proofs = proofs||{};
    // Early standalone runs placed Adaria's two credits in Greyhaven slots.
    if(state.exploring)for(const [id,target,taskName] of [['p1','p8','extractVenom'],['p2','p9','venomWard']]){
      if(state.proofs[id]?.villager!==taskName)continue;
      state.proofs[target]??={...state.proofs[id],id:target};
      delete state.proofs[id];
    }
    // Earlier v3 saves earned page one from Bram and later pages at the raft.
    if(state.proofs.p1 && (!state.exploring || !state.proofs.p1.villager))state.proofs.p1.villager='woodcutter';
    if(task && canHelp(state,task))state.task=task;
  }
  // A rebuilt exploration map relocates old saves to the new shore, preserving items.
  if(map.exploring && saved.layout!==2)return state;
  const ladder=saved.ladder && map.objects.find(o=>o.id==='treehouse' && o.uid===saved.ladder);
  if(ladder && onLadder(ladder,player.x,player.y)){
    state.climb=ladder;
    Object.assign(state.player,player);
    return state;
  }
  if(saved.deck)state.deck=map.objects.find(o=>o.id==='treehouse' && o.uid===saved.deck);
  if(Number.isFinite(player.x)&&Number.isFinite(player.y)&&canStand(map,state,player.x,player.y,{characters:false})){
    if(canStand(map,state,player.x,player.y)){
      Object.assign(state.player,player);return state;
    }
    // Residents move and can occupy a saved position on reload. Find the
    // nearest free spot on that same level rather than resetting the journey.
    for(let r=.25;r<=2;r+=.25)for(let i=0;i<16;i++){
      const x=player.x+r*Math.cos(i*Math.PI/8),y=player.y+r*Math.sin(i*Math.PI/8);
      if(canStand(map,state,x,y)){
        Object.assign(state.player,player,{x,y});return state;
      }
    }
  }
  state.deck=null;
  return state;
}
