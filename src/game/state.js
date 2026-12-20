import {canHelp} from './journey.js';
import {ladderPoint,sameLevel} from './platforms.js';
import {canStand} from './navigation.js';

// Keep each chapter's save separate from incompatible worlds and prototypes.
export const saveKey = map => 'proof-by-magic.' + map.id + '.v3';

export function newGame(map) {
  return {
    player:{...map.spawn, face:'down', moving:false},
    inventory:{}, removed:new Set(), fed:new Set(),
    exploring:!!map.exploring,started:!!map.exploring, name:'', task:null, visits:{}, reacted:[], sailing:false, departed:false, drafts:{}, proofs:{}, route:[], target:null
  };
}

export function packSave(state) {
  const {player,inventory,removed,fed,started,name,task,visits,reacted,sailing,departed,drafts,proofs} = state;
  // A mid-climb save resumes safely at the destination.
  const {x,y,face} = state.climb ? state.climb.steps.at(-1) : player;
  const landing=state.climb ? (state.deck?null:state.climb.home) : state.deck;
  return JSON.stringify({version:3,layout:state.exploring?2:undefined, player:{x,y,face:face||'down'},deck:landing?.uid, inventory,
    removed:[...removed], fed:[...fed], started,name,task,visits,reacted,sailing,departed, drafts, proofs});
}

export function loadGame(text,map) {
  const state = newGame(map);
  if (!text) return state;
  const saved = JSON.parse(text);
  if (saved.version !== 3 || !saved.inventory) throw Error('Incompatible save');
  const {player,inventory,removed,fed,started,name,task,visits,reacted,sailing,departed,drafts,proofs} = saved;
  state.inventory = inventory;
  state.removed = new Set(removed);
  state.fed = new Set(fed);
  Object.assign(state,{started,sailing:!!sailing,departed,name:name || '',visits:visits || {},reacted:reacted || []});
  if (inventory.book) {
    state.drafts = drafts;
    state.proofs = proofs;
    // Earlier v3 saves earned page one from Bram and later pages at the raft.
    if(proofs.p1)proofs.p1.villager='woodcutter';
    if(task && canHelp(state,task))state.task=task;
  }
  // A rebuilt exploration map relocates old saves to the new shore, preserving items.
  if(map.exploring && saved.layout!==2)return state;
  if(saved.deck)state.deck=map.objects.find(o=>o.id==='treehouse' && o.uid===saved.deck);
  if (Number.isFinite(player.x) && Number.isFinite(player.y) && canStand(map,state,player.x,player.y)) {
    Object.assign(state.player,player);
  }else state.deck=null;
  const near=map.objects.find(o=>o.id==='treehouse'&&(!state.deck||sameLevel(state.deck,o))&&Math.hypot(state.player.x-o.x,state.player.y-ladderPoint(o,state.deck).y)<1.15);
  if(near)state.ladderCooldown=near.uid;
  return state;
}
