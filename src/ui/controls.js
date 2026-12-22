import {tile} from '../art/ground.js';
import {types} from '../content/entities.js';
import {stop,verb,walkTo} from '../game/play.js';

export function controls(canvas,map,scene,s,ui,{handle,save,use,gravity,locked=()=>false}) {
  const keys=new Set();
  let zoom=1,focus;
  function resize() {
    if(locked())return;
    const w=canvas.clientWidth,h=canvas.clientHeight;
    const scale=Math.max(Math.max(1.45,Math.min(w/512,h/289))*zoom,
      w/map.width/tile,h/map.height/tile);
    canvas.width=Math.round(w/scale);
    canvas.height=Math.round(h/scale);
    // Resizing clears the canvas even when a dialogue has paused the world.
    if(ui.mode)scene.draw(s,performance.now()/1000);
  }
  function zoomBy(factor) {
    zoom=Math.max(.52,Math.min(2.1,zoom*factor));
    resize();
  }
  window.addEventListener('resize',resize);
  resize();
  canvas.addEventListener('wheel',e=>{
    e.preventDefault();
    zoomBy(e.deltaY>0?1/1.12:1.12);
  },{passive:false});

  function clearHover() {
    focus=null;
    ui.tooltip(null);
  }
  canvas.onpointermove=e=>{
    if(locked()||e.pointerType==='touch' || ui.mode)return;
    focus=scene.hit(e.clientX,e.clientY).object;
    ui.tooltip(focus,e.clientX,e.clientY);
  };
  canvas.onpointerleave=clearHover;
  canvas.onclick=e=>{
    if(locked()||ui.mode)return;
    const {object,blocked,point}=scene.hit(e.clientX,e.clientY);
    clearHover();
    if(!blocked || s.deck)handle(walkTo(map,s,point||scene.screenPoint(e.clientX,e.clientY),object));
  };
  canvas.oncontextmenu=e=>{
    if(locked()){e.preventDefault();return;}
    e.preventDefault();
    const o=scene.hit(e.clientX,e.clientY).object;
    if(o)ui.toast((o.name||types[o.id].name)+' · '+verb(o,s)+' with a click or E nearby.');
  };

  window.addEventListener('keydown',e=>{
    if(locked()||e.ctrlKey || e.metaKey || e.altKey)return;
    const k=e.key.toLowerCase();
    if(ui.mode) {
      if(ui.mode==='speech' && e.target.tagName!=='INPUT' && k==='e'){
        if(!e.repeat)document.getElementById('continue').click();
        return;
      }
      if(k==='escape' ||
         (ui.mode==='inventory' && k==='i') || (ui.mode==='chart' && k==='m') ||
         (ui.mode==='instructions' && k==='h')) {
        e.preventDefault();
        if(!e.repeat)ui.close();
      }
      return;
    }
    if(k==='tab' || k.startsWith('arrow') || k===' ')e.preventDefault();
    keys.add(k);
    if(e.repeat)return;
    if(k==='tab'||k==='i')ui.inventory();
    if(k==='m')ui.openMap();
    if(k==='p')ui.tree();
    if(k==='h'||k==='?')ui.help();
    if(k==='g')gravity?.();
    if(k==='escape'){stop(s);clearHover();}
    if(k==='e'||k===' ')use();
    if(k==='='||k==='+')zoomBy(1.12);
    if(k==='-')zoomBy(1/1.12);
  });
  window.addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));
  function pause(){keys.clear();clearHover();save();}
  window.addEventListener('blur',pause);
  window.addEventListener('pagehide',save);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();});

  const down=(...names)=>Number(names.some(name=>keys.has(name)));
  return {
    changePlace(){keys.clear();clearHover();resize();},
    read() {
      if(ui.mode){keys.clear();if(focus)clearHover();return;}
      return [down('d','arrowright')-down('a','arrowleft'),down('s','arrowdown')-down('w','arrowup'),down('shift')];
    },
    hover() {
      if(focus && (s.player.moving || s.removed.has(focus.uid)))clearHover();
      return focus;
    }
  };
}
