// Coordinates use world tiles. The third camera value is the shot height in
// source pixels. Equal positions on successive keys hold a pose.
const lerp=(a,b,p)=>a+(b-a)*p;
export const clamp=t=>Math.max(0,Math.min(1,t));
export const smooth=t=>t*t*(3-2*t);
function sample(keys,t,camera){
  const j=keys.findIndex(k=>k[0]>t);
  const a=keys[j<0?keys.length-1:Math.max(0,j-1)],b=j>0?keys[j]:a;
  const f=a===b?0:clamp((t-a[0])/(b[0]-a[0]));
  const p=camera?smooth(f):f;
  const x=lerp(a[1],b[1],p),y=lerp(a[2],b[2],p);
  if(camera)return {x,y,height:lerp(a[3],b[3],p)};
  const dx=b[1]-a[1],dy=b[2]-a[2];
  return {x,y,moving:!!(dx||dy),standing:a[4]!==false,
    face:a[3]||(Math.abs(dx)>Math.abs(dy)?dx<0?'left':'right':dy<0?'up':'down')};
}
export function shotAt(clip,t){
  const cast={};
  for(const [id,keys] of Object.entries(clip.cast||{}))cast[id]=sample(keys,t,false);
  return {camera:sample(clip.camera,t,true),cast,effects:(clip.effects||[])
    .filter(([a,b])=>a<=t&&t<b).map(([a,b,kind,props])=>({kind,props,p:(t-a)/(b-a),age:t-a}))};
}

// Reaching the end and skipping share one commit, even if a cue was skipped.
// Dialogue and proof pages pause the sequence between clips.
export function timeline(clip,paint,sound,finish){
  let elapsed=0,ended=false,cue=0;
  const sounds=clip.sounds||[];
  function skip(){
    if(ended)return;
    ended=true;finish();
  }
  function tick(dt){
    if(ended)return;
    elapsed+=dt;
    if(elapsed>=clip.duration)return skip();
    while(cue<sounds.length&&sounds[cue][0]<=elapsed)sound(sounds[cue++][1]);
    paint(shotAt(clip,elapsed),elapsed);
  }
  return {skip,tick};
}
