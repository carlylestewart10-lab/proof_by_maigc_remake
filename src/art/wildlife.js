import {sprite} from './pixels.js';

// A small slithering body; the taper, muted scales and head remain consistent
// as the shared patrol routine changes the direction of travel.
export function snake(o,frame){
  const palette=[
    ['#26362d','#667c45','#9aab62'],
    ['#332c26','#80603d','#b28d57'],
    ['#233b38','#3e7561','#8ca88a']
  ][o.variant%3];
  const phase=frame*Math.PI/4;
  return sprite(48,21,({line,oval,dot})=>{
    let last;
    for(let i=0;i<=35;i++){
      const x=i-18,y=-10+Math.sin(i*.3-phase)*4;
      if(last){
        const w=1+Math.min(3,Math.floor(i/8));
        line(last[0],last[1],x,y,palette[0],w+1);
        if(i>4)line(last[0],last[1],x,y-1,palette[1],w);
        if(i%5===0&&i>9)dot(x,y-1,palette[2]);
      }
      last=[x,y];
    }
    const [x,y]=last;
    oval(x+1,y+1,4,3,palette[0]);
    oval(x+1,y,3,2,palette[1]);
    dot(x+3,y-1,'#c4b66f');
    if(frame===2||frame===3)line(x+5,y,x+7,y,'#a55d53');
  });
}
