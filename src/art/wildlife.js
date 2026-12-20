import {sprite} from './pixels.js';

// A slender red-and-gold banded snake. The body undulates by two pixels
// while its long axis follows the direction of travel.
export function snake(o,frame){
  const phase=frame*Math.PI/4,vertical=o.face==='up'||o.face==='down',sign=o.face==='up'?-1:1;
  return sprite(vertical?16:42,vertical?39:15,({line,box,dot,poly})=>{
    const h=vertical?39:15;
    const project=(x,y)=>vertical?[y, -h/2+x*sign]:[x,-7+y];
    let last;
    for(let i=0;i<=30;i++){
      const p=project(i-15,Math.round(Math.sin(i*.25-phase)*1.6));
      if(last){
        const w=i<4?1:2;
        line(...last,...p,'#3a2726',w+2);
        const colour=Math.floor(i/4)%2?'#d1a74e':'#a64734';
        line(...last,...p,colour,w);
        if(i%4===1)dot(p[0],p[1],colour==='#d1a74e'?'#e8c775':'#d66b4d');
      }
      last=p;
    }
    const tip=project(18,Math.round(Math.sin(30*.25-phase)*1.6));
    line(...last,...tip,'#542a27',3);
    line(...last,...tip,'#b04b37',2);
    dot(tip[0],tip[1],'#332b26');
  });
}
