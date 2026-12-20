import {types} from '../content/entities.js';
import {proficiency} from '../content/proficiencies.js';

export const raftCost = {wood:4, fibre:2};

export function canSail(state) {
  return Object.keys(state.inventory).some(id => {
    const item = types[id];
    return item.group === 'vehicles' && item.buoyant && state.inventory[id] > 0;
  });
}

export function canCraftRaft(state) {
  return !state.inventory.raft && proficiency(state) === 100 &&
    Object.entries(raftCost).every(([id,n]) => state.inventory[id] >= n);
}

export function craftRaft(state) {
  if (!canCraftRaft(state)) return false;
  for (const [id,n] of Object.entries(raftCost)) state.inventory[id] -= n;
  state.inventory.raft = 1;
  return true;
}

export function collect(state,object,id,count=1) {
  if (!types[id].portable || state.removed.has(object.uid)) return;
  state.removed.add(object.uid);
  state.inventory[id] = (state.inventory[id] || 0) + count;
  return '+' + count + ' ' + types[id].name.toLowerCase();
}
