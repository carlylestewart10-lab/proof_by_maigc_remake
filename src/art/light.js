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

// Pixel offsets are measured from the sprite's bottom centre. Back lights
// precede their owner, front lights are covered by later sprites.
const warm=[255,138,51];
const fixtures={
  gate:[{y:-81,r:27,behind:true}],
  fire:[{y:-5,r:69,behind:true},{y:-11,r:28},{y:-18,smoke:true}],
  treehouse:[-43,43].map(x=>({x,y:-113,r:24,stagger:true})),
  tent:[{x:31,y:-11,r:32}],
  lodge:[{y:-55,smoke:true,stagger:true}]
};

export function atmosphere({tint='#17213719',edge=[8,16,31],shade=.38,lights={}}={}) {
  const vignette=wash(128,edge,d=>shade*d**3);
  const cache=new Map(),sources={ground:{},back:{},front:{}};
  for(const [id,items] of Object.entries({...fixtures,...lights})){
    for(const source of items){
      const layer=source.ground?'ground':source.behind?'back':'front';
      const emitters=sources[layer][id]??=[];
      if(source.smoke){emitters.push(source);continue;}
      const rgb=source.rgb||warm,key=rgb.join(',');
      if(!cache.has(key))cache.set(key,wash(56,rgb,d=>.6*(1-d)**2));
      emitters.push({...source,image:cache.get(key)});
    }
  }
  return {
    emit(g,{o,X,Y,faded},time,layer){
      const emitters=sources[layer][o.id];
      if(faded||!emitters)return;
      for(const f of emitters){
        const x=X+(f.x||0),y=Y+(f.y||0),t=time+(f.stagger?o.x:0);
        if(f.smoke){smoke(g,x,y,t);continue;}
        const pulse=f.pulse===undefined ? .045*Math.sin(8*t)+.028*Math.cos(17*t):.08*Math.sin(f.pulse*t);
        const a=Math.round(f.r*(1+pulse));
        if(f.rgb)g.globalCompositeOperation='screen';
        g.globalAlpha=f.strength??1;
        g.drawImage(f.image,x-a,y-a,2*a,2*a);
        if(f.rgb)g.globalCompositeOperation='source-over';
        g.globalAlpha=1;
      }
    },
    dusk(g,w,h) {
      g.fillStyle=tint;
      g.fillRect(0,0,w,h);
      g.drawImage(vignette,0,0,w,h);
    }
  };
}

function smoke(g,x,y,t) {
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
