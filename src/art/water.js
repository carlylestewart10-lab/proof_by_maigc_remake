import {noise} from '../random.js';
import {surface} from './pixels.js';

// Two elongated, irregular swells pass each other. Only the overlapping
// shoulders catch the sky. All samples are in world pixels, not screen space.
const swell = noise(817), current = noise(209);
export function reflection(x,y,t) {
  const a = swell(x*.047+t*.31, y*.22+x*.026-t*.43);
  if (a<=0) return 0;
  const b = current(x*.077-t*.37, y*.32-x*.039-t*.29);
  return a*Math.max(0,b);
}

export function waterLight(map,tile) {
  // Keep only a padded viewport of the water on each side of the island.
  let ctx,image,last=-1,x0=0,y0=0;
  return (g,left,top,w,h,t)=>{
    if(!ctx||ctx.canvas.width!==w+48||ctx.canvas.height!==h+48){
      ctx=surface(w+48,h+48);
      image=ctx.createImageData(w+48,h+48);
      last=-1;
    }
    if(last<0||t-last>=.05||left<x0||top<y0||left>x0+48||top>y0+48){
      last=t;x0=left-24;y0=top-24;
      const data=image.data;
      for(let j=0,i=0;j<h+48;j++)for(let k=0;k<w+48;k++,i+=4){
        const x=x0+k,y=y0+j,d=map.depth(x/tile,y/tile);
        if(d>=0||map.cliff?.(x/tile,y/tile)<=0){data[i+3]=0;continue;}
        const foam=d>-.34?40+32*current(x*.13,y*.19+t*.43):0;
        const haze=d<-2.3?Math.min(90,(-d-2.3)*25)*(.58+.4*swell(x*.009-t*.057,y*.035+t*.043)):0;
        data[i]=177;data[i+1]=216;data[i+2]=213;
        data[i+3]=foam+haze+reflection(x,y,t)*103;
      }
      ctx.putImageData(image,0,0);
    }
    g.drawImage(ctx.canvas,x0-left,y0-top);
  };
}
