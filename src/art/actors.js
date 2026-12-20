import {sprite} from './pixels.js';

const ink = '#201c24';

export function hen(frame) {
  return sprite(16,16,({box,oval,dot})=>{
    const y=frame%2;
    box(-3,-3,1,3,'#9b4c22');box(1,-3,1,3-y,'#9b4c22');
    oval(0,-6-y,5,4,'#733f2a');oval(0,-6-y,4,3,'#ffe4b4');
    box(-6,-10-y,3,4,'#fff5de');box(-3,-8-y,5,2,'#fffdf5');
    const a=frame===2?4:0;
    oval(3,-9+a,3,3,'#8b482a');oval(3,-9+a,2,2,'#fff2d4');
    box(2,-13+a,3,2,'#ed4631');dot(4,-9+a,ink);box(6,-9+a,2,2,'#ffa121');
  });
}

export const coats={
  player:['#263543','#345367','#547783'],
  elder:['#403139','#66424a','#935542'],
  woodcutter:['#5c2527','#9e3629','#e86538'],
  cook:['#504536','#a58f6c','#e3cd99'],
  herder:['#414632','#677338','#a5a451'],
  weaver:['#42364e','#6c577c','#a589ab'],
  farmer:['#464037','#6e5640','#ab7642'],
  fisher:['#243335','#315048','#51736a']
};

export function person(id,face,step,book,axeLent) {
  const up=face==='up', side=face==='right'||face==='left';
  const elder=id==='elder', hero=id==='player';
  const coat=coats[id];
  return sprite(32,35,p=>{
    const {box,oval,poly,line,dot}=p;
    const dy=step%2?-1:0;
    const stride=step===1?1:step===3?-1:0;
    for (const d of [-1,1]) {
      const x=side?d*stride*3:d*3;
      const y=stride*d>0?-2:0;
      box(x-2,y-6,5,6,ink); box(x-1,y-5,3,4,'#754632');box(x-1,y-2,3,1,'#96633b');
    }
    const hem=elder?-1:-4;
    poly([-5,-15+dy,5,-15+dy,7,hem+dy,1,hem+dy+1,-7,hem+dy],ink);
    poly([-4,-14+dy,4,-14+dy,5,hem-1+dy,-5,hem-1+dy],coat[1]);
    box(-4,dy-11,2,11+hem,coat[2]);box(2,dy-11,3,11+hem,coat[0]);
    box(-5,dy-8,11,2,'#482e2c');box(-1,dy-8,2,2,'#d7a765');
    for(const d of [-1,1]){
      const y=dy-13+(side?d*stride:0);
      const x=d*6-1;
      box(x-1,y,5,8,ink);box(x,y,3,5,d>0?coat[0]:coat[2]);box(x,y+5,3,2,'#d49259');
    }
    if(up) {
      box(-4,-13+dy,9,8,ink);box(-3,-12+dy,7,6,'#874e32');
      box(-3,-12+dy,7,2,'#b47043');box(0,-10+dy,1,2,'#ecc37d');
    } else {
      line(-4,-13+dy,4,-7+dy,'#5a3023',2);
      line(-4,-13+dy,4,-7+dy,'#c58342');
    }
    if(hero){
      box(-6,dy-15,13,3,'#812d21');box(-5,dy-14,10,1,'#dc5227');
      line(-5,dy-14,-9-stride,dy-10,'#b13721',2);box(-10-stride,-10+dy,3,2,'#db5731');
      box(-3,dy-13,4,2,'#b53926');dot(1,dy-13,'#ffb341');
      if(book){box(4,-10+dy,5,6,ink);box(5,-9+dy,3,4,'#a75031');dot(6,-8+dy,'#ffca66');}
    }
    // Work tools at rest, carried supplies on the return walk.
    if(id==='woodcutter' && !axeLent){
      const low=face==='down' && step;
      const a=low?15:11,b=low?-10:-19;
      line(7,-5,a,b,'#402820',2);line(7,-5,a,b,'#c88b4c');
      box(a-2,b-1,7,5,ink);box(a-1,b,5,3,'#999594');box(a+3,b-1,2,5,'#d3d4c2');
    }
    if(id==='weaver'||id==='farmer'){
      const y=dy-9;
      box(3,y,9,7,ink);box(4,y+1,7,5,'#895438');
      box(4,y+1,7,2,id==='weaver'?'#759eaa':'#d5983f');
      if(id==='farmer')for(let k=0;k<3;k++)line(5+k*2,y+1,6+k*2,y-3,'#e2b962');
    }
    if(id==='fisher'||id==='herder'){
      line(7,-3,12,-26,'#47271e',2);line(7,-4,12,-26,'#c79458');
      if(id==='fisher')line(12,-26,15,-11,'#afa589');
    }
    if(id==='cook'){
      line(5,-7,10+dy*4,-16,'#b78249',2);
      oval(6,dy-7,6,4,ink);oval(6,dy-9,5,2,'#d1833b');
    }
    const x=side?2:0,y=-20+dy;
    oval(0,y,7,7,ink);
    box(-6,y-4,13,9,ink);
    const hair=elder?'#968777':id==='farmer'?'#7e452d':'#482b25';
    const light=elder?'#d7cfb5':id==='farmer'?'#aa6742':'#76432b';
    oval(-1,y-2,6,5,hair);box(-6,y-4,12,7,hair);
    if(!up){
      box(x-5,y-1,10,6,'#ac633f');box(x-4,y-2,9,7,'#e39c5b');
      box(x-4,y,8,4,'#f6bf79');
      box(x-3+(side?2:0),y,1,3,ink);box(x+2,y,1,3,ink);
      box(x-4,y+3,2,1,'#d97d52');box(x-6,y+1,1,2,'#d18a52');
    }
    for(const [u,v,w] of [[-6,-6,5],[-2,-8,5],[2,-6,4],[-4,-4,5],[0,-6,4]]){
      box(u,y+v,w,5,hair);box(u,y+v,w-1,1,light);
    }
    if(elder) {
      oval(0,y+5,5,3,hair);box(-3,y+4,7,5,light);box(-2,y+8,4,2,light);
      box(-4,y+3,9,2,'#e8d6b5');box(-1,y+4,3,1,'#655248');
      line(8,-2,10,-23,ink,2);line(8,-2,10,-23,'#ba8452');
      box(8,-24,5,3,ink);box(9,-24,3,2,'#b28558');
    } else if(!hero){
      oval(0,y-5,7,4,coat[0]);box(-7,y-4,15,3,coat[2]);
      box(-6,y-4,12,1,'#bd935f');
    } else {
      box(-5,y-8,4,3,hair);box(-4,y-7,4,1,light);
      box(2,y-5,3,4,hair);box(-5,y-4,3,4,hair);box(-6,y-3,2,5,hair);
      line(0,y-7,3,y-9,hair);dot(1,y-7,'#ab6736');
    }
  });
}

export function cow(frame,variant) {
  const patch=variant?'#382f2f':'#763e2b',cream='#d3b68b';
  return sprite(42,29,({oval,box,line,dot})=>{
    const nod=frame===1?4:0;
    for (const x of [-13,-9,4,9]){
      box(x,-11,4,11,ink);box(x+1,-9,2,6,cream);
    }
    line(-13,-15,-17,-6,patch,2);line(-17,-6,-18+frame,-4,ink,2);
    oval(-3,-13,14,9,ink);oval(-3,-14,13,7,cream);box(-13,-21,19,12,cream);
    oval(-10,-16,6,5,patch);oval(2,-18,4,4,patch);oval(5,-10,4,3,patch);
    box(-7,-20,6,2,'#f2dbac');
    oval(11,nod-14,7,8,ink);oval(11,nod-14,6,7,patch);
    for(const d of [-1,1]){
      line(10+5*d,nod-19,10+7*d,nod-23,'#ebd4ab',2);
      box(9+d*7,nod-18,4,3,patch);box(11+d*3,nod-16,2,3,ink);
      dot(11+d*3,nod-16,'#e0c8a5');
    }
    box(10,nod-20,3,9,cream);oval(11,nod-10,5,3,'#ce8b6f');
    dot(9,nod-10,ink);dot(13,nod-10,ink);
  });
}
