import {types} from '../content/entities.js';
import {itemImage} from '../art/icons.js';
import {lead} from '../game/story.js';
import {beginRaft,hasMaterials,raftCost} from '../game/inventory.js';
import {proficiency} from '../content/proficiencies.js';

const el=id=>document.getElementById(id);

export function pack(s,map,scene,{show,close,save,travel,tree,dialog}) {
  const items=el('items'), info=el('item-info'), chart=el('map');
  const images={};
  function icon(id) {
    return images[id] ??= itemImage(id);
  }
  for(const id of ['bag','book','raft'])el(id+'-icon').src=icon(id);

  function inventory() {
    show('inventory','Inventory');
    el('lead').textContent=lead(s);
    items.innerHTML='';
    for(const [id,n] of Object.entries(s.inventory)) {
      if(!n)continue;
      const button=document.createElement('button');
      const img=document.createElement('img');
      img.src=icon(id);
      img.alt='';
      button.append(img,types[id].name+(n>1?' × '+n:''));
      button.onclick=()=>{
        if(id==='book' && s.inventory.book)return tree();
        info.textContent=types[id].info;
      };
      items.append(button);
    }
    info.textContent=items.children.length?'Select an item to inspect it.':'Your bag is empty.';
    el('recipe').hidden=!s.inventory.book || !!s.inventory.raft;
    el('cost').textContent=[proficiency(s)+'% / 20% logic',
      ...Object.entries(raftCost).map(([id,n])=>(s.inventory[id] || 0)+'/'+n+' '+types[id].name.toLowerCase())
    ].join(' · ');
    el('craft').textContent=s.building?'Resume':'Build raft';
    el('craft').disabled=!s.inventory.axe || !hasMaterials(s);
  }
  function openMap() {
    show('chart',map.name);
    scene.overview(chart,s);
  }
  chart.onclick=e=>{
    const rect=chart.getBoundingClientRect();
    close();
    travel({x:map.width*(e.clientX-rect.left)/rect.width,y:map.height*(e.clientY-rect.top)/rect.height});
  };
  el('craft').onclick=()=>{
    if(s.building)return tree();
    if(!beginRaft(s))return;
    save();
    dialog({title:'Binding the raft',text:'The knots keep slipping. You need 20% in Propositional Logic to bind the timbers. Complete three more proofs to finish the raft.',lesson:true});
  };
  el('pack').onclick=el('show-items').onclick=el('to-pack').onclick=inventory;
  el('place').onclick=el('show-map').onclick=openMap;
  return {inventory,openMap};
}
