import {types} from '../content/entities.js';
import {width,height} from '../content/island.js';
import {surface,sprite} from './pixels.js';
import {paintGround,tile} from './ground.js';
import {hen,wizard,keeper,icon} from './actors.js';
import {cottage,tower,props} from './buildings.js';
import {tree,bush,stone,reeds} from './nature.js';

function actor(o,frame) {
  if(types[o.id].choppable)return tree(o.id,o.variant);
  switch(o.id){
    case 'mage':return wizard(o.face,frame,o.lit);
    case 'hen':return hen(frame);
    case 'keeper':return keeper();
    case 'cottage':return cottage(o.variant);
    case 'mill':case 'tower':return tower(o.id==='mill');
    case 'berryBush':case 'bush':return bush(o.variant,o.id==='berryBush');
    case 'reeds':return reeds(o.variant);
    case 'boulder':case 'pebble':return stone(o.variant,o.id==='pebble');
    default:return props(o.id,frame);
  }
}

function shadow(a,b) {
  return sprite(a*2+4,b*2+4,({oval})=>{
    oval(0,-b-2,a,b,'#10242730');
    oval(-1,-b-2,a*.77,b*.7,'#16372f36');
    oval(-2,-b-2,a*.48,b*.48,'#0d292734');
  });
}

function drawRaft(g,x,y,t) {
  for(let i=-2;i<=2;i++) {
    g.fillStyle='#512f2c';g.fillRect(x+i*6-3,y-9,6,16);
    g.fillStyle='#c9833c';g.fillRect(x+i*6-2,y-8,5,13);
    g.fillStyle='#f7bd5d';g.fillRect(x+i*6-2,y-8,1,12);
  }
  for(const d of [-1,1]){
    g.fillStyle='#774c30';g.fillRect(x-15,y+d*4-1,30,2);
    g.fillStyle='#ffe396';g.fillRect(x-15,y+d*4-1,30,1);
    g.fillStyle='#affcff';g.fillRect(x+16*d-3,y+Math.round(5*Math.sin(t*4)),5,1);
  }
}
const sine=Math.sin;
export function renderer(canvas,map) {
  const ground=paintGround(map);
  let g;
  const cache=new Map();
  const cached=(k,fn)=>{
    if(!cache.has(k))cache.set(k,fn());
    return cache.get(k);
  };
  const glow=(x,y,r,color='#fff6a773')=>{
    const img=cached('glow'+r+color,()=>{
      const layer=surface(r*2,r*2);
      const fill=layer.createRadialGradient(r,r,0,r,r,r);
      fill.addColorStop(0,color);fill.addColorStop(1,color.slice(0,7)+'00');
      layer.fillStyle=fill;layer.fillRect(0,0,r*2,r*2);return layer.canvas;
    });
    g.drawImage(img,x-r,y-r);
  };
  let left=0,top=0,visible=[];
  const project=(x,y)=>[Math.round(x*tile)-left, Math.round(y*tile)-top];
  function screenPoint(x,y) {
    return {x:(x*canvas.width/canvas.clientWidth+left)/tile,y:(y*canvas.height/canvas.clientHeight+top)/tile};
  }
  function hit(x,y) {
    const p=screenPoint(x,y);
    for(let i=visible.length-1;i>=0;i--){
      const {o,img,X,Y}=visible[i];
      if(o.id==='mage')continue;
      const u=Math.floor(p.x*tile-left-X)+Math.floor(img.width/2);
      const v=Math.floor(p.y*tile-top-Y)+img.height;
      if(u>=0&&u<img.width&&v>=0&&v<img.height) {
        const alpha=cached(img,()=>img.getContext('2d').getImageData(0,0,img.width,img.height).data);
        if(alpha[(u+v*img.width)*4+3]>50)return o;
      }
    }
  }
  function draw(s,t,focus) {
    g=canvas.getContext('2d');
    const player=s.player;
    const W=canvas.width,H=canvas.height;
    left=Math.max(0,Math.min(width*tile-W,Math.round(player.x*tile-W/2)));
    top=Math.max(0,Math.min(height*tile-H,Math.round(player.y*tile-H/2-10)));
    g.imageSmoothingEnabled=false;
    g.drawImage(ground,left,top,W,H,0,0,W,H);
    // Reflections stay fixed to world coordinates when the camera moves.
    for(let y=Math.floor(top/11)*11;y<top+H+12;y+=11)
      for(let x=Math.floor(left/19)*19;x<left+W+20;x+=19){
        const k=x*317+y*83;
        const u=x+Math.round(sine(k)*8+sine(t+k)*2),v=y+Math.round(4*sine(k*8));
        if(!map.water(u/tile,v/tile))continue;
        const pulse=sine(t*1.8+k);
        g.fillStyle=pulse>.93?'#e1ffff':'#acfcff70';
        if(pulse>.06)g.fillRect(u-left,v-top,2+Math.round(pulse*5),1);
        if(pulse>.992)g.fillRect(u-left+3,v-top-2,1,5);
        if(pulse>.7)g.fillRect(u-left+5,v-top+2,3,1);
      }
    const list=map.near(player.x,player.y,Math.max(W,H)/32+9)
      .filter(o=>!s.removed.has(o.uid)&&o.x*tile>left-66&&o.x*tile<left+W+66&&o.y*tile>top-20&&o.y*tile<top+H+132);
    list.push({...player,id:'mage',lit:s.beacons===3});
    list.sort((a,b)=>a.y-b.y);
    visible=list.map(o=>{
      const [X,Y]=project(o.x,o.y);
      const id=o.id;
      const frame=id==='mage'?(player.moving?Math.floor(t*10)%4:0):id==='hen'?Math.floor(t*2+o.x)%4:Number(s.changed.has(o.uid));
      const key=[id,o.variant,frame,o.face,o.lit].join(':');
      const img=cached(key,()=>actor(o,frame));
      const size=id==='cottage'?51:id==='tower'||id==='mill'?31:types[id].choppable?23:
        id==='fence'?9:id==='hen'||id==='lamp'||id==='sign'?6:id==='mage'?10:id==='boulder'||id==='beacon'?14:11;
      const b=Math.ceil(size*.37);
      const sha=cached('shadow'+size,()=>shadow(size,b));
      g.drawImage(sha,X-size-2+Math.round(size*.19),Y-b-4);
      return {o,img,X,Y};
    });
    for(const {o,img,X,Y} of visible) {
      const id=o.id;
      if(id==='mage'&&map.water(o.x,o.y))drawRaft(g,X,Y,t);
      const leftEdge=X-Math.floor(img.width/2);
      const behind=player.y<o.y && (o.y-player.y)*tile<img.height-18 && Math.abs(o.x-player.x)*tile<img.width*.34;
      const bob=id==='mage'&&!player.moving?Math.round(sine(2.8*t)*.65):0;
      if(behind&&img.height>50)g.globalAlpha=.5;
      if(id==='mage'&&player.face==='left'){
        g.save();g.translate(X*2,0);g.scale(-1,1);g.drawImage(img,leftEdge,Y-img.height+bob);g.restore();
      } else g.drawImage(img,leftEdge,Y-img.height+bob);
      g.globalAlpha=1;
      if(id==='mage')glow(X+(player.face==='left'?-9:9),Y-17+bob,8,'#60fff34d');
      if(id==='lamp'&&!s.changed.has(o.uid))glow(X,Y-26,20,'#ffd45081');
      if(id==='beacon'){
        const active=s.changed.has(o.uid);
        glow(X,Y-(active?51:46),24,active?'#3bffee9c':'#ffd65069');
        if(active)for(let j=0;j<7;j++) {
          g.fillStyle='#e4ffff';g.fillRect(X+Math.round(11*sine(j*13+t)),Y-26-Math.floor((t*18+7*j)%38),1,2);
        }
      }
      if(id==='cottage'){
        glow(X+13,Y-16,13,'#ffbd4d80');
        for(let k=0;k<7;k++) {
          const age=(t*.41+k/7)%1;
          const x=X+28+Math.round(age*12+2*sine(3*t+age*6)), y=Y-86-Math.round(36*age);
          g.globalAlpha=.7*(1-age);
          g.fillStyle='#fff6cb';g.fillRect(x-2,y,4+Math.floor(age*6),3+Math.floor(age*4));g.globalAlpha=1;
        }
      }
      if(id==='chest'&&!s.changed.has(o.uid)&&sine(t*3+X*.1)>.6){
        g.fillStyle='#fff9c1';g.fillRect(X+4,Y-20,5,1);g.fillRect(X+6,Y-22,1,5);
      }
    }
    // Petals and small moths.
    for(let k=0;k<Math.floor(W*H/5400);k++){
      const x=Math.round((k*113 + t*5+6*sine(t+k*2))%W);
      const y=Math.round((k*67 + t*2+4*sine(t*1.6+k))%H);
      g.fillStyle=k%4===0?'#fffeb4':'#ffffdb9c';g.fillRect(x,y,1+(sine(t*9+k)>.2?1:0),1);
    }
    if(s.route.length) {
      const end=s.route.at(-1),[x,y]=project(end.x,end.y);
      g.fillStyle='#fff8ba';g.fillRect(x-3,y-2,2,2);g.fillRect(x+2,y-2,2,2);g.fillRect(x-1,y,3,2);
    }
    if(focus) {
      const [x,y]=project(focus.x,focus.y);
      const v=types[focus.id].choppable?63:focus.id==='cottage'?90:focus.id==='beacon'?61:focus.id==='sign'?35:28;
      const b=y-v+Math.round(1.5*sine(t*4));
      for(let k=0;k<4;k++){
        g.fillStyle='#412c2e';g.fillRect(x-4+k,b+k,9-2*k,2);
        g.fillStyle='#fff2a1';g.fillRect(x-3+k,b+k,7-2*k,1);
      }
    }
    for(const p of s.effects){
      const [x,y]=project(p.x,p.y);
      const age=p.age;
      g.fillStyle=p.color;
      if(age<.58)for(let i=0;i<13;i++){
        const a=i*4.13, radius=(i+14)*age*1.8;
        const u=x+Math.round(Math.cos(a)*radius),v=y+Math.round(sine(a)*radius-age*22);
        g.fillRect(u,v,age<.24?2:1,2);
      }
      if(age<.35)glow(x,y,22,'#ffe27d7a');
    }
  }
  return {draw,hit,screenPoint,ground};
}

export function itemImage(id) {
  return (id==='pumpkin'?sprite(18,16,({stamp})=>stamp(props('pumpkin'),0,0)):icon(id)).toDataURL();
}
