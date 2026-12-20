import {rng,noise} from '../../random.js';

const crag=noise(462);
function cliff(x,y){
  const edge=62-Math.abs(x-62);
  return Math.min(edge-5,y-9-.014*(x-62)**2)+2*crag(x/5,y/6)+.65*crag(x*1.4,y);
}
const homes=[[60,24],[43,24],[77,27],[31,35],[90,30],[20,43],[104,44],[14,58],[113,58]];
const lane=[[12,70],[16,61],[22,46],[32,36],[44,29],[60,26],[76,28],[91,36],[103,48],[110,61],[113,70]];

export const crescent={
  id:'crescent',exploring:true,name:'Crescent Bay',width:124,height:84,spawn:{x:62,y:41},cliff,
  coast:[[-4,-4],[128,-4],[128,80],[116,77],[111,73],[104,65],[100,61],[97,54],
    [90,51],[84,46],[78,47],[72,44],[64,45],[59,44],[52,46],[44,45],[36,49],
    [32,54],[27,55],[23,63],[16,69],[10,77],[-4,80]],
  paths:[lane,[[62,44],[62,38],[59,33],[60,26]],[[45,29],[47,36],[57,39],[62,38],[72,36],[76,28]],
    [[22,46],[28,46],[39,38],[47,36]],[[72,36],[86,40],[96,45],[103,48]]],
  populate({put,objects,depth,path}){
    const r=rng(484);
    let resident=0;
    for(const [i,[x,y]] of homes.entries()){
      const home=put('treehouse',x,y,i);
      put('islander',x-3,y-5.8,resident++,[x+3,y-4.8]).deck=home;
    }
    function patrol(x,y,u,v){
      if(depth(x,y)>1 && depth(u,v)>1 && cliff(x,y)>1 && cliff(u,v)>1)
        put('islander',x,y,resident++,[u,v]);
    }
    for(const [i,[x,y]] of lane.slice(1).entries()){
      const [u,v]=lane[i];
      for(let j=0;j<2;j++)patrol(x+j*.7,y+j,u+j*.7,v+j);
    }
    for(const [x,y,u,v] of [[47,36,56,39],[62,37,60,28],[72,36,65,38],[79,39,86,40],[29,46,36,41]])
      patrol(x,y,u,v);
    put('mooring',65,44.8);
    for(let i=0;i<2400;i++){
      const x=4+r()*116,y=11+r()*65;
      if(cliff(x,y)<.5||depth(x,y)<1.7||path(x,y)<2.4)continue;
      if(homes.some(([a,b])=>Math.abs(x-a)<6 && y>b-9 && y<b+7))continue;
      if(objects.some(o=>Math.hypot(o.x-x,o.y-y)<2.45))continue;
      const field=depth(x,y)<10 || (Math.abs(x-62)<22 && y>30);
      if(field && r()<.87)continue;
      put(field?'fern':'banyan',x,y,Math.floor(r()*9));
    }
    // Pick the nearest canopy to each lookout along the village trails.
    const trees=objects.filter(o=>o.id==='banyan');
    for(const [x,y] of [[13,44],[32,25],[53,23],[67,30],[83,29],[110,49]]){
      const distance=o=>Math.hypot(o.x-x,o.y-y);
      const tree=trees.reduce((a,b)=>distance(a)<distance(b)?a:b);
      tree.monkey=true;
    }
    for(const o of objects){
      if(o.id==='islander')o.routine.time+=o.variant*1.71;
    }
  }
};
