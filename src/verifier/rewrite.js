import {same,print} from './formula.js';
import {compound,sameTerm} from './terms.js';
import {definitions} from './peano.js';

// Each result changes exactly one term occurrence. The traversal also works
// under binders: named objects remain free and bound indices remain local.
function moves(formula,rule){
  function* inTerm(t){
    yield* rule(t);
    if(compound(t))for(const [i,a] of t.args.entries())for(const m of inTerm(a)){
      const args=t.args.slice();args[i]=m.term;
      yield {...m,term:{...t,args}};
    }
  }
  function* inFormula(f){
    if(f.op==='atom'){
      for(const [i,a] of f.args.entries())for(const m of inTerm(a)){
        const args=f.args.slice();args[i]=m.term;
        yield {formula:{...f,args},label:m.label};
      }
    }else if(f.op==='='){
      for(const side of ['left','right'])for(const m of inTerm(f[side]))
        yield {formula:{...f,[side]:m.term},label:m.label};
    }else if(f.op==='∀'){
      for(const m of inFormula(f.body))yield {...m,formula:{...f,body:m.formula}};
    }else{
      for(const side of ['left','right'])for(const m of inFormula(f[side]))
        yield {...m,formula:{...f,[side]:m.formula}};
    }
  }
  const result=[],seen=new Set();
  for(const m of inFormula(formula)){
    if(same(formula,m.formula))continue;
    const text=print(m.formula);
    if(text.length<=1200&&!seen.has(text)){
      seen.add(text);result.push(m);
    }
  }
  return result;
}

export function rewriteChoices(formula,equality){
  if(!formula||equality?.op!=='=')return [];
  return moves(formula,t=>{
    const {left,right}=equality,out=[];
    if(sameTerm(t,left))out.push({term:right,label:print(equality)});
    if(sameTerm(t,right))out.push({term:left,label:print(equality)+' (reverse)'});
    return out;
  });
}

export function definitionChoices(formula,lang){
  return lang.theory==='peano'&&formula?moves(formula,definitions):[];
}

export const isReflexive=f=>f?.op==='='&&sameTerm(f.left,f.right);

export function validDefinition(a,b,lang){
  return definitionChoices(a,lang).some(m=>same(m.formula,b))||
    definitionChoices(b,lang).some(m=>same(m.formula,a));
}
export const validRewrite=(a,b,equality)=>rewriteChoices(a,equality).some(m=>same(m.formula,b));
