import {surface} from './pixels.js';

// Flatten and shear the actual silhouette away from the light, then blend
// it with the contact shadow at the feet. Cache the result for each sprite.
export function castShadow({image,mask}) {
  const w=image.width,h=image.height;
  const width=w+h, height=Math.ceil(.61*h)+4;
  const g=surface(width,height), pixels=g.createImageData(width,height);
  for (let j=0;j<h;j++) {
    const y=Math.floor((h-j)*.38);
    for(let i=0;i<w;i++) {
      if(mask[(j*w+i)*4+3]<85)continue;
      const x=i+Math.floor((h-j)*.55), p=(y*width+x)*4;
      pixels.data.set([13,21,33,Math.floor(32+55*j/h)],p);
    }
  }
  g.putImageData(pixels,0,0);
  return g.canvas;
}

function wash(r, rgb, falloff) {
  const g=surface(2*r,2*r), img=g.createImageData(r*2,r*2);
  for(let y=-r;y<r;y++) for(let x=-r;x<r;x++){
    const a=falloff(Math.min(1,Math.hypot(x,y)/r));
    img.data.set([...rgb,a*255],((y+r)*r*2+x+r)*4);
  }
  g.putImageData(img,0,0);
  return g.canvas;
}

export function atmosphere() {
  const glow=wash(56,[255,138,51],d=>.6*(1-d)**2);
  const vignette=wash(128,[8,16,31],d=>.38*d**3);
  return {
    light(g,x,y,r,t) {
      const a=Math.round(r*(1+.045*Math.sin(8*t)+.028*Math.cos(17*t)));
      g.drawImage(glow,x-a,y-a,2*a,2*a);
    },
    dusk(g,w,h) {
      g.fillStyle='#17213719';
      g.fillRect(0,0,w,h);
      g.drawImage(vignette,0,0,w,h);
    }
  };
}

export function smoke(g,x,y,t) {
  for(let k=0;k<13;k++) {
    const u=(t*.34+k/13)%1;
    const a=Math.round(x+24*u*u+2*Math.sin(13*u-t)), b=Math.round(y-37*u);
    const r=1+Math.floor(5*u);
    g.globalAlpha=.28*(1-u);
    g.fillStyle='#c2b9a6';
    g.fillRect(a-r,b-r,2*r,r+1);
    g.fillRect(a+1-r,b-r-1,r+1,1);
  }
  g.globalAlpha=1;
}
