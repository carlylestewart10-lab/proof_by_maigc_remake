import {sprite} from './pixels.js';
import {rng} from '../random.js';

const ink='#241f24', rope='#b59262';
const skins = [
  ['#4a3030','#704134','#965739','#c17d4e','#dfaa6e','#f2c58c'],
  ['#412e2b','#594234','#856342','#b69061','#cba97a','#eed0a0']
];

// Slanting seams and small irregular hides make the canvas read as fabric.
function seam({line,dot},a,b,x,y) {
  line(a,b,x,y,'#52342a');
  for(let j=0;j<1;j+=.083) {
    dot(a+(x-a)*j-1,b+(y-b)*j,'#ecc183');
    dot(a+(x-a)*j+1,b+(y-b)*j+1,'#4a2d2b');
  }
}
function peg({line,box},a,b,x,y) {
  line(a,b+1,x,y,ink); line(a,b,x,y-1,rope);
  box(x-1,y-3,3,7,ink); box(x,y-3,1,6,'#87533a'); box(x-1,y-3,3,1,'#d0985f');
}
function door({line,poly,box},x,y,w,h,c) {
  poly([x-w,y,x,y-h,x+w,y],ink);
  poly([x-w+3,y-1,x,y-h+5,x+w-3,y-1],'#442421');
  poly([x-5,y-2,x+2,y-h*.61,x+5,y-2],'#713625');
  for(const dir of [-1,1]) {
    const end=x+w*dir;
    poly([x,y-h,x+dir*(w+5),y-3,end,y-1,x+dir*4,y-h*.4],c[2]);
    line(x,y-h,end+dir*4,y-4,ink,2);
    line(x+dir,y-h,end+dir*4,y-5,c[4]);
    line(x,y-h,x+dir*5,y-h*.4,c[5]);
    line(x+dir*5,y-h*.4,end,y-2,c[1],2);
    box(x+dir*9-3,y-h*.42,7,2,ink);
    box(x+dir*9-3,y-h*.42,6,1,rope);
  }
}
function pole({line},x,y,a,b) {
  line(x-1,y,a-1,b,ink,3);
  line(x,y,a,b,'#995c3a');
  line(x,y,x+(a-x)*.5,y+(b-y)*.5,'#cca066');
}

export function tent(variant) {
  const c=skins[variant%2],r=rng(140+variant);
  return sprite(110,80,p=>{
    const {line,poly,box,oval,dot}=p;
    // A low ridge tent with the long side presented to the west.
    oval(0,-6,46,5,ink);
    poly([-45,-8,-31,-48,7,-59,12,-57,42,-5,10,-1],ink);
    poly([-43,-9,-30,-47,9,-57,13,-4,-13,-5],c[2]);
    poly([-43,-11,-29,-46,8,-57,-15,-8],c[3]);
    for(let x=-40;x<-10;x++){
      const u=(x+40)/30;
      const end=x+11+u*8;
      const top=-46-u*10;
      line(x,-10+u*3,end,top,r()<.65?c[3]:c[2]+'88');
      if(x%8===0)line(x,-9+u*3,end,top,c[4]);
    }
    poly([-44,-8,-40,-16,-7,-12,-12,-5],c[1]);
    line(-41,-17,-9,-13,c[4]);
    line(-41,-13,-11,-9,c[3]);
    for(let i=0;i<6;i++) {
      const x=-39+i*5,y=-14+i*.63;
      line(x,y,x+2,y-2,c[5]);line(x+2,y-2,x+4,y,c[5]);
    }
    poly([-15,-6,9,-57,40,-6,13,-3],c[4]);
    poly([8,-55,40,-6,26,-5],c[2]);
    poly([-14,-7,9,-56,1,-6],c[3]);
    for(let i=0;i<87;i++){
      const y=-10-r()*38, x=10+(r()-.5)*(55+y)*.94;
      box(x,y,1+r()*2,1,r()<.5?c[3]:c[5]);
    }
    seam(p,-22,-49,-36,-9);seam(p,-7,-53,-24,-7);
    seam(p,9,-56,-15,-7);seam(p,9,-56,39,-6);
    line(-30,-47,9,-57,ink,3);line(-30,-47,9,-57,c[5]);
    line(-29,-44,8,-54,c[4],2);
    door(p,11,-3,12,34,c);
    pole(p,4,-65,14,-51);pole(p,15,-64,5,-51);
    box(6,-58,8,4,ink);box(6,-57,8,2,rope);
    pole(p,-32,-53,-28,-43);
    peg(p,-29,-44,-51,-11);peg(p,-7,-18,-23,-5);peg(p,25,-32,50,-8);
    for(let i=0;i<4;i++) {
      const x=8+i*3;
      line(x,-48,x-3,-42,'#933d27',2);line(x-3,-42,x,-39,'#933d27');
    }
    // Lashing, rolled pelt and a little clay oil lamp.
    for(let i=-36;i<-20;i+=4) {
      box(i,-7,5,6,'#39282a');box(i,-6,4,4,c[1]);dot(i,-6,c[4]);
    }
    oval(31,-5,4,4,ink);oval(31,-5,3,3,'#995033');
    box(29,-10,5,2,ink);box(30,-13,3,4,'#fa8a25');dot(31,-14,'#ffdb7d');box(30,-11,2,2,'#fff2b5');
  });
}

export function lodge(variant) {
  const c=skins[1-variant%2],r=rng(970+variant);
  const trim=variant?'#633835':'#47464a';
  return sprite(96,91,p=>{
    const {poly,oval,line,box,dot}=p;
    oval(0,-6,36,5,ink);
    pole(p,-9,-80,9,-56);pole(p,11,-82,-9,-55);pole(p,-2,-87,1,-56);
    poly([-37,-7,-3,-69,4,-69,37,-8,22,-3,-17,-2],ink);
    for(let j=-34;j<=34;j++){
      const a=Math.abs(j/34);
      const x=j*.076, y=-66+r()*3;
      const end=-4-a*a*5+r()*1.5;
      const tone=j<-22?2:j<5?4:j<17?3:2;
      line(x,y,j,end,c[tone],2);
      line(x,y,j,end-2,c[tone+1]+(r()<.22?'99':'39'));
    }
    for(let i=0;i<4;i++){
      const y=-16-i*2, w=33-i;
      line(-w,y-4,0,y,trim,2);line(0,y,w,y-4,trim,2);
    }
    for(let j=-28;j<=28;j+=7) {
      const y=-18-Math.abs(j)*.13;
      line(j-2,y,j,y-2,c[4]);line(j,y-2,j+2,y,c[5]);dot(j,y+1,c[4]);
    }
    for(let j of [-32,-17,14,30])seam(p,j/10,-64,j,-5-Math.abs(j)*.08);
    poly([-11,-46,-3,-68,4,-68,12,-46,4,-43,-4,-44],trim);
    poly([-7,-53,-2,-65,3,-66,1,-49],ink);
    line(-10,-46,6,-43,rope);line(7,-54,11,-46,c[4]);
    box(-5,-69,11,3,ink);box(-5,-68,10,1,rope);
    door(p,-3,-3,10,31,c);
    peg(p,-22,-27,-42,-8);peg(p,22,-27,42,-6);
    for(let x of [-24,18,27])box(x,-12,2,9,ink);
  });
}
