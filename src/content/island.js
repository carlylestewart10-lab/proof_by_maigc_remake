// Coordinates are in tiles. Hand-placed roads, bridges and clearings come
// first. Seeded habitat rules only fill the gaps between them.
import {rng} from '../random.js';
import {types} from './entities.js';

export const width = 184, height = 144;
export const spawn = {x:82,y:73.5};
export const sites = [
  {x:82,y:73.5,name:'Bramblewick',kind:'home'},
  {x:43,y:39,name:'Pinewatch',kind:'beacon'},
  {x:61,y:64,landing:{x:60,y:72},name:'Lilymere',kind:'water'},
  {x:34,y:82,landing:{x:34,y:83.5},name:'Westlight',kind:'tower'},
  {x:59,y:106,name:'Starfall Wood',kind:'ruin'},
  {x:80,y:115,name:'Ferry End',kind:'home'},
  {x:117,y:93,name:'Barley Mill',kind:'mill'},
  {x:137,y:57,name:'Ember Orchard',kind:'beacon'},
  {x:100,y:28,name:'The Old Court',kind:'ruin'},
  {x:157,y:108,needsRaft:true,name:'Wisp Isle',kind:'beacon'}
];
export const bridges = [38,73.5,102];
const sin = Math.sin, cos=Math.cos;
export const river = y=>90.5+sin((y-73.5)*.19)*2.6+sin((y-73.5)*.082)*4.8;
export const onBridge=(x,y)=>bridges.some(b=>Math.abs(b-y)<1.12&&Math.abs(x-river(b))<=5.5);
export function district(x,y) {
  if(x>144&&y>95)return 9;
  let nearest=0, dist=Infinity;
  sites.forEach((site,i)=>{
    const d=(x-site.x)**2+(y-site.y)**2;
    if(d<dist){nearest=i;dist=d;}
  });
  return nearest;
}
export function habitat(x,y) {
  const dx=x+sin(y*.31)*2,dy=y+cos(x*.19)*3;
  if(dx<82&&dy<53)return 'pine';
  if(dx>114&&dy<76)return 'amber';
  if(dy>87&&dx<73 || dx>146&&dy>94)return 'dusk';
  if(dx>96&&dy>79)return 'lime';
  return 'oak';
}
function land(x,y) {
  const u=x-87,v=y-71;
  const rough = 1.7*sin(.26*x+.18*y)+.95*cos(.54*y-.33*x)+.46*sin(.84*x+.73*y)+.32*cos(x*1.32-y*.89);
  let coast = (1-Math.hypot(u/68,v/54))*56+rough+2.7*sin(y*.14-x*.09)+3*sin(.18*y+.12*x);
  const branch = Math.abs(x-river(y))-2.65-.55*sin(y*.31)+rough*.12;
  const lake = (Math.hypot((x-59)/10,(y-63)/7)-1)*8+rough*.5;
  const pond = Math.hypot(x-118,y-50)-6+rough*.34;
  const bay = Math.hypot(x-32,y-108)-14+rough;
  coast = Math.min(coast,branch,lake,pond,bay);
  return Math.max(coast, 9-Math.hypot(x-157,y-108)+rough*.6,
    5-Math.hypot(x-27,y-32)+rough*.45, 5-Math.hypot(x-116,y-130)+rough*.4);
}

const routes=[
  [[34,82],[42,81],[48,76],[55,75],[64,77],[69,74],[75,73.5],[82,73.5],[89,73.5],[97,73.5],[102,73],[111,76],[120,74],[130,71],[134,65],[137,57]],
  [[43,39],[50,40],[57,37],[69,40],[79,38],[101,38],[109,36],[119,32],[129,41],[137,57]],
  [[43,39],[44,52],[40,61],[42,70],[48,76],[48,84],[53,95],[59,106],[72,103],[80,102],[102,102],[111,97],[117,93],[126,91],[138,96]],
  [[76.5,70],[76.5,73.5]],
  [[82,73.5],[81,69],[79,65],[80,59],[77,51],[79,38]],
  [[82,73.5],[82,77],[84,81],[82,88],[76,96],[80,102],[78,108],[80,115]],
  [[100,28],[101,38],[102,44],[106,55],[103,63],[102,73],[107,82],[117,93],[114,103],[118,112]],
  [[64,77],[64,84],[69,91],[76,96]],
  [[111,76],[119,63],[129,64],[134,65]]
];

export const gardens = [[76,78,3.8,2.1],[117,88,6,2.4],[121,97,4,2],[77,111,3,2]];
export function inGarden(x,y) {
  return gardens.some(([u,v,w,h])=>Math.abs(x-u)<w&&Math.abs(y-v)<h);
}

export function makeIsland() {
  const res=4, cols=width*res, len=cols*height*res;
  const shore = new Float32Array(len), trails = new Float32Array(len).fill(8);
  for(let i=0;i<len;i++) shore[i]=land(i%cols/res,Math.floor(i/cols)/res);
  const idx=(x,y)=>Math.round(y*res)*cols+Math.round(x*res);
  const depth=(x,y)=>shore[idx(x,y)]??-25;
  const path=(x,y)=>trails[idx(x,y)]??8;
  const water=(x,y)=>depth(x,y)<0&&!onBridge(x,y);
  for (const route of routes) for(let j=1;j<route.length;j++){
    const [a,b]=route[j-1], [c,d]=route[j];
    const n=Math.ceil(Math.hypot(c-a,d-b)*res);
    for(let k=0;k<=n;k++){
      const x=a+(c-a)*k/n, y=b+(d-b)*k/n;
      for(let i=-12;i<=12;i++) for(let l=-12;l<=12;l++){
        const p=idx(x+i/res,y+l/res);
        trails[p]=Math.min(trails[p],Math.sqrt(i*i+l*l)/res);
      }
    }
  }
  const objects=[], buckets = new Map();
  const rand=rng(122346);
  const key=(x,y)=>Math.floor(x/4)+Math.floor(y/4)*1000;
  function near(x,y,r=3) {
    const found=[];
    for(let i=Math.floor((x-r)/4);i<=Math.floor((x+r)/4);i++)
      for(let j=Math.floor((y-r)/4);j<=Math.floor((y+r)/4);j++){
        const list=buckets.get(i+1000*j);
        if(list) for(const o of list) if(Math.abs(o.x-x)<=r&&Math.abs(o.y-y)<=r)found.push(o);
      }
    return found;
  }
  function put(id,x,y,text='',variant=0) {
    const o={id,x,y,text,variant,uid:id+'@'+Math.round(x*100)+','+Math.round(y*100)};
    if(!types[id]) throw Error('Missing entity '+id);
    objects.push(o);
    const k=key(x,y);
    if(!buckets.has(k))buckets.set(k,[]);
    buckets.get(k).push(o);
  }
  const row=(id,coords)=>coords.forEach(pair=>put(id,...pair));
  const fence=(a,b,y)=>{for(let x=a;x<=b;x++)put('fence',x,y);};
  put('cottage',76.5,71.2,'The apprentice’s cottage. A note on the door reads “I put the raft plans in your pack. Look for me by the bridge. — Orin”');
  put('sign',83.65,72.8,'West to the lighthouse. East across the bridge to Barley Mill. North to Pinewatch. Light the three waystones with your wand.');
  put('chest',79.9,71.2);
  put('keeper',86.1,76.85,'Look for three waystones on your map. Pinewatch, Ember Orchard and Wisp Isle. You’ll need a raft to reach the last one. I left an axe and a pick on your belt.');
  put('hen',77.9,74.9);put('hen',74.8,72.2);
  put('crate',73,71.3);
  fence(71.5,74.5,75.6);fence(78.5,79.5,75.6);fence(72,77,80.5);
  fence(68.5,71.5,71.5);
  row('oak',[[71.8,69.8],[73.5,66.2],[83.2,69.2],[81.1,64.9],[70,77.5],[87.8,81.1],[98,71],[93.8,68.4],[95.4,68]]);
  row('lime',[[69.4,70.5],[82.3,67.5],[78.8,80.3],[96.1,70.4],[72,78.8]]);
  row('amber',[[80.4,66.6],[96.5,77.4],[70.5,68]]);
  row('berryBush',[[81.3,70.3],[72.5,72.1],[85.8,79.5],[93.35,70.2],[97.6,75.8]]);
  row('bush',[[83.9,70.7],[79.7,76.2],[71,73.3],[98.7,76.1]]);
  row('reeds',[[85.3,71],[85.95,71.8],[91.7,69.8],[88.7,76.1],[89,76.5]]);
  row('boulder',[[84.8,76],[71.5,76.7],[83.8,69.6],[95.3,69.3]]);
  row('pebble',[[84.1,76.5],[86.7,78.1]]);
  row('lamp',[[73.7,72.6],[86.05,72.48],[95.15,72.48],[80.6,76]]);
  put('mill',116.5,92.3,'Barley Mill. The sails are still. A chart scratched into the door marks Wisp Isle to the southeast.');
  put('cottage',124,91,'The miller left supplies in the crate behind the pumpkins.',2);
  put('cottage',80,114.4,'Ferry End. The old ferry is gone. Build a raft in your pack and walk into the sea.',1);
  put('tower',34,81.5,'The Westlight log mentions a tiny island far to the north. Someone hid a star shard there.');
  put('cottage',134,53,'The orchard keeper has gone to watch the leaves turn.',1);
  row('crate',[[120,92],[119,95],[83.5,114],[37,82]]);
  row('chest',[[27,32],[116,130],[61,106],[102,27],[148,73],[159,107],[49,52],[37,78],[111,48],[130,84]]);
  row('hen',[[118,94],[121,91.8],[122,94],[78,116],[82,115.2]]);
  row('sign',[[101,72,'North to the Old Court. East to Ember Orchard. South to Barley Mill.'],
    [76,40,'West through the pines to the first waystone. East across the river to the Old Court.'],
    [49,74,'North to Pinewatch. South to Starfall Wood. Follow the sea west to the lighthouse.'],
    [114,94,'To Wisp Isle, head southeast. Combine four timber and two fibre in your pack.'],
    [79,100,'Ferry End lies to the south. Beyond the bay lies a lost shard.']]);
  for(const [x,y] of [[43,39],[100,28],[59,106],[137,57],[157,108]]) {
    if([43,137,157].includes(x))put('beacon',x,y);
    for(const [dx,dy] of [[-3,-3],[3,-3],[-4,1],[4,1],[-2.5,3],[2.5,3]])put('pillar',x+dx,y+dy);
  }
  for(const [x,y,w,h] of gardens) {
    for(let j=-h+1;j<h;j+=1.25)for(let i=-w+.65;i<w;i+=1.35) {
      if(rand()>.13) put('pumpkin',x+i,y+j);
    }
  }
  fence(111,122,85.4);fence(119,125,99.4);
  for(const b of [38,102])for(const dx of [-5,5])put('lamp',river(b)+dx,b-1.24);
  // Scatter in groves. Keep a generous corridor beside paths for movement.
  for(let i=0;i<9600;i++){
    const x=15+rand()*151, y=10+rand()*125;
    const d=depth(x,y);
    if(d<.18 || path(x,y)<1.74 || inGarden(x,y) || (Math.abs(x-82)<15&&Math.abs(y-73)<7.6))continue;
    if(sites.some(s=>Math.hypot(x-s.x,y-s.y)<4.7))continue;
    const local=near(x,y,5);
    if(local.some(o=>Math.hypot(x-o.x,y-o.y)<(o.id==='cottage'?4:1.12)))continue;
    const habitatId=habitat(x,y), roll=rand(), thick=sin(x*.47)+cos(y*.38)+sin((x+y)*.54)>.1;
    let id;
    if(d<1) {
      if (roll<.58)continue;
      id=roll<.92?'reeds':'pebble';
    } else if(roll<(thick?.62:.15)) {
      if(local.some(o=>Math.hypot(x-o.x,y-o.y)<1.94)) continue;
      id=rand()<.68?habitatId:({pine:'birch',oak:'lime',amber:'red',lime:'oak',dusk:'pine'})[habitatId];
    } else if(roll<.75&&!thick)continue;
    else id=['bush','bush','berryBush','boulder','pebble','bush','reeds'][Math.floor(rand()*7)];
    put(id,x,y,'',Math.floor(rand()*6));
  }
  return {objects,near,path,depth,water};
}
