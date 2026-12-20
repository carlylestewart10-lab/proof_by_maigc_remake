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
  // Build a mask once. Paint a transparent layer at a low cadence and
  // translate it with the camera between updates.
  const width=map.width*tile, height=map.height*tile;
  const ctx=surface(width,height);
  const image=ctx.createImageData(width,height);
  const mask=new Uint8Array(width*height);
  const fog=new Uint8Array(width*height);
  for (let i=0;i<mask.length;i++) {
    const d=map.depth(i%width/tile,Math.floor(i/width)/tile);
    if (d>=0 || map.cliff?.(i%width/tile,Math.floor(i/width)/tile)<=0) continue;
    mask[i]=d>-.34 ? 2 : 1;
    // A bank of mist marks the edge of the navigable shallows.
    fog[i]=Math.min(90,Math.max(0,(-d-2.3)*25));
    const p=i*4;
    image.data[p]=177;
    image.data[p+1]=216;
    image.data[p+2]=213;
  }
  let last=-1,x0=0,x1=0,y0=0,y1=0;
  return (g,left,top,w,h,t) => {
    if (t-last>=1/20 || left<x0 || top<y0 || left+w>x1 || top+h>y1) {
      last=t;
      x0=Math.max(0,left-24); x1=Math.min(width,left+w+24);
      y0=Math.max(0,top-24); y1=Math.min(height,top+h+24);
      for(let y=y0;y<y1;y++) for(let x=x0;x<x1;x++) {
        const i=y*width+x;
        if(!mask[i]) continue;
        const value=reflection(x,y,t);
        const foam=mask[i]===2 ? 40+32*current(x*.13,y*.19+t*.43) : 0;
        const haze=fog[i] ? fog[i]*(.58+.4*swell(x*.009-t*.057,y*.035+t*.043)) : 0;
        image.data[i*4+3] = foam + haze + value*103;
      }
      ctx.putImageData(image,0,0,x0,y0,x1-x0,y1-y0);
    }
    g.drawImage(ctx.canvas,left,top,w,h,0,0,w,h);
  };
}
