import {rng} from '../../random.js';

const garden={x:19,y:29,width:6,height:3.6};
export const greyhaven={
  id:'greyhaven',destination:'crescent',name:'Greyhaven',width:66,height:50,spawn:{x:30,y:24.6},garden,
  clearing:{x:30,y:22,radius:5.6},
  itemNotes:{
    seaChart:'Georg marked the way to the neighbouring island. The Falla-sea lies far beyond it.',
    wood:'Chop a tree with Bram’s axe.',
    fibre:'Gather reeds along the shore or pull tough stems from brambles.',
    rope:'Nell twisted the fibres into a rope strong enough to bind four lengths of timber.',
    barleySack:'A sack of clean barley for Otto’s biscuits.',
    milk:'Fresh from Buttercup. Take it to Otto with Mara’s barley.',
    biscuits:'A tin of Otto’s barley biscuits. It should last the whole crossing.',
    grain:'Loose grain for hens and cows. Ask Mara for baking barley.',
    raft:'Pack biscuits and a sea map, then learn to sail from Edric.',
  },
  coast:[
    [6,22],[9,17],[11,11],[16,8],[21,8.2],[24,6],[30,7],[33,5.7],
    [39,7],[41,10],[48,11],[54,15],[51,19],[53,24],[49,28],[47,29],
    [45,34],[39,35],[34,39],[31,38],[26,41],[19,40],[15,37],[12,31],[8,29]
  ],
  paths:[
    [[9,21],[18,22],[30,22],[40,22],[49,24],[52,24]],
    [[19,22],[23,25],[23,30],[20,37]],
    [[30,22],[29,16],[26,13],[20,12],[15,15]],
    [[30,22],[30,28],[29,33],[33,38]],
    [[30,22],[34,26],[38,29],[44,32]]
  ],
  populate
};

function populate({put,objects,depth,path}) {
  const random=rng(1922);
  const scatter=(id,coords)=>coords.forEach(([x,y],i)=>put(id,x,y,i%6));
  put('fire',30,22);
  put('well',36.7,20.2);
  scatter('tent',[[22.2,20],[32.6,16],[38.7,26.3],[25,30.4]]);
  scatter('lodge',[[26.5,16.9],[39,17],[21.7,26],[34.5,30.7]]);
  // Each resident walks between two activity spots, pausing at either end.
  put('elder',31.8,21,0,[33.6,19.8]);
  put('woodcutter',23.7,21.8,0,[19.2,20.6]);
  put('farmer',21,27.6,0,[16.8,29.9]);
  put('fisher',43,24,0,[47.8,26]);
  put('herder',14.8,23,0,[16.1,25.7]);
  put('cook',28.1,22.2,0,[26,25.7]);
  put('weaver',36.2,21,0,[32.5,23.4]);
  put('cow',13,25,0,[10.4,23]);
  put('cow',16.6,24,1,[18,25.8]);
  put('hen',23,27,0,[25.6,24.7]);
  put('hen',31,26,1,[33,25]);
  put('hen',18,26.5,2,[20,26.9]);
  put('hen',27.7,19.3,3,[25.8,21]);
  for(const [x,y,n] of [[15.8,27.2,4],[16,31.2,6],[11,26.8,4],[37,28,3]]){
    for(let i=0;i<n;i++){
      const rail=put('fence',x+i,y+.09*Math.sin(i*2+x),i);
      if(x===15.8 && (i===1 || i===2))rail.repair='farmer';
      if(x===11 && i===2)rail.repair='herder';
    }
  }
  for(let j=0;j<3;j++)for(let i=0;i<6;i++)
    put('barley',garden.x-2.36+i*.94+random()*.15,garden.y-1+j*1.11+random()*.24,i+j*6);
  scatter('rock',[[43,20],[48,21],[37.8,33],[27,34],[20,18],[19,17],[13,33],[10,27],[37,13]]);
  scatter('bush',[[20.4,17.3],[23.8,17.9],[18.9,18.2],[26,13.8],[16.4,16.4],[27,31.4]]);
  scatter('reeds',[[49.7,25.9],[48.9,26.8],[45,31],[44.6,31.6],[34,38],[33.5,37.6],[21,38.8],[22,39]]);
  // One continuous woodland. Keep the grassland and routes clear.
  for(let i=0;i<900;i++){
    const x=10+random()*24,y=6+random()*14;
    if(((x-20)/11.6)**2+((y-11)/7.8)**2>1 || depth(x,y)<1 || path(x,y)<1.35)continue;
    if(objects.some(o=>Math.hypot(x-o.x,y-o.y)<1.72))continue;
    put(['pine','pine','oak','birch'][Math.floor(random()*4)],x,y,Math.floor(random()*10));
  }
}
