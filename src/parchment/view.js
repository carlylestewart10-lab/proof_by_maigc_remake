import {start,advance} from '../verifier/editor.js';
import {inspect} from '../verifier/kernel.js';
import {absurd,negative,parse,print,same,specialise,instances} from '../verifier/formula.js';
import {drawProof,animateMatch,animateEdit} from './proof.js';
import {definitionChoices,rewriteChoices,isReflexive} from '../verifier/rewrite.js';

import {markup} from './markup.js';

export function makeSession(problem,actions=[]){
  const session={now:start(problem),past:[],future:[],actions:[]};
  for(const action of actions){
    const next=advance(problem,session.now,action);
    session.past.push(session.now);session.actions.push(action);session.now=next;
  }
  return session;
}

export function proofEditor(root,{changed=()=>{},completed=()=>{},showHelp=()=>{},nextExercise,autoSelectGivens=true}={}){
  root.className='proof-editor';root.innerHTML=markup;
const el=id=>root.querySelector('#ed-'+id);
const make=(tag,cls,text='')=>{
  const node=document.createElement(tag);node.className=cls;node.textContent=text;return node;
};
let expanded=false;
const display=text=>expanded&&text.includes('¬')?print(parse(text,context.lang),true):text;
const notation=f=>print(f,expanded);
let problem,s,session,context,selected=[],onGoal=false,animating=false,generation=0;
const allowed=type=>!problem.actions||problem.actions.includes(type);
const current=()=>s.pending.at(-1);
const active=()=>s.goal&&parse(s.goal,context.lang);
function clear(){
  selected=[];onGoal=false;el('formula').value='';
  el('choices').hidden=true;
}
function open(p,data=makeSession(p)){
  cancelMotion();
  if(session!==data)expanded=!!p.lens&&!p.requireLens;
  problem=p;session=data;s=session.now;clear();render();
}
let stopWave;
function cancelMotion(){stopWave?.();generation++;animating=false;root.inert=false;}
function status(text,error=false){
  el('hint').className=error?'bad':s.done?'won':'';
  el('hint').textContent=text;
}
const manual=()=>current()?.kind==='manual';
const canMatch=()=>!(problem.requireLens&&!expanded)&&(!problem.bracket||s.pending.some(f=>f.kind==='→I'))&&!manual()&&same(context.facts.get(s.lines.length),active());
function help(){
  if(s.done)return 'Complete.';
  if(current()?.complete)return 'This part is proved. Select the unfinished tab to continue.';
  if(problem.requireLens)return expanded?'':'Click the brass lens beside Assumptions.';
  if(problem.openingHints)return problem.openingHints[session.actions.length]??'';
  if(canMatch())return problem.actions&&!problem.level&&!problem.remindMatch?'The two statements agree.':'Press Match to join the two expressions.';
  const [a,b]=selected.map(r=>context.facts.get(r)),goal=active();
  if(problem.level){
    if((problem.level===8&&onGoal)||(problem.level===9&&a))return problem.tip;
    if(allowed('cases')&&allowed('choose')&&!s.pending.length)return problem.tip;
    if(allowed('apply')&&absurd(goal))return problem.tip;
    if(allowed('explode')&&!absurd(goal))return problem.tip;
    if(b&&((negative(a)&&same(a.left,b))||(negative(b)&&same(b.left,a))))return 'Press ¬ to derive a contradiction.';
    if(allowed('apply')&&a&&onGoal&&negative(a)&&absurd(goal))return 'Press ¬ to work backwards.';
    if(b){
      if(a.op==='→'&&same(a.left,b)||b.op==='→'&&same(b.left,a))return 'Press → to deduce the conclusion.';
      return allowed('pair')?'Press ∧ to join these facts in the order you selected them.':problem.tip;
    }
    if(allowed('apply')&&onGoal&&a?.op==='→'&&same(a.right,goal))return 'Press → to work backwards.';
    if(a&&same(a,goal))return 'Press Restate to write this fact on the last line.';
    if(a?.op==='∨'&&!onGoal)return 'Press ∨ to consider both cases.';
    if(a?.op==='∧'&&!onGoal)return 'Press ∧ to separate this fact, or choose a second line.';
    if(onGoal&&goal.op==='∨')return 'Press ∨ to choose a side.';
    if(!a&&negative(goal))return (onGoal?'Press':'Select the goal and press')+' ¬ to assume '+print(goal.left)+'. Then look for a contradiction.';
    if(!a&&goal.op==='∧')return 'Select the goal and press ∧ to prove its two parts separately.';
    if(!a&&goal.op==='→')return 'Select the goal and press → to assume '+print(goal.left)+'.';
    if(absurd(goal)){
      const denial=context.givens.find(f=>negative(f)&&f.left.op==='∧');
      if(denial){
        if([...context.facts.values()].some(f=>same(f,denial.left)))
          return 'Select '+print(denial.left)+' and '+print(denial)+' above the gap. Press ¬.';
        return 'Build '+print(denial.left)+' in that order. You can use facts from the outer bracket too.';
      }
    }
    if(!a&&[...context.facts.values()].some(f=>same(f,goal)))return 'Select the matching fact and press Restate.';
    return problem.tip;
  }
  if(problem.actions){
    const method=problem.actions;
    if(problem.openFirst){
      if(!s.pending.length)return onGoal?'Press → to assume T.':'Select the implication below the gap.';
      if(goal.op==='∧'){
        if(b)return print(a)==='T'&&print(b)==='S'?'Press ∧ to join the facts.':'Select T first, then S. Click a line again to deselect it.';
        if(a)return 'Select T followed by S. You can write S from the assumptions.';
        return onGoal?'Press ∧ to split the goal.':'Write S and join T and S, or select the goal and press ∧.';
      }
      return s.goal==='S'?'Write S from the assumptions.':'Select T and press Restate to bring it to the last line.';
    }
    if(method.includes('pair')){
      if(b)return print(a)==='P'&&print(b)==='Q'?'Press ∧ to join the two facts.':'Deselect the lines, then select P followed by Q.';
      if(!s.lines.some(l=>l.text==='P'))return 'Write P from the assumptions.';
      if(!s.lines.some(l=>l.text==='Q'))return 'Write Q from the assumptions.';
      return a?'Select Q after P. If needed, click a line again to deselect it.':'Select P and then Q above the gap.';
    }
    if(method.includes('mp')){
      if(!s.lines.some(l=>l.text==='P'))return 'Write P from the assumptions.';
      if(!s.lines.some(l=>l.text==='P → Q'))return 'Write P → Q from the assumptions.';
      return b&&a.op!==b.op?'Press → to deduce Q.':'Select P and P → Q above the gap. Click again to deselect.';
    }
    if(method.includes('apply'))return s.pending.length?'Write P from the assumptions.':!s.lines.some(l=>l.text==='P → Q')?'Write P → Q from the assumptions.':a?.op==='→'&&onGoal?'Press → to work backwards.':'Select P → Q and the goal Q. Click again to deselect.';
    if(method.includes('split'))return a?'Press ∧ to separate the two facts.':s.lines.length?'Select P ∧ Q on the parchment.':'Write P ∧ Q from the assumptions.';
    if(method.includes('intro'))return s.pending.length?'Write '+s.goal+' from the assumptions.':a?'Deselect the facts above the gap.':onGoal?'Press ∧ to prove the parts separately.':'Select the goal, then press ∧.';
    return 'Click the assumption P.';
  }
  if(manual()&&!b)return 'To close this bracket, select its last line and press →.';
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
  if(goal.op==='→')return onGoal?'Press → to assume '+print(goal.left)+' and open a bracket.':'Select the goal and press →.';
  if(goal.op==='∧')return onGoal?'Press ∧ to open a proof tab for each part.':'Select the goal, then press ∧.';
  if(goal.op==='∀')return 'Press ∀ to introduce an arbitrary object.';
  if(!s.lines.length&&context.givens[0]?.op==='∀')return 'Click the universal given above, then press ∀ to choose an object.';
  if([...context.facts.values()].some(f=>f.op==='→'&&same(f.right,goal)))return 'Select an implication and the goal, then press → to work backwards.';
  if([...context.facts.values()].some(f=>f.op==='∧'))return 'Select a conjunction and press ∧ to take it apart.';
  if(context.givens.length)return 'Click a given to add it, or select facts already on the parchment.';
  return 'Select facts above the gap to establish the goal.';
}
function setState(next,action){
  session.past.push(s);session.future=[];session.actions.push(action);
  s=session.now=next;clear();changed(session);
}
function playMotion(motion,after){
  if(!motion){after();return;}
  animating=true;
  const token=generation;root.inert=true;
  motion.finally(()=>{if(token!==generation)return;animating=false;root.inert=false;after();});
}
function run(type,fields={}){

  if(animating)return;
  try{
    const action={type,refs:type==='match'?[]:[...selected],...fields};
    const next=advance(problem,s,action);
    const keep=!problem.level&&autoSelectGivens&&type==='given'&&!same(context.givens[fields.index],active());
    const previous=selected,before=s;
    const commit=()=>{
      setState(next,action);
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
      playMotion(animation,()=>{scroll();if(s.done)completed(s);});
    };
    playMotion(type==='match'&&animateMatch(el('proof'),s.lines.length),commit);
  }catch(e){status(e.message,true);}
}
function selectLine(n){
  if(animating)return;
  el('choices').hidden=true;
  if(selected.includes(n))selected=selected.filter(k=>k!==n);
  else{
    if(selected.length>=2)selected=[];
    selected.push(n);
    if(selected.length===2)onGoal=false;
  }
  render();
}
function options(message,items,input=false){
  const list=el('choices');list.replaceChildren();
  const field=make('input','');
  if(input){
    field.placeholder='Statement';field.maxLength=1200;
    field.setAttribute('aria-label',message);
    list.append(field);
  }
  for(const [text,act] of items){
    const button=make('button','choice-formula',text);
    button.onclick=()=>act(field.value.trim());list.append(button);
  }
  const cancel=make('button','','Cancel');
  cancel.onclick=()=>{list.hidden=true;status(help());};
  list.append(cancel);list.hidden=false;status(message);
  if(input)field.focus();
  list.scrollIntoView({block:'nearest'});
}
function logicRule(op){
  const goal=active(),[a,b]=selected.map(n=>context.facts.get(n));
  el('choices').hidden=true;
  const error=text=>status(text,true);
  if(op==='∨'){
    if(onGoal&&goal?.op==='∨'&&(!allowed('choose')||!problem.freeMethods&&allowed('cases')&&!s.pending.length))return error(problem.tip);
    if(onGoal&&goal?.op==='∨')return options('Choose one side to prove.',
      [goal.left,goal.right].map((f,side)=>[notation(f),()=>run('choose',{side,refs:[]})]));
    if(!a||b||onGoal)return error('Select one fact or a disjunction goal.');
    if(a.op==='∨'&&!manual())return run('cases');
    if(!allowed('either'))return error(problem.tip);
    return options('Enter the other statement and choose the order.',[
      [notation(a)+' ∨ …',text=>run('either',{text,side:0})],
      ['… ∨ '+notation(a),text=>run('either',{text,side:1})]
    ],true);
  }
  if(op==='¬'){
    if(b&&(negative(a)||negative(b)))return run('mp');
    if(onGoal&&negative(goal)&&!a)return run('intro');
    if(onGoal&&absurd(goal)&&negative(a))return run('apply');
    if(manual()&&absurd(a)&&!b)return run('close');
    return error('Select a negated goal, a contradictory pair, or a negation together with the goal ⊥.');
  }
  if(onGoal&&!absurd(goal))return run('explode',{goal:true,refs:[]});
  if(problem.level&&!problem.freeMethods)return error(problem.tip);
  if(absurd(a)&&!b)return options('What follows from the contradiction?',[
    [display(s.goal),()=>run('explode',{text:s.goal})],['Use statement',text=>run('explode',{text})]
  ],true);
  error('Select ⊥ above the gap or the goal below it.');
}
function operate(op){
  const goal=active(),[a,b]=selected.map(n=>context.facts.get(n));
  el('choices').hidden=true;
  if(problem.level&&!problem.trial&&!expanded&&op==='→'&&(!a&&negative(goal)||negative(a)||negative(b)))
    return status('Use ¬ for a negation on this page.',true);
  if(!a){
    if(goal?.op===op){
      if(op!=='∀'&&!onGoal)return status('Select the goal, then press '+op+'.',true);
      return run('intro');
    }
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
  if(manual()&&!onGoal)return run('close');
  if(a.op==='→'&&goal&&onGoal)return run('apply');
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
  return ['→','∧','∨'].includes(f.op)&&(hasEquality(f.left)||hasEquality(f.right));
}
function render(){
  context=inspect(problem,s.lines);

  const locked=s.done||!!current()?.complete;
  const givens=el('givens');givens.replaceChildren();
  context.givens.forEach((f,index)=>{
    const button=make('button','given',problem.trial?display(problem.givens[index]):notation(f));
    button.disabled=locked||!!problem.openFirst&&!s.pending.length;button.title='Add given '+(index+1);
    button.onclick=()=>run('given',{index});givens.append(button);
  });
  drawProof(el('proof'),el('parts'),s,{
    selected,onGoal,display,available:n=>!locked&&context.facts.has(n),selectLine,
    selectGoal(){
      onGoal=!onGoal;el('choices').hidden=true;
      if(selected.length>1)selected=[];render();
    },
    switchPart:index=>run('switch',{index})
  });
  el('lens').hidden=!(problem.lens||problem.hasLens&&!problem.bracket);
  el('lens').setAttribute('aria-pressed',String(expanded));
  const peano=problem.theory==='peano';
  el('imp').hidden=problem.trial||expanded?false:problem.level?![...problem.givens,problem.goal].some(f=>f.includes('→')):!!problem.actions&&!(allowed('mp')||allowed('apply')||allowed('intro')&&problem.goal.includes('→'));
  el('and').hidden=!!problem.actions&&!(allowed('pair')||allowed('split')||allowed('intro')&&problem.goal.includes('∧'));
  el('or').hidden=!(allowed('cases')||allowed('either')||allowed('choose'));
  el('not').hidden=problem.lens&&!problem.restoreNegation?true:problem.level?problem.level<13:!!problem.actions;
  el('bottom').hidden=!allowed('explode');
  el('all').hidden=!!problem.level||!!problem.actions&&!problem.goal.includes('∀');
  el('assumption').hidden=!allowed('assume');
  el('copy').hidden=!allowed('copy');
  el('arithmetic').hidden=!peano&&!hasEquality(context.target)&&!context.givens.some(hasEquality);
  el('definition').hidden=!peano;
  el('equal').disabled=locked||!isReflexive(active());
  el('rewrite').disabled=locked||!selected.some(n=>context.facts.get(n)?.op==='=');
  el('bar').hidden=locked;el('next').hidden=!nextExercise||!s.done;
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
  if(redo){to.push(s);const item=from.pop();session.actions.push(item.action);s=session.now=item.snapshot;}
  else{to.push({snapshot:s,action:session.actions.pop()});s=session.now=from.pop();}
  clear();changed(session);render();
  playMotion(animateEdit(el('proof'),el('parts'),before,s,'switch'),()=>{if(s.done)completed(s);});
}
// Keep the old ink visible outside the same circle that draws the wave.
function sweep(old,paper){
  old.inert=true;old.setAttribute('aria-hidden','true');
  old.classList.add('old-ink');
  root.append(old);
  old.querySelector('#ed-proof').scrollTop=el('proof').scrollTop;
  const rect=paper.getBoundingClientRect(),lens=el('lens').getBoundingClientRect();
  const x=lens.left+lens.width/2-rect.left,y=lens.top+lens.height/2-rect.top;
  const radius=Math.hypot(Math.max(x,rect.width-x),Math.max(y,rect.height-y))+24;
  old.style.setProperty('--origin',x+'px '+y+'px');
  return new Promise(resolve=>{
    let frame;
    stopWave=()=>{
      cancelAnimationFrame(frame);old.remove();stopWave=null;resolve();
    };
    const start=performance.now();
    function tick(now){
      const p=Math.max(0,(now-start)/1100);
      if(p>=1)return stopWave();
      old.style.setProperty('--reach',radius*p+'px');
      frame=requestAnimationFrame(tick);
    }
    tick(start);
  });
}
el('lens').onclick=()=>{
  if(animating)return;
  const paper=root.querySelector('.paper');
  const old=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches?null:paper.cloneNode(true);
  expanded=!expanded;
  el('choices').hidden=true;
  render();
  if(old)playMotion(sweep(old,paper),()=>{});
};
el('undo').onclick=()=>undo();el('redo').onclick=()=>undo(true);
el('restart').onclick=()=>{Object.assign(session,makeSession(problem));s=session.now;clear();changed(session);render();};
el('next').onclick=()=>nextExercise?.();
el('assumption').onsubmit=e=>{
  e.preventDefault();
  run('assume',{text:el('formula').value.trim(),refs:[]});
};
el('copy').onclick=()=>run('copy');
el('imp').onclick=()=>operate('→');el('and').onclick=()=>operate('∧');el('all').onclick=()=>operate('∀');
el('or').onclick=()=>logicRule('∨');
el('not').onclick=()=>logicRule('¬');
el('bottom').onclick=()=>logicRule('⊥');
el('match').onclick=()=>run('match');
el('equal').onclick=()=>run('refl',{refs:[]});
el('definition').onclick=()=>chooseChange('def');
el('rewrite').onclick=()=>chooseChange('rewrite');
el('help').onclick=showHelp;
return {open,cancelMotion,undo,clearSelection(){if(!animating){clear();render();}},
  message:status,get busy(){return animating;},get snapshot(){return s;}};
}
