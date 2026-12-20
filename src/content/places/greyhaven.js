import {rng} from '../../random.js';

const spawn = {x:30, y:23.5};
const garden = {x:21.8, y:27.1, width:5.8, height:3.45};
export const greyhaven = {
  id:'greyhaven', name:'Greyhaven', width:60, height:46, spawn, garden,
  coast: [
    [8,18],[12,15],[12.4,11],[16,8],[21,8.2],[24,6],[30,7],[33,5.7],
    [39,7],[41,10],[46,11],[50,15],[48,19],[45.6,19.4],[43,22.4],
    [41,22.5],[39.5,25],[37,25.8],[36.2,27.9],[38,30],[34.3,32.7],
    [29.6,32],[26.6,34.5],[25,37],[20,38.4],[16,36],[15,33],[11,30],
    [12,26],[8.5,24.8],[7,21]
  ],
  paths: [
    [[10,21],[14,21.7],[20,22],[25,23.7],[30,23.5],[32.5,24],[35,23],[39,23.7]],
    [[25.6,21.8],[25,23.7],[25.6,27],[24.8,30],[21,35]],
    [[30,23.5],[30.4,21.6],[31.7,19],[31,16],[27,13.4],[23.2,13],[19.8,11]],
    [[35.5,20],[35,22.8],[38.8,20.1],[40.6,19],[43,18.8],[46,15]],
    [[15,21.8],[17,18.5],[22,16],[23.2,13]],
    [[32.5,24],[31,25.8],[31.4,28],[33.6,30.2],[34.4,32]]
  ],
  populate
};

function populate({put,objects,depth,path}) {
  const random = rng(1922);
  const scatter = (id,coords) => coords.forEach(([x,y],i)=>put(id,x,y,i%6));
  put('tent',25.1,21.85);
  put('chest',28.44,22.44);
  put('lodge',32,18.35);
  put('lodge',40.3,18.6,1);
  put('tent',17.6,17.65,1);
  put('well',36.1,20.98);
  put('fire',32.85,22.96);
  put('elder',34.96,21.85);
  put('farmer',23.65,24.85);
  put('fisher',35.25,29.66);
  put('grave',20,10.8);
  scatter('cow',[[20.2,21.12],[17.85,22.95]]);
  scatter('hen',[[26.9,25.14],[29.4,25.85],[25.4,28.3],[19.55,24.15]]);
  for(const [x,y,n] of [[18.6,24.72,4],[18.65,29.02,6],[15.8,19.8,3],[33,17.4,4]]){
    for(let i=0;i<n;i++) put('fence',x+i,y+.09*Math.sin(i*2+x),i);
  }
  for(let j=0;j<3;j++) for(let i=0;i<6;i++) {
    put('barley',garden.x-2.36+i*.94+random()*.15,garden.y-1+j*1.11+random()*.24,i+j*6);
  }
  scatter('oak',[[20.6,18.7],[22.4,31.2],[40.4,22.3],[34.45,15.6],[27,17.9],[12,24.3]]);
  scatter('birch',[[22.65,17.8],[17.2,26.8],[27.5,29.6],[39.2,14.8],[15.2,22.6]]);
  scatter('pine',[[16.35,27.7],[15.8,20.35],[17.64,28.85],[23.65,15.25],[25,15.75],
    [29.12,17.45],[30.86,14],[35.6,17.25],[37.25,17.7],[41.55,22.2],[34.05,27.67],[32.2,28.8]]);
  scatter('snag',[[18.2,10.65],[38.7,23.8],[28.7,15.5],[16.7,32.8]]);
  scatter('rock',[[36.2,25.35],[37.25,24.8],[29.25,28.5],[21.24,19.45],[33.3,26.65],[21.8,11.75]]);
  scatter('bush',[[26.9,18.9],[37.68,21.75],[21.35,18.86],[27,28.5],[33.45,27.8],[28.8,19.5]]);
  scatter('driftwood',[[39.16,24.35],[29.6,31.25],[43.25,21.55],[19.4,37.25],[11,24.3],[14.36,14.15]]);
  scatter('reeds',[[37.9,24.66],[39.6,23.15],[35.9,26.74],[35.76,27.37],[32.87,31.44],[31.9,31.67]]);
  // Leave the village and the grave clearing hand placed. Seed the outskirts
  // in loose groves with separate spacing for tree trunks and undergrowth.
  for (let i=0;i<1200;i++) {
    const x=7+random()*44, y=6+random()*33, shore=depth(x,y);
    if (shore<.15 || path(x,y)<1.24 || Math.hypot(x-20,y-11)<3) continue;
    if (x>15 && x<42 && y>14.25 && y<30.2) continue;
    const grove=Math.sin(x*.5)+Math.cos(.72*y)+random()>.25;
    const pool=shore<1.35 ? ['rock','reeds'] : grove ? ['pine','pine','oak','birch'] : ['bush','rock'];
    const id=pool[Math.floor(random()*pool.length)];
    const space=grove?1.68:1.28;
    if (objects.some(o=>Math.hypot(x-o.x,y-o.y)<space)) continue;
    put(id,x,y,Math.floor(random()*10));
  }
}
