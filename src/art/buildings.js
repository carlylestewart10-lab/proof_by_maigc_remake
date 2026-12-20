import {sprite} from './pixels.js';
import {rng} from '../random.js';

const dark='#282328', wood='#804a2f', pale='#c08a53';
function pole(p,x,y,h) {
  p.line(x-2,y-h,x-2,y-4,dark,4);
  p.line(x-1,y-h+1,x-1,y-4,wood,2);
  p.line(x-1,y-h,x-1,y-3,pale);
  p.box(x-2,y-h,4,2,'#e2b775');
}

export function well() {
  return sprite(58,60,p=>{
    const {box,line,oval}=p;
    const r=rng(173), stones=['#655655','#826c5a','#827364','#a59273','#ad977b'];
    oval(0,-10,19,9,dark);box(-19,-18,39,9,dark);
    for(let i=0;i<3;i++) {
      for(let j=0;j<8;j++){
        const a=Math.PI*(j+.5)/8;
        const x=17*Math.cos(a),y=7*Math.sin(a)-8-i*5;
        const w=Math.round(1+5*Math.sin(a));
        box(x-w/2,y-5,w,4,stones[Math.floor(r()*3)]);
        box(x-w/2,y-5,w,1,stones[4]);
      }
    }
    oval(0,-20,20,9,dark);
    oval(0,-21,19,8,'#938271');
    for(let i=0;i<14;i++){
      const a=Math.PI*i/7,x=18*Math.cos(a),y=7*Math.sin(a)-21;
      oval(x,y,3,2,stones[1+i%4]);box(x-2,y-2,4,1,'#cfb599');
    }
    oval(0,-21,14,5,dark);oval(0,-20,12,3,'#202a32');box(-6,-19,9,1,'#47615d');
    for(let x of [-16,16]){
      pole(p,x,-15,32);
      line(x,-44,x+Math.sign(x)*4,-50,dark,2);
      box(x-3,-39,7,4,dark);box(x-3,-38,7,1,pale);
    }
    line(-23,-44,23,-44,dark,4);box(-22,-44,47,2,wood);box(-22,-44,46,1,pale);
    for(let x=-5;x<=6;x++){
      box(x,-46,1,8,dark);box(x,-45,1,6,x%2?'#9b714a':'#d1ac74');
    }
    line(1,-40,1,-23,dark,2);line(1,-40,1,-23,pale);
    line(22,-41,24,-35,wood,2);box(24,-35,4,2,dark);
    oval(15,-7,6,5,dark);box(9,-12,12,8,dark);box(10,-11,10,7,wood);
    box(10,-9,10,1,pale);box(10,-6,10,1,dark);oval(15,-12,6,2,pale);oval(15,-12,5,1,'#253542');
  });
}

export function hearth(frame) {
  return sprite(44,37,({oval,line,box,poly})=>{
    const r=rng(539+frame);
    oval(0,-7,16,6,dark);
    for(let j=0;j<12;j++){
      const a=j*Math.PI/6;
      oval(14*Math.cos(a),-7+5*Math.sin(a),3,2,dark);
      oval(14*Math.cos(a),-8+5*Math.sin(a),2,1,j<7?'#ab6c40':'#796251');
    }
    for(const d of [-1,1]){
      line(-9*d,-12,7*d,-6,'#512a1f',4);line(-9*d,-12,7*d,-6,'#ff7230');
    }
    for(let i=-2;i<=2;i++) {
      const x=i*3,y=-14-r()*10+Math.abs(i)*3;
      poly([x-4,-7,x-3,-14,x+3*r(),y-4,x+2,-13,x+4,-7],'#de4c13');
      poly([x-2,-8,x-2,-14,x+2*r(),y,x+3,-8],'#ffa328');
      box(x-1,-9-r()*5,3,5,'#fff195');
    }
  });
}

export function chest(open) {
  return sprite(28,25,({box,line})=>{
    box(-11,-13,23,13,dark);box(-10,-12,21,10,wood);
    for(let y=-11;y<-1;y+=3)line(-9,y,9,y,'#543329');
    const y=open?-22:-17;
    box(-11,y,23,8,dark);box(-10,y+1,21,6,open?'#593327':'#b4733b');
    box(-10,y+1,21,1,pale);
    for(let x of [-8,6]){
      box(x,y,3,8,dark);box(x,-12,3,11,dark);
      box(x+1,y+1,1,6,'#81654a');box(x+1,-9,1,1,'#dbb163');
    }
    if(open) {
      box(-10,-14,21,4,dark);box(-7,-13,9,2,'#716659');
    } else {
      box(-3,-12,7,6,dark);box(-2,-12,5,5,'#c89146');box(0,-11,1,3,dark);
    }
  });
}

export function fence(seed) {
  return sprite(22,18,p=>{
    for(let i=0;i<4;i++){
      const y=-4-2*i;
      p.line(-9,y,8,y-1,dark,2);p.line(-9,y,8,y-1,i%2?wood:'#995f35');
    }
    pole(p,seed%2,-1,11+seed%4);
    p.box(-3,-10,7,2,dark);p.box(-2,-10,5,1,pale);
  });
}

export function grave() {
  return sprite(38,32,({oval,poly,line,box})=>{
    oval(0,-5,16,5,'#4a4338');oval(0,-6,14,4,'#63513d');
    poly([-9,-7,-7,-25,-3,-29,3,-28,7,-26,9,-7],dark);
    poly([-7,-8,-6,-24,-3,-27,3,-26,5,-25,7,-8],'#676363');
    poly([-7,-8,-6,-24,-3,-27,3,-26,2,-11],'#908675');
    line(-6,-24,-3,-27,'#cbbda0');
    box(-4,-20,8,2,'#3a3840');box(-3,-16,6,1,'#494142');
    for(let k=0;k<4;k++){line(0,-3,7+k,-10,'#648048');box(7+k,-10-k%2,2,2,'#e1c591');}
  });
}
