import {sameLevel} from '../game/platforms.js';
import {objective} from '../game/journey.js';
import {types} from '../content/entities.js';
import {paintGround,tile} from './ground.js';
import {waterLight} from './water.js';
import {castShadow,atmosphere,smoke} from './light.js';
import {spriteLibrary,raft} from './sprites.js';

// Gold marks the next stop. A blue diamond marks the active proof.
function marker(g,x,y,active) {
  for(let j=-5;j<=5;j++){
    const w=5-Math.abs(j);
    g.fillStyle='#221b22';
    g.fillRect(x-w,y+j,2*w+1,1);
    if(w<2)continue;
    g.fillStyle=active?'#adebdf':'#ffd77b';
    g.fillRect(x-w+2,y+j,2*w-3,1);
  }
}

const level=o=>o.id==='bridge'?1:o.deck?2:0;
const byHeight=(a,b)=>level(a)-level(b)||a.y-b.y;
function layers(objects,player) {
  return [...objects,player].sort(byHeight);
}

export function renderer(canvas,map) {
  const ground=paintGround(map), water=waterLight(map,tile);
  const library=spriteLibrary(), {light,dusk}=atmosphere(), boat=raft();
  let left=0,top=0,visible=[],deck,under;
  const project=(x,y)=>[Math.round(x*tile)-left,Math.round(y*tile)-top];

  function screenPoint(x,y) {
    return {x:(x*canvas.width/canvas.clientWidth+left)/tile, y:(y*canvas.height/canvas.clientHeight+top)/tile};
  }
  function hit(x,y) {
    const p=screenPoint(x,y);
    let blocked=false;
    for(let i=visible.length-1;i>=0;i--){
      const {o,art,X,Y}=visible[i];
      if(o.id==='player'||o.id==='islander')continue;
      if(deck && !(o.id==='treehouse'&&sameLevel(deck,o)))continue;
      if(o.id==='treehouse'&&deck && (p.y<o.y-4.75 || Math.abs(p.x-o.x)>.8))continue;
      if(o.id==='treehouse' && Math.abs(p.x-o.x)<.65 && p.y>=o.y-4.25 && p.y<=o.y)return {object:o};
      const {image,mask}=art;
      const u=Math.floor(p.x*tile-left-X)+Math.floor(image.width/2);
      const v=Math.floor(p.y*tile-top-Y)+image.height;
      if(u>=0 && u<image.width && v>=0 && v<image.height && mask[(u+v*image.width)*4+3]>50){
        if(!types[o.id].scenery)return {object:o};
        // Keep looking for a resident behind the roof. A bare roof ignores clicks.
        if(!(under && ['banyan','fern'].includes(o.id)))blocked=true;
      }
    }
    return {blocked};
  }

  function draw(s,t,focus) {
    const g=canvas.getContext('2d'), w=canvas.width,h=canvas.height;
    const player=s.player;
    deck=s.deck;
    left=Math.max(0,Math.min(ground.width-w,Math.round(player.x*tile-w/2)));
    top=Math.max(0,Math.min(ground.height-h,Math.round(player.y*tile-h/2-Math.min(29,h*.1))));
    g.imageSmoothingEnabled=false;
    g.drawImage(ground,left,top,w,h,0,0,w,h);
    water(g,left,top,w,h,t);

    const objects=map.objects.filter(o=>!s.removed.has(o.uid) &&
      o.x*tile>left-120 && o.x*tile<left+w+115 && o.y*tile>top-55 && o.y*tile<top+h+270);
    under=!!map.forest?.(player.x,player.y)||!!s.deck;
    visible=layers(objects,{...player,id:'player',deck:s.deck||s.climb}).map(o=>{
      const art=library(o,s,t,under);
      const [X,Y]=project(o.x,o.y);
      if(!o.deck){
        // Keep the crown's shadow on the forest floor even in the cutaway view.
        const shade=under&&o.id==='banyan'?library(o,s,t):art;
        if(!shade.shadow)shade.shadow=castShadow(shade);
        g.drawImage(shade.shadow,X-(shade.image.width>>1),Y-1);
      }
      return {o,art,X,Y};
    });
    for(const {o,art,X,Y} of visible) {
      const {image}=art;
      if(o.id==='gate')light(g,X,Y-81,27,t);
      if(o.id==='fire')light(g,X,Y-5,69,t);
      if(o.id==='player' && map.water(o.x,o.y))g.drawImage(boat,X-19,Y-15);
      const behind=player.y<o.y && (o.y-player.y)*tile<image.height-12 &&
        Math.abs(o.x-player.x)*tile<image.width*.37;
      if(behind && image.height>38 && !s.deck && !s.climb)g.globalAlpha=under&&o.id==='banyan'?.75:.4;
      g.drawImage(image,X-(image.width>>1),Y-image.height);
      g.globalAlpha=1;
      if(o.id==='treehouse'){
        for(const d of [-1,1])light(g,X+d*43,Y-113,24,t+o.x);
      }
      if(o.id==='tent')light(g,X+31,Y-11,32,t);
      if(o.id==='fire'){
        light(g,X,Y-11,28,t);
        smoke(g,X,Y-18,t);
      }
      if(o.id==='lodge')smoke(g,X,Y-55,t+o.x);
    }
    dusk(g,w,h);
    const {targets}=objective(s);
    for(const {o,X,Y} of visible){
      if(targets?.includes(o.id))marker(g,X,Y-37,s.task===o.id);
    }
    const dest=s.route[s.route.length-1];
    if(dest) {
      const [x,y]=project(dest.x,dest.y);
      g.fillStyle='#f9dd9a';g.fillRect(x-3,y-2,2,2);g.fillRect(x+2,y-2,2,2);g.fillRect(x-1,y,3,2);
    }
    if(focus) {
      const [x,y]=project(focus.x,focus.y);
      g.fillStyle='#f2d08f';
      for(const sign of [-1,1]) {
        g.fillRect(x+sign*7-1,y+1,3,1);
        g.fillRect(x+sign*8,y-1,1,2);
      }
    }
  }
  function overview(target,s) {
    target.width=ground.width;
    target.height=ground.height;
    const g=target.getContext('2d');
    g.drawImage(ground,0,0);
    for(const o of [...map.objects].sort(byHeight)){
      if(s.removed.has(o.uid))continue;
      const {image}=library(o,s,0);
      g.drawImage(image,Math.round(o.x*tile)-(image.width>>1),Math.round(o.y*tile)-image.height);
    }
    const {targets}=objective(s);
    for(const o of map.residents){
      if(targets?.includes(o.id))marker(g,Math.round(o.x*tile),Math.round(o.y*tile)-37,s.task===o.id);
    }
    const x=Math.round(s.player.x*tile),y=Math.round(s.player.y*tile);
    for(let i=-18;i<=18;i++){
      const r=18-Math.abs(i);
      g.fillStyle='#221f23';
      g.fillRect(x-r,y+i,r*2+1,1);
      if(r<4)continue;
      g.fillStyle='#ffdb74';
      g.fillRect(x-r+4,y+i,r*2-7,1);
    }
  }
  return {draw,hit,screenPoint,overview};
}
