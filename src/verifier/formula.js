import {term,numeral,sameTerm,mapTerm,printTerm} from './terms.js';

// Bound arguments count enclosing quantifiers, starting with 0 for the
// nearest. Named objects remain strings, including local arbitrary objects.
export function language(objects=[],theory='logic'){
  if(objects.some(n=>!/^([a-z][a-z0-9_]*)$/.test(n)||n==='forall')||
     new Set(objects).size!==objects.length)throw Error('Use distinct lower-case object names.');
  if(!['logic','peano'].includes(theory))throw Error('Unknown theory.');
  return {objects:[...objects],arity:new Map(),theory};
}

export const instances=lang=>lang.theory==='peano'?[...lang.objects,'0','1','2']:lang.objects;

export function parse(source,lang=language()){
  if(typeof source!=='string'||source.length>1200)throw Error('Enter a shorter formula.');
  const tokens=source.replaceAll('|','∨').replace(/[!~]/g,'¬').replace(/\bfalse\b/g,'⊥').replaceAll('->','→').replaceAll('&','∧').replaceAll('*','·').replace(/\bforall\b/g,'∀')
    .match(/[a-zA-Z][a-zA-Z0-9_]*|[0-9]+|[^\s]/gu)||[];
  const arithmetic=lang.theory==='peano';
  let i=0;
  function take(t){if(tokens[i]!==t)return false;i++;return true;}
  function need(t){if(!take(t))throw Error('Expected “'+t+'”.');}
  function name(){
    const n=tokens[i++];
    if(!n||!(/^[a-z][a-z0-9_]*$/).test(n))throw Error('Use lower-case letters for objects and variables.');
    return n;
  }
  function primary(bound){
    if(take('(')){const t=object(bound);need(')');return t;}
    if(arithmetic&&take('S')){
      need('(');const t=object(bound);need(')');return term('S',t);
    }
    if(arithmetic&&numeral(tokens[i]))return tokens[i++];
    const n=name(),index=bound.indexOf(n);
    if(index<0&&!lang.objects.includes(n))throw Error('“'+n+'” is not an available object.');
    return index<0?n:index;
  }
  function product(b){
    let t=primary(b);
    while(arithmetic&&take('·'))t=term('·',t,primary(b));
    return t;
  }
  function object(b){
    let t=product(b);
    while(arithmetic&&take('+'))t=term('+',t,product(b));
    return t;
  }
  function unit(bound){
    if(take('⊥'))return {op:'atom',pred:'⊥',args:[]};
    if(take('¬'))return binary('→',unit(bound),{op:'atom',pred:'⊥',args:[]});
    if(take('∀')){
      const variable=name(),context=[variable,...bound];
      return {op:'∀',variable,body:take('.')?imp(context):unit(context)};
    }
    // Parentheses may enclose a term or a formula. Try only the term
    // grammar first, which never changes the predicate signature.
    const begin=i,first=tokens[i];
    if(first==='('||/^[a-z0-9]/.test(first||'')||(arithmetic&&first==='S')){
      let left;
      try{left=object(bound);}catch(e){if(first!=='(')throw e;}
      if(left!==undefined&&take('='))return binary('=',left,object(bound));
      if(first!=='(')throw Error('Expected “=” after the term.');
      i=begin;
    }
    if(take('(')){const f=imp(bound);need(')');return f;}
    const pred=tokens[i++];
    if(!pred||!/^[A-Z]/.test(pred))throw Error('Start a statement with a predicate or an equality.');
    const args=[];
    if(take('(')){
      do{args.push(object(bound));}while(take(','));
      need(')');
    }
    if(lang.arity.has(pred)&&lang.arity.get(pred)!==args.length)
      throw Error(pred+' takes '+lang.arity.get(pred)+' arguments in this proof.');
    lang.arity.set(pred,args.length);
    return {op:'atom',pred,args};
  }
  function and(b){
    let f=unit(b);
    while(take('∧'))f=binary('∧',f,unit(b));
    return f;
  }
  function imp(b){
    let a=and(b);
    while(take('∨'))a=binary('∨',a,and(b));
    return take('→')?binary('→',a,imp(b)):a;
  }
  const result=imp([]);
  if(i<tokens.length)throw Error('Unexpected “'+tokens[i]+'”. Check your parentheses and connectives.');
  return result;
}

export const binary=(op,left,right)=>({op,left,right});
export function same(a,b){
  if(!a||!b||a.op!==b.op)return false;
  if(a.op==='atom')return a.pred===b.pred&&a.args.length===b.args.length&&a.args.every((v,i)=>sameTerm(v,b.args[i]));
  if(a.op==='=')return sameTerm(a.left,b.left)&&sameTerm(a.right,b.right);
  if(a.op==='∀')return same(a.body,b.body);
  return same(a.left,b.left)&&same(a.right,b.right);
}

export function specialise(all,object){
  if(all.op!=='∀')throw Error('Select a universal statement.');
  const substitute=(t,d)=>mapTerm(t,a=>a===d?object:typeof a==='number'&&a>d?a-1:a);
  function visit(f,depth){
    if(f.op==='atom')return {...f,args:f.args.map(a=>substitute(a,depth))};
    if(f.op==='=')return binary('=',substitute(f.left,depth),substitute(f.right,depth));
    if(f.op==='∀')return {...f,body:visit(f.body,depth+1)};
    return binary(f.op,visit(f.left,depth),visit(f.right,depth));
  }
  return visit(all.body,0);
}

export function print(formula,expanded=false){
  const free=new Set();
  const collectTerm=t=>mapTerm(t,a=>{if(typeof a==='string')free.add(a);return a;});
  function collect(f){
    if(f.op==='atom')f.args.forEach(collectTerm);
    else if(f.op==='='){collectTerm(f.left);collectTerm(f.right);}
    else if(f.op==='∀')collect(f.body);
    else {collect(f.left);collect(f.right);}
  }
  collect(formula);
  function show(f,b){
    if(f.op==='atom')return f.pred+(f.args.length?'('+f.args.map(a=>printTerm(a,b)).join(', ')+')':'');
    if(f.op==='=')return printTerm(f.left,b)+' = '+printTerm(f.right,b);
    if(f.op==='∀'){
      let v=f.variable,i=0;
      while(free.has(v)||b.includes(v))v=f.variable+(++i);
      const body=show(f.body,[v,...b]);
      return '∀'+v+' '+(['∧','∨','→'].includes(f.body.op)?'('+body+')':body);
    }
    function child(g){
      const text=show(g,b);
      return ['→','∧','∨'].includes(g.op)&&(expanded===true||!negative(g))?'('+text+')':text;
    }
    if(expanded!==true&&negative(f))return '¬'+child(f.left);
    return child(f.left)+' '+f.op+' '+child(f.right);
  }
  return show(formula,[]);
}

export const absurd=f=>f?.op==='atom'&&f.pred==='⊥';
export const negative=f=>f?.op==='→'&&absurd(f.right);
