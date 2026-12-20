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
// A ladder is a narrow vertical connector, not an interaction target.
export function nearLadder(map,s){
  return map.near(s.player.x,s.player.y,6).find(o=>o.id==='treehouse' && (!s.deck||sameLevel(s.deck,o)) &&
    Math.abs(s.player.x-o.x)<=.55 && Math.abs(s.player.y-ladderPoint(o,s.deck).y)<=.5);
}
export function onLadder(home,x,y){
  return Math.abs(x-home.x)<.01 && y>=ladderPoint(home,true).y && y<=ladderPoint(home,false).y;
}

// The same vertical movement keys control entry, progress and reversal.
// Returning true consumes movement while the player is on a ladder.
export function moveOnLadder(map,s,dy,dt,canStand){
  const p=s.player;
  if(!s.climb){
    if(s.deck?dy<=0:dy>=0)return false;
    const home=nearLadder(map,s);
    if(!home)return false;
    const entry=ladderPoint(home,s.deck);
    if(!canStand(map,s,entry.x,entry.y))return false;
    s.route=[];s.target=null;
    s.climb=home;s.deck=null;
    Object.assign(p,entry);
  }
  p.moving=!!dy;
  if(!dy)return true;
  const home=s.climb,top=ladderPoint(home,true).y,foot=ladderPoint(home,false).y;
  const y=Math.max(top,Math.min(foot,p.y+dy*4*dt));
  p.face=dy<0?'up':'down';
  if(y===top||y===foot){
    const deck=y===top?home:null;
    if(!canStand(map,{...s,deck},p.x,y)){p.moving=false;return true;}
    s.deck=deck;
    s.climb=null;
  }
  p.y=y;
  return true;
}
