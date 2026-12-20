import {canStand} from './navigation.js';

// Keep each chapter's save separate from incompatible worlds and prototypes.
export const saveKey = map => 'proof-by-magic.' + map.id + '.v2';

export function newGame(map) {
  return {
    player:{...map.spawn, face:'down', moving:false},
    inventory:{axe:1}, removed:new Set(), fed:new Set(),
    initiated:false, drafts:{}, proofs:{}, route:[], target:null
  };
}

export function packSave(state) {
  const {player,inventory,removed,fed,initiated,drafts,proofs} = state;
  const {x,y,face} = player;
  return JSON.stringify({version:2, player:{x,y,face}, inventory,
    removed:[...removed], fed:[...fed], initiated, drafts, proofs});
}

export function loadGame(text,map) {
  const state = newGame(map);
  if (!text) return state;
  const saved = JSON.parse(text);
  if (saved.version !== 2 || !saved.inventory?.axe) throw Error('Incompatible save');
  const {player,inventory,removed,fed,initiated,drafts,proofs} = saved;
  state.inventory = inventory;
  state.removed = new Set(removed);
  state.fed = new Set(fed);
  state.initiated = Boolean(inventory.book && initiated);
  if (state.initiated) {
    state.drafts = drafts;
    state.proofs = proofs;
  }
  if (Number.isFinite(player.x) && Number.isFinite(player.y) && canStand(map,state,player.x,player.y)) {
    Object.assign(state.player,player);
  }
  return state;
}
