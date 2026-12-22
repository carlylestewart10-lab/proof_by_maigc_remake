import {timeline} from '../game/timeline.js';
import {filmFor} from '../content/films.js';
import {cinema} from '../art/cinema.js';

export function director(canvas,scene,map,s,sound){
  let active;
  const skip=document.getElementById('skip-film');
  skip.onclick=()=>active?.skip();
  window.addEventListener('keydown',e=>{
    if(active&&e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();active.skip();}
  });
  return {
    get playing(){return !!active;},
    tick(dt){active?.tick(dt);},
    play(id,finish){
      const clip=filmFor(id,map,s);
      // Composite at display resolution so each camera step is a screen pixel.
      // The normal world viewport is restored by changePlace on completion.
      const ratio=Math.min(window.devicePixelRatio||1,2,2560/Math.max(canvas.clientWidth,canvas.clientHeight));
      canvas.width=Math.round(canvas.clientWidth*ratio);
      canvas.height=Math.round(canvas.clientHeight*ratio);
      const paint=cinema(canvas,scene,map,s,clip);
      const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const first=clip.camera[0],last=clip.camera.at(-1);
      const steady={x:(first[1]+last[1])/2,y:(first[2]+last[2])/2,height:Math.max(...clip.camera.map(k=>k[3]))};
      document.body.classList.add('filming');
      skip.hidden=false;skip.focus();
      active=timeline(clip,(shot,t)=>{
        if(reduced)shot.camera=steady;
        paint(shot,t);
      },sound,()=>{
        active=null;skip.hidden=true;document.body.classList.remove('filming');
        canvas.focus();finish();
      });
      active.tick(0);
    }
  };
}
