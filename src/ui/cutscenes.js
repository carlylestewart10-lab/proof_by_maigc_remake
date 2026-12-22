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
      const paint=cinema(canvas,scene,map,s);
      const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      let lastFrame=-1;
      document.body.classList.add('filming');
      skip.hidden=false;skip.focus();
      active=timeline(clip,(shot,t)=>{
        const frame=Math.floor(t*2);
        if(!reduced||frame!==lastFrame)paint(shot,t);
        lastFrame=frame;
      },sound,()=>{
        active=null;skip.hidden=true;document.body.classList.remove('filming');
        canvas.focus();finish();
      });
      active.tick(0);
    }
  };
}
