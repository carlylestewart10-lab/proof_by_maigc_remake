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
export const mango=(o,n)=>sprite(90,88,({oval,line,box})=>{
  for(const d of [-1,1]){
    line(d*33,-4,-d*8,-37,'#462436',10);
    line(-d*8,-37,d*18,-66,'#5d3531',9);
    line(d*33,-5,-d*7,-36,'#ad6a3b',4);
    line(-d*7,-36,d*18,-66,'#b97947',4);
    for(let i=0;i<6;i++)oval(d*(i*5+2),-66+Math.sin(i*2)*7,12,9,i%2?'#4b9254':'#23593e');
    oval(d*31,-4,9,3,'#ac7042');
  }
  box(-20,-48,40,36,'#472238');box(-18,-46,36,32,'#9a5437');
  oval(0,-30,13,14,'#a53921');oval(0,-31,11,12,'#f28d2d');oval(-3,-33,7,9,'#ffc343');
  oval(-6,-36,3,4,'#fff29d');oval(6,-43,6,3,'#9cda5f');
  if(n){line(-5,-9,4,-3,'#fff8be',2);line(4,-9,-5,-3,'#fff8be',2);}
});
export const ambassador=(o,n)=>sprite(62,55,p=>{
  p.box(-22,-6,45,6,'#83472b');p.box(-22,-9,45,3,'#e6a968');
  for(let x=-21;x<=21;x+=7)p.box(x,-27,2,18,'#ad7957');
  p.box(-22,-30,45,3,'#e6a968');
  if(n)pet(p,0,-30);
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
export const basket=(o,n)=>sprite(56,48,p=>{
  const {box,oval,line}=p;
  oval(0,-9,17,8,'#85442a');box(-17,-14,34,4,'#c88d4f');
  for(let i=-12;i<=12;i+=6){line(i,-20,i+4,-16,'#ffd34c',3);box(i+3,-17,4,2,'#fff193');}
  if(n)pet(p,0,-19);
});
