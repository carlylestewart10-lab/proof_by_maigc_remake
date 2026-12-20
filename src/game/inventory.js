import {types} from '../content/entities.js';
import {proficiency,islandLimit} from '../content/proficiencies.js';

export const raftCost = {wood:4, fibre:2};

export function canSail(state) {
  return !!state.inventory.raft && types.raft.buoyant && proficiency(state)>=islandLimit;
}

export function hasMaterials(state) {
  return Object.entries(raftCost).every(([id,n])=>state.inventory[id]>=n);
}

export function canCraftRaft(state) {
  return !!state.inventory.axe && !state.inventory.raft && proficiency(state)>=20 && hasMaterials(state);
}

export function craftRaft(state) {
  if (!canCraftRaft(state)) return false;
  for (const [id,n] of Object.entries(raftCost)) state.inventory[id] -= n;
  state.inventory.raft = 1;
  return true;
}

export function collect(state,object,id,count=1) {
  if (types[object.id].choppable && !state.inventory.axe) return;
  if (!types[id].portable || state.removed.has(object.uid)) return;
  state.removed.add(object.uid);
  state.inventory[id] = (state.inventory[id] || 0) + count;
  return '+' + count + ' ' + types[id].name.toLowerCase();
}
