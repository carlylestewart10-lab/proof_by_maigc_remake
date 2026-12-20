import {sprite,surface} from './pixels.js';

const ink='#211c26',gold='#f9c459',cream='#ffe6ad';
const dyes=[
  ['#153638','#278479','#82c5a2'],['#60293a','#be4840','#ff9671'],
  ['#593028','#c4872c','#ffda73'],['#282946','#4a5e99','#97b8db'],
  ['#493352','#99527d','#ea99a1'],['#36432f','#75833d','#bfc964'],
  ['#5f4236','#c29767','#ffe8ae'],['#3c2736','#82402f','#da7845']
];
const faces=[
  ['#803d2a','#c16a3c','#f39b58'],['#602c23','#995034','#d17d4d'],
  ['#aa5638','#df8a50','#ffc57c'],['#4c2727','#804032','#b96545'],
  ['#8c4935','#d37952','#ffaf79']
];
const hair=[['#2e2229','#5e3940'],['#442325','#89412e'],['#271f29','#46384b'],
  ['#625358','#d5c4aa'],['#633324','#be6438'],['#312028','#654332']];
const styles=['bun','straw','curls','wrap','braids','beard','scarf','knot','hood','crop','flowers','crest'];

function headwear(p,style,y,[root,shine],[dark,cloth,trim],up){
  const {box,oval,line,poly,dot}=p;
  switch(style){
    case 'straw':
      poly([-12,y-4,-1,y-12,2,y-12,13,y-4],ink);
      poly([-10,y-4,0,y-11,11,y-4],'#cf8536');
      line(-7,y-5,0,y-10,'#ffe296',2);
      box(-13,y-5,27,3,ink);box(-12,y-5,25,2,gold);break;
    case 'wrap':
    case 'hood':
      oval(0,y-6,8,5,ink);oval(0,y-6,7,4,cloth);
      line(-7,y-5,4,y-9,trim,2);line(1,y-7,6,y-5,dark,2);
      if(style==='wrap')oval(0,y-5,1,1,gold);
      else for(const x of [-8,6])box(x,y-5,3,11,cloth);
      break;
    case 'curls':
    case 'flowers':
      for(const x of [-7,-4,0,4,7]){
        const top=y-8+Math.floor(Math.abs(x)/2);
        oval(x,top,3,3,root);box(x-2,top-2,3,1,shine);
      }
      if(style==='flowers')for(const x of [-7,-3,1,5]){
        oval(x,y-5,2,1,x%3?'#ff8560':cream);dot(x,y-5,gold);
      }
      break;
    case 'bun':
    case 'knot':
      oval(-2,y-10,style==='bun'?5:3,4,ink);oval(-2,y-10,3,3,root);
      box(-4,y-12,4,1,shine);box(-6,y-8,9,2,trim);
      if(style==='bun')line(-6,y-11,4,y-8,gold);
      break;
    case 'braids':
      for(const d of [-1,1]){
        for(let j=0;j<4;j++)oval(d*(7+j%2),y+3*j,2,2,root);
        box(7*d-1,y+8,3,2,gold);
      }
      break;
    case 'beard':
      if(!up){
        oval(0,y+5,5,4,root);box(-4,y+4,8,2,shine);box(-1,y+5,3,1,ink);
        line(-3,y+6,-2,y+8,shine);
      }
      break;
    case 'scarf':
      box(-8,y-6,17,4,cloth);box(-7,y-6,15,1,trim);
      line(-7,y-5,-11,y,cloth,3);line(-8,y-4,-10,y+3,trim);
      break;
    case 'crest':
      for(const x of [-4,-1,2])line(x,y-6,x-2,y-11+(x+4)%4,root,3);
      line(-5,y-10,0,y-7,shine,2);break;
    case 'crop':
      line(-6,y-4,5,y-7,shine,2);box(-7,y-3,4,2,root);break;
  }
}

// Appearance is selected once by the resident's stable variant. Walking and
// turning only change the pose, never the clothing or face.
export function islander({variant:i,face},step){
  const style=styles[i%styles.length],dye=dyes[(i*5+Math.floor(i/8))%dyes.length];
  const [dark,cloth,trim]=dye, [shadow,skin,light]=faces[(i*3)%faces.length];
  const locks=hair[(i+Math.floor(i/12)*2)%hair.length];
  const side=face==='left'||face==='right',up=face==='up';
  const stride=step===1?1:step===3?-1:0;
  const width=[6,5,7,5,6][i%5],height=[0,2,-2,1,-1,3,-2][i%7];
  const y=-20-height-step%2,hem=i%3===0?-2:-5;
  return sprite(34,40,p=>{
    const {box,line,poly,oval,dot}=p;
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
    if(i%3===1){
      line(-5,y+6,5,-8,ink,2);line(-5,y+6,5,-8,cream);
      box(2,-10,7,6,ink);box(3,-9,5,4,'#a65833');box(3,-9,5,1,gold);
    }else{
      line(-5,y+6,0,y+10,trim,2);line(0,y+10,5,y+6,trim,2);
      dot(1,y+11,gold);
    }
    const x=side?2:0;
    oval(0,y-1,8,8,ink);oval(0,y-2,7,7,locks[0]);
    if(!up){
      oval(x,y+1,6,5,shadow);box(x-5,y-2,10,7,skin);box(x-4,y,8,4,light);
      for(const a of [side?0:-3,3])box(a+x,y,2,3,ink);
      box(x-1,y+4,2,1,shadow);box(x-7,y+1,2,3,skin);
      if(i%2===0)box(x-7,y+4,2,2,gold);
    }
    box(-6,y-6,13,4,locks[0]);box(-5,y-7,6,1,locks[1]);
    headwear(p,style,y,locks,dye,up);
    if(i%7===2){
      line(10,-2,11,y,ink,3);line(11,-3,12,y,'#dfac62');
      box(10,y+2,4,2,trim);
    }
    if(i%7===4){
      oval(7,-7,6,4,ink);oval(7,-7,5,3,'#ac6239');box(3,-10,9,2,gold);
      for(const a of [4,7,10])oval(a,-12+a%2,2,2,a===7?'#e59631':'#c44529');
    }
  });
}

// Adaria's uneven feather crown, layered purple shawl and medicine beads.
const sage=['#3c2748','#79578c','#bfa0c2'];
function sageCrown(p,x,y,scale=1){
  const {box,line,poly,dot}=p;
  const b=(u,v,w,h,c)=>box(x+u*scale,y+v*scale,w*scale,h*scale,c);
  const l=(u,v,a,z,c,w=1)=>line(x+u*scale,y+v*scale,x+a*scale,y+z*scale,c,w*scale);
  b(-7,0,14,4,'#503843');b(-6,0,12,2,'#d1ad61');
  for(const [u,v,a,z,c] of [[-5,-1,-10,-12,'#77b49b'],[-2,-2,-3,-15,'#e0ad5f'],[2,-2,4,-12,'#b47388'],[5,-1,10,-8,'#619a8c']]){
    l(u,v,a,z,'#292c2c',3);l(u,v,a,z,c,2);l(a,z,a+1,z+3,'#edd29e');
  }
  for(let i=-5;i<6;i+=4)b(i,1,2,2,'#7d5148');
  b(-1,1,2,3,'#7cceb2');
}
export function healer(o,step=0){
  const up=o.face==='up',side=o.face==='left'||o.face==='right';
  return sprite(40,46,p=>{
    const {box,poly,oval,line,dot}=p,y=-24-step%2;
    for(const d of [-1,1])box(3*d-2,-5+(step%2&&d===1?-1:0),5,5,'#37272c');
    poly([-7,y+6,7,y+6,12,-2,4,0,-11,-2],'#302837');
    poly([-6,y+7,5,y+7,10,-3,-10,-3],sage[1]);
    poly([-6,y+6,7,y+7,6,-11,-7,-6,-10,-9],sage[0]);
    line(-6,y+7,7,-10,sage[2],3);line(-8,-5,8,-3,'#d7a865',2);
    for(let i=0;i<5;i++)box(-7+i*3,-7+(i%2),2,3,i%2?'#77a499':'#d6af63');
    for(const d of [-1,1]){
      box(d*8-2,y+7,4,9,'#49394f');box(d*8-1,y+12,3,4,'#c18252');
      oval(d*7,y+3,3,7,'#57464d');
      line(d*8,y+1,d*8,y+8,'#c8b4a0');
    }
    oval(0,y,8,8,'#302a33');oval(0,y-1,7,7,'#74636a');
    if(!up){
      const x=side?2:0;
      oval(x,y+1,6,5,'#975b43');box(x-5,y-1,10,6,'#c38458');box(x-4,y+1,8,3,'#e7ac78');
      for(const u of [-3,3])box(x+u,y,2,2,'#28282d');
      box(x-1,y+4,3,1,'#714c42');dot(x,y-2,'#e5ba69');
    }
    sageCrown(p,0,y-7);
    line(11,-2,12,y-3,'#5a4535',3);line(12,-2,13,y-3,'#c3a36c');
    oval(13,y-4,4,4,'#254e48');oval(13,y-4,3,3,'#82b79e');dot(12,y-5,'#c9e7ad');
    box(-12,-11,6,7,'#503d32');box(-11,-10,4,5,'#b68b58');
  });
}

export function bayPortrait({id,variant=0},{talk=false,blink=false}={}){
  // Crop the same walking sprite's head and shoulders, so the face and
  // clothes seen in conversation always belong to the NPC in the world.
  const healerFace=id==='healer';
  const image=healerFace?healer({face:'down'},0):islander({variant,face:'down'},0);
  const g=surface(40,40);
  g.fillStyle=healerFace?'#49394f':dyes[(variant*5+Math.floor(variant/8))%dyes.length][0];
  g.fillRect(0,0,40,40);
  const crop=healerFace?31:23;
  g.drawImage(image,Math.floor((image.width-crop)/2),healerFace?0:2,crop,crop,0,0,40,40);
  // Tiny expression changes match the pixel scale of the enlarged portrait.
  if(talk){
    g.fillStyle='#37272d';
    g.fillRect(19,healerFace?33:32,4,2);
  }
  if(blink){
    g.fillStyle='#947052';
    g.fillRect(13,healerFace?27:25,4,2);
    g.fillRect(24,healerFace?27:25,4,2);
  }
  return g.canvas;
}
