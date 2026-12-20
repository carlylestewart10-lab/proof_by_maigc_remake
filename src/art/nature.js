import {sprite} from './pixels.js';
import {rng} from '../random.js';

// Leaf ramps run from the cool underside through the sun-facing leaf tips.
const ramps = {
  oak: ['#233f36','#1d5744','#30744a','#569343','#7ab337','#a6cd48','#d3e969'],
  lime: ['#344636','#3d6537','#5e8940','#87ab39','#aec940','#cddd56','#e7e978'],
  amber: ['#69373a','#914639','#be5930','#de752d','#ef9937','#ffc645','#ffe679'],
  red: ['#573041','#813643','#ad3842','#d44339','#e75a32','#ff913e','#ffc958'],
  pine: ['#1d3638','#1c4943','#20614d','#307956','#409356','#72b35d','#add869'],
  birch: ['#3b493b','#427046','#609348','#8fb73f','#add552','#d8e868','#fff8ac'],
  dusk: ['#312e4c','#4b3767','#645190','#9765aa','#c37cc6','#e892c7','#ffc7d8'],
  bush: ['#264534','#2b6038','#3a7a3d','#5a9a38','#85b53b','#b4cf46','#e2e869']
};

function crown(p, random, ramp, x, y, w, h, level) {
  const {oval, box, dot} = p;
  const c = n => ramp[Math.max(0,Math.min(6,n))];
  oval(x,y,w,h,c(level));
  // Overlapping scallops, with individual sprays for a crisp leaf silhouette.
  for(let i=0; i<w*1.8; i++){
    const a = random()*Math.PI*2;
    const u = Math.round(x + (w-1)*Math.cos(a)), v = Math.round(y+(h-1)*Math.sin(a));
    oval(u,v,1+random()*2,1+random()*2,c(level));
    if(random()<.4) box(u-2,v-2,2,1,c(level));
  }
  oval(x-1,y-2,w-1,h-1,c(level+1));
  for(let i=0;i<w*h*.7;i++){
    const a=random()*Math.PI*2, r=Math.sqrt(random());
    const u=Math.cos(a)*r*w, v=Math.sin(a)*r*h;
    const light = level + (v+u*.42 < -h*.26 ? 2 : v+u*.42 < h*.48 ? 1 : 0);
    const k = light + (random() < .18 ? 1 : 0) - (random()<.2 ? 1 : 0);
    const j=x+Math.round(u), l=y+Math.round(v);
    box(j,l,2+random()*2,1,c(k));
    if (random()<.64) box(j+1,l-1,2,1,c(k));
    if (random()<.36) dot(j-1,l+1,c(k-1));
  }
}

export function tree(type, seed) {
  const r = rng(3751+seed*974), ramp=ramps[type];
  const fir = type==='pine';
  const pale = type==='birch';
  return sprite(62,82,p=>{
    const {box, dot, oval, line, poly} = p;
    const bark=pale?['#383841','#797069','#c5bfa4','#fff1c5']:['#382c2b','#644032','#915334','#c37a41'];
    poly([-9,-1,-5,-6,-4,-24,3,-28,5,-6,10,-1,4,-2,2,0,-4,0,-4,-2],bark[0]);
    poly([-7,-2,-3,-7,-3,-24,2,-30,3,-5,6,-2,1,-4,-1,-1,-4,-4],bark[1]);
    box(-3,-18,4,13,bark[2]);
    line(-3,-12,-3,-6,bark[3]); line(-3,-6,-5,-4,bark[2]);
    line(0,-13,-1,-3,bark[2]); line(2,-10,3,-4,bark[0]);
    line(-1,-12,-10,-23,bark[0],3); line(-1,-10,10,-22,bark[0],3);
    line(-2,-12,-9,-21,bark[2]); line(1,-11,9,-20,bark[1]);
    for (let i=0;i<8;i++) box(r()*4-3,-6-r()*12,pale?2:1,1,bark[Math.floor(r()*3)]);
    if (fir) {
      const height=49+Math.floor(14*r());
      for(let row=0;row<7;row++) {
        const y=-11-row*height/8, w=19-row*2;
        const top=y-height/3;
        poly([-w,y-4,0,top,w,y-4,w-5,y-3,w-1,y,0,y-2,-w+3,y],ramp[0]);
        for(let i=0;i<48;i++){
          const dx=(r()*2-1)*w, dy=r()*4-4-Math.abs(dx)*.23;
          const k=dx<0?2:1;
          line(dx*.6,y+dy-8,dx,y+dy,ramp[k+Math.floor(r()*2)],2);
          line(dx*.6,y+dy-8,dx-1,y+dy-3,ramp[k+1+Math.floor(r()*2)]);
        }
        line(-w*.1,top,-w*.8,y-8,ramp[4],2);
        for (let i=0;i<16;i++) dot(-r()*w*.7,y-6-r()*6,ramp[5]);
      }
      return;
    }
    const shift=Math.round(r()*6-3), tall = pale?10:Math.floor(r()*6);
    const w = pale ? 14 : 21;
    const left = -w*.6, right=w*.6;
    const clumps=[
      [0,-30, w, 18,0], [left,-23,9,8,0],[right,-22,9,7,0],
      [0,-19,10,6,0], [right+2,-32,9,9,1], [left-1,-32,10,9,1],
      [4+shift,-35,11,11,1], [right-1,-41-tall,8,7,2],
      [left+4,-42-tall,10,9,2], [0,-47-tall,10,9,2],
      [right,-28,7,6,2], [-3,-27,9,7,2],
      [left,-35,8,7,3], [2,-38-tall*.6,9,7,3],
      [-4+shift,-48-tall,8,6,3]
    ];
    for(const [x,y,a,b,l] of clumps) crown(p,r,ramp,Math.round(x+3*r()-1),Math.round(y+3*r()-1),a,b,l);
    if(seed%3===0 && !pale) {
      for(let i=0;i<10;i++) {
        const x=-15+r()*30, y=-24-r()*19;
        oval(x,y,1,1,ramp[2]); dot(x,y-1,ramp[6]);
      }
    }
  });
}

export function bush(seed, berries=false) {
  const r=rng(188+seed*711);
  return sprite(30,21,p=>{
    for(const [x,y,n] of [[0,-6,0],[6,-6,1],[-6,-6,1],[0,-10,2],[-5,-8,2]]) crown(p,r,ramps.bush,x,y,5,4,n);
    if(berries) for(const [x,y] of [[-8,-9],[-5,-7],[-2,-12],[1,-6],[5,-11],[8,-8]]){
      p.oval(x,y,1,1,'#812638');p.box(x-1,y-1,2,2,'#f23f39');p.dot(x-1,y-1,'#ffad76');
    }
  });
}

export function stone(seed, small=false) {
  const r=rng(134+seed*42);
  return sprite(38,32,({poly,line,dot,box})=>{
    const colors=['#393641','#585363','#767682','#94979a','#b7bcb2','#e2d9b7'];
    function chunk(x,y,w,h) {
      const t=y-h, u=x-w, v=x+w, z=x-w*.55;
      poly([u,y-2,u+1,t+h*.4,z,t,x+w*.4,t-1,v-1,t+h*.36,v,y-3,x+w*.6,y,u+2,y],colors[0]);
      poly([u+1,y-3,u+2,t+h*.4,z,t+1,x+w*.4,t,v-2,t+h*.4,v-1,y-4,x+w*.6,y-1,u+2,y-1],colors[1]);
      poly([u+2,y-4,u+2,t+h*.4,z,t+1,x+w*.4,t,x+w*.25,y-h*.22,z,y-2],colors[3]);
      poly([u+2,t+h*.42,z,t+1,x+w*.4,t,v-3,t+h*.28,x-2,t+h*.5],colors[4]);
      line(z,t+1,x+w*.4,t,colors[5]);
      line(u+2,t+h*.42,z,t+1,colors[5]);
      for(let i=0;i<w;i++) box(x-w*.65+r()*w,y-h*.51+r()*h*.32,1+2*r(),1,colors[2+Math.floor(3*r())]);
      dot(x,y-2,colors[2]);
    }
    if(!small) chunk(2,-3,9+r()*5,12+Math.floor(r()*10));
    chunk(-6,-1,5+r()*3,6+r()*5);
    chunk(8,-1,4,4);
  });
}

export function reeds(seed) {
  const r=rng(4821+seed*810);
  return sprite(24,20,({line,box})=>{
    for(let i=0;i<19;i++) {
      const x=r()*16-8,y=-8-r()*10+Math.abs(x)*.5;
      line(x*.6,-1,x,y,'#365733',2);
      line(x*.6,-3,x,y,['#87a739','#bad34b','#e4d867','#65962e'][i%4]);
      if (i%6===0) box(x,y,2,4,'#9d552b');
    }
  });
}
