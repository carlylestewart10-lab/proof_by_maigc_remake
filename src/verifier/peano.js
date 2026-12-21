import {term,compound,numeral} from './terms.js';

// Elementary definitional equations for arithmetic. No induction,
// rearrangement or calculation by an external evaluator is implicit.
export function definitions(t){
  const out=[];
  const add=(value,label)=>out.push({term:value,label});
  if(numeral(t)&&t!=='0'){
    add(term('S',String(BigInt(t)-1n)),'Numeral definition');
  }
  if(!compound(t))return out;
  const [a,b]=t.args;
  if(t.fn==='S'&&numeral(a))add(String(BigInt(a)+1n),'Numeral definition');
  if(t.fn==='+'){
    if(b==='0')add(a,'a + 0 = a');
    if(compound(b)&&b.fn==='S')add(term('S',term('+',a,b.args[0])),'a + S(b) = S(a + b)');
  }
  if(t.fn==='·'){
    if(b==='0')add('0','a · 0 = 0');
    if(compound(b)&&b.fn==='S')add(term('+',term('·',a,b.args[0]),a),'a · S(b) = (a · b) + a');
  }
  return out;
}
