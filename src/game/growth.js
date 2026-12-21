// Rejection sampling with a spatial grid. A place supplies the candidate,
// terrain exclusions and planting callback, retaining control of its RNG.
// The callback returns the object to index (and may draw a random variant).
export function plantSpaced(attempts,candidate,plant){
  const buckets=new Map(),cell=4,plants=[];
  function crowded(x,y,gap){
    for(let j=Math.floor((y-gap)/cell);j<=Math.floor((y+gap)/cell);j++){
      for(let i=Math.floor((x-gap)/cell);i<=Math.floor((x+gap)/cell);i++){
        const local=buckets.get(i+','+j);
        if(local?.some(o=>Math.hypot(o.x-x,o.y-y)<gap))return true;
      }
    }
    return false;
  }
  for(let i=0;i<attempts;i++){
    const point=candidate(i);
    if(!point)continue;
    const {x,y,gap}=point;
    if(crowded(x,y,gap))continue;
    const o=plant(x,y,i),key=Math.floor(x/cell)+','+Math.floor(y/cell);
    if(!buckets.has(key))buckets.set(key,[]);
    buckets.get(key).push(o);
    plants.push(o);
  }
  return {plants,crowded};
}
