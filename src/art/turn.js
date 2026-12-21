// Only two still frames are needed. Each is already upright relative to
// local gravity. The view changes sides in darkness halfway through the turn.
export function paintTurn(g,from,to,progress,direction=1,reduced=false){
  const {width:w,height:h}=g.canvas;
  const p=Math.min(1,Math.max(0,progress)),f=p*p*(3-2*p),out=f<.5;
  const angle=(out?f:f-1)*Math.PI*direction;
  g.save();
  g.fillStyle='#0c0b1c';g.fillRect(0,0,w,h);
  g.imageSmoothingEnabled=false;
  g.translate(w/2,h/2);
  if(!reduced){
    g.rotate(angle);
    const zoom=Math.max(1,Math.abs(Math.cos(angle))+Math.max(w/h,h/w)*Math.abs(Math.sin(angle)));
    g.scale(zoom,zoom);
  }
  g.globalAlpha=Math.abs(2*f-1)**.68;
  g.drawImage(out?from:to,-w/2,-h/2,w,h);
  g.restore();
}
