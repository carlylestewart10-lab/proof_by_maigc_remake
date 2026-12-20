import {sprite} from './pixels.js';
import {rng} from '../random.js';

// Leaf ramps run from the cool underside through the sun-facing leaf tips.
const ramps = {
  oak: ['#172726','#20352f','#2b4635','#40583a','#606b40','#847e47','#b7a058'],
  pine: ['#14272a','#192e2e','#1e3b35','#274a3e','#365a45','#527157','#859665'],
  birch: ['#292c2a','#49372b','#60442d','#86502d','#ac6932','#c88443','#e3a857'],
  bush: ['#212d29','#2a372a','#394c32','#4a5b38','#606e41','#7b8849','#a9a95d']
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
  return sprite(76,82,p=>{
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
    for(const [x,y,a,b,l] of clumps) crown(p,r,ramp,Math.round(x+5*r()-2+(seed%5-2)*y/16),Math.round(y+5*r()-2),a,b,l);
    if(seed%3===0 && !pale) {
      for(let i=0;i<10;i++) {
        const x=-15+r()*30, y=-24-r()*19;
        oval(x,y,1,1,ramp[2]); dot(x,y-1,ramp[6]);
      }
    }
  });
}

export function bush(seed) {
  const r=rng(188+seed*711);
  return sprite(30,21,p=>{
    for(const [x,y,n] of [[0,-6,0],[6,-6,1],[-6,-6,1],[0,-10,2],[-5,-8,2]]) crown(p,r,ramps.bush,x,y,5,4,n);
  });
}

export function stone(seed) {
  const r=rng(134+seed*42);
  return sprite(38,32,({poly,line,dot,box})=>{
    const colors=['#27282a','#3e393b','#515052','#67605c','#7e7668','#a39982'];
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
    chunk(2,-3,9+r()*5,12+Math.floor(r()*10));
    chunk(-6,-1,5+r()*3,6+r()*5);
    chunk(8,-1,4,4);
  });
}

export function reeds(seed) {
  const r=rng(4821+seed*810);
  return sprite(24,20,({line,box})=>{
    for(let i=0;i<19;i++) {
      const x=r()*16-8,y=-8-r()*10+Math.abs(x)*.5;
      line(x*.6,-1,x,y,'#383c29',2);
      line(x*.6,-3,x,y,['#957238','#989458','#b6a260','#776438'][i%4]);
      if (i%6===0) box(x,y,2,4,'#774328');
    }
  });
}

export function snag(seed) {
  const r=rng(540+seed);
  return sprite(62,72,p=>{
    const {poly,line,box}=p;
    const ink='#242128';
    poly([-12,0,-5,-6,-2,-22,-7,-37,-4,-51,0,-45,-1,-32,4,-16,4,-6,12,0,0,-3],ink);
    line(-4,-46,1,-15,'#68432d',2);
    line(-1,-17,-5,-4,'#9a6741');line(1,-17,2,-2,'#604233');
    for(const d of [-1,1]) for(let j=0;j<3;j++){
      const y=-25-j*10+r()*4;
      const x=-j*2+d*(14+r()*8);
      line(-j*2,y,x,y-6,ink,3);
      line(-j*2,y,x,y-6,'#684333');
      line(x,y-6,x-3,y-16,ink,2);line(x-3,y-16,x+3*d,y-23,ink);
      line(x-4*d,y-5,x+5*d,y-10,ink);
    }
    if(!seed) {
      box(-6,-26,9,4,'#9a3027');box(-6,-26,8,1,'#c65837');
      line(-5,-25,-12,-19,'#a9352a',3);line(-12,-19,-16,-20,'#9a362c',2);
    }
  });
}

export function barley(seed) {
  const r=rng(700+seed*7);
  return sprite(22,22,({box,line})=>{
    for(let i=0;i<12;i++){
      const x=r()*16-8, y=-8-r()*10;
      line(x*.7,-2,x,y,'#59442a');
      line(x*.7,-4,x+2,y*.77,'#b28c45');
      box(x-1,y,2,5,i%2?'#bc833b':'#d3a358');
      box(x-1,y,1,3,'#e0c284');
      box(x,y-2,1,2,'#af8545');
    }
  });
}

export function driftwood() {
  return sprite(28,17,({line,oval})=>{
    line(-11,-7,8,-13,'#392f2a',6);line(-11,-7,8,-13,'#956441',4);
    line(-11,-7,8,-13,'#cf9b6c');line(0,-6,4,-14,'#70442b',2);
    oval(-9,-5,2,2,'#b8966e');oval(-9,-5,1,1,'#614432');
  });
}
