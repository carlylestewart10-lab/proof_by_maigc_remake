import {sprite} from './pixels.js';
import {rng} from '../random.js';

const outline='#402433', dark='#683738', wood='#a1562e', beam='#773828', edge='#e08d47';
const roofColors=[
  ['#5f2d31','#8a3628','#bb4625','#db602d','#ee8337','#ffae47'],
  ['#262740','#323455','#384b75','#416895','#6593b0','#8ec6c7'],
  ['#273839','#295148','#33715b','#408b62','#78a953','#bfc755']
];

function windowPane({box,line,dot},x,y) {
  box(x-7,y-9,14,14,outline);box(x-6,y-8,12,12,wood);
  box(x-5,y-7,10,10,'#422838');box(x-4,y-6,8,8,'#f89632');
  box(x-4,y-6,7,5,'#ffe874');box(x-4,y-6,2,3,'#fff9ac');
  box(x-1,y-7,2,10,beam);box(x-5,y-3,10,1,beam);
  box(x-8,y+3,16,3,outline);box(x-7,y+3,14,2,edge);
  for(let i=0;i<7;i++){
    line(x-6+2*i,y+6,x-6+2*i,y+3-i%3,'#48652e');
    if(i%3) dot(x-6+2*i,y+3-i%3,'#f5554e');
  }
}

function tiles(p,r,a,b,tx,ty,bx,by,c) {
  const {box,poly,line}=p;
  poly([-a,ty,a,ty,b,by,-b,by],outline);
  for(let y=by-5;y>=ty-4;y-=5) {
    const w=Math.round(a+(b-a)*(y+3-ty)/(by-ty));
    box(-w,y,w*2,5,c[0]);
    for(let x=-w;x<w;x+=8) {
      const n=Math.min(8,w-x), s=r()<.28?1:0;
      box(x,y,n,4,c[2+s]);box(x+1,y+1,n-1,3,c[3+s]);
      if(n>3) {box(x+1,y+4,n-2,1,c[1]);box(x+1,y+3,n-3,1,c[4+s]);}
      if (n>=6) line(x+2,y,x+1,y+2,c[3+s]);
    }
  }
  for(const f of [-1,1]) {
    line(f*a-1,ty-2,f*b-1,by-1,outline,3);
    line(f*a,ty-2,f*b,by-2,c[4],2);
    line(f*a,ty-3,f*b,by-3,c[5]);
  }
  box(-a-2,ty-5,a*2+5,5,outline);box(-a-1,ty-4,a*2+3,3,c[3]);box(-a-1,ty-4,a*2+3,1,c[5]);
  for(let i=-a;i<=a;i+=7) box(i,ty-4,1,3,c[1]);
}

function gable(p,r,x,base,w,h,c,dormer) {
  const {poly,box,line,oval,dot}=p;
  poly([x-w,base,x,base-h,x+w,base],outline);
  poly([x-w+3,base-1,x,base-h+3,x+w-3,base-1],'#f3c074');
  for(const dir of [-1,1]){
    line(x-2,base-h-2,x+w*dir-2,base-2,outline,5);
    line(x-1,base-h-2,x+w*dir-1,base-3,c[3],3);
    line(x-1,base-h-2,x+w*dir-1,base-4,c[5]);
    line(x,base-h+4,x+(w-4)*dir,base-1,beam,2);
    box(x+w*dir-2,base-4,5,5,outline);box(x+w*dir-1,base-4,3,3,c[4]);
  }
  if(dormer) {
    box(x-10,base,21,5,outline);box(x-9,base-3,19,6,'#e4ae70');
    windowPane(p,x,base-2);
  } else {
    box(x-1,base-h+4,3,h-5,beam);
    oval(x,base-9,6,6,outline);oval(x,base-9,5,5,edge);oval(x,base-9,4,4,dark);
    oval(x,base-9,3,3,'#ffd24d');box(x,base-12,1,7,beam);box(x-3,base-9,7,1,beam);dot(x-1,base-11,'white');
  }
}

export function cottage(variant=0) {
  const r=rng(123+variant),c=roofColors[variant];
  return sprite(116,98,p=>{
    const {box,line,oval,dot}=p;
    box(-43,-41,87,40,outline);box(-41,-37,83,32,'#d69159');
    box(-40,-34,80,27,'#f4cb84');
    for(let j=0;j<80;j++)box(-39+r()*76,-32+r()*24,2+r()*2,1,j%2?'#ffd996':'#ebba72');
    for(let k=0;k<2;k++) for(let x=-43;x<40;x+=9){
      box(x,-8+3*k,8,3,'#695252');box(x+1,-8+3*k,7,2,r()>.5?'#9e7970':'#b29079');
    }
    for(const x of [-41,-14,12,38]) {
      box(x,-36,5,32,outline);box(x,-34,4,29,beam);box(x,-30,1,25,edge);
    }
    for (const s of [-1,1]) {
      line(38*s,-22,27*s,-33,beam,3);
      windowPane(p,s*27,-17);
    }
    box(-9,-20,19,19,outline);oval(0,-20,9,7,outline);oval(0,-19,7,6,wood);
    box(-7,-20,15,18,wood);
    for(let x=-6;x<=6;x+=3) {box(x,-20,1,17,beam);box(x+1,-20,1,16,'#c77736');}
    box(-7,-7,15,2,outline);box(-4,-21,9,8,outline);
    box(-3,-20,7,6,'#ffcb44');box(0,-20,1,6,beam);box(-3,-18,7,1,beam);
    oval(5,-10,1,1,'#ffda52');dot(5,-11,'#fffab4');
    box(-12,-3,25,3,outline);box(-11,-3,23,2,'#c98854');
    box(-46,-34,94,4,outline);box(-46,-34,93,2,edge);
    box(-43,-30,87,4,'#46263555');
    tiles(p,r,37,49,0,-68,0,-33,c);
    // Stepped brick chimney.
    box(22,-83,13,29,outline);
    for(let i=0;i<7;i++){
      box(23,-82+i*4,11,3,i%2?'#a45136':'#bb6246');
      box(23,-82+i*4,3+i%2*3,3,'#da8555');box(26+i%2*3,-82+i*4,1,3,beam);
    }
    box(20,-84,17,6,outline);box(21,-83,15,3,'#b46e56');box(21,-83,15,1,'#f4a975');
    gable(p,r,-26,-47,13,17,c,true);
    gable(p,r,0,-29,18,25,c,false);
    // Ivy, a lantern and a squat flower pot.
    for(let i=0;i<56;i++){
      const x=-42+r()*12,y=-34+r()*17*(1-(x+42)/12);
      box(x,y,3,3,'#355333');box(x,y,2,2,r()<.4?'#709639':'#99b940');
    }
    box(10,-22,7,11,outline);box(11,-20,5,7,'#f69a27');box(12,-19,3,5,'#ffff85');
    box(9,-22,9,2,beam);box(13,-25,1,3,outline);
    oval(19,-6,4,5,outline);oval(19,-6,3,4,'#a34a2e');box(15,-9,9,2,edge);
    for(let i=0;i<18;i++)box(14+r()*10,-13+r()*4,2,2,['#3d6929','#91b634','#fa735f'][i%3]);
  });
}

export function tower(mill=false) {
  return sprite(90,123, p=>{
    const {box,oval,poly,line}=p;
    const r=rng(474);
    poly([-28,0,-19,-83,19,-83,28,0],outline);
    for(let y=-82;y<-2;y++) {
      const w=Math.floor(26+y*.1);
      box(-w,y,2*w+1,1,'#9c7c70');box(-w+3,y,w*1.6,1,'#ead6a1');box(-w+6,y,w*.9,1,'#fff0be');
      if(y%6===0)for(let i=0;i<4;i++)box(-w+r()*w*1.7,y,6,3,'#bd977b');
      if(!mill && (y<-54||y>-28)) box(-w,y,w*2,1,y<-71?'#6d4950':'#bd4631');
    }
    box(-21,-92,43,20,outline);
    for(let x=-18;x<=14;x+=8) {box(x,-91,6,14,'#ffb942');box(x,-90,5,11,'#fff6a2');}
    box(-28,-76,56,5,outline);box(-27,-75,54,2,wood);
    tiles(p,r,4,27,0,-112,0,-91,roofColors[mill?0:1]);
    windowPane(p,0,-41);
    oval(0,-19,9,8,outline);box(-9,-20,19,19,outline);box(-7,-20,15,17,wood);
    for(let x=-6;x<7;x+=4)line(x,-20,x,-5,beam);
    if(mill) {
      for (const [a,b] of [[1,1],[1,-1],[-1,1],[-1,-1]]){
        line(-2,-68,30*a,-68+30*b,outline,4);line(-1,-67,30*a,-68+30*b,edge,2);
        for(let k=8;k<32;k++){
          line(a*k,-68+b*k,a*k+b*8,-68+b*k-a*8,k%6?'#ffe5a4':beam);
        }
      }
      oval(0,-68,6,6,outline);oval(0,-68,4,4,wood);oval(0,-68,2,2,'#f2b85f');
    }
  });
}

export function props(kind,frame=0) {
  return sprite(50,60,p=>{
    const {box,oval,line,dot,poly}=p;
    const post=(x,y,h)=>{
      box(x-2,y-h,5,h,outline);box(x-1,y-h,3,h-1,wood);box(x-1,y-h,1,h-2,edge);box(x-2,y-h,4,2,'#f4bc6d');
    };
    if(kind==='fence') {
      for(const y of [-11,-6]) {
        box(-9,y,19,4,outline);box(-9,y,18,3,wood);box(-9,y,18,1,edge);
      }
      post(0,0,14);
    } else if(kind==='sign'){
      post(0,0,28);
      for(const d of [-1,1]){
        const y=d===1?-25:-16;
        box(-10,y,21,8,outline);box(-9,y+1,19,6,wood);box(-9,y+1,19,2,edge);
        poly([9*d,y,14*d,y+4,9*d,y+8],outline);poly([9*d,y+1,13*d,y+4,9*d,y+7],wood);
        line(-5*d,y+4,6*d,y+4,'#ffe698');line(4*d,y+2,6*d,y+4,'#ffe698');line(4*d,y+6,6*d,y+4,'#ffe698');
      }
    } else if(kind==='chest' || kind==='crate') {
      box(-10,-15,21,15,outline);box(-9,-14,19,12,wood);
      for(let i=-14;i<-1;i+=4){box(-8,i,17,1,edge);box(-8,i+3,17,1,beam);}
      if(kind==='crate'){
        line(-8,-13,7,-3,edge,2);line(-8,-3,7,-13,edge,2);
      }else{
        if(frame) {box(-10,-21,21,13,outline);box(-8,-19,17,7,beam);}
        else {box(-10,-16,21,7,outline);box(-9,-15,19,5,'#d86a28');box(-8,-15,17,2,'#ffab34');}
        for(let i=-7;i<9;i+=13)box(i,-15,2,14,'#ffca4f');
        box(-2,-10,5,5,'#ffda5b');box(0,-9,1,3,outline);
      }
    } else if(kind==='beacon'||kind==='pillar') {
      const rock=['#363847','#4d5160','#7d7f87','#b2b3aa','#d9d2ac'];
      const slab=(y,w,h)=>{
        box(-w,y,w*2+1,h,rock[0]);box(-w+1,y+1,w*2-1,h-2,rock[1]);
        box(-w+1,y+1,w*1.5,h-3,rock[2]);box(-w+2,y+1,3,h-3,rock[3]);box(-w+1,y+1,w*2-2,2,rock[4]);
      };
      slab(-7,15,7);slab(-12,12,6);slab(-34,9,23);slab(-39,12,6);
      if(kind==='beacon'){
        const col=frame?'#8cfff5':'#fdcb52';
        for(let i=-1;i<=1;i++)line(i,-29,i,-16,col);
        for(const d of [-1,1]) {line(0,-30,d*5,-23,col);line(0,-16,d*5,-23,col);}
        const y=frame?-51:-46;
        poly([0,y-7,6,y,0,y+8,-6,y],outline);
        poly([0,y-6,5,y,0,y+7,-5,y],frame?'#2bafa9':'#e57830');
        poly([0,y-6,0,y+4,-4,y],col);dot(-2,y-1,'#fff');
      } else {
        for(let i=0;i<22;i++)box(-11+i*.74,-41+i%7,3,4,i%2?'#58732d':'#97ac42');
      }
    } else if(kind==='lamp') {
      post(0,0,29);box(-6,-33,13,14,outline);box(-4,-31,9,10,'#ef8e25');box(-3,-30,7,8,'#ffda4d');
      box(-2,-29,4,6,'#fffbb2');
      if(frame){box(-4,-31,9,10,'#4b4450');box(-3,-30,2,8,'#736575');}
      poly([-8,-32,0,-39,8,-32],outline);line(-6,-33,0,-38,wood);
      box(-1,-41,3,3,'#efad40');
    } else if(kind==='pumpkin') {
      for(let i=-4;i<6;i+=4){oval(i,-6,4,5,beam);oval(i,-6,3,4,'#e96818');box(i-2,-8,2,5,'#ffad23');}
      box(-1,-14,3,4,'#51662a');box(1,-13,4,2,'#859338');
    }
  });
}
