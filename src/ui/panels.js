import {types} from '../content/entities.js';
import {proficiency} from '../content/proficiencies.js';
import {lead} from '../game/story.js';
import {verb,stop} from '../game/play.js';
import {proofTree} from './tree.js';
import {pack} from './pack.js';

const el=id=>document.getElementById(id);

export function panels(s,map,scene,actions) {
  const panel=el('panel'), bar=el('proficiency'), prompt=el('hint');
  const toastBox=el('toast'), hover=el('hover');
  let mode=null,timer;

  function close() {
    if(!s.started){s.started=true;actions.save();}
    panel.close();
    mode=null;
    el('world').focus();
  }
  function show(id,title) {
    stop(s);
    mode=id;
    hover.hidden=toastBox.hidden=prompt.hidden=true;
    el('panel-title').textContent=title;
    for(const name of ['speech','tree','chart','inventory','instructions'])el(name).hidden=name!==id;
    if (!panel.open)panel.showModal();
    panel.scrollTop=0;
    el(id==='speech'?'continue':'close').focus();
  }
  function dialog({title,text,note,lesson}) {
    show('speech',title);
    el('continue').onclick=lesson?tree:close;
    el('continue').setAttribute('aria-label',lesson?'Open the next proof':'Continue');
    el('words').textContent=text;
    el('note').textContent=note || '';
  }
  function sync() {
    bar.hidden=!s.inventory.book;
    const level=proficiency(s)+'%';
    el('percent').textContent=level;
    el('fill').style.width=level;
  }
  function toast(text) {
    clearTimeout(timer);
    toastBox.textContent=text;
    toastBox.hidden=false;
    timer=setTimeout(()=>toastBox.hidden=true,2600);
  }
  function help() {
    show('instructions','How to play');
    el('guidance').textContent=lead(s);
  }
  function hint(o) {
    prompt.hidden=!o || !!mode;
    if(!prompt.hidden){
      const label=verb(o,s)+' '+types[o.id].name;
      if(el('action').textContent!==label)el('action').textContent=label;
    }
  }
  function tooltip(o,x,y) {
    hover.hidden=!o;
    el('world').style.cursor=o?'pointer':'default';
    if(!o)return;
    hover.textContent=verb(o,s)+' · '+types[o.id].name;
    hover.style.left=Math.max(5,Math.min(innerWidth-hover.offsetWidth-8,x+16))+'px';
    hover.style.top=Math.max(6,y-43)+'px';
  }

  const tree=proofTree(s,{...actions,show,sync});
  const bag=pack(s,map,scene,{...actions,show,close,tree,dialog});
  bar.onclick=tree;
  prompt.onclick=actions.use;
  el('help').onclick=help;
  el('close').onclick=close;
  panel.oncancel=e=>{e.preventDefault();close();};
  el('audio').onclick=()=>{
    const enabled=actions.toggleSound();
    el('audio').setAttribute('aria-label',enabled?'Mute effects':'Enable effects');
    el('audio').classList.toggle('silent',!enabled);
  };
  el('location').textContent=map.name;
  sync();
  return {...bag,tree,sync,close,toast,hint,tooltip,dialog,help,get mode(){return mode;}};
}
