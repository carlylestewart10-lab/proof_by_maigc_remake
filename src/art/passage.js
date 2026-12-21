import {sprite} from './pixels.js';
import {characterSprite} from './islanders.js';
import {hen} from './actors.js';

export function coffin(o,n){
  const c=sprite(64,34,({poly,line,box,oval})=>{
    poly([-29,-14,-20,-21,18,-21,29,-14,29,-6,18,-1,-22,-1,-29,-6],'#39202a');
    poly([-27,-14,-19,-19,18,-19,26,-14,17,-8,-20,-8],'#80422f');
    box(-20,-8,39,5,'#aa6641');
    for(const x of [-16,12]){box(x,-9,4,7,'#583829');box(x,-7,4,2,'#edbb62');}
    if(n)box(-18,-17,35,8,'#311d28');
    else line(-19,-16,19,-16,'#d28b4b',2);
    for(const x of [18,22,25])oval(x,-13-x%3,2,2,'#ffe6aa');
  });

  return c;
}
export function inventor(o,n,s){
  const person=characterSprite({id:'islander',variant:107,face:'down'},0,s);
  const c=sprite(64,79,({box,line})=>{
    for(const x of [-25,22]){box(x,-60,4,60,'#452931');box(x,-60,2,57,'#ab7048');}
    box(-30,-65,60,7,'#604239');box(-30,-65,60,2,'#cea665');
    line(15,-58,15,-18,'#dab475');box(13,-20,5,6,'#c74b38');
  });
  const g=c.getContext('2d');
  // A second, delayed fall belongs to the chair.
  const fall=Math.min(1,n/6),seat=Math.max(0,(n-12)/6);
  g.save();
  g.translate(32,21+person.height/2+(58-person.height)*fall*fall);
  g.rotate((1-fall)*Math.PI);
  g.drawImage(person,-person.width/2,-person.height/2);g.restore();
  g.translate(17,27+42*seat*seat);g.rotate((1-seat)*Math.PI);
  g.fillStyle='#532c23';g.fillRect(-6,-10,3,19);g.fillRect(4,0,3,9);
  g.fillStyle='#dc944a';g.fillRect(-6,-2,13,4);g.fillRect(-6,-10,3,9);
  return c;
}
export const grave=(o,n)=>sprite(50,36,({oval,box,line})=>{
  oval(0,-5,22,5,'#593634');oval(0,-7,20,4,'#905c40');
  box(-9,-27,18,18,'#505256');box(-8,-28,15,17,'#96968b');
  box(-1,-25,2,10,'#555657');box(-5,-22,10,2,'#555657');
  oval(8,-7,5,2,'#241b24');
  if(n){line(8,-7,16,-14,'#ebce93');box(14,-19,8,6,'#88a2aa');box(13,-20,10,2,'#d6e5da');}
});
export const folio=(o,n)=>sprite(44,42,({box,line,oval})=>{
  for(const x of [-16,13])box(x,-16,4,16,'#72402e');
  box(-20,-19,40,7,'#99583e');
  for(const x of [-13,1]){box(x,-24,12,8,'#f4d596');line(x+2,-21,x+9,-21,'#926047');}
  if(!n){for(const d of [-1,1])oval(d*4,-32,3,4,'#96f6ff');box(-1,-35,2,7,'#724361');}
});
export const ambassador=()=>sprite(62,32,p=>{
  p.box(-22,-6,45,6,'#83472b');p.box(-22,-9,45,3,'#e6a968');
  for(let x=-21;x<=21;x+=7)p.box(x,-27,2,18,'#ad7957');
  p.box(-22,-30,45,3,'#e6a968');

});

export const lilies=()=>sprite(28,20,({line,oval,box})=>{
  for(const [x,y] of [[-7,-9],[0,-15],[7,-11],[2,-7]]){
    line(0,-1,x,y,'#699355',2);
    oval(x,y,3,2,'#fff4d2');box(x-1,y-3,2,6,'#fff9ea');box(x-1,y-1,2,2,'#edaf3b');
  }
});
export const plumb=()=>sprite(36,39,({box,line,poly})=>{
  box(-12,-8,24,7,'#83442d');box(-10,-35,3,29,'#b27a4e');box(-11,-36,18,3,'#e9b06d');
  line(4,-34,4,-21,'#ffe6a2');poly([-2,-19,4,-24,10,-19,4,-10],'#e49930');box(2,-20,4,5,'#ffe699');
});
export const mirror=()=>sprite(34,38,({oval,box,line})=>{
  box(-2,-16,4,14,'#c48943');box(-10,-4,20,4,'#845234');
  oval(0,-22,12,14,'#68352d');oval(0,-22,10,12,'#edb961');oval(0,-22,8,10,'#72c8d5');
  line(-5,-20,3,-28,'#efffff',2);
});
export const hollow=()=>sprite(98,101,({poly,line,oval,box})=>{
  for(const d of [-1,1]){
    poly([0,-96,d*31,-92,d*27,-48,d*34,-16,d*47,-1,0,-3],'#392031');
    for(let j=0;j<7;j++){
      const x=d*(6+j*4),c=['#925044','#60333a','#ab6845'][j%3];
      line(x,-90,x-d*4,-39,c,3);line(x-d*4,-39,x*1.38,-3,c,3);
    }
  }
  oval(0,-82,32,12,'#573038');oval(0,-85,29,9,'#aa704b');oval(0,-85,23,7,'#281930');
  oval(0,-32,18,31,'#23192c');box(-18,-32,37,30,'#21152b');
  for(let i=0;i<4;i++)box(-17+i*2,-4-i*4,35-4*i,2,'#6d7985');
  for(const d of [-1,1])for(let j=0;j<4;j++)oval(d*(20+j%2*3),-58+j*13,2,2,'#83ffe0');
});
export function pet(p,x,y){
  const {line,oval,box}=p;
  line(x-4,y-7,x-12,y-2,'#492831',3);line(x-12,y-2,x-15,y-9,'#8e5034',2);
  oval(x,y-7,6,7,'#482532');oval(x,y-7,4,6,'#cf874d');
  for(const d of [-1,1])oval(x+d*6,y-15,3,3,'#bb7147');
  oval(x,y-16,7,7,'#4b2931');oval(x,y-15,6,5,'#b86c3d');oval(x,y-14,5,4,'#ffce87');
  for(const d of [-1,1])box(x+2*d,y-17,2,2,'#2a1723');
  box(x-1,y-13,3,1,'#713c32');box(x-5,y-9,11,2,'#d54232');
}
export function delegation(image,both){
  const c=sprite(58,Math.max(48,image.height+15),p=>pet(p,-11,-14));
  const g=c.getContext('2d');g.drawImage(image,29-(image.width>>1),c.height-image.height);
  g.imageSmoothingEnabled=false;
  if(both)g.drawImage(hen(0),32,c.height-34,22,22);
  return c;
}
export function colonel(o,n){
  const c=sprite(56,42,({box,line})=>{
    box(-24,-7,48,6,'#805237');box(-24,-9,48,3,'#dbae6b');
    for(const d of [-1,1]){line(d*21,-9,d*21,-39,'#b68e53',2);box(d*21-4,-38,10,8,'#af3444');}
  });
  if(!n){const g=c.getContext('2d');g.imageSmoothingEnabled=false;g.drawImage(hen(0),12,2,32,32);}
  return c;
}
export const basket=()=>sprite(56,25,p=>{
  const {box,oval,line}=p;
  oval(0,-9,17,8,'#85442a');box(-17,-14,34,4,'#c88d4f');
  for(let i=-12;i<=12;i+=6){line(i,-20,i+4,-16,'#ffd34c',3);box(i+3,-17,4,2,'#fff193');}
});

export const perch=()=>sprite(106,95,({line,oval,box})=>{
  for(const [x,y] of [[-45,-2],[-17,-1],[-36,-66],[-7,-78]]){
    line(-32,-36,x,y,'#34242a',10);line(-33,-36,x,y,'#805136',6);
    line(-34,-36,x,y,'#af7742',2);
  }
  line(-31,-27,-7,-36,'#45292a',7);line(-9,-36,24,-36,'#482c2a',5);
  line(-30,-27,-7,-36,'#976137',3);line(-8,-36,23,-36,'#ba8048',2);
  for(let i=0;i<12;i++){
    const x=-39+i*6,y=-73+Math.round(Math.cos(i*1.4)*5);
    oval(x,y,13,10,'#123c31');oval(x,y-5,12,8,i%2?'#256043':'#347549');
    for(let j=0;j<4;j++)box(x+j*3-6,y-10+j%2,3,2,'#69994f');
  }
  for(let i=0;i<5;i++)oval(22+3*i,-36+i,4,2,i%2?'#387345':'#59934a');
});
export const monkey=(o,n)=>sprite(38,29,p=>{
  pet(p,0,-3);
  const stride=n?[4,1,-3,0][n-1]:0;
  for(const d of [-1,1])p.line(d*3,-7,d*(4+stride),-2,'#6d3b2a',2);
  p.oval(7,-9,2,2,'#edb63f');p.line(7,-8,10,-4,'#ffe293');
});
