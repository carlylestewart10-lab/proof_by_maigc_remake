import {branch,fruit,cage} from '../../game/monkey.js';
import {funeral} from '../../game/procession.js';
import {plantSpaced} from '../../game/growth.js';
import {islanders,boatCrew} from '../characters.js';
import {rng,noise} from '../../random.js';

const crag=noise(462),growth=noise(885);
const gateX=117;
function cliff(x,y){
  const rim=12+.0035*(x-96)**2+5*Math.sin(x/18)+3*Math.cos(x/9);
  return Math.min(x-5,187-x,y-rim)+3*crag(x/7,y/8)+.65*crag(x*1.4,y);
}
let gy=4;
while(cliff(gateX,gy)<.75)gy+=.25;
export const mangoSite={x:136,y:37};
// Both halves need clear ground and enough space in front for the tallest
// foreground canopy (236 pixels, or just under 15 ground tiles).
export const mangoClearing=(x,y,site=mangoSite)=>
  Math.abs(x-site.x)<10&&y>site.y-5&&y<site.y+16;
export const passageSite={x:gateX,y:gy+1.3};
const clusters=[
  [[38,76],[52,81]],
  [[29,43],[43,37],[58,45]],
  [[83,60],[98,54],[114,62]],
  [[104,32],[119,34]],
  [[147,47],[161,54]],
  [[145,89],[159,83]]
];
const clearings=[[44,79,14,9],[43,45,22,11],[98,63,24,10],[112,37,17,10],[153,52,17,10],[152,91,17,10],[94,92,16,9]];
const paths=[
  [[98,63],[88,66],[76,65],[67,65]],[[153,52],[151,61],[150,69]],
  [[94,96],[93,86],[87,78],[91,70],[98,63],[95,49],[103,40],[112,37],[117,22]],
  [[91,70],[77,76],[64,82],[44,79],[34,70],[35,57],[43,45],[61,47],[76,43],[95,49]],
  [[98,63],[117,72],[132,79],[152,91],[165,77],[162,64],[153,52],[139,40],[128,40],[112,37]],
  [[93,86],[105,91],[117,95],[135,96],[152,91]],
  [[44,79],[30,89],[23,101]],[[43,45],[29,46],[23,56]],
  ...clusters.map(group=>group.map(([x,y])=>[x,y+1]))
];
function clearing(x,y){
  return clearings.some(([a,b,w,h])=>Math.hypot((x-a)/w,(y-b)/h)<.77+growth(x/5,y/5)*.17);
}
export const crescent={
  id:'crescent',exploring:true,name:'Crescent Bay',width:192,height:132,spawn:{x:94,y:95},cliff,
  coast:[[-4,-4],[196,-4],[196,133],[180,130],[173,119],[165,121],[160,113],[148,108],
    [133,103],[125,105],[116,103],[105,99],[96,100],[87,98],[75,105],[64,103],
    [57,112],[47,109],[41,110],[30,115],[22,116],[16,125],[8,126],[-4,132]],
  paths,
  arrivalConsumes:['biscuits'],
  itemNotes:{fibre:'Gather tough stems from ferns and leafy thickets in the jungle.'},
  encounterArea:(x,y)=>y<84+5*growth(x/14,y/16),
  environment:{ground:{turf:['#172f2c','#234438','#32583e','#426847','#52764b','#638550','#809254']}},
  populate({put,objects,depth,path}){
    const r=rng(484);
    let resident=0,bridge=0;
    for(const group of clusters){
      const homes=group.map(([x,y],i)=>put('treehouse',x,y,resident+i));
      const network=homes.map(({x,y})=>({x,y}));
      for(let i=1;i<homes.length;i++){
        const a=homes[i-1],b=homes[i];
        const span=[a.x+3.2,a.y-5.2,b.x-3.2,b.y-5.2];
        network.push({span});
        const o=put('bridge',(span[0]+span[2])/2,Math.max(span[1],span[3])+0.8,bridge++);
        o.span=span;o.deck=a;
        put('islander',a.x+1,a.y-5.2,resident++,[a.x+3.2,a.y-5.2]).deck=a;
        // A patrol crosses the entire bridge, not just the landing.
        put('islander',span[0],span[1],resident++,span.slice(2)).deck=a;
      }
      for(const home of homes){
        home.network=network;
        put('islander',home.x-3,home.y-5.5,resident++,[home.x+3,home.y-5.5]).deck=home;
      }
    }
    function patrol(x,y,u,v,id='islander'){
      return put(id,x,y,resident++,[u,v]);
    }
    for(const group of clusters){
      for(const [x,y] of group)patrol(x-2,y+2,x+3,y+2);
    }
    for(const [x,y,u,v] of [[93,86,87,78],[91,70,95,64],[77,76,64,82],[35,57,43,45],
      [61,47,76,43],[103,40,112,37],[117,72,132,79],[162,64,153,52],[139,40,128,40],
      [93,86,105,91],[30,89,23,101],[105,91,117,95]])patrol(x,y,u,v);
    for(const [index,[x,y,u,v]] of [[84,94,90,96],[99,96,104,96],[110,98,115,99]].entries()){
      const {name,variant}=boatCrew[index];
      const o=put('boatman',x,y,variant,[u,v]);o.name=name;o.voice=name;
      resident=Math.max(resident,variant+1);
    }
    for(const [i,[x,y]] of [[83,100],[96,102],[106,104],[116,106],[125,108]].entries())
      put('canoe',x,y,i);
    put('healer',100,62.5,resident++);
    for(const [i,[x,y]] of [[84,96],[99,97],[111,99]].entries())put('boatgear',x,y,i);
    const gate=put('gate',passageSite.x,passageSite.y);
    // These short patrols use the same resident movement as villagers.
    patrol(73,77,76,76,'snake');
    patrol(95,45,95,48,'snake');
    patrol(134,80,137,79,'snake');

    const homes=clusters.flat(),groundPatrols=objects.filter(o=>o.routine&&!o.deck).map(o=>o.routine);
    function nearPatrol(x,y,radius){
      return groundPatrols.some(({x:a,y:b,dx,dy})=>{
        const t=Math.max(0,Math.min(1,((x-a)*dx+(y-b)*dy)/(dx*dx+dy*dy)));
        return Math.hypot(x-a-t*dx,y-b-t*dy)<radius;
      });
    }
    function open(x,y){
      return clearing(x,y)||depth(x,y)<8||y>87+8*growth(x/14,y/16);
    }
    // Extend each clearing towards the camera by the height of a canopy.
    const protectedSites=[[76,65,16,9],[98,63,8,5],[151,61,10,6],[150,69,7,4],[44,81,12,6],[117,gate.y,7,4]];
    function land(x,y){
      if(mangoClearing(x,y)||protectedSites.some(([a,b,w,h])=>Math.abs(x-a)<w&&y>b-h&&y<b+h+10))return false;
      return cliff(x,y)>1.4 && depth(x,y)>1.8 && Math.hypot(x-gate.x,y-gate.y)>5;
    }
    // Seeded canopy placement, with density changing gradually across the map.
    const {plants:trees,crowded}=plantSpaced(10000,()=>{
      const x=5+r()*182,y=8+r()*117;
      if(!land(x,y)||path(x,y)<1.9||nearPatrol(x,y,1.65)||open(x,y))return;
      if(homes.some(([a,b])=>Math.abs(x-a)<4.8 && y>b-7 && y<b+4))return;
      return {x,y,gap:3.75+growth(x/12,y/12)*.45};
    },(x,y)=>{
      const f=r(),id=f<.39?'banyan':f<.71?'kapok':'palm';
      return put(id,x,y,Math.floor(r()*12));
    });
    // Fill the understory separately from the trees. Solid leafy thickets
    // constrain movement, while ferns fill gaps; paths and patrols stay clear.
    for(let v=8;v<125;v+=1.7)for(let u=5;u<187;u+=1.7){
      const x=u+(r()-.5)*1.5,y=v+(r()-.5)*1.5;
      if(!land(x,y)||path(x,y)<1.47||nearPatrol(x,y,1.55))continue;
      if(homes.some(([a,b])=>Math.abs(x-a)<2.6 && y>b-2 && y<b+2.6))continue;
      if(crowded(x,y,.76))continue;
      const field=open(x,y);
      if(r()<(field?.84:.08))continue;
      const id=field||r()<.46?'fern':'broadleaf';
      const variant=Math.floor(r()*12);
      // The thicket footprint extends north of its base. Keep its entire
      // collision box away from walking routes without reseeding the jungle.
      if(id==='broadleaf'&&nearPatrol(x,y-.65,1.41))continue;
      put(id,x,y,variant);
    }
    const monkeyTrees=trees.filter(o=>o.id==='banyan');
    for(const [x,y] of [[24,60],[58,63],[70,38],[80,69],[121,49],[135,66],[164,72],[103,24],[136,86]]){
      const distance=o=>Math.hypot(o.x-x,o.y-y);
      monkeyTrees.reduce((a,b)=>distance(a)<distance(b)?a:b).monkey=true;
    }
    put('coffin',76,65);
    put('grave',71.6,64.8);
    funeral(put);
    for(const o of objects)if(['coffin','grave','lilies'].includes(o.id))o.ceremony=true;
    put('inventor',151,61);
    put('plumb',147,62);
    put('mirror',155,62);
    put('hollow',150,69);
    put('mango',mangoSite.x,mangoSite.y);
    put('ambassador',cage.x,cage.y-1);
    for(let i=1;i<=10;i++){
      const t=i/11;
      put('slice',fruit.x+(cage.x-fruit.x)*t,fruit.y+(cage.y-fruit.y)*t+Math.sin(3*t)*.65,i);
    }
    put('basket',fruit.x,fruit.y);
    put('perch',branch.x,branch.y);
    Object.assign(put('monkey',branch.x,branch.y),{hidden:true,mobile:true});
    for(const o of objects){
      if(o.id==='islander'&&!o.funeral)o.name=islanders[o.variant].name;
      if(o.routine)o.routine.time+=o.variant*1.71;
    }
  }
};
