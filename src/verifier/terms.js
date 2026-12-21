// Named objects and numerals are strings; bound occurrences are indices.
// Compound terms are immutable trees.
export const term=(fn,...args)=>({fn,args});
export const compound=t=>t!==null&&typeof t==='object';
export const numeral=t=>typeof t==='string'&&/^(0|[1-9][0-9]*)$/.test(t);
export function sameTerm(a,b){
  if(!compound(a)||!compound(b))return a===b;
  return a.fn===b.fn&&a.args.length===b.args.length&&a.args.every((t,i)=>sameTerm(t,b.args[i]));
}
export function mapTerm(t,leaf){
  return compound(t)?term(t.fn,...t.args.map(a=>mapTerm(a,leaf))):leaf(t);
}
export function printTerm(t,b=[]){
  if(!compound(t))return typeof t==='number'?b[t]:t;
  if(t.fn==='+'||t.fn==='·'){
    const child=a=>compound(a)&&['+','·'].includes(a.fn)?'('+printTerm(a,b)+')':printTerm(a,b);
    return child(t.args[0])+' '+t.fn+' '+child(t.args[1]);
  }
  return t.fn+'('+t.args.map(a=>printTerm(a,b)).join(', ')+')';
}
