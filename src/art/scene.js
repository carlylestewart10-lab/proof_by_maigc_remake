import {order} from '../content/passage.js';
import {occlusionLayer,obscures} from './occlusion.js';
import {sameLevel,ladderPoint} from '../game/platforms.js';
import {objective} from '../game/journey.js';
import {taskSpeaker} from '../game/tasks.js';
import {types} from '../content/entities.js';
import {groundSteps,tile} from './ground.js';
import {waterLight} from './water.js';
import {airLayer} from './air.js';
import {castShadow,atmosphere} from './light.js';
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
// The same paint order also drives pointer hit testing. Scenery can never
// intercept a villager, story object or the traveller carrying the delegates.
function layer(o){
  const type=types[o.id];
  if(o.id==='player')return 5;
  if(o.funeral||o.name==='Beatrice'||o.name==='Agnes'||o.id==='healer')return 4;
  if(type.group==='characters')return 2;
  if(!type.scenery&&!type.choppable&&!type.gatherable)return 3;
  return o.id==='bridge'?1:0;
}
const clearView=(a,b)=>layer(a)-layer(b)||byHeight(a,b);
function layers(objects,player,exploring) {
  return [...objects,player].sort(exploring?clearView:byHeight);
}

export function renderer(canvas,map) {
  const build=sceneSteps(canvas,map);
  let part;
  do part=build.next();while(!part.done);
  return part.value;
}
export function* sceneSteps(canvas,map) {
  const ground=yield* groundSteps(map);
  const water=waterLight(map,tile);
  const style=map.environment||{};
  const air=(style.air||[]).map(layer=>({front:layer.front,paint:airLayer(ground.width,ground.height,layer)}));
  const library=spriteLibrary(), {emit,dusk}=atmosphere(style), boat=raft(), beginOcclusion=occlusionLayer();
  let left=0,top=0,visible=[],deck;
  const project=(x,y)=>[Math.round(x*tile)-left,Math.round(y*tile)-top];

  function screenPoint(x,y) {
    return {x:(x*canvas.width/canvas.clientWidth+left)/tile, y:(y*canvas.height/canvas.clientHeight+top)/tile};
  }
  function hit(x,y) {
    const p=screenPoint(x,y);
    let blocked=false,plant;
    for(let i=visible.length-1;i>=0;i--){
      const {o,art,X,Y,faded}=visible[i];
      if(o.id==='player')continue;
      if(deck && !sameLevel(deck,o.deck) && !(o.id==='treehouse'&&sameLevel(deck,o)))continue;
      if(o.id==='treehouse'&&deck && (p.y<o.y-4.75 || Math.abs(p.x-o.x)>.8))continue;
      if(o.id==='treehouse' && Math.abs(p.x-o.x)<.65 && p.y>=o.y-4.25 && p.y<=o.y)return {point:ladderPoint(o,deck)};
      const {image,mask}=art;
      const u=Math.floor(p.x*tile-left-X)+Math.floor(image.width/2);
      const v=Math.floor(p.y*tile-top-Y)+image.height;
      if(u>=0 && u<image.width && v>=0 && v<image.height && mask[(u+v*image.width)*4+3]>50){
        const type=types[o.id];
        if(!type.scenery){
          // A faint canopy should not steal clicks from the visible person
          // behind it. It remains harvestable when no other target is hit.
          if(faded&&(type.choppable||type.gatherable)){plant??=o;continue;}
          return {object:o};
        }
        // Keep looking for a resident behind the roof. A bare roof ignores clicks.
        blocked=true;
      }
    }
    return plant?{object:plant}:{blocked};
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
    for(const layer of air)if(!layer.front)layer.paint(g,left,top,w,h,t);

    const world=s.bay?.hunter?[...map.objects,s.bay.hunter]:map.objects;
    const objects=world.filter(o=>!o.hidden&&!s.removed.has(o.uid) &&
      o.x*tile>left-120 && o.x*tile<left+w+115 && o.y*tile>top-55 && o.y*tile<top+h+270);
    visible=layers(objects,{...player,id:'player',deck:s.deck||s.climb},map.exploring).map(o=>{
      const art=library(o,s,t);
      const [X,Y]=project(o.x,o.y);
      const shake=o.id==='coffin'&&s.passage===order.funeral&&t%4<.8;
      return {o,art,X:shake?X+Math.round(2*Math.sin(t*43)):X,Y};
    });
    if(style.lights)for(const entry of visible)emit(g,entry,t,'ground');
    g.globalAlpha=style.shadow??1;
    for(const {o,art,X,Y} of visible){
      if(!o.deck){
        if(!art.shadow)art.shadow=castShadow(art);
        g.drawImage(art.shadow,X-(art.image.width>>1),Y-1);
      }
    }
    g.globalAlpha=1;
    const hero=visible.find(({o})=>o.id==='player'),pass=beginOcclusion(g);
    let foreground=false;
    for(const entry of visible) {
      const {o,art,X,Y}=entry,{image}=art;
      entry.faded=foreground&&obscures(hero,entry);
      emit(g,entry,t,'back');
      if(o.id==='player' && map.water(o.x,o.y))g.drawImage(boat,X-19,Y-15);
      pass.sprite(image,X-(image.width>>1),Y-image.height,entry.faded);
      if(o.id==='player')foreground=true;
      emit(g,entry,t,'front');
    }
    pass.finish();
    dusk(g,w,h);
    for(const layer of air)if(layer.front)layer.paint(g,left,top,w,h,t);
    if(s.bay?.poisoned){
      const [x,y]=project(player.x,player.y);
      for(let i=0;i<3;i++){
        const phase=(t*.7+i/3)%1,u=Math.round(x+Math.sin(t*2+i*2)*7),v=Math.round(y-35-phase*12);
        g.fillStyle='#253c31';g.fillRect(u-2,v-2,5,5);
        g.fillStyle='#a9d29a';g.fillRect(u-1,v-2,3,1);g.fillRect(u-2,v-1,1,3);g.fillRect(u+2,v-1,1,3);g.fillRect(u-1,v+2,3,1);
      }
      if(s.biteFlash>0){
        g.fillStyle='#f0a26d';g.fillRect(x-8,y-5,3,2);g.fillRect(x+6,y-8,2,3);g.fillRect(x-4,y+1,2,2);
      }
    }
    const {targets}=objective(s);
    for(const {o,art,X,Y} of visible){
      if((targets?.includes(o.id)||targets?.includes(o.name)))marker(g,X,Y-Math.max(37,art.image.height+5),taskSpeaker(s.task)===o.id);
    }
    if(s.passage===order.funeral&&t%7<3.5){
      const c=visible.find(e=>e.o.id==='coffin');
      if(c&&Math.hypot(c.o.x-player.x,c.o.y-player.y)<11){
        const x=Math.max(91,Math.min(w-91,c.X)),y=Math.max(24,c.Y-86);
        g.save();g.fillStyle='#301e25';g.fillRect(x-90,y-15,180,30);
        g.fillStyle='#fff0be';g.fillRect(x-88,y-13,176,26);
        g.fillStyle='#372124';g.font='bold 10px monospace';g.textAlign='center';
        g.fillText('Would somebody PLEASE',x,y-2);g.fillText('explain what’s going on?',x,y+9);
        g.restore();
      }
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
    for(const o of [...map.objects].sort(map.exploring?clearView:byHeight)){
      if(o.hidden||s.removed.has(o.uid))continue;
      const {image}=library(o,s,0);
      g.drawImage(image,Math.round(o.x*tile)-(image.width>>1),Math.round(o.y*tile)-image.height);
    }
    const {targets}=objective(s);
    for(const o of map.objects){
      if((targets?.includes(o.id)||targets?.includes(o.name)))marker(g,Math.round(o.x*tile),Math.round(o.y*tile)-Math.max(37,library(o,s,0).image.height+5),taskSpeaker(s.task)===o.id);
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
  function viewport(){return {left:left/tile,right:(left+canvas.width)/tile,top:top/tile,bottom:(top+canvas.height)/tile};}
  return {draw,hit,screenPoint,overview,viewport};
}
