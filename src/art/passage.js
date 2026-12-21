import {sprite} from './pixels.js';
import {characterSprite} from './islanders.js';
import {monkey} from './canopy.js';
import {hen} from './actors.js';

export function coffin(o,n){
  const c=sprite(64,34,({poly,line,box,oval})=>{
    poly([-29,-14,-20,-21,18,-21,29,-14,29,-6,18,-1,-22,-1,-29,-6],'#39202a');
    poly([-27,-14,-19,-19,18,-19,26,-14,17,-8,-20,-8],'#80422f');
    box(-20,-8,39,5,'#aa6641');
    for(const x of [-16,12]){box(x,-9,4,7,'#583829');box(x,-7,4,2,'#edbb62');}
    if(n){
      oval(-13,-16,6,6,'#b67b50');box(-18,-22,11,4,'#352735');
      for(const x of [-15,-11])box(x,-17,1,2,'#221822');
      box(-6,-18,22,8,'#486062');line(-6,-17,15,-17,'#87a799');
    }else line(-19,-16,19,-16,'#d28b4b',2);
    for(const x of [18,22,25])oval(x,-13-x%3,2,2,'#ffe6aa');
  });
  if(n===2)c.getContext('2d').drawImage(hen(0),39,0);
  return c;
}
export function inventor(o,n,s){
  const person=characterSprite({id:'islander',variant:2,face:'down'},0,s);
  const c=sprite(64,79,({box,line})=>{
    for(const x of [-25,22]){box(x,-60,4,60,'#452931');box(x,-60,2,57,'#ab7048');}
    box(-30,-65,60,7,'#604239');box(-30,-65,60,2,'#cea665');
    line(15,-58,15,-18,'#dab475');box(13,-20,5,6,'#c74b38');
  });
  const g=c.getContext('2d');
  if(!n){g.translate(64,21);g.rotate(Math.PI);}
  g.drawImage(person,32-person.width/2,n?79-person.height:-person.height);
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
export const mango=(o,n)=>sprite(60,49,({oval,line,box})=>{
  oval(0,-5,24,5,'#58323d');
  for(const d of [-1,1]){
    line(0,-4,d*10,-36,'#659b58',2);
    oval(d*10,-33,7,3,'#8cb865');
    if(n===2){line(d*15,-4,d*15,-26,'#c48b5c');box(d*15,-26,9,6,d<0?'#ee9855':'#73ebee');}
  }
  if(n!==2){
    oval(0,-16,15,13,'#bf4732');oval(-3,-18,11,10,'#f39c38');oval(-7,-21,4,4,'#ffda67');
    if(!n){for(let x=-14;x<=14;x+=4)box(x,-17,2,9,'#88503b');box(-14,-15,30,2,'#ecc780');}
  }
});
export const ambassador=(o,n)=>sprite(60,46,p=>{
  p.box(-10,-23,5,23,'#805034');p.box(-18,-16,31,8,'#c69856');
  if(n)monkey(p,42,0,-20);
});
