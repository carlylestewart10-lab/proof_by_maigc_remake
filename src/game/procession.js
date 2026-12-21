import {order} from '../content/passage.js';

// Arrival and departure share the same lanes. The minister and physician
// stand either side of the coffin so the approach from the south stays open.
const mourners=[
  ['Reader',97,-1,-2.3],['Physician',98,2.4,-.8],['Gravedigger',99,-4.5,-2.5],
  ['Aunt Ida',100,-3.1,2.6],['Pallbearer',101,-1.6,3.6],['Florist',102,1.7,3.6],
  ['Old friend',103,3.1,2.6],['Neighbour',104,4.3,1.1],['Mourner',105,-4.5,1.1],
  ['Oswald',106,-2.35,-.3]
];
export function funeral(put){
  for(const [name,variant,x,y] of mourners){
    const o=put('islander',76+x,65+y,variant,[76+x,66+y]);
    Object.assign(o,{name,funeral:true,hidden:true});
  }
  for(const [x,y] of [[-3,-1.3],[3,-2.6],[-2,1.4],[2,1.4],[-6,0],[5,-1],[7,0],[9,1],[11,0],[13,-1],[15,-2],[17,-2],[19,-2]])
    put('lilies',76+x,65+y);
}
export function stageActors(map,s,dt=0){
  if(!s.bay)return;
  if(s.fallTime!=null&&s.fallTime<2)s.fallTime+=dt;
  const attending=s.passage===order.funeral;
  const near=Math.hypot(s.player.x-76,s.player.y-65)<18;
  if(attending&&near)s.procession=Math.min(1,(s.procession||0)+dt/5);
  if(!attending&&s.procession)s.procession=Math.max(0,s.procession-dt/4);
  for(const o of map.residents){
    if(!o.funeral)continue;
    const {x,y}=o.routine;
    if(o.name==='Oswald'){o.hidden=!(s.passage>order.funeral);continue;}
    const f=s.procession||0;
    o.hidden=!attending&&!f;
    const left=x<76;
    o.x=x+(left?-1:1)*(1-f)*(7+Math.abs(y-65));
    o.y=y+(1-f)*(y<65?-2:2);
    o.moving=f>0&&f<1;
    o.face=o.moving?(left===attending?'right':'left'):y>66?'up':'down';
  }
  for(const o of map.ceremony||[])o.hidden=s.passage==null||s.passage===order.invitation;
}
