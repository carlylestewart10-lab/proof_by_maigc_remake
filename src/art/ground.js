import {surface,sprite} from './pixels.js';
import {rng} from '../random.js';
import {width,height,river,bridges,habitat,gardens} from '../content/island.js';

export const tile=16;
const grass={
  oak: ['#79b447','#86bc48','#8fc44e','#99ca53','#a7cf54'],
  lime:['#90b241','#a6be43','#b4c748','#bbcc55','#c9d55c'],
  dusk:['#388a69','#47996d','#54a46f','#65ac70','#81bc71'],
  pine:['#4f9858','#62a458','#73ac56','#7eb75c','#91c063'],
  amber:['#be9538','#d6a23f','#e2ae47','#ecb94d','#f6c760']
};
const hex=col=>parseInt(col.slice(1),16);
const soil=['#cc8b47','#df9e51','#eeb465','#f2bd6a','#f4c779'];
const sea=['#2065a2','#2378b6','#228dbe','#299fc2','#38b4c5','#5ecac4','#91e2cf','#e2f2cc'];
function bridge(g,cx,cy,r) {
  const box=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(cx+x,cy+y,w,h);};
  box(-82,-14,172,42,'#10384d59');box(-88,-16,176,37,'#482934');
  box(-88,18,176,2,'#804127');
  for(let x=-88;x<88;x+=8){
    box(x,-16,7,33,'#9b542e');box(x,-16,6,32,r()>.3?'#c67b3c':'#d8914b');
    box(x,-16,1,32,'#f4b662');box(x+1,-16,6,3,'#86402b');box(x+1,14,6,2,'#9d4b28');
    for(let k=0;k<4;k++)box(x+1+Math.floor(4*r()),-12+Math.floor(r()*18),1,3+Math.floor(r()*6),k%2?'#ad632d':'#e49c49');
    for(const y of [-11,11])box(x+3,y,1,1,'#583130');
  }
  for(const y of [-16,17]){
    box(-86,y-8,172,5,'#422631');box(-86,y-7,172,2,'#bc642d');box(-86,y-7,172,1,'#ffbd64');
    for(let x=-84;x<=84;x+=28){
      box(x-3,y-11,7,13,'#472935');box(x-2,y-8,5,9,'#884027');box(x-2,y-9,2,8,'#bc7039');
      box(x-3,y-11,7,4,'#572e25');box(x-2,y-11,5,3,'#fac079');box(x-1,y-10,3,1,'#c78249');
    }
  }
}

// Paint the ground once. Moving water glints and actors go in the live layer.
export function paintGround(map) {
  const w=width*tile,h=height*tile,r=rng(719);
  const g=surface(w,h);
  const img=g.createImageData(w,h), bytes=img.data;
  const ramps=Object.fromEntries(Object.entries(grass).map(([k,v])=>[k,v.map(hex)]));
  const water=sea.map(hex),path=soil.map(hex);
  const wave=Array.from({length:w+h},(_,i)=>Math.sin(i*.041)*.43+Math.cos(i*.12)*.2+Math.sin(i*.023)*.45);
  const sand=['#f4ce79','#ffdc94','#ebbb64'].map(hex);
  const darkEdge=hex('#b67b3b');
  for(let j=0;j<h;j+=2) for(let i=0;i<w;i+=2) {
    const x=i/tile,y=j/tile;
    const d=map.depth(x,y)+(r()-.5)*.16;
    const v=wave[i]+wave[j+319]+wave[i+j]*.68;
    const a=map.path(x,y)+v*.115+(r()-.5)*.24;
    let c;
    if(d<0) {
      const k=d+r()*.13;
      c=water[k< -6?0:k< -3.4?1:k< -2.2?2:k< -1.55?3:k< -.91?4:k< -.42?5:k< -.15?6:7];
    } else if(d<.29 || (d<1.22+v*.21 && (x<31||y<23||y>117||x>141))){
      c=sand[d<.19?1:r()<.77?0:2];
    } else if(a<1.03){
      c=a>.91 ? darkEdge : a>.78?path[1]:path[2+Math.max(0,Math.min(2,Math.floor(1.2+v*.67+(r()-.5)*.45)))];
    } else {
      const id=habitat(x,y);
      c=ramps[id][Math.min(4,Math.max(0,Math.floor(2.4+v*.85+(r()-.5)*.36)))];
    }
    for (let k=0;k<2;k++) for(let m=0;m<2;m++){
      const index=((j+k)*w+i+m)*4;
      bytes[index]=c>>16;bytes[index+1]=(c>>8)&255;bytes[index+2]=c&255;bytes[index+3]=255;
    }
  }
  g.putImageData(img,0,0);
  const b=(x,y,a,h,c)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),Math.round(a),Math.round(h));};
  for(let i=0;i<106000;i++){
    const x=Math.floor(r()*w),y=Math.floor(r()*h);
    const d=map.depth(x/16,y/16);
    if(d<0) {
      if(r()<.11)b(x,y,3+r()*9,1,r()<.65?'#bffdf62b':'#0b7b9d42');
      if(d>-.52&&r()<.23)b(x,y,3+r()*3,1,'#fff5cf');
      if(d>-.91&&r()<.04) {
        b(x-1,y,6,1,'#146d83');b(x,y-2,4,2,'#68777a');b(x,y-2,3,1,'#9da790');
      }
      continue;
    }
    const a=map.path(x/16,y/16), sand=d<.98&&(x/16<31||y/16<23||y/16>117||x/16>141);
    if(a<.9||d<.25||sand){
      b(x,y,1+r()*2,1,r()<.5?'#d2974a':'#ffe39a');
      if(r()<.055){b(x,y,5,2,'#c58b46');b(x+1,y-1,4,2,'#ffd583');}
      continue;
    }
    const fall=habitat(x/16,y/16)==='amber';
    const green=fall?'#98612a':'#458434', yellow=fall?'#ffdc5d':'#c6e962';
    b(x,y,1+r()*2,1,r()<.5?'#46733251':'#f7ffad57');
    if(r()<.36||a<1.21){
      b(x-2,y,5,1,'#194b342b');
      for(let k=-1;k<=1;k++) {
        const l=1+Math.round(r()*3); b(x+k*2,y-l,1,l,'#31562659');
        b(x+k*2+k,y-l,1,2,r()<.5?green:yellow);
      }
    }
    if(r()<.042) {
      const color=['#fff8bf','#ffed6f','#fc8f5e','#fff9df','#eca5ff','#fff9df'][Math.floor(r()*6)];
      for(let k=0;k<2+r()*4;k++){
        const u=x+Math.floor(14*r()),v=y+Math.floor(9*r());
        b(u,v,1,3,green);b(u-1,v+2,3,1,green);
        b(u-1,v-1,3,1,color);b(u,v-2,1,3,color);b(u,v-1,1,1,'#fd932b');
      }
    }
  }
  for(const [cx,cy,rx,ry] of gardens) {
    for(let y=0;y<2*ry*16;y+=4) for(let x=0;x<2*rx*16;x+=4){
      const dx=(cx-rx)*16+x,dy=(cy-ry)*16+y;
      b(dx,dy,4,4,['#ad633b','#8f4c33','#bb7242','#c57b40','#b66b3b'][Math.floor(y/4)%5]);
      if(r()<.6)b(dx+r()*2,dy+r()*3,2,1,r()<.5?'#dd9656':'#934c2a');
    }
  }
  // Small accents around the river and roads. These are scenery, without
  // hitboxes, so walking through a flower bed always works.
  const lily=sprite(15,11,({oval,box})=>{
    oval(0,-4,6,3,'#166578');oval(0,-5,6,3,'#347b40');
    oval(-1,-6,5,2,'#80bc45');box(-4,-7,4,1,'#c1db54');
    box(2,-5,5,1,'#269ba8');box(4,-6,3,1,'#269ba8');
  });
  for(let i=0;i<650;i++){
    const x=Math.floor(r()*w),y=Math.floor(r()*h);
    const depth=map.depth(x/16,y/16);
    if(depth< -1.9||depth>-.55||!map.water(x/16,y/16))continue;
    g.drawImage(lily,x-7,y-6);
  }
  for(const [x,y] of [[86.7,70],[87.4,69.6],[87,69.2],[93.3,77.3],[93.9,77.9],[89.1,70.6]]) {
    const u=Math.round(x*16),v=Math.round(y*16);
    g.drawImage(lily,u-7,v-6);
    if(x===86.7||x===93.9){
      b(u-3,v-2,6,2,'#d85482');b(u-2,v-4,4,3,'#ffa4c9');b(u-1,v-5,2,3,'#fff4da');
    }
  }
  for(const [x,y] of [[74.7,71.7],[78.7,71.9],[78.9,72.3],[72.4,75],[80.5,78.2],[83.9,78.1],[85.7,78.5],[92.9,71.3],[94.5,71.2],[97.8,75.5]]){
    for(let i=0;i<13;i++){
      const a=x*16+r()*15-8,v=y*16+r()*10-5;
      b(a-1,v,3,2,'#527b30');b(a,v-3,1,4,'#628933');
      b(a-1,v-4,3,2,['#fff8da','#ea4a43','#ffe06b','#fffdea'][i%4]);b(a,v-4,1,1,'#ffb733');
    }
  }
  for(const y of bridges) bridge(g,Math.round(river(y)*16),y*16,r);
  return g.canvas;
}
