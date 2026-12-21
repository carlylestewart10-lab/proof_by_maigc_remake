// A signed distance field shared by the painter and collision tests.
// Positive distances lie inside the coast. A path is an open polyline.
import {types} from '../content/entities.js';

function segments(lines) {
  return lines.flatMap(line => line.slice(1).map(([u,v], i) => {
    const [x,y] = line[i];
    const dx = u-x, dy = v-y;
    return {x,y,dx,dy, length2: dx*dx+dy*dy};
  }));
}

function distance(edges, x, y, closed) {
  let inside = false, best = Infinity;
  for (const edge of edges) {
    const {dx,dy,length2} = edge;
    const u = x-edge.x, v = y-edge.y;
    const f = Math.max(0, Math.min(1, (dx*u+dy*v)/length2));
    best = Math.min(best, (u-f*dx)**2 + (v-f*dy)**2);
    if (closed && (v >= 0) !== (v >= dy) && u < dx*v/dy) inside = !inside;
  }
  return (closed && !inside ? -1 : 1)*Math.sqrt(best);
}

export function makeMap(place) {
  const build=mapSteps(place);
  let part;
  do part=build.next();while(!part.done);
  return part.value;
}
export function* mapSteps(place) {
  const {width, height, coast, paths} = place;
  const outline = segments([[...coast, coast[0]]]);
  const roads = segments(paths);
  const scale = 8, cols = width*scale+1;
  const depthField = new Float32Array(cols*(height*scale+1));
  const pathField = new Float32Array(depthField.length);
  for (let i=0; i<depthField.length; i++) {
    if(!(i%8192))yield;
    const u=i%cols/scale,v=Math.floor(i/cols)/scale;
    const x=place.inverted?width-u:u,y=place.inverted?height-v:v;
    const bend = Math.sin(x*1.3+y)*.18 + Math.cos(y*2.2-x*.69)*.16 + Math.sin(x*5+y*3)*.09;
    depthField[i] = distance(outline,x,y,true) + bend;
    pathField[i] = distance(roads,x,y,false) + bend*.43;
  }
  const index = (x,y) => Math.round(y*scale)*cols + Math.round(x*scale);
  const depth = (x,y) => depthField[index(x,y)] ?? -100;
  const clearing=place.clearing;
  const c=clearing&&place.inverted?{...clearing,x:width-clearing.x,y:height-clearing.y}:clearing;
  function path(x,y) {
    const road=pathField[index(x,y)] ?? 100;
    if(!c)return road;
    return Math.min(road,Math.max(0,Math.hypot(x-c.x,y-c.y)-c.radius+1));
  }
  const objects = [], identities=new Map();
  function put(id,x,y,variant=0,end) {
    if (!types[id]) throw Error('Unregistered entity ' + id);
    const base = id+'@'+Math.round(x*100)+','+Math.round(y*100);
    const occurrence=identities.get(base)||0;
    identities.set(base,occurrence+1);
    const uid=occurrence?base+'#'+occurrence:base;
    const o={id,x,y,variant,uid};
    if(end){
      const dx=end[0]-x,dy=end[1]-y;
      const duration=Math.hypot(dx,dy)/(types[id].speed??(types[id].talkative?1.35:.85));
      o.routine={x,y,dx,dy,duration,period:duration+2+x%3};
      o.routine.time=o.routine.period+duration+(y%2);
    }
    objects.push(o);
    return o;
  }
  place.populate({put,objects,depth,path});
  // Static scenery is indexed once; moving residents are queried live.
  const cells=new Map(), cell=8;
  const residents=objects.filter(o=>o.routine);
  const mobile=objects.filter(o=>o.mobile);
  for(const o of objects){
    if(o.routine||o.mobile)continue;
    const key=Math.floor(o.x/cell)+','+Math.floor(o.y/cell);
    if(!cells.has(key))cells.set(key,[]);
    cells.get(key).push(o);
  }
  function near(x,y,r){
    const candidates=[...residents,...mobile];
    for(let j=Math.floor((y-r)/cell);j<=Math.floor((y+r)/cell);j++)
      for(let i=Math.floor((x-r)/cell);i<=Math.floor((x+r)/cell);i++)
        candidates.push(...(cells.get(i+','+j)||[]));
    return candidates.filter(o=>!o.hidden&&Math.abs(x-o.x)<=r && Math.abs(y-o.y)<=r);
  }
  return {...place, objects, monkey:mobile.find(o=>o.id==='monkey'), ceremony:objects.filter(o=>o.ceremony), residents, near, depth, path, water:(x,y)=>depth(x,y)<0};
}
