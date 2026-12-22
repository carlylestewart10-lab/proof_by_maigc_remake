import {masterSeat} from '../content/places/cave.js';
import {sprite,surface} from './pixels.js';
import {noise,rng} from '../random.js';
import {characterSprite} from './islanders.js';

// Paint stone only inside the same irregular boundary used by movement.
// Project the back wall upwards, leaving the rest of the canvas black.
export function caveFloor(map,tile){
  const w=map.width*tile,h=map.height*tile,g=surface(w,h),r=rng(429),rock=noise(61);
  const box=(x,y,a,b,c)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),a,b);};
  box(0,0,w,h,'#000');
  const floor=['#28232b','#312a30','#3d3032','#483638','#533d39','#614638','#704f3d'];
  const wall=['#110f19','#201c29','#2e2733','#41343c','#55434a','#695056'];
  const band=(p,n)=>p[Math.min(p.length-1,Math.max(0,Math.floor(n)))];
  for(let x=0;x<w;x++){
    let top,bottom;
    for(let y=0;y<h;y++){
      const d=map.cliff(x/tile,y/tile);
      if(d<=0)continue;
      top??=y;bottom=y;
      const light=1-Math.hypot(x-320,(y-232)*1.3)/200;
      const grain=rock(x/19,y/8)+.7*rock(x/6,y/3)+r()*.65;
      box(x,y,1,1,band(floor,light*4.7+grain-Math.max(0,1-d)*2));
    }
    if(top==null)continue;
    const rise=Math.round(53+rock(x/20,1)*17+rock(x/5,6)*10);
    for(let j=1;j<=rise;j++){
      const stripe=rock(x/10,j/46)+.4*rock(x/3,j/10);
      const lip=j>rise-6?1:0;
      box(x,top-j,1,1,band(wall,2.4+stripe*2+lip+r()*.4-1.7*j/rise-(j<4?1:0)));
    }
    for(let j=0;j<12+rock(x/14,5)*10;j++)box(x,bottom+j,1,1,band(wall,3-j*.27+r()));
  }
  for(let i=0;i<2200;i++){
    const x=r()*w,y=r()*h,d=map.cliff(x/tile,y/tile);
    if(d<0)continue;
    if(d<.75){
      const size=2+Math.floor(r()*6);
      box(x,y,size,size*.6,wall[1]);box(x,y-1,size-1,size*.34,wall[3]);box(x,y-1,size*.5,1,wall[4]);
    }else box(x,y,1+r()*4,1,r()<.5?'#b8845333':'#120e1c55');
  }
  // Worn runner under the low chair.
  for(let y=0;y<41;y++){
    const x=246+Math.floor(r()*3);
    box(x,207+y,53,1,y%36<3?'#9a6544':'#602c2c');
    for(let j=0;j<3;j++)box(x+9+j*16+Math.abs(y%14-7),207+y,2,1,'#ae7248');
  }
  const cx=masterSeat.x*tile,cy=masterSeat.y*tile;
  box(cx-12,cy-27,24,26,'#291b22');box(cx-10,cy-26,20,18,'#7a4331');
  for(const x of [-12,9])box(cx+x,cy-17,4,17,'#a06236');
  for(let i=0;i<7;i++)box(cx-11,cy-15+i*2,2,1,'#d7ad71');
  return g.canvas;
}
export function master(o,n,s){
  if(o.standing)return characterSprite(o,n,s);
  const c=surface(44,44).canvas;
  const g=c.getContext('2d'),body=characterSprite({...o,face:'down'},0,s);
  g.drawImage(body,0,0,body.width,body.height-4,2,44-body.height,body.width,body.height-4);
  g.fillStyle='#281b25';for(const x of [15,24])g.fillRect(x,39,6,4);
  if(!o.readingDone){
    g.fillStyle='#4c261f';g.fillRect(12,27,20,10);
    g.fillStyle='#f6d695';g.fillRect(13,28,18,7);
    g.fillStyle='#9d7148';g.fillRect(22,28,1,7);
  }
  return c;
}
export const sketches=()=>sprite(74,52,({box,line,oval})=>{
  for(const d of [-1,1]){
    const x=d*17;
    box(x-14,-44,30,38,'#211621');box(x-14,-45,28,36,'#b38b59');box(x-13,-44,26,33,'#dab880');
    line(x-12,-43,x+11,-43,'#edd09b');box(x-1,-45,3,3,'#48342d');
    const ink='#6b4630';
    oval(x,-29,7,9,ink);oval(x,-28,6,7,'#d0a974');
    for(let i=-6;i<=5;i+=2)line(x+i,-36,x+i-2,-32+Math.sin(i)*2,ink,2);
    for(const a of [-1,1]){
      line(x+a*2,-29,x+a*4,-30,ink);
      line(x+a*3,-22,x+a*10,-18,ink);
      line(x+a*10,-18,x+a*11,-16,ink);
    }
    line(x,-28,x-1,-26,ink);line(x-2,-24,x+2,-24,ink);
    if(d<0)for(let j=-5;j<=5;j++)line(x+j,-24,x+j*.6,-18-Math.abs(j),ink);
    else line(x-7,-20,x,-15,ink);
    line(x-9,-13,x+4,-13,'#94643e');
  }
});
export const shelf=o=>sprite(57,48,({box})=>{
  const r=rng(o.variant+87);
  box(-27,-46,54,46,'#271921');
  for(const y of [-32,-18,-4]){
    for(let x=-23;x<21;){
      const w=3+Math.floor(r()*4),h=5+Math.floor(r()*7);
      box(x,y-h,w,h,['#805242','#696052','#7e3733','#a37348','#414d54'][Math.floor(r()*5)]);
      box(x,y-h+2,w,1,'#ca9656');x+=w+1;
    }
    box(-26,y,52,3,'#603c32');box(-26,y,52,1,'#ae7647');
  }
});
export const study=()=>sprite(64,44,({box,line,oval})=>{
  for(const x of [-27,22])box(x,-16,5,16,'#46232a');
  box(-31,-25,62,18,'#522b25');box(-30,-25,60,13,'#9a603b');box(-31,-12,62,2,'#d69253');
  for(const x of [-12,1]){box(x,-24,12,10,'#efd29b');for(let j=0;j<3;j++)box(x+2,-22+j*3,8,1,'#916040');}
  box(18,-23,7,6,'#2a1a21');line(21,-21,28,-36,'#c2a987');line(25,-29,27,-34,'#e2d2aa',3);
  box(-24,-32,5,13,'#eaba6d');oval(-22,-35,2,4,'#ff9a32');oval(-22,-34,1,2,'#fffee0');
});
export const cot=()=>sprite(66,36,({box,line})=>{
  box(-31,-22,62,19,'#59332b');box(-30,-25,60,18,'#b18b6e');box(-28,-24,13,13,'#e2c698');
  box(-12,-25,41,21,'#324356');
  for(let x=-9;x<28;x+=9)line(x,-23,x-3,-5,'#536071',2);
  for(const x of [-32,28])box(x,-29,4,28,'#8a5739');
});
export const caveExit=()=>sprite(70,27,({box,line})=>{
  for(let i=0;i<5;i++){
    const x=-23+i*2,y=-20+i*4;
    box(x,y,-x*2,4,'#24303e');line(x,y,-x,y,'#70909a');
  }
  for(const x of [-30,20]){box(x,-25,10,24,'#302839');box(x,-25,8,20,'#514650');box(x,-25,10,3,'#958171');}
});

export function seaChest(o,open){
  return sprite(38,32,({box,line})=>{
    const wood='#8c5030',gold='#d3a357',ink='#221820';
    box(-16,-17,32,17,ink);box(-15,-14,30,12,wood);
    for(let i=0;i<3;i++)box(-14,-13+4*i,28,2,'#64392a');
    if(open){
      box(-16,-29,32,13,ink);box(-14,-27,28,10,'#673529');
      box(-13,-26,26,7,'#382326');box(-10,-17,20,2,gold);
    }else{
      box(-16,-21,32,7,ink);box(-14,-22,28,7,wood);
      line(-13,-21,13,-21,'#bc804b');box(-15,-16,30,2,gold);
    }
    for(const x of [-12,9]){
      box(x,-20,3,19,ink);box(x,-19,1,17,gold);
      for(const y of [-17,-9,-4])box(x+1,y,1,1,'#ffe79f');
    }
    box(-3,-16,6,7,ink);box(-2,-15,4,5,gold);box(0,-14,1,3,ink);
  });
}
