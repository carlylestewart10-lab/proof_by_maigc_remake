import {absurd,language,parse,binary,same,specialise,instances} from './formula.js';
import {isReflexive,validDefinition,validRewrite} from './rewrite.js';

// The trusted exercise supplies objects, premises and target. Only rechecked
// lines can serve as evidence. All references are 1-based proof line numbers.
export function inspect(problem,lines){
  const lang=language(problem.objects,problem.theory),givens=problem.givens.map(g=>parse(g,lang));
  const target=parse(problem.goal,lang);
  const facts=new Map(),scopes=[];
  let last;
  for(const [i,line] of lines.entries()){
    const n=i+1,{rule,object,refs=[]}=line;
    const require=(ok,msg='This inference does not follow.')=>{if(!ok)throw Error('Line '+n+'. '+msg);};
    require(Array.isArray(refs)&&refs.every(r=>facts.has(r)),'A cited line is unavailable here.');
    const [a,b]=refs.map(r=>facts.get(r));
    const f=rule==='let'?null:parse(line.text,lang);
    switch(rule){
      case 'given':require(same(f,givens[line.index]));break;
      case 'copy':require(same(a,f));break;
      case 'assume':scopes.push({start:n,assumption:f});break;
      case 'let':
        require(typeof object==='string'&&/^[a-z][a-z0-9_]*$/.test(object)&&object!=='forall'&&!lang.objects.includes(object),'Use a fresh object.');
        scopes.push({start:n,object});
        lang.objects.push(object);
        break;
      case '→I':case '∀I':{
        const block=scopes.pop();
        require(block&&last&&block.start===line.start,'Close the innermost bracket first.');
        if(rule==='→I')require(block.assumption&&same(f,binary('→',block.assumption,last)));
        else {
          require(block.object&&f.op==='∀'&&same(last,specialise(f,block.object)));
          lang.objects.pop();
          parse(line.text,lang); // No local name may remain free outside.
        }
        for(let k=block.start;k<n;k++)facts.delete(k);
        break;
      }
      case '→E':require(a?.op==='→'&&same(a.left,b)&&same(a.right,f));break;
      case '∨I':require(refs.length===1&&f.op==='∨'&&(same(a,f.left)||same(a,f.right)));break;
      case '∨E':{
        const c=facts.get(refs[2]);
        require(refs.length===3&&a?.op==='∨'&&b?.op==='→'&&c?.op==='→'&&
          same(b.left,a.left)&&same(c.left,a.right)&&same(b.right,f)&&same(c.right,f),
          'Both cases must prove the same conclusion.');
        break;
      }
      case '⊥E':require(refs.length===1&&absurd(a),'First derive a contradiction.');break;
      case '∧I':require(f.op==='∧'&&same(a,f.left)&&same(b,f.right));break;
      case '∧E':require(a?.op==='∧'&&(same(a.left,f)||same(a.right,f)));break;
      case 'refl':require(refs.length===0&&isReflexive(f),'The two terms must be identical.');break;
      case 'def':require(refs.length===1&&validDefinition(a,f,lang),'No such definition applies.');break;
      case 'rewrite':require(refs.length===2&&validRewrite(b,f,a),'The cited equality does not justify this replacement.');break;
      case '∀E':require(a?.op==='∀'&&instances(lang).includes(object)&&same(specialise(a,object),f));break;
      default:throw Error('Unknown inference on line '+n+'.');
    }
    if(f)facts.set(n,f);
    last=f;
  }
  return {lang,givens,target,facts,scopes,last};
}

export function verify(problem,lines){
  try{
    const {last,target,scopes}=inspect(problem,lines);
    if(scopes.length)throw Error('There is still an open bracket.');
    if(!same(last,target))throw Error('The last line must prove the requested statement.');
    return {accepted:true};
  }catch(e){return {accepted:false,message:e.message};}
}
