import {types} from '../content/entities.js';
import {surface} from './pixels.js';

// In source pixels: keep the whole traveller visible, then return to full
// opacity over a short edge. A wider halo can wash out entire small trees.
const core=21,radius=38;
export const opacityCap=.08;
export function opacityAt(distance){
  const t=Math.min(1,Math.max(0,(distance-core)/(radius-core)));
  return opacityCap+(1-opacityCap)*t*t*(3-2*t);
}
export const bubbleY=hero=>hero.Y-17;

// The scene passes only entries drawn after the hero (including decks).
// Use the outer radius so
// the first visible pixel enters at full opacity, without a sudden switch.
export function obscures(hero,entry){
  const {o,art,X,Y}=entry,group=types[o.id].group;
  if(group==='characters'||group==='animals')return false;
  const {width:w,height:h}=art.image;
  const x=hero.X-X+(w>>1),y=bubbleY(hero)-Y+h;
  if(x< -radius||x>=w+radius||y< -radius||y>=h+radius)return false;
  for(let v=Math.max(0,y-radius);v<Math.min(h,y+radius);v++)
    for(let u=Math.max(0,x-radius);u<Math.min(w,x+radius);u++)
      if(art.mask[(v*w+u)*4+3]>50&&(u-x)**2+(v-y)**2<radius*radius)return true;
  return false;
}

function eraser(){
  const size=radius*2,g=surface(size,size),pixels=g.createImageData(size,size);
  for(let y=0;y<size;y++)for(let x=0;x<size;x++)
    pixels.data[(y*size+x)*4+3]=255*(1-opacityAt(Math.hypot(x-radius,y-radius)));
  g.putImageData(pixels,0,0);
  return g.canvas;
}

// Composite the foliage before applying the mask once. Even dense clusters
// have the same transparency as one tree. Preserve intervening opaque actors.
export function occlusionPass(g,cover,mask,hero){
  let active=false;
  return {
    target(fade){
      if(!fade)return g;
      if(!active)cover.clearRect(0,0,cover.canvas.width,cover.canvas.height);
      active=true;
      return cover;
    },
    sprite(image,x,y,fade){
      if(!fade&&active){
        cover.globalCompositeOperation='destination-out';
        cover.drawImage(image,x,y);
        cover.globalCompositeOperation='source-over';
      }
      this.target(fade).drawImage(image,x,y);
    },
    finish(){
      if(!active)return;
      cover.globalCompositeOperation='destination-out';
      cover.drawImage(mask,hero.X-radius,bubbleY(hero)-radius);
      cover.globalCompositeOperation='source-over';
      g.drawImage(cover.canvas,0,0);
    }
  };
}

export function occlusionLayer(){
  let cover;
  const mask=eraser();
  return (g,hero)=>{
    const {width,height}=g.canvas;
    if(!cover||cover.canvas.width!==width||cover.canvas.height!==height)cover=surface(width,height);
    return occlusionPass(g,cover,mask,hero);
  };
}
