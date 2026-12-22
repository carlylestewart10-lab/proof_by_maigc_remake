export function fixture(t){
  const nodes=new Map();
  const el=id=>{
    if(!nodes.has(id))nodes.set(id,node());
    return nodes.get(id);
  };
  function node(){
    return {style:{},children:[],append(...kids){this.children.push(...kids);},
      replaceChildren(){this.children=[];},setAttribute(k,v){this[k]=v;},
      querySelector(q){return q.startsWith('#ed-')?el(q.slice(4)):null;},focus(){},value:"",scrollIntoView(){}};
  }
  globalThis.document={getElementById:el,createElement:node};
  globalThis.window={addEventListener(){}};
  t.after(()=>{delete globalThis.document;delete globalThis.window;});
  return el;
}

