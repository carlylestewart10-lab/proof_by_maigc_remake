import {stages} from '../game/master.js';
import {master,study,shelf,cot,caveExit,sketches,seaChest} from './cave.js';
import {delegation,coffin,grave,inventor,folio,monkey,perch,ambassador,plumb,mirror,basket,lilies,colonel,hollow} from './passage.js';
import {mango} from './mango.js';
import {order} from '../content/passage.js';
import {doorOpen} from '../game/passage.js';
import {spire,caps,plume} from './roots.js';
import {bridge,canoe,gate,boatgear} from './jungle.js';
import {snake} from './wildlife.js';
import {characterSprite} from './islanders.js';
import {treehouse,banyan,kapok,palm,fern,broadleaf} from './canopy.js';
import {helped} from '../game/journey.js';
import {groups} from '../content/entities.js';
import {cow,hen} from './actors.js';
import {tree, bush, stone, reeds, barley} from './nature.js';
import {tent, lodge} from './tents.js';
import {well, fence, hearth} from './buildings.js';
import {sprite,surface} from './pixels.js';

export const sprites = {
  coffin,grave,inventor,folio,mango,monkey,perch,ambassador,plumb,mirror,basket,lilies,colonel,hollow,
  slice:o=>sprite(9,6,({oval,dot})=>{
    oval(0,-2,4,2,'#775021');oval(0,-3,3,2,'#ffe897');dot(o.variant%2,-3,'#bc7934');
  }),
  rootHome:spire,rootSpire:spire,glowcaps:caps,plume,
  treehouse,banyan,kapok,palm,fern,broadleaf,bridge,canoe,gate,boatgear,
  snake,
  ...Object.fromEntries(Object.keys(groups.characters).map(id=>[id,characterSprite])),
  master,study,shelf,cot,caveExit,sketches,seaChest,
  hen:(_,n)=>hen(n),
  cow:(o,n)=>cow(n,o.variant),
  oak:o=>tree(o.id,o.variant),
  pine:o=>tree(o.id,o.variant),
  birch:o=>tree(o.id,o.variant),
  rock:o=>stone(o.variant),
  bush:o=>bush(o.variant),
  reeds:o=>reeds(o.variant),
  barley:o=>barley(o.variant),
  tent:o=>tent(o.variant),
  lodge:o=>lodge(o.variant),
  well,
  fence:(o,n)=>fence(o.variant,o.repair,n),
  fire:(_,n)=>hearth(n)
};

function frame(o,t,s) {
  const step=s.passage??-1;
  switch(o.id){
    case 'coffin':return Number(step>order.funeral);
    case 'grave':return Number(step>=order.cups);
    case 'inventor':return step>order.release?Math.min(18,Math.floor((s.fallTime??2)*10)):0;
    case 'folio':return Number(step>order.moths);
    case 'mango':return Number(step>order.roots);
    case 'monkey':return o.moving?1+Math.floor(t*12)%4:0;
    case 'colonel':return Number(step>order.colonel);
    case 'gate':return o.aperture??(doorOpen(s)?16:0);
    case 'seaChest':return Number(o.open||s.masterStage===stages.done);
  }
  if(o.id==='snake')return Math.floor(t*(o.moving?7:1.5)+o.variant)%8;
  if(o.monkey)return Math.floor(t*2.6+o.x)%8;
  if(Object.hasOwn(groups.characters,o.id)&&o.id!=='player')return o.moving?Math.floor(t*7+o.variant*.73)%4:0;
  if(o.routine && o.moving)return Math.floor(t*7)%4;
  switch (o.id) {
    case 'player':return o.moving ? Math.floor(t*13)%4 : 0;
    case 'hen':return Math.floor(t*1.8+o.x)%4;
    case 'cow':return Math.floor(t*.69+o.x)%4;
    case 'fire':return Math.floor(t*8)%6;
    default:return 0;
  }
}

export function spriteLibrary() {
  const cache=new Map();
  return (o,s,t) => {
    const n=o.repair?Number(helped(s,o.repair)):frame(o,t,s);
    const pets=o.id==='player'&&(s.passage>=order.parade&&s.passage<=order.colonel?1:s.passage===order.treaty?2:0);
    const key=[pets,o.id,o.standing,o.readingDone,o.variant,o.repair,o.monkey,n,o.face,o.id==='woodcutter' && s.inventory.axe,o.id==='player' && s.inventory.book,o.id==='player' && s.inventory.boots].join('/');
    if (!cache.has(key)) {
      let image=sprites[o.id](o,n,s);
      // Mirror once so hit tests, the map and shadows share the same pixels.
      if ((o.face==='left') || (o.id==='cow' && !o.moving && o.variant===1)) {
        const g=surface(image.width,image.height);
        g.translate(image.width,0);
        g.scale(-1,1);
        g.drawImage(image,0,0);
        image=g.canvas;
      }
      if(o.name==='Reader'&&o.face==='down'){
        const g=image.getContext('2d'),x=image.width/2,y=image.height-12;
        g.fillStyle='#412320';g.fillRect(x-7,y-1,14,8);
        g.fillStyle='#f5d99c';g.fillRect(x-6,y,5,5);g.fillRect(x+1,y,5,5);
      }
      if(pets)image=delegation(image,pets===2);
      const mask=image.getContext('2d').getImageData(0,0,image.width,image.height).data;
      cache.set(key,{image,mask});
    }
    return cache.get(key);
  };
}

export function raft() {
  return sprite(39,24,({box,line})=>{
    for(let i=-2;i<=2;i++) {
      const x=i*7;
      box(x-3,-21,7,21,'#38292b');
      box(x-2,-20,5,18,'#966644');
      box(x-2,-20,2,17,'#cc9259');
    }
    for(let j of [-18,-6]){
      box(-18,j,37,3,'#462e27');
      line(-18,j,18,j,'#d8b17a');
    }
  });
}
