import {crescent,passageSite,mangoSite,mangoClearing} from './crescent.js';
import {cave} from './underhaven-style.js';
import {opposite} from '../../game/correspondence.js';
import {plantSpaced} from '../../game/growth.js';
import {noise,rng} from '../../random.js';
import {underhavenResidents} from '../characters.js';

// Settlement anchors written in the upper island's coordinates. The
// underside has its own homes and roads within the same reflected coast.
const districts=[
  {name:'Lantern Quay',at:[96,91],homes:[[-10,-7],[8,-9],[13,-3],[-14,2]],patrols:5},
  {name:'Market Hollow',at:[98,63],homes:[[-11,-8],[0,-9],[12,-5],[-12,5],[9,6]],patrols:7},
  {name:'Mothwood',at:[44,79],homes:[[-9,-6],[5,-8],[10,5],[-8,5]],patrols:5},
  {name:'West Root',at:[43,45],homes:[[-9,-6],[5,-7],[12,4],[-10,5]],patrols:5},
  {name:'The Library',at:[112,37],homes:[[-9,-5],[8,-9],[13,3],[-8,5]],patrols:6},
  {name:'Blue Cap Terrace',at:[153,52],homes:[[-12,-5],[0,-8],[11,4],[-8,6]],patrols:5},
  {name:'The Quiet Pools',at:[152,91],homes:[[-10,-7],[3,-8],[10,4],[-9,5]],patrols:5}
];
const reflect=(x,y)=>opposite(crescent,{x,y});
const paths=[...crescent.paths];
for(const {at:[x,y],homes} of districts)
  for(const [dx,dy] of homes)paths.push([[x,y],[x+dx,y+dy+1]]);
const texture=noise(331);
export const underhaven={
  id:'underhaven',name:'Underhaven',exploring:true,inverted:true,
  width:crescent.width,height:crescent.height,coast:crescent.coast,paths,
  spawn:reflect(...districts[0].at),
  cliff:(x,y)=>{const p=reflect(x,y);return crescent.cliff(p.x,p.y);},
  environment:cave,
  populate({put,objects,depth,path}){
    const door=reflect(passageSite.x,passageSite.y);
    put('gate',door.x,door.y);
    put('folio',82,95);
    const fruit=opposite(crescent,mangoSite);
    put('mango',fruit.x,fruit.y,1);
    put('hollow',42,63);
    put('colonel',96,40);
    const reserved=(x,y)=>mangoClearing(x,y,fruit)||[[42,63],[96,40],[82,95],[door.x,door.y]].some(([u,v])=>Math.abs(x-u)<6&&y>v-4&&y<v+10);
    const random=rng(54091),homes=[],patrols=[];
    const land=(x,y)=>depth(x,y)>1.5&&underhaven.cliff(x,y)>1.5;
    let n=0;
    for(const [i,{at:[x,y],homes:offsets,patrols:count}] of districts.entries()){
      for(const [j,[dx,dy]] of offsets.entries()){
        const p=reflect(x+dx,y+dy);
        if(!land(p.x,p.y))continue;
        const o=put('rootHome',p.x,p.y,j===1&&[1,4].includes(i)?12+i:j+i*3);
        homes.push(o);
      }
      // Short, separated walking routes in the open centre of each district.
      const c=reflect(x,y);
      for(let j=0;j<count;j++){
        const a=(j/count)*Math.PI*2,dx=Math.cos(a)*4.4,dy=Math.sin(a)*4.4;
        const px=c.x+dx,py=c.y+dy;
        // Keep the quay dwelling and market approaches clear of foot traffic.
        const direction=(i===0&&j===1)||(i===1&&j===5)?-1:1;
        const end=[px-Math.sin(a)*2*direction,py+Math.cos(a)*2*direction];
        if(!land(px,py)||!land(...end))continue;
        const variant=underhavenResidents[n++%underhavenResidents.length].variant;
        const o=put('islander',px,py,variant,end);
        o.name=underhavenResidents.find(r=>r.variant===variant).name;
        patrols.push(o.routine);
      }
      for(let j=0;j<5;j++){
        const a=j*2.4+i,p={x:c.x+Math.cos(a)*7,y:c.y+Math.sin(a)*7};
        if(!reserved(p.x,p.y)&&land(p.x,p.y))put('glowcaps',p.x,p.y,(i+j)%12);
      }
    }
    const nearHome=(x,y,gap)=>homes.some(o=>Math.hypot(x-o.x,y-o.y)<gap);
    const nearPatrol=(x,y)=>patrols.some(p=>Math.abs(x-p.x)<4&&Math.abs(y-p.y)<4);
    const clearing=(x,y)=>districts.some(({at})=>{const c=reflect(...at);return Math.hypot((x-c.x)/15,(y-c.y)/11)<1;});
    const {crowded}=plantSpaced(12500,()=>{
      const x=4+random()*(underhaven.width-8),y=4+random()*(underhaven.height-8);
      if(reserved(x,y)||Math.hypot(x-door.x,y-door.y)<5||!land(x,y)||path(x,y)<2.7||clearing(x,y)||nearHome(x,y,7)||nearPatrol(x,y))return;
      return {x,y,gap:7.8+texture(x/7,y/7)*1.1};
    },(x,y)=>put('rootSpire',x,y,Math.floor(random()*12)));
    for(let y=3;y<underhaven.height-3;y+=2)for(let x=3;x<underhaven.width-3;x+=2){
      const u=x+(random()-.5)*1.8,v=y+(random()-.5)*1.8;
      if(reserved(u,v)||!land(u,v)||path(u,v)<1.35||nearHome(u,v,2.4)||crowded(u,v,.8)||nearPatrol(u,v))continue;
      if(random()<(clearing(u,v)?.81:.27))continue;
      put(random()<.28?'glowcaps':'plume',u,v,Math.floor(random()*12));
    }
  }
};
