import {sprite} from './pixels.js';
import {coats} from './actors.js';

const ink='#281e23', gold='#f4c36a', ivory='#fff0c9';
const hair={
  woodcutter:['#412426','#743526','#ae5730'],
  elder:['#776461','#baaa93','#fff0d5'],
  farmer:['#592c21','#963f24','#db7535'],
  fisher:['#443537','#77645c','#ad937a'],
  herder:['#653a25','#ae6435','#f7bc5f'],
  weaver:['#302336','#533042','#8c5160'],
  cook:['#3a2421','#633627','#984928']
};

// Drawn at 40 pixels. The clothes use the same dyes as the walking sprites.
export function portrait(id,{talk=false,blink=false,pleased=false}={}) {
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
    box(0,-3,5,3,ink);box(1,-3,3,2,gold);dot(1,-3,ivory);

    // Face turned slightly towards the dialogue.
    const shade=nell?'#9f4939':'#b85a38', skin=nell?'#db8152':'#ee9960';
    oval(1,-19,12,13,ink);oval(1,-19,11,12,shade);
    oval(3,-19,9,11,skin);oval(4,-21,8,8,nell?'#f5a872':'#ffbf7c');
    oval(-10,-16,3,4,ink);oval(-10,-16,2,3,skin);
    box(-11,-17,2,3,shade);
    if(edric||nell){box(-11,-13,2,3,gold);dot(-11,-13,ivory);}
    for(const x of [-7,8])box(x,-15,4,2,'#dc7050');
    if(tess||mara)for(const x of [-7,-5,-3,8,10])dot(x,-15+(x&1),shade);
    line(4,-18,5,-15,skin);box(4,-14,3,1,shade);dot(5,-15,ivory);

    // Hairline and headwear.
    for(const [x,y] of [[-9,-25],[-6,-27],[-2,-29],[4,-30],[9,-28]]){
      oval(x,y,4,4,root);oval(x-1,y-1,3,3,lock);line(x-3,y-1,x-1,y-3,tip);
    }
    box(-10,-24,3,8,root);box(-10,-22,1,4,lock);
    if(elder){
      line(-3,-24,5,-24,skin);line(-2,-26,7,-26,skin);
      oval(-12,-25,3,5,lock);line(-13,-28,-13,-24,tip);
    } else {
      const top=otto?-34:-31;
      oval(-2,top,otto?13:12,otto?6:7,ink);
      oval(-2,top,otto?12:11,otto?5:6,mid);
      oval(-5,top-2,7,3,lit);
      if(otto){
        for(const x of [-11,-4,4,9])oval(x,-33,5,5,'#f8e4bd');
        box(-11,-31,23,5,'#d2ae80');box(-10,-30,20,3,ivory);
      } else {
        const brim=mara?18:edric?16:14;
        box(-13,-31,25,5,dark);
        for(let x=-11;x<11;x+=4)box(x,-30,2,3,lit);
        box(-brim,-28,brim*2,4,ink);box(-brim+1,-27,brim*2-2,2,mara?'#e3ab53':mid);
        line(-brim+1,-27,3,-27,mara?gold:lit);
        if(tess||nell){
          oval(-9,-29,3,3,tess?'#fff4c9':'#de839d');box(-10,-30,2,2,gold);
        }
        if(edric){box(-10,-33,5,5,dark);line(-8,-33,-8,-30,gold);line(-10,-31,-6,-31,gold);}
      }
    }

    // Brows, eyes and expression.
    for(const x of [-3,8]){
      const inner=x<0?1:-1;
      const tilt=pleased?0:bram||mara?2:edric||tess?-2:-1;
      line(x-2*inner,-22,x+2*inner,-22+tilt,elder?tip:root,2);
      if(blink)line(x-1,-17,x+2,-17,ink);
      else {
        box(x-1,-19,4,4,ivory);box(x,-19,3,4,ink);dot(x,-19,'#ffffff');
        line(x-2,-20,x+2,-20,ink);
      }
    }
    if(elder||bram||edric){
      const bottom=elder?-1:bram?-5:-7;
      poly([-9,-16,-4,-12,4,-13,12,-14,11,-8,5,bottom,-1,bottom,-7,-7],root);
      poly([-8,-14,-4,-11,4,-12,11,-13,9,-7,4,bottom-1,0,bottom-1,-5,-8],lock);
      for(let x=-4;x<8;x+=3)line(x,-9,x+1,Math.min(-7,bottom-2-Math.abs(x-2)/2),tip);
    }
    if(otto||elder||edric||bram){
      line(3,-13,-3,-11,root,2);line(5,-13,10,-11,root,2);
      line(2,-13,-3,-12,tip);line(6,-13,10,-12,tip);
      if(otto){line(-3,-10,-6,-12,root,2);line(10,-10,13,-12,root,2);}
    }
    const y=bram||elder||edric||otto?-10:-11;
    if(bram||edric)box(0,y-1,8,3,skin);
    box(1,y,6,talk?3:1,ink);
    if(talk){box(2,y,4,1,ivory);box(3,y+2,3,1,'#ba5550');}
    if(pleased||edric||tess){dot(7,y-1,ink);dot(0,y-1,ink);}
    if(pleased)box(2,y,4,1,ivory);
  });
}
