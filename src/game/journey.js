import {passageObjective,passageTask} from './passage.js';
import {types} from '../content/entities.js';
import {tasks,intro} from '../content/dialogue.js';
import {nextPage} from '../content/proficiencies.js';
import {raftCost,trades,hasItems} from './inventory.js';

export function helped(s,id) {
  return Object.values(s.proofs).some(page=>page.villager===id);
}

export function canSail(s) {
  // Greyhaven requires a prepared crossing. In Crescent Bay the same raft
  // is available for local travel, without provisions for another voyage.
  return types.raft.buoyant && hasItems(s,{raft:1}) &&
    (s.exploring || !!s.bay || (!!s.sailing && hasItems(s,{biscuits:1,seaChart:1})));
}

// Derive the next stops from the actual bag and proof book. The strip,
// diamonds and task offers all use this same route, including after a reload.
export function bayTask(s){
  if(s.passage!=null||s.bay?.phase!=='referred')return null;
  if(!helped(s,'extractVenom'))return 'extractVenom';
  if(!helped(s,'venomWard'))return 'venomWard';
  return null;
}

function bayObjective(s){
  const bay=s.bay;
  if(bayTask(s))return {text:bayTask(s)==='extractVenom'?'Find Adaria, the village healer.':'Learn the protection spell from Adaria.',targets:['healer']};
  if(bay?.phase==='aid')return {text:'You have been bitten.'};
  if(bay?.phase==='pursuit')return {text:''};
  return {text:bay?.shore.length>=2?'Explore the jungle.':''};
}
export function objective(s) {
  if(s.cave||s.exploring && s.passage!=null)return passageObjective(s);
  if(s.bay)return bayObjective(s);
  if(s.exploring)return {text:''};
  const bag=s.inventory;
  if(!bag.book)return {text:intro.note,targets:['elder']};
  if(!s.proofs.p1)return {text:'Ask Bram for his axe west of the fire.',targets:['woodcutter']};
  if(!bag.axe)return {text:'Return to Bram for the axe.',targets:['woodcutter']};
  if(!bag.raft){
    if((bag.wood||0)<raftCost.wood)
      return {text:`Chop trees in the northwest · Timber ${bag.wood||0}/${raftCost.wood}`};
    if(!bag.rope){
      const cost=trades.weaver.cost;
      if(!hasItems(s,cost))
        return {text:`Gather reeds or brambles · Fibre ${bag.fibre||0}/${cost.fibre}`};
      return {text:'Take the fibre to Nell for rope.',targets:['weaver']};
    }
    return {text:'Build the raft in your inventory.'};
  }
  if(!helped(s,'weaver'))return {text:'Ask Nell to secure the raft.',targets:['weaver']};
  if(!bag.biscuits){
    if(!bag.barleySack && !bag.milk)
      return {text:'Get barley from Mara and milk from Tess.',targets:['farmer','herder']};
    if(!bag.barleySack)return {text:'Get barley from Mara by the field.',targets:['farmer']};
    if(!bag.milk)return {text:'Get milk from Tess by the cows.',targets:['herder']};
    return {text:'Take the barley and milk to Otto.',targets:['cook']};
  }
  if(!bag.seaChart)return {text:'Ask Georg for a sea map.',targets:['elder']};
  if(!s.sailing)return {text:'Learn to sail from Edric on the east shore.',targets:['fisher']};
  return {text:s.departed?'Visit Crescent Bay in Settings':'Sail out to sea to find a master.'};
}

export function lead(s) {
  if(!s.task)return objective(s).text;
  return 'Open the book · '+(tasks[s.task]?.action??objective(s).text);
}

export function canHelp(s,id) {
  if(s.exploring&&s.passage!=null)return !!(s.inventory.book&&id&&id===passageTask(s));
  if(s.bay)return !!(s.inventory.book && id && id===bayTask(s) && nextPage(s));
  if(s.exploring)return false;
  return !!(s.inventory.book && tasks[id] && nextPage(s) && !helped(s,id) &&
    objective(s).targets?.includes(id));
}
