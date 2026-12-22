import {sprite} from './pixels.js';
import {rng} from '../random.js';
import {tile} from './ground.js';

export function bridge(o){
  const [a,b,c,d]=o.span;
  const w=Math.ceil((c-a)*tile)+14,h=Math.ceil(Math.abs(d-b)*tile)+48;
  return sprite(w,h,({line,poly,box})=>{
    const x=(a-o.x)*tile,y=(b-o.y)*tile,u=(c-o.x)*tile,v=(d-o.y)*tile;
    poly([x,y-10,u,v-10,u,v+10,x,y+10],'#392c27');
    poly([x,y-9,u,v-9,u,v+7,x,y+7],'#926742');
    const r=rng(876+o.variant);
    for(let i=0;i<u-x;i+=5){
      const t=i/(u-x),j=y+(v-y)*t;
      line(x+i,j-8,x+i,j+7,'#c49460',3);
      box(x+i,j-5+r()*10,2,2,'#684630');
    }
    for(const offset of [-9,8]){
      line(x,y+offset,u,v+offset,'#493027',2);
      line(x,y+offset-16,u,v+offset-16,'#bd9b67',2);
      for(let i=0;i<=u-x;i+=22){
        const t=i/(u-x),j=y+(v-y)*t+offset;
        line(x+i,j-17,x+i,j,'#735137',3);
        box(x+i,j-17,3,2,'#dab378');
      }
    }
  });
}
export function canoe(o){
  const r=rng(13+o.variant),tilt=(o.variant%3-1)*7;
  return sprite(68,32,({poly,line,box})=>{
    const y=-15;
    poly([-32,y-tilt,-21,y-7-tilt,17,y-7+tilt,32,y+tilt,19,y+7+tilt,-21,y+7-tilt],'#29302d');
    poly([-29,y-tilt,-19,y-5-tilt,17,y-5+tilt,28,y+tilt,17,y+5+tilt,-18,y+5-tilt],'#a17142');
    line(-20,y-tilt,19,y+tilt,'#503c2d',5);
    for(const x of [-13,6,17]){
      const z=y+tilt*x/25;line(x,z-5,x,z+6,'#c4a06a',3);
    }
    for(let i=0;i<9;i++)box(-20+r()*40,y-4+r()*7,3,1,'#8a603e');
    line(5,y-11,-11,y+9,'#b9935e',2);
  });
}
export function gate(o,aperture){
  const r=rng(882);
  return sprite(112,106,({poly,box,line,oval})=>{
    poly([-52,-3,-47,-42,-37,-83,-20,-97,6,-100,34,-89,49,-56,52,-4],'#303b36');
    for(let i=0;i<140;i++){
      const x=(r()-.5)*96,y=-7-r()*89;
      if(Math.abs(x)<49+y*.2)box(x,y,5+r()*8,2+r()*5,['#566358','#6b6d57','#414c41','#85816a'][i%4]);
    }
    poly([-12,-2,-14,-33,-7,-79,2,-91,8,-75,13,-42,12,-2],'#171f24');
    line(-9,-4,-8,-68,'#232c30',3);line(7,-71,10,-2,'#20292d',3);
    for(const d of [-1,1]){
      const x=d*25;
      line(x,-6,x-d*2,-68,'#292f2a',10);
      line(x,-6,x-d*2,-68,'#75684e',6);
      line(x,-6,x-d*2,-68,'#9b9370',2);
      for(let j=0;j<4;j++){
        const y=-19-j*14;
        line(x-3,y,x,y-4,'#23443a',2);line(x,y-4,x+4,y,'#66b29a',2);
        line(x+4,y,x,y+4,'#438776',2);line(x,y+4,x-3,y,'#8cc5a4',2);
      }
      for(let j=0;j<74;j+=2){
        const u=d*(31+Math.sin(j/8)*7);
        line(u,-83+j,u+d,-81+j,'#324e35',3);
        if(j%8===0)oval(u+d*4,-83+j,5,2,'#70894d');
      }
      oval(x,-72,6,3,'#9ac58e');
    }
    if(aperture){
      poly([-16,-1,-15,-52,0,-83,15,-52,16,-1],'#53cbbe');
      poly([-13,-1,-12,-51,0,-77,12,-51,13,-1],'#132033');
      for(let i=0;i<4;i++)box(-11+i,-4-i*3,23-2*i,2,'#83bdaf');
    }
    if(aperture<16)for(const d of [-1,1]){
      const x=d*aperture;
      for(let j=0;j<10;j++){
        const y=-1-j*7,w=Math.max(0,Math.min(15,68-j*7)-aperture);
        if(!w)continue;
        const left=d<0?x-w:x;
        box(left,y-7,w,7,'#27332f');
        box(left,y-6,w,5,j%3?'#46554d':'#536457');
        box(left,y-6,w,1,'#70765c');
        box(x+(d<0?-1:0),y-7,1,7,'#1b2725');
      }
    }
    oval(0,-81,8,7,'#273f34');oval(0,-81,5,4,'#41977b');oval(0,-81,2,2,'#c0e4a6');
    for(let i=0;i<14;i++)oval((r()-.5)*96,-3-r()*12,3,2,'#4c6b3f');
  });
}

export function boatgear(o){
  return sprite(42,28,({box,oval,line})=>{
    oval(-9,-4,10,4,'#343a2e');
    oval(-9,-7,8,5,'#9c8755');
    oval(-9,-7,5,3,'#594e35');oval(-9,-7,3,1,'#c4a873');
    line(-8,-6,2,-1,'#9e8253',2);
    box(6,-17,12,15,'#3a3028');box(7,-16,10,12,'#ad8454');
    for(let j=0;j<6;j++)box(7,-15+j*2,10,1,'#725338');
    line(3,-3,10,-23,'#aa8956',2);line(3,-3,0,0,'#bc945b',3);
  });
}
