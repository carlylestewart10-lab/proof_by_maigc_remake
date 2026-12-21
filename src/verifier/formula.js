// Bound arguments count enclosing quantifiers, starting with 0 for the
// nearest. Named objects remain strings, including local arbitrary objects.
export function language(objects=[]){
  if(objects.some(n=>!/^([a-z][a-z0-9_]*)$/.test(n)||n==='forall') ||
     new Set(objects).size!==objects.length)throw Error('Use distinct lower-case object names.');
  return {objects:[...objects],arity:new Map()};
}

export function parse(source,lang=language()){
  if(typeof source!=='string'||source.length>1200)throw Error('Enter a shorter formula.');
  const tokens=source.replaceAll('->','→').replaceAll('&','∧').replace(/\bforall\b/g,'∀')
    .match(/[a-zA-Z][a-zA-Z0-9_]*|[^\s]/gu)||[];
  let i=0;
  function take(t){if(tokens[i]!==t)return false;i++;return true;}
  function need(t){if(!take(t))throw Error('Expected “'+t+'”.');}
  function name(){
    const n=tokens[i++];
    if(!n||!(/^[a-z][a-z0-9_]*$/).test(n))throw Error('Use lower-case letters for objects and variables.');
    return n;
  }
  function unit(bound){
    if(take('(')){const f=imp(bound);need(')');return f;}
    if(take('∀')){
      const variable=name(),context=[variable,...bound];
      return {op:'∀',variable,body:take('.')?imp(context):unit(context)};
    }
    const pred=tokens[i++];
    if(!pred||!/^[A-Z]/.test(pred))throw Error('Start a statement with a capital letter, such as P or P(a).');
    const args=[];
    if(take('(')){
      do{
        const n=name(),index=bound.indexOf(n);
        if(index<0&&!lang.objects.includes(n))throw Error('“'+n+'” is not an available object.');
        args.push(index<0?n:index);
      }while(take(','));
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
    const a=and(b);
    return take('→')?binary('→',a,imp(b)):a;
  }
  const result=imp([]);
  if(i<tokens.length)throw Error('Unexpected “'+tokens[i]+'”. Check your parentheses and connectives.');
  return result;
}

export const binary=(op,left,right)=>({op,left,right});
export function same(a,b){
  if(!a||!b||a.op!==b.op)return false;
  if(a.op==='atom')return a.pred===b.pred&&a.args.length===b.args.length&&a.args.every((v,i)=>v===b.args[i]);
  if(a.op==='∀')return same(a.body,b.body);
  return same(a.left,b.left)&&same(a.right,b.right);
}

export function specialise(all,object){
  if(all.op!=='∀')throw Error('Select a universal statement.');
  function visit(f,depth){
    if(f.op==='atom')return {...f,args:f.args.map(a=>a===depth?object:a)};
    if(f.op==='∀')return {...f,body:visit(f.body,depth+1)};
    return binary(f.op,visit(f.left,depth),visit(f.right,depth));
  }
  return visit(all.body,0);
}

export function print(formula){
  const free=new Set();
  function collect(f){
    if(f.op==='atom')f.args.forEach(a=>free.add(a));
    else if(f.op==='∀')collect(f.body);
    else {collect(f.left);collect(f.right);}
  }
  collect(formula);
  function show(f,b){
    if(f.op==='atom')return f.pred+(f.args.length?'('+f.args.map(a=>typeof a==='number'?b[a]:a).join(', ')+')':'');
    if(f.op==='∀'){
      let v=f.variable,i=0;
      while(free.has(v)||b.includes(v))v=f.variable+(++i);
      const body=show(f.body,[v,...b]);
      return '∀'+v+' '+(['∧','→'].includes(f.body.op)?'('+body+')':body);
    }
    function child(g){
      const text=show(g,b);
      return ['→','∧'].includes(g.op)?'('+text+')':text;
    }
    return child(f.left)+' '+f.op+' '+child(f.right);
  }
  return show(formula,[]);
}
