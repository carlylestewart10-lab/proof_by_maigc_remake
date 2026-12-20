import {bayPortrait} from './islanders.js';
import {sprite,surface} from './pixels.js';
import {coats} from './actors.js';

// Greyhaven faces are drawn in the same coarse pixel scale as the Bay
// sprites, then enlarged without smoothing into the dialogue canvas.
const ink='#281f26',gold='#d9ac60';
const cast={
  elder:{hair:['#796c65','#d8cbbb'],skin:['#a76645','#df9c69','#f0ba83'],head:'grey',beard:'long'},
  woodcutter:{hair:['#492b25','#a45b35'],skin:['#a75c39','#e39a60','#f0b77a'],head:'cap',beard:'short',brow:'stern'},
  farmer:{hair:['#623521','#b16a3e'],skin:['#a86741','#e3a36c','#f1bc85'],head:'straw',longHair:true,brow:'stern'},
  herder:{hair:['#69442b','#b88147'],skin:['#a86642','#e5a16c','#f3be86'],head:'flower',longHair:true,smile:true},
  weaver:{hair:['#342836','#674553'],skin:['#94553e','#d38a5f','#edaa78'],head:'scarf',longHair:true},
  cook:{hair:['#4b3027','#935b37'],skin:['#a45f3b','#e09a61','#f1b97e'],head:'wool',smile:true},
  fisher:{hair:['#3d3332','#92847b'],skin:['#94563a','#c68050','#e4a46b'],head:'patched',beard:'shaggy',brow:'stern'}
};

function headwear(p,style,[root,locks],[dark,cloth,trim]){
  const {box,oval,poly,line,dot}=p;
  switch(style){
    case 'grey':
      // Georg's swept-back silver hair and receding hairline.
      poly([-8,-18,-7,-23,-3,-25,3,-24,7,-21,8,-17,5,-17,3,-21,-3,-21,-5,-17],root);
      poly([-7,-20,-5,-23,-1,-24,2,-23,0,-21,-4,-20],locks);
      box(5,-21,2,5,locks);
      break;
    case 'straw':
      // Mara's broad, weathered field hat.
      poly([-8,-20,-5,-25,4,-25,8,-20],ink);
      box(-5,-24,10,4,trim);box(-5,-21,11,1,dark);
      box(-12,-20,24,3,ink);box(-11,-19,22,1,'#d5a55d');
      break;
    case 'patched':
      // Edric's crooked old cap, with a single conspicuous repair.
      poly([-10,-20,-9,-24,-4,-26,5,-24,9,-21,9,-18,-8,-19],ink);
      poly([-9,-21,-7,-24,-3,-25,5,-23,8,-21,2,-20],cloth);
      box(-7,-24,4,3,'#966d44');box(-6,-24,2,1,gold);
      line(-9,-19,8,-21,ink,2);line(-8,-19,7,-20,trim);
      break;
    case 'scarf':
      // Nell's folded cloth and small pink pin.
      oval(0,-21,8,4,ink);oval(0,-21,7,3,cloth);
      line(-6,-20,5,-23,trim,2);box(-7,-19,14,2,dark);
      box(-9,-18,3,9,cloth);box(-8,-20,3,3,'#c18a9b');dot(-7,-19,gold);
      break;
    case 'flower':
      oval(0,-21,8,4,ink);oval(0,-21,7,3,cloth);
      box(-7,-19,15,2,trim);box(-9,-20,3,3,'#f1dfb9');dot(-8,-19,gold);
      break;
    case 'wool':
      // Otto wears a simple wool cap, not a chef's hat.
      oval(-1,-21,8,4,ink);oval(-1,-21,7,3,cloth);
      box(-8,-20,16,2,dark);box(-7,-20,14,1,trim);
      box(-7,-18,3,2,root);box(4,-18,2,2,root);
      break;
    case 'cap':
      oval(0,-21,8,4,ink);oval(0,-21,7,3,cloth);
      box(-8,-20,16,3,dark);box(-7,-20,14,1,trim);
      box(-6,-18,3,2,locks);
      break;
  }
}

function greyhavenFace(id,{talk,blink,pleased}){
  const person=cast[id],dye=coats[id];
  const [dark,cloth,trim]=dye,[root,locks]=person.hair,[shadow,skin,light]=person.skin;
  const bearded=!!person.beard;
  return sprite(26,26,p=>{
    const {box,oval,poly,line,dot}=p;
    box(-13,-26,26,26,dark);
    // A flat silhouette with a shoulder and collar rather than a lit backdrop.
    if(person.longHair){
      oval(0,-15,8,9,root);
      poly([-7,-16,-5,-14,-6,-6,-10,-4,-10,-10],root);
      box(-8,-15,2,8,locks);
      box(6,-16,2,10,root);
    }
    poly([-12,0,-11,-5,-6,-9,6,-9,11,-5,12,0],ink);
    poly([-11,0,-10,-5,-5,-8,5,-8,10,-5,11,0],cloth);
    box(-5,-9,10,5,dark);box(-2,-9,4,3,skin);
    line(-7,-7,0,-3,trim,2);line(0,-3,6,-7,trim,2);
    if(id==='cook'){
      line(-8,-6,-3,0,'#563729',3);line(-8,-6,-3,0,'#af7f47');
    }else if(id==='fisher'){
      box(7,-4,3,4,dark);dot(8,-4,trim);dot(9,-2,trim);
    }else{
      box(-1,-3,3,2,gold);
    }

    // Same small, angular facial features as Adaria; two flat skin planes.
    oval(0,-15,7,8,ink);
    oval(0,-15,6,7,root);
    box(-6,-15,2,4,shadow);box(5,-15,2,4,shadow);
    oval(0,-14,6,5,shadow);
    box(-5,-18,10,8,skin);
    box(-4,-16,8,5,light);
    box(-3,-10,6,1,skin);
    box(-5,-19,10,2,root);
    box(-5,-19,4,1,locks);
    if(person.longHair){box(-7,-17,2,8,root);box(5,-17,2,6,root);}
    headwear(p,person.head,person.hair,dye);

    if(bearded){
      const end=person.beard==='long'?-4:person.beard==='shaggy'?-5:-7;
      poly([-6,-13,-3,-10,3,-10,6,-13,6,-8,3,end,0,end-1,-3,end,-6,-8],root);
      poly([-5,-10,-2,-9,2,-9,5,-10,4,-7,2,end,-2,end,-4,-7],locks);
      if(person.beard==='shaggy'){
        box(-6,-12,2,4,locks);box(5,-11,2,4,root);
        box(-4,-7,2,2,root);box(0,-8,2,2,root);
      }
      box(-2,-11,5,2,skin);
    }
    // Restrained expressions remain readable at the enlarged pixel scale.
    for(const x of [-3,2]){
      if(person.brow==='stern'&&!pleased)line(x,-17,x+1,-16,root);
      // Other speakers have the simpler dot eyes used by the Bay cast.
      if(blink)box(x,-14,2,1,ink);
      else box(x,-15,2,2,ink);
    }
    dot(0,-13,shadow);
    const mouth=bearded?-10:-11;
    if(talk){box(-1,mouth-1,3,2,ink);}
    else if(pleased||person.smile){box(-1,mouth,3,1,ink);dot(-2,mouth-1,ink);dot(2,mouth-1,ink);}
    else box(-1,mouth,3,1,ink);
    if(id==='weaver'){box(-6,-11,2,2,gold);}
    if(id==='farmer'||id==='herder'){dot(-4,-12,shadow);dot(4,-12,shadow);}
  });
}

export function portrait(id,expression={}){
  if(typeof id==='object'||id==='healer')return bayPortrait(typeof id==='object'?id:{id},expression);
  const source=greyhavenFace(id,expression);
  const g=surface(40,40);
  g.drawImage(source,0,0,40,40);
  return g.canvas;
}
