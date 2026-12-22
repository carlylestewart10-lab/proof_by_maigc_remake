import {noise} from '../../random.js';

export const masterSeat={x:18.1,y:14,face:'down',standing:false};
export const handover={master:{x:27.1,y:16.5,face:'left',standing:true},player:{x:25.2,y:16.1,face:'right'}};
const edge=noise(417);
const warm=[255,145,53];
function cliff(x,y){
  const dx=x-20,dy=y-15;
  return Math.min(5.45-Math.abs(dy),11.8-Math.abs(dx),
    12.6-Math.hypot(dx,dy*1.65))+.66*edge(x*.65,y*.8)+.2*edge(x*2,y*2);
}
export const cave={
  id:'cave',name:'The master’s cave',exploring:true,width:40,height:28,
  spawn:{x:20,y:18,face:'up'},cliff,
  coast:[[-1,-1],[41,-1],[41,29],[-1,29]],paths:[],
  environment:{interior:true,tint:'#1008210b',edge:[0,0,0],shade:.23,shadow:.75,
    lights:{
      fire:[{y:-7,r:120,rgb:warm,strength:.85,ground:true},{y:-15,r:50,rgb:warm,pulse:3}],
      study:[{x:-22,y:-35,r:64,rgb:warm,pulse:2}],
      sketches:[{y:-27,r:60,rgb:warm,strength:.38}],
      caveExit:[{y:-6,r:65,rgb:[91,159,183],ground:true,strength:.55}]
    }},
  populate({put}){
    put('master',masterSeat.x,masterSeat.y).mobile=true;
    put('seaChest',28.6,16.8);
    put('fire',20.5,15);
    put('sketches',21.3,10.65);
    put('study',27.3,12.4);
    put('cot',12.9,12.5);
    put('shelf',15.4,10.6);
    put('shelf',25.1,10.45,1);
    put('caveExit',20,20.2);
  }
};
