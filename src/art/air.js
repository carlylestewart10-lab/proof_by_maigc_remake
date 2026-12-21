import {rng} from '../random.js';

// A fixed, seeded field. Each layer moves in world pixels and is bucketed
// once, so walking or zooming never respawns a particle at the screen edge.
export function airLayer(width,height,{seed=1,spacing=64,colour='#b8fff4',drift=1,size=1}){
  const random=rng(seed),cell=128,cols=Math.ceil(width/cell),rows=Math.ceil(height/cell);
  const cells=Array.from({length:cols*rows},()=>[]);
  for(let i=0;i<width*height/(spacing*spacing);i++){
    const x=random()*width,y=random()*height;
    cells[Math.floor(x/cell)+cols*Math.floor(y/cell)].push({
      x,y,phase:random()*6.28,speed:(.29+random()*.34)*drift,reach:6+random()*19
    });
  }
  return (g,left,top,w,h,t)=>{
    const x0=Math.max(0,Math.floor((left-32)/cell)),x1=Math.min(cols-1,Math.floor((left+w+32)/cell));
    const y0=Math.max(0,Math.floor((top-32)/cell)),y1=Math.min(rows-1,Math.floor((top+h+32)/cell));
    g.fillStyle=colour;
    for(let j=y0;j<=y1;j++)for(let i=x0;i<=x1;i++){
      for(const p of cells[j*cols+i]){
        const a=t*p.speed+p.phase;
        const x=Math.round(p.x-left+p.reach*Math.sin(a)+4*Math.cos(2.6*a));
        const y=Math.round(p.y-top+p.reach*Math.cos(a*.73+p.phase));
        if(x< -3||x>w+3||y< -3||y>h+3)continue;
        const brightness=.52+.46*Math.sin(a*2.3+p.phase);
        g.globalAlpha=brightness*.14;
        g.fillRect(x-2,y-2,size+4,size+4);
        g.globalAlpha=brightness;
        g.fillRect(x,y,size,size);
      }
    }
    g.globalAlpha=1;
  };
}
