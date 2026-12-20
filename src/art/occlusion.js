import {types} from '../content/entities.js';
import {surface} from './pixels.js';

// Preserve a clear window around the hero, but only fade scenery whose
// actual sprite pixels cover that window. People and animals stay opaque.
export function obscures(hero,entry){
  const {o,art,X,Y}=entry,group=types[o.id].group;
  if(group==='characters'||group==='animals'||Y<=hero.Y)return false;
  const w=art.image.width,h=art.image.height;
  const x=X-(w>>1),y=Y-h;
  const radius=(hero.art.image.width>>1)+12;
  const u0=Math.max(0,hero.X-radius-x),u1=Math.min(w,hero.X+radius-x);
  const v0=Math.max(0,hero.Y-hero.art.image.height-10-y),v1=Math.min(h,hero.Y+10-y);
  for(let v=v0;v<v1;v+=2)for(let u=u0;u<u1;u+=2)
    if(art.mask[(v*w+u)*4+3]>50)return true;
  return false;
}

export const opacityCap=.4;

// All faded scenery is composed at full opacity on a temporary layer,
// then that layer is blended once. Ordinary foreground objects erase
// earlier fades underneath their silhouettes, preserving painter order.
export function occlusionPass(g,cover){
  let active=false;
  return {
    sprite(image,x,y,fade){
      if(fade){
        if(!active)cover.clearRect(0,0,cover.canvas.width,cover.canvas.height);
        active=true;
        cover.drawImage(image,x,y);
      }else{
        if(active){
          cover.globalCompositeOperation='destination-out';
          cover.drawImage(image,x,y);
          cover.globalCompositeOperation='source-over';
        }
        g.drawImage(image,x,y);
      }
    },
    finish(){
      if(!active)return;
      g.globalAlpha=opacityCap;
      g.drawImage(cover.canvas,0,0);
      g.globalAlpha=1;
    }
  };
}

// Keep one viewport-sized buffer, reused across frames and resized on demand.
export function occlusionLayer(){
  let cover;
  return g=>{
    const {width,height}=g.canvas;
    if(!cover||cover.canvas.width!==width||cover.canvas.height!==height)cover=surface(width,height);
    return occlusionPass(g,cover);
  };
}
