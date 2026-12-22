import {stages} from '../game/master.js';
import {bootsOn} from '../game/passage.js';
import {speech} from './speech.js';
import {types} from '../content/entities.js';
import {hasLogic,proficiency} from '../content/proficiencies.js';
import {lead} from '../game/journey.js';
import {verb,stop} from '../game/play.js';
import {proofTree} from './tree.js';
import {pack} from './pack.js';

const el=id=>document.getElementById(id);

export function panels(s,map,scene,actions) {
  const panel=el('panel'), bar=el('proficiency'), prompt=el('hint');
  const toastBox=el('toast'), hover=el('hover');
  const voice=speech();
  let mode=null,timer;

  function close() {
    voice.stop();
    if(mode==='scroll')proofs.leave();
    if(!s.started){
      s.name=el('player-name').value.trim();
      s.started=true;
      actions.save();
    }
    panel.close();
    mode=null;
    el('world').focus();
  }
  function show(id,title,spotlight='') {
    voice.stop();
    stop(s);
    mode=id;
    panel.dataset.spotlight=spotlight;
    hover.hidden=toastBox.hidden=prompt.hidden=true;
    el('panel-title').textContent=title;
    for(const section of panel.querySelectorAll(':scope > section'))section.hidden=section.id!==id;
    if (!panel.open)panel.showModal();
    panel.scrollTop=0;
    if(id!=='speech')el('close').focus();
  }
  async function dialog(message) {
    if(message.film){
      close();
      return actions.playFilm(message.film,()=>{
        const next=message.after();
        actions.stage();sync();actions.save();
        if(next)dialog(next);
      });
    }
    if(message.trial)return proofs.select(message.trial);
    if(message.crossing){
      close();
      await actions.firstCrossing();
    }
    const {title,note,next,accept}=message;
    show('speech',title,message.spotlight);
    el('name-field').hidden=s.started;
    el('note').textContent=note || '';
    el('later').hidden=!accept || s.task==='woodcutter';
    const button=el('continue');
    voice.play(message);
    const options=el('choices');
    options.replaceChildren();
    button.hidden=!!message.choices;
    for(const choice of message.choices||[]){
      const option=document.createElement('button');
      option.textContent=choice.label;
      option.onclick=()=>dialog(choice.next());
      options.append(option);
    }
    button.onclick=()=>{
      if(voice.reveal())return;
      if(next){
        const page=next();
        if(page.destination){close();return actions.visit(page.destination);}
        sync();
        if(!page.film&&(page.spotlight||map.exploring))scene.draw(s,performance.now()/1000);
        actions.save();
        return dialog(page);
      }
      if(accept && accept()){
        sync();
        actions.save();
        return proofs.active();
      }
      close();
    };
    button.focus({preventScroll:true});
  }
  function sync() {
    el('location').textContent=map.name;
    el('gravity-turn').hidden=s.cave||!map.exploring||!!s.bay&&!bootsOn(s);
    el('visit').textContent=s.cave||map.id==='underhaven'?'Return to Crescent Bay':s.exploring?'Return to Greyhaven':'Explore Crescent Bay';
    el('visit').hidden=map.id==='underhaven'&&s.passage!=null;

    const strip=el('objective'),text=lead(s);
    if(strip.textContent!==text)strip.textContent=text;
    strip.hidden=!text;
    bar.hidden=!hasLogic(s);
    bar.classList.toggle('ashes',s.masterStage===stages.ashes);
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
      const label=verb(o,s)+' '+(o.name||types[o.id].name);
      if(el('action').textContent!==label)el('action').textContent=label;
    }
  }
  function tooltip(o,x,y) {
    hover.hidden=!o;
    el('world').style.cursor=o?'pointer':'default';
    if(!o)return;
    hover.textContent=verb(o,s)+' · '+(o.name||types[o.id].name);
    hover.style.left=Math.max(5,Math.min(innerWidth-hover.offsetWidth-8,x+16))+'px';
    hover.style.top=Math.max(6,y-43)+'px';
  }

  const proofs=proofTree(s,{...actions,show,sync,dialog});
  const tree=proofs.tree;
  const bag=pack(s,map,scene,{...actions,show,close,tree,dialog,sync});
  bar.onclick=tree;
  prompt.onclick=actions.use;
  const settings=()=>show('settings','Settings');
  el('settings-button').onclick=el('back-settings').onclick=el('cancel-reset').onclick=settings;
  el('visit').onclick=()=>{close();actions.visit(s.cave||map.id==='underhaven'?'crescent':s.exploring?'greyhaven':'crescent');};
  el('help').onclick=help;
  const bay=map.exploring;
  if(bay){
    el('clear-progress').textContent='Restart Crescent Bay';
    el('reset-description').textContent='Reset Crescent Bay, Underhaven and the cave together, including the passage story. Greyhaven stays untouched.';
  }
  el('clear-progress').onclick=()=>{
    el('reset-error').hidden=true;
    show('confirm-reset',bay?'Restart Crescent Bay?':'Clear progress?');
    el('cancel-reset').focus();
  };
  el('restart').onclick=()=>{
    if(!actions.restart())el('reset-error').hidden=false;
  };
  el('close').onclick=el('later').onclick=close;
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
