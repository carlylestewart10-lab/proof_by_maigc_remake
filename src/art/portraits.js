import {bayPortrait} from './islanders.js';
import {sprite} from './pixels.js';
import {coats} from './actors.js';

const ink='#281e23', gold='#f4c36a', ivory='#fff0c9';
const hair={
  woodcutter:['#412426','#743526','#ae5730'],
  elder:['#776461','#baaa93','#fff0d5'],
  farmer:['#592c21','#963f24','#db7535'],
  fisher:['#35272a','#68514a','#bbab93'],
  herder:['#653a25','#ae6435','#f7bc5f'],
  weaver:['#302336','#533042','#8c5160'],
  cook:['#402325','#673327','#a65730']
};

// Otto wears the same low wool cap and leather strap as he does by the fire.
function cookCap({box,oval,line,dot},[dark,mid,lit]) {
  oval(-2,-30,13,7,ink);
  oval(-2,-30,12,6,dark);
  oval(-4,-32,9,3,'#6d5c43');
  line(-11,-33,-5,-35,mid);line(-5,-35,1,-35,mid);
  box(-14,-30,27,5,ink);
  box(-13,-29,25,3,lit);box(-13,-28,24,2,mid);
  box(-11,-30,21,1,'#bc8646');
  for(const [x,y] of [[-10,-23],[-6,-24],[-2,-25],[8,-25]]){
    oval(x,y,2,2,hair.cook[0]);
    line(x-1,y,x+1,y-1,hair.cook[1]);dot(x-1,y-1,hair.cook[2]);
  }
}

// A patched cap sits crooked over windblown grey locks.
function fisherCap({poly,line,box,dot},[dark,mid,lit]) {
  const [root,lock,tip]=hair.fisher;
  for(const [x,y] of [[-9,-24],[-10,-20],[-10,-14],[-8,-11]]){
    poly([x-3,y-2,x+2,y-2,x-1,y+4,x-9,y+5,x-5,y+2],root);
    line(x-3,y-1,x-6,y+3,lock,2);
    line(x-2,y,x-6,y+3,tip);
  }
  poly([-16,-25,-17,-33,-10,-38,1,-37,9,-34,13,-29,15,-25,-12,-21],ink);
  poly([-15,-26,-16,-32,-10,-37,0,-36,8,-33,11,-29,0,-27],mid);
  line(-14,-32,-10,-35,lit,2);line(-9,-36,-5,-35,lit);
  line(-7,-35,-3,-30,dark);line(6,-32,8,-29,lit);
  box(-12,-33,6,5,'#674332');box(-11,-32,4,3,'#976444');
  for(const x of [-11,-8])line(x,-34,x+1,-32,'#c89960');
  line(-15,-27,11,-31,ink,5);line(-14,-26,11,-30,dark,3);
  line(-14,-26,8,-29,lit);line(-12,-24,-4,-25,mid);
  for(const x of [-8,-5,0,4])dot(x,-26-Math.round(x/7),lit);
  line(-7,-24,-9,-18,lock,2);line(-6,-24,-8,-20,tip);
  line(0,-25,-4,-22,root,2);line(1,-25,-2,-23,tip);
}

function fisherBeard({poly,line,dot}) {
  const [root,lock,tip]=hair.fisher;
  poly([-11,-16,-6,-13,-1,-12,4,-13,12,-14,13,-10,11,-6,12,-4,
    8,-5,7,-1,5,-3,2,0,-2,-3,-5,-2,-6,-5,-11,-5,-10,-9,-13,-8],root);
  poly([-10,-14,-5,-12,1,-11,11,-13,11,-9,7,-5,4,-4,2,-2,-4,-6,-8,-6],lock);
  for(const [x,y,h] of [[-10,-13,4],[-8,-12,2],[-6,-12,5],[-4,-10,5],[-1,-7,3],[2,-6,4],[6,-7,2],[9,-10,4]]){
    line(x,y,x-1,y+h,root);
    line(x+1,y,x,y+h-1,tip);
  }
  for(const x of [-4,-1,2,7,10])dot(x,-8,tip);
}

// Drawn at 40 pixels. The clothes use the same dyes as the walking sprites.
export function portrait(id,{talk=false,blink=false,pleased=false}={}) {
  if(typeof id==='object'||id==='healer')return bayPortrait(typeof id==='object'?id:{id},{talk,blink});
  const [dark,mid,lit]=coats[id], [root,lock,tip]=hair[id];
  const elder=id==='elder', bram=id==='woodcutter', edric=id==='fisher';
  const mara=id==='farmer', tess=id==='herder', nell=id==='weaver', otto=id==='cook';
  return sprite(40,40,p=>{
    const {box,oval,line,dot,poly}=p;
    // Backlight, hair, shoulders and collar.
    box(-20,-40,40,40,dark);
    oval(0,-15,22,23,mid);oval(-2,-17,19,18,lit);
    for(let j=0;j<6;j++)line(-20,-32+j*6,-16,-36+j*6,mid);
    oval(-2,-20,14,16,ink);oval(-2,-20,13,15,root);
    if(nell||mara||tess)oval(-11,-12,7,11,root);
    oval(-1,1,19,11,ink);oval(-1,1,18,10,mid);
    line(-16,-3,-9,-7,lit,2);
    box(-5,-12,12,12,dark);box(-3,-8,8,8,'#9d4831');
    poly([-12,-9,-6,-10,3,-3,10,-10,14,-8,7,0,-6,0],dark);
    line(-9,-9,1,-2,lit,2);line(4,-2,10,-8,lit,2);
    if(otto){
      line(-12,-8,-3,-1,'#49251e',4);line(-12,-7,-3,0,'#995a31',2);
      line(-12,-7,-4,-1,'#d49a54');
    }else if(edric){
      line(-15,-5,-9,-1,dark,2);line(-14,-5,-13,-6,'#af8755');
      line(-12,-3,-11,-4,'#af8755');line(-10,-2,-9,-3,'#af8755');
    }else{
      box(0,-3,5,3,ink);box(1,-3,3,2,gold);dot(1,-3,ivory);
    }

    // Face turned slightly towards the dialogue.
    const [shade,skin,light]=edric ? ['#883e2c','#c56843','#e49059']
      : nell ? ['#9f4939','#db8152','#f5a872'] : ['#b85a38','#ee9960','#ffbf7c'];
    oval(1,-19,12,13,ink);oval(1,-19,11,12,shade);
    oval(3,-19,9,11,skin);oval(4,-21,8,8,light);
    oval(-10,-16,3,4,ink);oval(-10,-16,2,3,skin);
    box(-11,-17,2,3,shade);
    if(nell){box(-11,-13,2,3,gold);dot(-11,-13,ivory);}
    for(const x of [-7,8])box(x,-15,4,2,'#dc7050');
    if(tess||mara)for(const x of [-7,-5,-3,8,10])dot(x,-15+(x&1),shade);
    line(4,-18,5,-15,skin);box(4,-14,3,1,shade);dot(5,-15,ivory);

    if(edric){
      line(-7,-16,-4,-14,'#9a4837');line(-7,-18,-6,-17,shade);
      line(-1,-22,5,-23,'#bd603f');line(7,-14,11,-15,'#aa5036');
      box(3,-16,4,3,'#ad4932');box(4,-16,3,2,'#e17a48');dot(5,-16,'#ffb667');
    }

    // Hairline and headwear.
    for(const [x,y] of [[-9,-25],[-6,-27],[-2,-29],[4,-30],[9,-28]]){
      oval(x,y,4,4,root);oval(x-1,y-1,3,3,lock);line(x-3,y-1,x-1,y-3,tip);
    }
    box(-10,-24,3,8,root);box(-10,-22,1,4,lock);
    if(elder){
      line(-3,-24,5,-24,skin);line(-2,-26,7,-26,skin);
      oval(-12,-25,3,5,lock);line(-13,-28,-13,-24,tip);
    } else if(otto) cookCap(p,coats[id]);
    else if(edric) fisherCap(p,coats[id]);
    else {
      oval(-2,-31,12,7,ink);oval(-2,-31,11,6,mid);oval(-5,-33,7,3,lit);
      const brim=mara?18:14;
      box(-13,-31,25,5,dark);
      for(let x=-11;x<11;x+=4)box(x,-30,2,3,lit);
      box(-brim,-28,brim*2,4,ink);box(-brim+1,-27,brim*2-2,2,mara?'#e3ab53':mid);
      line(-brim+1,-27,3,-27,mara?gold:lit);
      if(tess||nell){
        oval(-9,-29,3,3,tess?'#fff4c9':'#de839d');box(-10,-30,2,2,gold);
      }
    }

    // Brows, eyes and expression.
    for(const x of [-3,8]){
      const inner=x<0?1:-1;
      const tilt=pleased ? 0 : edric ? (x<0 ? 1 : -2)
        : bram||mara ? 2 : tess ? -2 : -1;
      line(x-2*inner,-22,x+2*inner,-22+tilt,elder?tip:root,2);
      if(blink)line(x-1,-17,x+2,-17,ink);
      else if(edric && x<0){
        box(x-1,-18,4,2,ivory);box(x,-18,3,2,ink);
        line(x-2,-19,x+2,-19,ink);dot(x,-18,ivory);
      } else {
        box(x-1,-19,4,4,ivory);box(x,-19,3,4,ink);dot(x,-19,'#ffffff');
        line(x-2,-20,x+2,-20,ink);
      }
    }
    if(edric)fisherBeard(p);
    if(elder||bram){
      const bottom=elder?-1:-5;
      poly([-9,-16,-4,-12,4,-13,12,-14,11,-8,5,bottom,-1,bottom,-7,-7],root);
      poly([-8,-14,-4,-11,4,-12,11,-13,9,-7,4,bottom-1,0,bottom-1,-5,-8],lock);
      for(let x=-4;x<8;x+=3)line(x,-9,x+1,Math.min(-7,bottom-2-Math.abs(x-2)/2),tip);
    }
    if(elder||edric||bram){
      line(3,-13,-3,-11,root,2);line(5,-13,10,-11,root,2);
      line(2,-13,-3,-12,tip);line(6,-13,10,-12,tip);
    }
    const y=bram||elder||edric?-10:-11;
    if(bram||edric)box(0,y-1,8,3,skin);
    box(1,y,6,talk?3:1,ink);
    if(talk){box(2,y,4,1,ivory);box(3,y+2,3,1,'#ba5550');}
    if(pleased||edric||tess||otto)dot(7,y-1,ink);
    if(pleased||edric||tess)dot(0,y-1,ink);
    if(pleased)box(2,y,4,1,ivory);
  });
}
