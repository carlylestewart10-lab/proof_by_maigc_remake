import {itemImage} from '../art/scene.js';
import {width,height,sites,district} from '../content/island.js';
import {types,items,recipes} from '../content/entities.js';
import {fields,proficiency} from '../content/proficiencies.js';
import {submitDraft} from './spells.js';
import {belt,craft,canMake,eat} from './play.js';

const el=id=>document.getElementById(id);
const images=new Map();
function image(id) {
  if(!images.has(id))images.set(id,itemImage(id));
  return '<img alt="" src="'+images.get(id)+'">';
}

export function interfaceFor(s,map,scene,actions) {
  const panel=el('panel'),content=el('content');
  let mode='',timer;
  function toast(text) {
    el('toast').textContent=text;
    el('toast').hidden=!text;
    clearTimeout(timer);timer=setTimeout(()=>el('toast').hidden=true,2450);
  }
  function close() {
    if(panel.open)panel.close();
    mode='';actions.save();el('world').focus({preventScroll:true});
  }
  function open(id,title,html) {
    mode=id;el('panel-title').textContent=title;content.innerHTML=html;
    if(!panel.open)panel.showModal();
    panel.scrollTop=0;
    el('hover').hidden=true;
  }
  function dialog(title,text) {
    open('talk',title,'<p id="speech"></p><div class="actions"><button class="cta" id="next">Continue</button></div>');
    el('speech').textContent=text;
    el('next').onclick=close;
  }
  function inventory(id='staff') {
    const cost=Object.entries(recipes.raft).map(([key,n])=>
      (s.inventory[key]||0)+' / '+n+' '+types[key].name.toLowerCase()).join(' &nbsp; · &nbsp; ');
    const cells=Object.keys(items).map(key=>{
      const held=s.inventory[key]||0;
      return '<button class="slot '+(id===key?'current':'')+'" data-key="'+key+'" aria-label="'+types[key].name+' '+held+'" title="'+types[key].name+'" '+(!held?'disabled':'')+'>'+image(key)+(held?'<b>'+held+'</b>':'')+'</button>';
    }).join('');
    const usable=id==='berries'||belt.slice(0,3).includes(id);
    open('pack','Inventory',
      '<div class="actions"><button class="selected">Items</button><button id="open-chart">Island map</button></div>'+
      '<div class="inventory">'+cells+'</div>'+
      '<div class="row"><div><h2>'+types[id].name+'</h2><p class="subtle">'+items[id]+'</p></div>'+
      (usable?'<button id="use" class="cta">'+(id==='berries'?'Eat':'Equip')+'</button>':'')+'</div>'+
      '<div class="row">'+image('raft')+'<div><h2>Raft</h2><p class="subtle">'+
      (s.inventory.raft?'Ready. Walk into water to launch.':cost)+'</p></div>'+
      (!s.inventory.raft?'<button class="cta" id="craft" '+(!canMake(s,'raft')?'disabled':'')+'>Craft raft</button>':'')+'</div>');
    content.querySelectorAll('[data-key]').forEach(b=>b.onclick=()=>inventory(b.dataset.key));
    el('open-chart').onclick=chart;
    if(el('use'))el('use').onclick=()=>{
      if(id==='berries')toast(eat(s));else s.active=id;
      close();sync();
    };
    if(el('craft'))el('craft').onclick=()=>{
      if(craft(s,'raft')){actions.sound('win');sync();inventory('raft');actions.save();}
    };
  }
  function chart() {
    const position=o=>'left:'+o.x/width*100+'%;top:'+o.y/height*100+'%';
    const labels=sites.map((site,i)=>{
      const o=map.objects.find(o=>o.id==='beacon'&&o.x===site.x&&o.y===site.y);
      const lit=o&&s.changed.has(o.uid);
      const offset=site.kind==='water'||site.kind==='ruin'?-3:site.kind==='home'?4:0;
      return '<button class="mark '+(lit?'lit':site.kind)+'" data-site="'+i+'" style="'+position({...site,y:site.y+offset})+'">'+(o?(lit?'◆ ':'◇ '):'')+site.name+'</button>';
    }).join('');
    open('map','Island map',
      '<div class="actions"><button id="open-items">Items</button><button class="selected">Island map</button></div>'+
      '<div class="chart"><canvas id="atlas" width="736" height="576"></canvas>'+labels+
      '<span class="you" style="'+position(s.player)+'"></span></div>'+
      '<p class="subtle">Your position is marked in red. Select a place to walk there. Use the movement keys to stop.</p>'+
      '<h2>Waystones &nbsp; '+s.beacons+' / 3</h2>');
    el('open-items').onclick=()=>inventory();
    const ctx=el('atlas').getContext('2d');
    ctx.imageSmoothingQuality='high';ctx.drawImage(scene.ground,0,0,736,576);
    for(const o of map.objects)if(types[o.id].choppable&&!s.removed.has(o.uid)){
      ctx.fillStyle=({amber:'#d25c2e',red:'#ac3231',dusk:'#9550a4',pine:'#186044'})[o.id]||'#418830';
      ctx.beginPath();ctx.arc(o.x*4,o.y*4,3.8,0,Math.PI*2);ctx.fill();
    }
    content.querySelectorAll('[data-site]').forEach(b=>b.onclick=()=>{
      const site=sites[Number(b.dataset.site)];
      close();actions.travel(site);
    });
  }
  function tree(field,id=field.nodes[0].id) {
    const chosen=field.nodes.find(n=>n.id===id);
    const draft=s.drafts[id]||s.proofs[id]||{statement:chosen.statement,proof:''};
    // Each node is positioned by the longest chain of its prerequisites.
    const layers=[],depths={};
    for (const n of field.nodes) {
      const layer=n.requires.length?1+Math.max(...n.requires.map(key=>depths[key])):0;
      depths[n.id]=layer;
      (layers[layer]??=[]).push(n);
    }
    const buttons=layers.map(level=>'<div class="level">'+level.map(n=>
      '<button data-node="'+n.id+'" class="node '+(n.id===id?'chosen ':'')+(s.proofs[n.id]?'done':'')+'">'+(s.proofs[n.id]?'✓ ':'')+n.title+'</button>').join('')+'</div>').join('');
    open('tree',field.name+'  ·  '+proficiency(field,s.proofs)+'%',
      '<p class="subtle">Practice tree. Select any spell to write on its scroll. A tick marks a submitted proof.</p>'+
      '<div class="tree"><svg aria-hidden="true"></svg>'+buttons+'</div>'+
      '<div class="scroll"><h2>'+chosen.title+'</h2>'+
      '<label>Statement<textarea id="statement" rows="1" placeholder="What do you want to prove?"></textarea></label>'+
      '<label>Proof<textarea id="proof" rows="4" placeholder="Write one step per line."></textarea></label>'+
      '<div class="actions"><button class="cta" id="submit">Submit proof</button><span id="feedback" role="status">Proof checking is off.</span></div></div>');
    const nodeButtons=content.querySelectorAll('[data-node]');
    nodeButtons.forEach(b=>b.onclick=()=>tree(field,b.dataset.node));
    const treeBox=content.querySelector('.tree');
    const drawLines=()=>{
      const box=treeBox.getBoundingClientRect();
      const point=id=>{
        const b=Array.from(nodeButtons).find(b=>b.dataset.node===id).getBoundingClientRect();
        return (b.left-box.left+b.width/2)+','+(b.top-box.top+b.height/2);
      };
      treeBox.querySelector('svg').innerHTML=field.nodes.flatMap(n=>n.requires.map(parent=>
        '<path d="M'+point(parent)+' L'+point(n.id)+'" stroke="#ad8554" stroke-width="2"/>')).join('');
    };
    drawLines();
    const observer=new ResizeObserver(()=>{
      if(treeBox.isConnected)drawLines();else observer.disconnect();
    });
    observer.observe(treeBox);
    const statement=el('statement'), proof=el('proof'),feedback=el('feedback');
    statement.value=draft.statement;proof.value=draft.proof;
    statement.oninput=proof.oninput=()=>{
      s.drafts[id]={statement:statement.value,proof:proof.value};
      feedback.textContent='Draft updated';actions.save();
    };
    el('submit').onclick=async()=>{
      const scroll=el('proof');
      const result=await submitDraft(s,id,statement.value,proof.value);
      if(result.accepted){
        actions.save();actions.sound('win');
        sync();if(el('proof')===scroll)tree(field,id);else return;
      }
      if(mode==='tree'&&el('feedback'))el('feedback').textContent=result.message;
    };
  }
  function help() {
    open('help','Proof by Magic',
      '<p>Find three waystones and light them with your wand. Check the island map for diamonds. For the crossing to Wisp Isle, cut two trees and gather two bundles of fibre from reeds or brambles.</p>'+
      '<div class="controls"><strong>Walk</strong><span>WASD, arrows or click the ground</span>'+
      '<strong>Run</strong><span>Hold Shift</span>'+
      '<strong>Interact</strong><span>Click an object or press E near it. Tools switch automatically.</span>'+
      '<strong>Examine</strong><span>Right-click an object</span>'+
      '<strong>Use item</strong><span>1–6 to select, Space to use. Select berries twice to eat.</span>'+
      '<strong>Inventory</strong><span>Tab or I</span><strong>Map</strong><span>M or the compass</span>'+
      '<strong>Zoom</strong><span>Mouse wheel or + / −</span><strong>Close</strong><span>Esc</span></div>'+
      '<p class="subtle">Click a full proficiency bar to try a scroll. All submissions are accepted in this prototype. Saves stay in this browser when storage is available.</p>'+
      '<div class="actions"><button id="home">Return to cottage</button><button id="resume" class="cta">Resume</button></div>');
    el('home').onclick=()=>{actions.home();close();};
    el('resume').onclick=close;
  }
  function sync() {
    for(const [i,b] of [...el('belt').children].entries()){
      const id=belt[i],n=s.inventory[id]||0;
      b.disabled=n===0;b.classList.toggle('current',id===s.active);
      b.setAttribute('aria-pressed',String(id===s.active));
      b.querySelector('b').textContent=n&&i>2?n:'';
    }
    fields.forEach((field,i)=>{
      const b=el('proficiencies').children[i],value=proficiency(field,s.proofs);
      b.style.setProperty('--value',value+'%');b.title=field.name+' · '+value+'% · Spell tree';b.setAttribute('aria-label',b.title);
    });
  }
  function update(o,verb) {
    const name=sites[district(s.player.x,s.player.y)].name;
    if(el('location').textContent!==name)el('location').textContent=name;
    const hint=el('hint');
    hint.hidden=!o||s.player.moving||panel.open;
    if(!hint.hidden){
      const label=verb+' '+types[o.id].name.toLowerCase();
      if(hint.dataset.label!==label){
        hint.dataset.label=label;hint.innerHTML='<kbd>E</kbd> '+label;
      }
    }
  }
  function soundIcon(on){
    el('audio').classList.toggle('muted',!on);
    el('audio').setAttribute('aria-label',on?'Mute effects':'Enable effects');
  }
  for(const [i,id] of belt.entries()) {
    const b=document.createElement('button');
    b.className='slot';b.title=types[id].name+' · '+(i+1);b.setAttribute('aria-label',b.title);
    b.innerHTML='<small>'+(i+1)+'</small>'+image(id)+'<b></b>';
    b.onclick=()=>actions.select(i);el('belt').append(b);
  }
  for(const field of fields){
    const b=document.createElement('button');b.className='meter '+field.id;
    b.innerHTML='<span>'+image(field.id)+'</span><i></i>';
    b.onclick=()=>tree(field);el('proficiencies').append(b);
  }
  el('pack').innerHTML=image('bag')+'<small>Tab</small>';
  el('pack').onclick=()=>inventory();
  el('place').onclick=chart;el('close').onclick=close;
  el('help').onclick=help;el('audio').onclick=()=>soundIcon(actions.toggleSound());
  panel.oncancel=e=>{e.preventDefault();close();};
  panel.onclick=e=>{
    const r=panel.getBoundingClientRect();
    if(e.target===panel&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))close();
  };
  sync();
  return {sync,dialog,toast,update,help,close,chart,inventory,get mode(){return mode;}};
}
