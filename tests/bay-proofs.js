const act=(type,...refs)=>({type,refs}), given=index=>({type:'given',index});
const G=given(0),H=given(1),M=act('match'),I=act('intro');
const cases=n=>act('cases',n),mp=(...refs)=>act('mp',...refs),pair=(...refs)=>act('pair',...refs);
const L={type:'choose',side:0},R={type:'choose',side:1},E={type:'explode',goal:true};
export const solutions=[
  [G,{type:'either',refs:[1],side:0,text:'Q'},M],
  [R,G,M],
  [G,cases(1),M,M],
  [G,cases(1),H,mp(2,3),M,given(2),mp(2,3),M],
  [G,cases(1),R,M,L,M],
  [G,H,mp(1,2),M],
  [I,G,mp(1,2),M],
  [I,H,act('apply',2),G,mp(1,3),M],
  [I,G,mp(1,2),H,mp(3,4),M],
  [E,G,H,mp(1,2),M],
  [G,cases(1),E,H,mp(2,3),M,M],
  [I,cases(1),G,mp(2,3),M,H,mp(2,3),M],
  [G,act('split',1),I,cases(4),mp(2,5),M,mp(3,5),M],
  [I,G,pair(2,1),H,mp(3,4),M],
  [I,G,pair(1,2),H,mp(3,4),M],
  [I,I,G,pair(1,2),mp(3,4),M],
  [I,G,M,I,G,pair(2,1),H,mp(3,4),M],
  [G,H,cases(1),L,I,M,I,pair(3,4),mp(2,5),M,R,I,M,I,pair(4,3),mp(2,5),M]
];
