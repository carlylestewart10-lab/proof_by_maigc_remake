import {parse,print,same,binary,specialise} from './formula.js';
import {inspect,verify} from './kernel.js';

// Editor snapshots are plain data. Frames record how the lower half of the
// parchment will be justified once the missing premises have been supplied.
export function start(problem){
  const {target}=inspect(problem,[]);
  return {lines:[],pending:[],goal:print(target),done:false};
}

export function step(problem,previous,action){
  if(previous.done)throw Error('This proof is complete.');
  const s=structuredClone(previous),{lines,pending}=s;
  const {lang,facts,givens}=inspect(problem,lines);
  const goal=s.goal&&parse(s.goal,lang);
  const refs=action.refs||[], [a,b]=refs.map(r=>facts.get(r));
  if(refs.some(r=>!facts.has(r)))throw Error('That line is inside a closed bracket.');
  const add=(rule,f,fields={})=>lines.push({rule,text:print(f),...fields});
  const top=()=>pending.at(-1);
  const requireGoal=()=>{if(!goal)throw Error('Finish the temporary assumption first.');};
  const plan=(kind,f,fields={})=>{
    requireGoal();
    pending.push({kind,result:s.goal,...fields});
    s.goal=print(f);
  };
  let firstNew=lines.length+1;
  switch(action.type){
    case 'given':{
      const f=givens[action.index];
      if(!f)throw Error('Unknown given.');
      add('given',f,{index:action.index});break;
    }
    case 'copy':
      if(!a)throw Error('Choose an available fact.');
      add('copy',a,{refs});break;
    case 'assume':{
      const f=parse(action.text,lang);
      const start=add('assume',f);
      pending.push({kind:'free',start,resume:s.goal});
      s.goal=null;break;
    }
    case 'close':{
      if(top()?.kind!=='free')throw Error('Select a temporary bracket to close.');
      const {start,resume}=pending.pop();
      add('→I',binary('→',facts.get(start),facts.get(lines.length)),{start});
      s.goal=resume;break;
    }
    case 'intro':{
      requireGoal();
      if(goal.op==='→'){
        const start=add('assume',goal.left);
        plan('→I',goal.right,{start});
      }else if(goal.op==='∧'){
        plan('∧I',goal.left,{other:print(goal.right),reverse:false});
      }else if(goal.op==='∀'){
        let j=0,object='u';
        while(lang.objects.includes(object))object='u'+(++j);
        const start=lines.push({rule:'let',object});
        lang.objects.push(object);
        plan('∀I',specialise(goal,object),{start});
      }else throw Error('Use a fact to establish this goal.');
      break;
    }
    case 'swap':{
      const t=top();
      if(t?.kind!=='∧I'||t.first)throw Error('Finish the current step before switching.');
      [s.goal,t.other]=[t.other,s.goal];
      t.reverse=!t.reverse;break;
    }
    case 'split':
      if(a?.op!=='∧')throw Error('Choose a conjunction to split.');
      add('∧E',a.left,{refs});add('∧E',a.right,{refs});break;
    case 'pair':
      if(!a||!b)throw Error('Choose two facts to combine.');
      add('∧I',binary('∧',a,b),{refs});break;
    case 'specialise':
      if(!lang.objects.includes(action.object))throw Error('Choose an object available in this bracket.');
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

  // Join only newly written evidence. An existing fact can be clicked to
  // restate it. No search for implications or substitutions is performed.
  while(s.goal){
    const wanted=parse(s.goal,lang);
    let found=0;
    for(let r=lines.length;r>=firstNew;r--){
      const l=lines[r-1];
      if(l.text&&same(parse(l.text,lang),wanted)){found=r;break;}
    }
    if(!found)break;
    if(found!==lines.length)add('copy',wanted,{refs:[found]});
    const t=pending.at(-1);
    if(!t){s.goal=null;s.done=true;break;}
    if(t.kind==='∧I'&&!t.first){
      t.first=lines.length;s.goal=t.other;break;
    }
    pending.pop();
    firstNew=lines.length+1;
    const result=parse(t.result,lang);
    if(t.kind==='∧I'){
      const pair=[t.first,lines.length];
      add('∧I',result,{refs:t.reverse?pair.reverse():pair});
    }else if(t.kind==='→E')add('→E',result,{refs:[t.imp,lines.length]});
    else {
      add(t.kind,result,{start:t.start});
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
