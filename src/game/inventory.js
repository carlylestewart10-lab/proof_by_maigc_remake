import {types} from '../content/entities.js';

export const itemDescription=(map,id)=>map.itemNotes?.[id] ?? types[id].info;

export const raftCost={wood:4,rope:1};
export const trades={
  weaver:{cost:{fibre:2},item:'rope'},
  farmer:{item:'barleySack'},
  herder:{item:'milk'},
  cook:{cost:{barleySack:1,milk:1},item:'biscuits'},
  elder:{item:'seaChart'}
};

export function hasItems(s,cost) {
  return Object.entries(cost).every(([id,n])=>s.inventory[id]>=n);
}

function exchange(s,cost,item) {
  if(s.inventory[item] || !hasItems(s,cost))return false;
  for(const [id,n] of Object.entries(cost))s.inventory[id]-=n;
  s.inventory[item]=1;
  return true;
}

export function canCraftRaft(s) {
  return !!s.inventory.axe && !s.inventory.raft && hasItems(s,raftCost);
}

export function craftRaft(s) {
  return canCraftRaft(s) && exchange(s,raftCost,'raft');
}

// A legacy raft already contains the two bundles of fibre. Nell can
// tighten its lashings in place without charging the player twice.
export function giveReward(s,id) {
  if(!trades[id] || (id==='weaver' && s.inventory.raft))return;
  const {cost={},item}=trades[id];
  if(exchange(s,cost,item))return types[item].name;
}

export function collect(state,object,id,count=1) {
  if (types[object.id].choppable && !state.inventory.axe) return;
  if (!types[id].portable || state.removed.has(object.uid)) return;
  state.removed.add(object.uid);
  state.inventory[id] = (state.inventory[id] || 0) + count;
  return '+' + count + ' ' + types[id].name.toLowerCase();
}
