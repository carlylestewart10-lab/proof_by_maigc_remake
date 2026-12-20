// Decks use screen-aligned coordinates and their own collision plane.
export function onDeck(home,x,y){
  return Math.abs(x-home.x)<=3.6 && y>=home.y-6.25 && y<=home.y-4.25;
}

export function climb(s,home){
  if(s.climb)return;
  s.route=[];s.target=null;
  const x=home.x,y=home.y;
  const foot={x,y:y+.5},top={x,y:y-4.5};
  s.climb={home,steps:s.deck?[top,foot]:[foot,top]};
}

export function climbStep(s,dt){
  const {home,steps}=s.climb,p=s.player;
  const dx=steps[0].x-p.x,dy=steps[0].y-p.y;
  const f=Math.min(1,dt*4/Math.hypot(dx,dy));
  p.x+=dx*f;p.y+=dy*f;p.moving=true;p.face=dy>0?'down':'up';
  if(f===1)steps.shift();
  if(!steps.length){
    s.deck=s.deck?null:home;
    s.climb=null;p.moving=false;p.face='down';
    return s.deck?'On the landing. Press E or tap the ladder to descend.':'Back on the ground.';
  }
}
