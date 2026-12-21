import {start,step} from '../verifier/editor.js';
import {inspect} from '../verifier/kernel.js';
import {parse,print,same,specialise,instances} from '../verifier/formula.js';
import {exercises} from './exercises.js';
import {night} from './night.js';
import {drawProof,animateMatch,animateEdit} from './proof.js';
import {definitionChoices,rewriteChoices,isReflexive} from '../verifier/rewrite.js';

const el=id=>document.getElementById(id);
const make=(tag,cls,text='')=>{
  const node=document.createElement(tag);node.className=cls;node.textContent=text;return node;
};
const sessions=new Map();
let problem,s,session,context,selected=[],onGoal=false,animating=false;
const current=()=>s.pending.at(-1);
const active=()=>s.goal&&parse(s.goal,context.lang);
function clear(){
  selected=[];onGoal=false;
  el('choices').hidden=true;
}
function menu(){
  const list=el('lesson');
  list.replaceChildren();
  for(const [i,p] of exercises.entries()){
    const done=sessions.get(p)?.now.done;
    list.add(new Option((done?'✓ ':'')+(i+1)+'. '+p.name,i));
  }
  list.add(new Option('+ New exercise…','new'));
  list.value=String(exercises.indexOf(problem));
}
function load(i){
  problem=exercises[i];
  if(!sessions.has(problem))sessions.set(problem,{now:start(problem),past:[],future:[]});
  session=sessions.get(problem);s=session.now;clear();
  render();
}
function status(text,error=false){
  el('hint').className=error?'bad':s.done?'won':'';
  el('hint').textContent=text;
}
const canMatch=()=>same(context.facts.get(s.lines.length),active());
function help(){
  if(s.done)return 'Complete.';
  if(current()?.complete)return 'This part is proved. Select the unfinished tab to continue.';
  if(canMatch())return 'Press Match to join the two expressions.';
  const [a,b]=selected.map(r=>context.facts.get(r)),goal=active();
  if(b&&(a.op==='='||b.op==='='))return 'Press Rewrite to use the equality, or ∧ to join the two facts.';
  if(b)return (a.op==='→'&&same(a.left,b)||b.op==='→'&&same(b.left,a))?
    'Press → to deduce the conclusion, or ∧ to join these facts.':'Press ∧ to join the two facts in the order selected.';
  if(a){
    if(a.op==='=')return 'Press Rewrite to substitute using this equality, or select another fact.';
    if(same(a,goal))return 'Press Restate to write the selected fact on the last line.';
    if(a.op==='∀')return 'Press ∀ to choose an object for '+a.variable+'.';
    if(onGoal&&a.op==='→')return 'Press → to work backwards using the selected implication.';
    if(a.op==='→'&&same(a.right,goal))return 'Select the goal and press → to work backwards, or select the premise to work forwards.';
    if(a.op==='→')return 'Select a fact matching '+print(a.left)+' and press →.';
    if(a.op==='∧')return 'Press ∧ to split this fact, or select another fact to make a pair.';
    return 'Press Restate to repeat this fact, or select another fact.';
  }
  if([...context.facts.values()].some(f=>same(f,goal)))return 'Select the matching fact and press Restate.';
  if(isReflexive(goal))return 'Both terms are identical. Press =.';
  if(problem.theory==='peano'&&definitionChoices(goal,context.lang).length)return 'Press Definition to change one term using a definition.';
  if(goal.op==='→')return 'Press → to assume '+print(goal.left)+' and open a bracket.';
  if(goal.op==='∧')return 'Press ∧ to open a proof tab for each part.';
  if(goal.op==='∀')return 'Press ∀ to introduce an arbitrary object.';
  if(!s.lines.length&&context.givens[0]?.op==='∀')return 'Click the universal given above, then press ∀ to choose an object.';
  if([...context.facts.values()].some(f=>f.op==='→'&&same(f.right,goal)))return 'Select an implication and the goal, then press → to work backwards.';
  if([...context.facts.values()].some(f=>f.op==='∧'))return 'Select a conjunction and press ∧ to take it apart.';
  if(context.givens.length)return 'Click a given to add it, or select facts already on the parchment.';
  return 'Select facts above the gap to establish the goal.';
}
function setState(next){
  session.past.push(s);session.future=[];
  s=session.now=next;clear();
}
function playMotion(motion,after){
  if(!motion){after();return;}
  animating=true;
  const main=document.querySelector('main');
  main.inert=true;
  motion.finally(()=>{animating=false;main.inert=false;after();});
}
function run(type,fields={}){

  if(animating)return;
  try{
    const next=step(problem,s,{type,refs:type==='match'?[]:[...selected],...fields});
    const keep=type==='given'&&!same(context.givens[fields.index],active());
    const previous=selected,before=s;
    const commit=()=>{
      setState(next);
      if(keep){
        const newFact=next.lines.length;
        const universal=context.givens[fields.index].op==='∀';
        selected=previous.length===1&&!universal?[...previous,newFact]:[newFact];
      }
      render();
      const area=el('proof');
      const anchor=area.querySelector('.goal')||area.querySelector('[data-line="'+s.lines.length+'"]');
      const scroll=()=>anchor?.scrollIntoView({block:'nearest'});
      const animation=animateEdit(area,el('parts'),before,s,type);
      playMotion(animation,scroll);
    };
    playMotion(type==='match'&&animateMatch(el('proof'),s.lines.length),commit);
  }catch(e){status(e.message,true);}
}
function selectLine(n){
  el('choices').hidden=true;
  if(selected.includes(n))selected=selected.filter(k=>k!==n);
  else{
    if(selected.length>=2)selected=[];
    selected.push(n);
    if(selected.length===2)onGoal=false;
  }
  render();
}
function operate(op){
  const goal=active(),[a,b]=selected.map(n=>context.facts.get(n));
  el('choices').hidden=true;
  if(!a){
    if(goal?.op===op)return run('intro');
    return status('Select a fact using '+op+' or a goal with '+op+' as its main symbol.',true);
  }
  if(op==='∀'){
    if(b||a.op!=='∀')return status('Select a single universal fact first.',true);
    const list=el('choices');list.replaceChildren();
    if(!instances(context.lang).length)return status('No objects are available. Open a universal goal first, or define objects in a new exercise.',true);
    for(const object of instances(context.lang)){
      const button=make('button','',object);
      button.title=print(specialise(a,object));
      button.onclick=()=>run('specialise',{object});list.append(button);
    }
    const cancel=make('button','','Cancel');
    cancel.onclick=()=>{list.hidden=true;status(help());};list.append(cancel);list.hidden=false;
    status('Choose an object to substitute for '+a.variable+'.');
    list.scrollIntoView({block:'nearest'});return;
  }
  if(op==='∧')return run(b?'pair':'split');
  if(b)return run('mp');
  if(a.op==='→'&&goal)return run('apply');
  status('Select an implication with its premise or the goal.',true);
}
function chooseChange(type){
  const [a,b]=selected.map(n=>context.facts.get(n)),goal=active();
  let refs=[...selected],back=!a||onGoal,target=back?goal:a,choices=[];
  if(type==='rewrite'){
    if(a?.op!=='='&&b?.op==='='){refs.reverse();target=a;}
    else if(a?.op==='='){target=b||goal;}
    else return status('Select an equality to use for the rewrite.',true);
    back=refs.length===1;
    choices=rewriteChoices(target,context.facts.get(refs[0]));
  }else{
    if(selected.length>1&&!onGoal)return status('Select one fact or the goal.',true);
    if(back)refs=[];
    choices=definitionChoices(target,context.lang);
  }
  const list=el('choices');list.replaceChildren();
  if(!choices.length){list.hidden=true;return status('No replacement is available here.',true);}
  for(const choice of choices){
    const text=print(choice.formula),button=make('button','choice-formula',text);
    button.title=choice.label;
    button.onclick=()=>run(type,{refs,goal:back,text});
    list.append(button);
  }
  const cancel=make('button','','Cancel');
  cancel.onclick=()=>{list.hidden=true;status(help());};
  list.append(cancel);list.hidden=false;status('Choose the resulting statement.');
  list.scrollIntoView({block:'nearest'});
}

function hasEquality(f){
  if(!f)return false;
  if(f.op==='=')return true;
  if(f.op==='∀')return hasEquality(f.body);
  return ['→','∧'].includes(f.op)&&(hasEquality(f.left)||hasEquality(f.right));
}
function render(){
  context=inspect(problem,s.lines);
  menu();
  const locked=s.done||!!current()?.complete;
  const givens=el('givens');givens.replaceChildren();
  context.givens.forEach((f,index)=>{
    const button=make('button','given',print(f));
    button.disabled=locked;button.title='Add given '+(index+1);
    button.onclick=()=>run('given',{index});givens.append(button);
  });
  drawProof(el('proof'),el('parts'),s,{
    selected,onGoal,available:n=>!locked&&context.facts.has(n),selectLine,
    selectGoal(){
      onGoal=!onGoal;el('choices').hidden=true;
      if(selected.length>1)selected=[];render();
    },
    switchPart:index=>run('switch',{index})
  });
  const peano=problem.theory==='peano';
  el('arithmetic').hidden=!peano&&!hasEquality(context.target)&&!context.givens.some(hasEquality);
  el('definition').hidden=!peano;
  el('equal').disabled=locked||!isReflexive(active());
  el('rewrite').disabled=locked||!selected.some(n=>context.facts.get(n)?.op==='=');
  el('bar').hidden=locked;el('next').hidden=!s.done;
  el('copy').disabled=selected.length!==1;
  el('undo').disabled=!session.past.length;el('redo').disabled=!session.future.length;
  el('restart').disabled=!s.lines.length&&!s.pending.length;
  el('match').disabled=locked||!canMatch();
  status(help());
}
function undo(redo=false){
  const from=redo?session.future:session.past,to=redo?session.past:session.future;
  if(!from.length)return;
  const before=s;
  to.push(s);s=session.now=from.pop();clear();render();
  playMotion(animateEdit(el('proof'),el('parts'),before,s,'switch'),()=>{});
}
el('undo').onclick=()=>undo();el('redo').onclick=()=>undo(true);
el('restart').onclick=()=>{setState(start(problem));render();};
el('next').onclick=()=>load((exercises.indexOf(problem)+1)%exercises.length);
el('copy').onclick=()=>run('copy');
el('imp').onclick=()=>operate('→');el('and').onclick=()=>operate('∧');el('all').onclick=()=>operate('∀');
el('match').onclick=()=>run('match');
el('equal').onclick=()=>run('refl',{refs:[]});
el('definition').onclick=()=>chooseChange('def');
el('rewrite').onclick=()=>chooseChange('rewrite');
el('lesson').onchange=e=>{
  if(e.target.value!=='new')return load(Number(e.target.value));
  menu();el('error').textContent='';el('custom').showModal();
};
el('create').onsubmit=e=>{
  e.preventDefault();
  const split=(id,re)=>el(id).value.split(re).map(x=>x.trim()).filter(Boolean);
  const p={name:'Custom proof',theory:el('theory').value||'logic',objects:split('names',/,/),givens:split('premises',/\n/),goal:el('target').value};
  try{start(p);}catch(error){el('error').textContent=error.message;return;}
  exercises.push(p);el('custom').close();load(exercises.length-1);
};
el('help').onclick=()=>el('guide').showModal();
el('cancel').onclick=()=>el('custom').close();
window.addEventListener('keydown',e=>{
  if(animating||el('guide').open||el('custom').open)return;
  if(e.key==='Escape'){clear();render();}
  if(e.target.tagName==='INPUT')return;
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'){e.preventDefault();undo(e.shiftKey);}
});
load(0);
night();
