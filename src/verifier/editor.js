import {absurd,parse,print,same,binary,specialise,instances} from './formula.js';
import {inspect,verify} from './kernel.js';
import {isReflexive,definitionChoices,rewriteChoices} from './rewrite.js';
import {conjunction,switchPart,joinParts} from './conjunction.js';

// Editor snapshots are plain data. Frames record how the lower half of the
// parchment will be justified once the missing premises have been supplied.
export function start(problem){
  const {target}=inspect(problem,[]);
  return {lines:[],pending:[],goal:problem.trial?problem.goal:print(target),done:false};
}

// Guided pages constrain the route. Free exercises still use every rule.
export function advance(problem,state,action){
  const {actions,tip,level}=problem,{type}=action;
  if(actions&&!actions.includes(type))throw Error(problem.freeMethods?'That rule is not available in this exercise.':tip||'Use the method described on the information page.');
  if(problem.distinguishNegation&&type==='match'&&!state.pending.some(f=>f.kind==='→I'))
    throw Error('Open the goal and prove it inside a bracket.');
  // These pages teach the two spellings before allowing the abbreviation.
  // Record the button so replay enforces the same distinction as live input.
  if(problem.distinguishNegation&&['intro','mp','apply'].includes(type)){
    const source=type==='intro'?state.goal:action.refs?.map(r=>state.lines[r-1]?.text)
      .find(text=>text?.startsWith('¬')||text?.includes('→'));
    const symbol=source?.startsWith('¬')?'¬':'→';
    if(source&&action.symbol!==symbol)throw Error('Use '+symbol+' for '+source+' on this page.');
  }
  if(problem.openFirst&&!state.pending.length&&type!=='intro')
    throw Error('Select the goal and press → first.');
  if(level&&!problem.freeMethods){
    const inCase=state.pending.some(frame=>frame.kind==='∨E');
    if(level===9&&!state.pending.length&&type!=='choose')throw Error(tip);
    if(type==='choose'&&actions.includes('cases')&&!inCase)throw Error(tip);
    if(type==='cases'&&inCase)throw Error('Finish the two open cases first.');
    if(type==='explode'&&(!action.goal||actions.includes('cases')&&!inCase))throw Error(tip);
    if(type==='pair'&&state.goal!=='⊥')throw Error(tip);
  }
  return step(problem,state,action);
}

export function step(problem,previous,action){
  if(previous.done)throw Error('This proof is complete.');
  const s=structuredClone(previous),{lines,pending}=s;
  if(action.type==='switch'){
    switchPart(s,action.index);
    return s;
  }
  if(pending.at(-1)?.complete)throw Error('Choose the unfinished part to continue.');
  const {lang,facts,givens,scopes,last}=inspect(problem,lines);
  const goal=s.goal&&parse(s.goal,lang);
  const refs=action.refs||[], [a,b]=refs.map(r=>facts.get(r));
  if(refs.some(r=>!facts.has(r)))throw Error('That line is inside a closed bracket.');
  const add=(rule,f,fields={})=>lines.push({rule,text:print(f),...fields});
  const requireGoal=()=>{
    if(!goal)throw Error('Choose an unfinished part.');
    if(pending.at(-1)?.kind==='manual')throw Error('Close the temporary assumption with → first.');
  };
  const plan=(kind,f,fields={})=>{
    requireGoal();
    pending.push({kind,result:s.goal,...fields});
    s.goal=print(f);
  };
  switch(action.type){
    case 'assume':{
      const start=add('assume',parse(action.text,lang));
      pending.push({kind:'manual',start});
      break;
    }
    case 'close':{
      const block=scopes.at(-1),frame=pending.at(-1);
      if(frame?.kind!=='manual'||block?.start!==frame.start||!block.assumption||!last)
        throw Error('Open a temporary assumption first.');
      if(refs.length!==1||refs[0]!==lines.length)throw Error('Select the last line inside the bracket.');
      add('→I',binary('→',block.assumption,last),{start:block.start});
      pending.pop();
      break;
    }
    case 'given':{
      const f=givens[action.index];
      if(!f)throw Error('Unknown given.');
      add('given',f,{index:action.index,...(problem.trial?{text:problem.givens[action.index]}:{})});break;
    }
    case 'copy':
      if(!a)throw Error('Choose an available fact.');
      add('copy',a,{refs,text:lines[refs[0]-1].text});break;
    case 'refl':
      requireGoal();
      if(!isReflexive(goal))throw Error('The two sides must be identical.');
      add('refl',goal);break;
    case 'def':
    case 'rewrite':{
      const rewriting=action.type==='rewrite',back=action.goal===true;
      if(back)requireGoal();
      if(refs.length!==(rewriting?(back?1:2):(back?0:1)))throw Error('Select the statement to change.');
      const source=back?goal:rewriting?b:a;
      const choices=rewriting?rewriteChoices(source,a):definitionChoices(source,lang);
      const chosen=choices.find(m=>print(m.formula)===action.text);
      if(!chosen)throw Error('Choose one of the available replacements.');
      if(back)plan(action.type,chosen.formula,rewriting?{eq:refs[0]}:{});
      else add(action.type,chosen.formula,{refs});
      break;
    }
    case 'match':{
      requireGoal();
      if(!same(facts.get(lines.length),goal))throw Error('The last line must match the current goal.');
      // A shared fact can finish a part, but each branch needs its own
      // conclusion line for the eventual sequential proof.
      const branch=pending.findLast(f=>f.parts);
      if(branch?.base===lines.length)add('copy',goal,{refs:[lines.length]});
      break;
    }
    case 'intro':{
      requireGoal();
      if(goal.op==='→'){
        const start=add('assume',goal.left);
        plan('→I',goal.right,{start});
      }else if(goal.op==='∧'){
        const left=print(goal.left);
        pending.push(conjunction(s.goal,left,print(goal.right),lines.length));
        s.goal=left;
      }else if(goal.op==='∀'){
        let j=0,object='u';
        while(lang.objects.includes(object))object='u'+(++j);
        const start=lines.push({rule:'let',object});
        lang.objects.push(object);
        plan('∀I',specialise(goal,object),{start});
      }else throw Error('Use a fact to establish this goal.');
      break;
    }
    case 'either':{
      if(!a||refs.length!==1)throw Error('Select one fact.');
      const other=parse(action.text,lang);
      add('∨I',action.side===0?binary('∨',a,other):binary('∨',other,a),{refs});
      break;
    }
    case 'choose':
      if(goal?.op!=='∨'||![0,1].includes(action.side))throw Error('Select a disjunction goal.');
      plan('∨I',action.side===0?goal.left:goal.right);break;
    case 'cases':{
      requireGoal();
      if(a?.op!=='∨'||refs.length!==1)throw Error('Select one disjunction.');
      const frame=conjunction(s.goal,print(a.left),print(a.right),lines.length);
      frame.kind='∨E';frame.source=refs[0];frame.start=lines.length+1;
      frame.other.goal=s.goal;
      frame.other.lines=[{rule:'assume',text:print(a.right)}];
      pending.push(frame);
      add('assume',a.left);
      break;
    }
    case 'explode':
      if(action.goal)plan('⊥E',parse('⊥',lang));
      else{
        if(!absurd(a)||refs.length!==1)throw Error('Select a contradiction.');
        add('⊥E',parse(action.text,lang),{refs});
      }
      break;
    case 'split':
      if(a?.op!=='∧')throw Error('Choose a conjunction to split.');
      add('∧E',a.left,{refs});add('∧E',a.right,{refs});break;
    case 'pair':
      if(!a||!b)throw Error('Choose two facts to combine.');
      add('∧I',binary('∧',a,b),{refs});break;
    case 'specialise':
      if(!instances(lang).includes(action.object))throw Error('Choose an object available in this bracket.');
      if(a?.op!=='∀')throw Error('Choose a universal fact.');
      add('∀E',specialise(a,action.object),{object:action.object,refs});break;
    case 'mp':{
      if(a?.op==='→'&&same(a.left,b))add('→E',a.right,{refs});
      else if(b?.op==='→'&&same(b.left,a))add('→E',b.right,{refs:[refs[1],refs[0]]});
      else throw Error('Choose an implication and a fact matching its left side.');
      break;
    }
    case 'apply':
      requireGoal();
      if(a?.op!=='→'||!same(a.right,goal))throw Error('The right side of the implication must match the goal.');
      plan('→E',a.left,{imp:refs[0]});break;
    default:throw Error('Unknown proof action.');
  }

  // Matching is an explicit action. Discharge the pending inferences
  // in order only after the player has joined the two expressions.
  while(action.type==='match'&&s.goal){
    const t=pending.at(-1);
    if(!t){s.goal=null;s.done=true;break;}
    if(t.kind==='∨E'){
      // Discharge each temporary case before its lines join the common proof.
      add('→I',binary('→',parse(t.parts[t.side],lang),parse(t.result,lang)),{start:t.start});
    }
    if(t.parts&&!t.other.complete){
      t.complete=true;
      s.goal=null;
      switchPart(s,pending.length-1);
      break;
    }
    pending.pop();
    const result=parse(t.result,lang);
    if(t.parts){
      const refs=joinParts(lines,t);
      add(t.kind,result,{refs:t.kind==='∨E'?[t.source,...refs]:refs});
    }else if(t.kind==='∨I'||t.kind==='⊥E'){
      add(t.kind,result,{refs:[lines.length]});
    }else if(t.kind==='→E')add('→E',result,{refs:[t.imp,lines.length]});
    else if(t.kind==='rewrite')add('rewrite',result,{refs:[t.eq,lines.length]});
    else if(t.kind==='def')add('def',result,{refs:[lines.length]});
    else {
      add(t.kind,result,{start:t.start,...(problem.trial?{text:t.result}:{})});
      if(t.kind==='∀I')lang.objects.pop();
    }
    // The appended result discharges the parent obligation on the next pass.
    s.goal=t.result;
  }
  inspect(problem,lines);
  if(s.done){
    const verdict=verify(problem,lines);
    if(!verdict.accepted)throw Error(verdict.message);
  }
  return s;
}
