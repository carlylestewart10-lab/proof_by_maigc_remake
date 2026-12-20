import {sprite} from './pixels.js';
import {workClothes} from './actors.js';
import {head} from './heads.js';
import {appearance} from '../content/characters.js';

const ink='#211c26',gold='#f9c459',cream='#ffe6ad';
function tunic(p,{skin:[shadow,skin,light],coat:[dark,cloth,trim],width,outfit},{y,side,step}){
    const {box,line,poly,dot}=p,hem=outfit==='dress'?-2:-5;
    const stride=step===1?1:step===3?-1:0;
    for(const d of [-1,1]){
      const x=side?d*stride*3:d*3,b=stride*d>0?-2:0;
      box(x-2,b-7,5,7,ink);box(x-1,b-5,3,3,shadow);box(x-1,b-2,4,1,'#ad6841');
    }
    const w=width+(hem===-2?2:0);
    poly([-width,y+4,width,y+4,w+1,hem+1,-w,hem+1],ink);
    poly([1-width,y+5,width-1,y+5,w,hem,1-w,hem],cloth);
    box(1-width,y+7,2,hem-y-7,trim);box(width-3,y+6,3,hem-y-6,dark);
    box(-w+1,hem-2,2*w-1,1,trim);
    for(const d of [-1,1]){
      const x=d*width-2,b=y+6+(side?d*stride:0);
      box(x,b,5,9,ink);box(x+1,b,3,4,d>0?dark:trim);
      box(x+1,b+4,3,4,skin);dot(x+1,b+6,light);
    }
    box(-width+1,-9,2*width-1,2,dark);box(-1,-9,2,2,gold);
    if(outfit==='satchel'){
      line(-5,y+6,5,-8,ink,2);line(-5,y+6,5,-8,cream);
      box(2,-10,7,6,ink);box(3,-9,5,4,'#a65833');box(3,-9,5,1,gold);
    }else{
      line(-5,y+6,0,y+10,trim,2);line(0,y+10,5,y+6,trim,2);
      dot(1,y+11,gold);
    }
}

function shawl({box,poly,line},{coat,hand},{y,step}){
    for(const d of [-1,1])box(3*d-2,-5+(step%2&&d===1?-1:0),5,5,'#37272c');
    poly([-7,y+6,7,y+6,12,-2,4,0,-11,-2],'#302837');
    poly([-6,y+7,5,y+7,10,-3,-10,-3],coat[1]);
    poly([-6,y+6,7,y+7,6,-11,-7,-6,-10,-9],coat[0]);
    line(-6,y+7,7,-10,coat[2],3);line(-8,-5,8,-3,'#d7a865',2);
    for(let i=0;i<5;i++)box(-7+i*3,-7+(i%2),2,3,i%2?'#77a499':'#d6af63');
    for(const d of [-1,1]){
      box(d*8-2,y+7,4,9,'#49394f');box(d*8-1,y+12,3,4,hand);
    }
}

function equipment(p,{tool,coat:[,,trim]},{y,step,side,up,bag}){
    const {box,oval,line,dot}=p,dy=-(step%2);
    // Work tools at rest, carried supplies on the return walk.
    if(tool==='axe' && !bag.axe){
      const low=!side&&!up && step;
      const a=low?15:11,b=low?-10:-19;
      line(7,-5,a,b,'#402820',2);line(7,-5,a,b,'#c88b4c');
      box(a-2,b-1,7,5,ink);box(a-1,b,5,3,'#999594');box(a+3,b-1,2,5,'#d3d4c2');
    }
    if(tool==='yarn'||tool==='grain'){
      const y=dy-9;
      box(3,y,9,7,ink);box(4,y+1,7,5,'#895438');
      box(4,y+1,7,2,tool==='yarn'?'#759eaa':'#d5983f');
      if(tool==='grain')for(let k=0;k<3;k++)line(5+k*2,y+1,6+k*2,y-3,'#e2b962');
    }
    if(tool==='rod'||tool==='crook'){
      line(7,-3,12,-26,'#47271e',2);line(7,-4,12,-26,'#c79458');
      if(tool==='rod')line(12,-26,15,-11,'#afa589');
    }
    if(tool==='pot'){
      line(5,-7,10+dy*4,-16,'#b78249',2);
      oval(6,dy-7,6,4,ink);oval(6,dy-9,5,2,'#d1833b');
    }
    if(tool==='stick'){
      line(10,-2,11,y,ink,3);line(11,-3,12,y,'#dfac62');
      box(10,y+2,4,2,trim);
    }
    if(tool==='fruit'){
      oval(7,-7,6,4,ink);oval(7,-7,5,3,'#ac6239');box(3,-10,9,2,gold);
      for(const a of [4,7,10])oval(a,-12+a%2,2,2,a===7?'#e59631':'#c44529');
    }
    if(tool==='cane'){
      line(8,-2,10,-23,ink,2);line(8,-2,10,-23,'#ba8452');
      box(8,-24,5,3,ink);box(9,-24,3,2,'#b28558');
    }
    if(tool==='orb'){
      line(11,-2,12,y-3,'#5a4535',3);line(12,-2,13,y-3,'#c3a36c');
      oval(13,y-4,4,4,'#254e48');oval(13,y-4,3,3,'#82b79e');dot(12,y-5,'#c9e7ad');
      box(-12,-11,6,7,'#503d32');box(-11,-10,4,5,'#b68b58');
    }
}

const outfits={tunic,dress:tunic,satchel:tunic,shawl,work:workClothes,robe:workClothes,traveller:workClothes};
export const eyeHeight=look=>20+look.height;
export function compose(look,face='down',step=0,bag={},expression={}){
  const pose={side:face==='left'||face==='right',up:face==='up',step,bag,y:-eyeHeight(look)-step%2};
  const height=eyeHeight(look)+(look.hat==='feathers'?22:16);
  return sprite(40,Math.max(35,height),p=>{
    outfits[look.outfit](p,look,pose);
    head(p,look,pose,expression);
    equipment(p,look,pose);
  });
}
export function characterSprite(o,step,state={}){
  return compose(appearance(o),o.face,step,state.inventory);
}
