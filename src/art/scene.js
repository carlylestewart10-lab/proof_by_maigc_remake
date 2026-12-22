import {order} from '../content/passage.js';
import {occlusionLayer,obscures,opacityAt,bubbleY} from './occlusion.js';
import {sameLevel,ladderPoint} from '../game/platforms.js';
import {objective} from '../game/journey.js';
import {activeTarget} from '../game/tasks.js';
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

// Point towards an off-screen objective from the inset viewport border.
function edgeArrow(g,x,y,w,h) {
  const dx=x-w/2,dy=y-h/2;
  const distance=Math.min((w/2-9)/Math.abs(dx),(h/2-9)/Math.abs(dy));
  if(!Number.isFinite(distance)||distance<=0)return;
  g.save();
  g.translate(Math.round(w/2+dx*distance),Math.round(h/2+dy*distance));
  g.rotate(Math.atan2(dy,dx));
  g.beginPath();
  g.moveTo(6,0);g.lineTo(-4,-5);g.lineTo(-4,-2);
  g.lineTo(-7,-2);g.lineTo(-7,2);g.lineTo(-4,2);
  g.lineTo(-4,5);g.closePath();
  g.fillStyle='#ffd77b';g.fill();
  g.strokeStyle='#221b22';g.lineWidth=1.5;g.lineJoin='miter';g.stroke();
  g.restore();
}
const matchesTarget=(o,targets)=>targets?.includes(o.id)||targets?.includes(o.name);
const markerY=(Y,art)=>Y-Math.max(37,art.image.height+5);
const intersects=(x,y,width,height,w,h)=>x+width>0&&x<w&&y+height>0&&y<h;

const level=o=>o.id==='bridge'?1:o.deck?2:0;
const byHeight=(a,b)=>level(a)-level(b)||a.y-b.y;
const present=(o,s)=>!o.hidden&&!s.removed.has(o.uid)&&(o.id!=='slice'||s.passage===order.seal);
function layers(objects,player) {
  return [...objects,player].sort(byHeight);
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
    const hero=visible.find(e=>e.o.id==='player');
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
          if(faded&&(type.choppable||type.gatherable)&&opacityAt(Math.hypot(p.x*tile-left-hero.X,p.y*tile-top-bubbleY(hero)))<.5){plant??=o;continue;}
          return {object:o};
        }
        // Keep looking for a resident behind the roof. A bare roof ignores clicks.
        blocked=true;
      }
    }
    return plant?{object:plant}:{blocked};
  }

  function draw(s,t,focus,shot) {
    const screen=shot?.screen||canvas,g=screen.getContext('2d'),w=screen.width,h=screen.height;
    const player=shot?.cast.player||s.player;
    deck=s.deck;
    left=Math.max(0,Math.min(ground.width-w,Math.round(player.x*tile-w/2)));
    top=Math.max(0,Math.min(ground.height-h,Math.round((style.interior&&h>=260?ground.height/2:player.y*tile-Math.min(29,h*.1))-h/2)));
    if(shot){
      // Keep the pixel grid stable and carry the subpixel pan into the final crop.
      const x=shot.camera.x*tile-w/2,y=shot.camera.y*tile-h/2;
      left=Math.floor(x);top=Math.floor(y);
      shot.offsetX=x-left;shot.offsetY=y-top;
      g.fillStyle='#000';g.fillRect(0,0,w,h);
    }
    g.imageSmoothingEnabled=false;
    g.drawImage(ground,left,top,w,h,0,0,w,h);
    water(g,left,top,w,h,t);
    for(const layer of air)if(!layer.front)layer.paint(g,left,top,w,h,t);

    const world=s.bay?.hunter?[...map.objects,s.bay.hunter]:map.objects;
    const posed=shot?world.map(o=>{
      const pose=shot.cast[o.uid]||shot.cast[o.id];
      return pose?{...o,...pose}:o;
    }):world;
    const objects=posed.filter(o=>present(o,s) && o.x*tile>left-120 && o.x*tile<left+w+115 && o.y*tile>top-55 && o.y*tile<top+h+270);
    visible=layers(objects,{...player,id:'player',deck:s.deck||s.climb}).map(o=>{
      const art=library(o,s,t);
      const [X,Y]=project(o.x,o.y);
      const shake=o.id==='coffin'&&s.passage===order.funeral&&t%4<.8;
      return {o,art,X:shake?X+Math.round(2*Math.sin(t*43)):X,Y:Y-(o.lift||0)};
    });
    if(style.lights)for(const entry of visible)emit(g,entry,t,'ground');
    g.globalAlpha=style.shadow??1;
    for(const {o,art,X,Y} of visible){
      if(!o.deck&&!o.lift){
        if(!art.shadow)art.shadow=castShadow(art);
        g.drawImage(art.shadow,X-(art.image.width>>1),Y-1);
      }
    }
    g.globalAlpha=1;
    const hero=visible.find(({o})=>o.id==='player'),pass=beginOcclusion(g,hero);
    let foreground=false;
    for(const entry of visible) {
      const {o,art,X,Y}=entry,{image}=art;
      entry.faded=foreground&&obscures(hero,entry);
      const target=pass.target(entry.faded);
      emit(target,entry,t,'back');
      if(o.id==='player' && map.water(o.x,o.y))g.drawImage(boat,X-19,Y-15);
      pass.sprite(image,X-(image.width>>1),Y-image.height,entry.faded);
      if(o.id==='player')foreground=true;
      emit(target,entry,t,'front');
    }
    pass.finish();
    dusk(g,w,h);
    for(const layer of air)if(layer.front)layer.paint(g,left,top,w,h,t);
    if(shot)return project;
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
    const arrows=[];
    if(targets?.length)for(const o of world){
      if(!matchesTarget(o,targets)||!present(o,s))continue;
      const entry=visible.find(e=>e.o===o);
      if(entry){
        const {art,X,Y}=entry,{image}=art;
        const y=markerY(Y,art);
        marker(g,X,y,activeTarget(s,o));
        if(intersects(X-(image.width>>1),Y-image.height,image.width,image.height,w,h)||
           intersects(X-5,y-5,11,11,w,h))continue;
      }
      const [x,y]=project(o.x,o.y);
      arrows.push([x,y-(o.lift||0)-18]);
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
    for(const [x,y] of arrows)edgeArrow(g,x,y,w,h);
  }
  function overview(target,s) {
    target.width=ground.width;
    target.height=ground.height;
    const g=target.getContext('2d');
    g.drawImage(ground,0,0);
    for(const o of [...map.objects].sort(byHeight)){
      if(!present(o,s))continue;
      const {image}=library(o,s,0);
      g.drawImage(image,Math.round(o.x*tile)-(image.width>>1),Math.round(o.y*tile)-image.height);
    }
    const {targets}=objective(s);
    for(const o of map.objects){
      if(matchesTarget(o,targets)&&present(o,s))marker(g,Math.round(o.x*tile),markerY(Math.round(o.y*tile),library(o,s,0)),activeTarget(s,o));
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
