// Deck networks contain the landing rectangles and the strips joining them.
export function onDeck(home,x,y){
  return (home.network || [home]).some(area=>{
    if(!area.span)return Math.abs(x-area.x)<=3.6 && y>=area.y-6.25 && y<=area.y-4.25;
    const [a,b,c,d]=area.span,dx=c-a,dy=d-b;
    const t=Math.max(0,Math.min(1,((x-a)*dx+(y-b)*dy)/(dx*dx+dy*dy)));
    return Math.hypot(x-a-t*dx,y-b-t*dy)<=.76;
  });
}
export const sameLevel=(a,b)=>a===b || (!a&&!b) || !!(a?.network && a.network===b?.network);
export function ladderPoint(home,deck){
  return {x:home.x,y:home.y+(deck?-4.5:.5)};
}
export function climb(s,home){
  if(s.climb)return;
  s.route=[];s.target=null;
  const foot=ladderPoint(home,false),top=ladderPoint(home,true);
  s.climb={home,steps:s.deck?[top,foot]:[foot,top]};
}
export function automaticLadder(map,s,dy){
  const p=s.player;
  const homes=map.objects.filter(o=>o.id==='treehouse' && (!s.deck||sameLevel(s.deck,o)));
  const near=(home,r)=>Math.hypot(p.x-home.x,p.y-ladderPoint(home,s.deck).y)<r;
  if(s.ladderCooldown && !homes.some(h=>h.uid===s.ladderCooldown&&near(h,1.15)))s.ladderCooldown=null;
  if(!p.moving && !dy)return;
  const home=homes.find(h=>h.uid!==s.ladderCooldown && near(h,.62));
  if(home)climb(s,home);
}
export function climbStep(s,dt){
  const {home,steps}=s.climb,p=s.player;
  const dx=steps[0].x-p.x,dy=steps[0].y-p.y;
  const f=Math.min(1,dt*4/Math.hypot(dx,dy));
  p.x+=dx*f;p.y+=dy*f;p.moving=true;p.face=dy>0?'down':'up';
  if(f===1)steps.shift();
  if(!steps.length){
    s.deck=s.deck?null:home;
    s.ladderCooldown=home.uid;
    s.climb=null;p.moving=false;p.face='down';
    return s.deck?'On the landing. Follow bridges or walk down a ladder.':'Back on the ground.';
  }
}
