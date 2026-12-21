import {sprite} from './pixels.js';
import {rng} from '../random.js';

const bark=['#100f22','#211b35','#372849','#513857','#765069','#946976'];
const jade=['#09232e','#0a4749','#167370','#32ad8a','#89e8b3'];
const cyan=['#132746','#15577c','#168c9b','#39dece','#b5fff0'];
const violet=['#251c45','#503581','#7959ba','#bd8aeb','#fbe0ff'];

// Each fibre follows the same curved spine with a small local twist.
// The radius tapers towards the ends of the root.
function root(p,x,y,u,v,bend,radius,r){
  const dx=u-x,dy=v-y,d=Math.hypot(dx,dy),n=Math.ceil(d*1.8),phase=r()*6;
  for(let i=0;i<=n;i++){
    const f=i/n,a=Math.sin(Math.PI*f),sway=(bend+4*Math.sin(f*10+phase))*a;
    const cx=x+dx*f-sway*dy/d,cy=y+dy*f+sway*dx/d;
    const w=1+radius*(1-f)**.7*(1+.12*Math.sin(f*13+phase));
    for(let j=-Math.ceil(w);j<=w;j++){
      const k=j/w,grain=Math.sin(j*1.6+3*Math.sin(phase+f*6))+Math.sin(j*.64+f*8);
      const shade=Math.abs(k)>.88?0:Math.max(1,Math.min(5,Math.floor(2.8+k*1.6+grain*.86)));
      p.box(cx-j*dy/d,cy+j*dx/d,2,2,bark[shade]);
    }
  }
}

function frond(p,x,y,n,r,col){
  for(let i=0;i<n;i++){
    const dx=(r()-.5)*27,dy=-3-r()*13;
    p.poly([x,y,x+dx*.48-2,y+dy*.72,x+dx,y+dy,x+dx*.63+2,y+dy*.45],col[1+i%2]);
    p.line(x,y,x+dx,y+dy,col[2+i%2]);
    p.dot(x+dx,y+dy,col[4]);
  }
}
function cap(p,x,y,w,h,col){
  p.line(x,y,x-1,y-h,col[0],3);
  p.line(x+1,y-1,x,y-h,col[3]);
  p.oval(x,y-h,w,Math.max(2,w*.31),col[0]);
  for(let j=-w+2;j<w;j+=2)p.line(x,y-h+2,x+j,y-h-1,col[2]);
  for(let j=0;j<w*.68;j++){
    const a=Math.round(Math.sqrt(w*w-(j*1.35)**2));
    p.box(x-a,y-h-j,2*a+1,1,col[j===0?4:j>w*.42?3:2]);
  }
  for(let i=-w*.5;i<w*.5;i+=3)p.dot(x+i,y-h-2-Math.cos(i)*2,col[4]);
}
export function caps(o){
  const r=rng(154+o.variant*274);
  return sprite(43,34,p=>{
    frond(p,0,-3,9,r,jade);
    cap(p,1,-3,8+Math.floor(r()*3),13+r()*6,cyan);
    cap(p,-10,-2,5,6+r()*4,violet);
    cap(p,11,-1,4,4+r()*5,cyan);
  });
}
export function plume(o){
  const r=rng(47+o.variant*29);
  return sprite(45,36,p=>{
    const col=o.variant%3?violet:jade;
    for(let i=0;i<8;i++){
      const x=(r()-.5)*12;
      frond(p,x,-3-r()*12,6,r,i%2?col:jade);
    }
  });
}

function lantern(p,x,y){
  p.box(x-3,y-1,7,10,'#1c132b');
  p.box(x-2,y,5,7,'#ef762c');
  p.box(x-1,y+1,3,5,'#ffe38b');
  p.box(x-4,y-2,9,2,'#622e39');
  p.dot(x,y+9,'#f9b445');
}
function home(p,variant){
  const {box,line,oval}=p;
  for(const [w,c] of [[22,bark[0]],[19,bark[4]],[17,bark[1]],[14,'#8f4637'],[12,'#291529']]){
    oval(0,-24,w,w+1,c);box(-w,-24,2*w+1,22,c);
  }
  oval(0,-26,10,10,'#e78637');
  oval(0,-26,8,8,'#ffd577');
  for(const i of [-8,0,8])line(0,-26,i,-34,bark[1],2);
  box(-11,-26,23,24,bark[0]);
  for(let x=-10;x<=10;x+=4){
    box(x,-24,3,22,'#643246');box(x,-23,1,20,'#9a5351');
  }
  box(-11,-19,22,2,bark[1]);box(-11,-8,22,2,bark[1]);
  box(5,-14,3,3,'#ffd57e');
  if(variant>=12){
    for(const x of [-30,30]){
      box(x-12,-55,25,10,bark[0]);box(x-10,-53,21,6,'#da9d50');
      for(let j=-8;j<=8;j+=4)box(x+j,-52,2,5,bark[2]);
      box(x-13,-56,27,2,bark[4]);
    }
    box(-18,-48,37,5,bark[0]);box(-16,-47,33,3,'#b98d62');
  }
  if(variant%2){
    box(-10,-15,21,1,'#2b1626');
    box(-1,-24,2,22,'#301e32');
    box(-5,-14,3,3,'#ffd57e');
  }
  for(const d of [-1,1]){
    const x=d*30;
    oval(x,-33,9,11,bark[0]);oval(x,-33,7,9,'#c25c39');oval(x,-33,6,7,'#ffc568');
    box(x-1,-42,2,19,bark[1]);box(x-7,-34,15,2,bark[1]);
    box(x-9,-24,19,2,bark[4]);lantern(p,d*17,-27);
  }
  for(let i=0;i<3;i++){
    box(-14-i*3,-6+i*2,29+i*6,2,bark[1]);
    box(-14-i*3,-6+i*2,29+i*6,1,bark[5]);
  }
}

export function spire(o){
  const house=o.id==='rootHome',r=rng(o.variant*183+21);
  return sprite(175,171,p=>{
    const tilt=(r()-.5)*41;
    const tips=[];
    for(const d of [-1,1]){
      const end=d*(42+r()*32),rise=-94-r()*53;
      root(p,d*8,-12,end,rise,d*(16+r()*23),18,r);
      tips.push([end,rise]);
      root(p,d*12,-22,d*78,-4,d*(22+r()*21),21,r);
    }
    const peak=-122-r()*35;
    root(p,0,-1,tilt,peak,30*(r()-.5),35,r);
    tips.push([tilt,peak]);
    for(const [x,y] of tips){
      const d=x>0?1:-1;
      for(let i=0;i<4;i++){
        const u=x-d*(4+r()*19),v=y+r()*23-4;
        root(p,x-d*5,y+23,u,v,d*(2+r()*9),3+r()*4,r);
        frond(p,u,v,8,r,jade);
      }
      for(let i=0;i<3;i++){
        const u=x-d*(9+r()*12),v=y+20+i*8;
        cap(p,u,v,3+Math.floor(r()*4),3,i%2?cyan:violet);
      }
    }
    for(let i=0;i<8;i++){
      const d=i%2?1:-1;
      root(p,d*7,-45-r()*20,d*(29+r()*44),-4-r()*7,d*(10+r()*25),8+r()*10,r);
    }
    for(let i=0;i<12;i++){
      const x=(r()-.5)*90,y=-64-Math.abs(x)*.87-r()*12;
      const len=10+r()*41;
      for(let j=0;j<len;j++){
        const u=x+Math.sin(j*.16+i)*2;
        p.box(u,y+j,2,1,j%7?jade[1]:jade[3]);
        if(j%6===0)p.box(u-2,y+j,3,2,jade[2]);
      }
      if(i%3===0)p.box(x+Math.sin(len*.16+i)*2,y+len,2,3,cyan[4]);
      frond(p,x,y,10,r,jade);
    }
    for(let i=0;i<7;i++){
      const x=(r()-.5)*53;
      cap(p,x,-51+r()*11,3+Math.floor(r()*5),4+r()*5,i%3?cyan:violet);
    }
    if(house)home(p,o.variant);
    for(const d of [-1,1]){
      for(let j=0;j<6;j++)frond(p,d*(27+r()*32),-4-r()*6,8,r,jade);
      cap(p,d*40,-4,7,9,d===1?cyan:violet);
    }
  });
}
