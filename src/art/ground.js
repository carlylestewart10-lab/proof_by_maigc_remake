import {caveFloor} from './cave.js';
import {surface} from './pixels.js';
import {rng,noise} from '../random.js';

export const tile = 16;
const rock = ['#495352','#555e59','#777465','#91806a','#a48e71'];
const turf = ['#273f3d','#354e42','#405941','#506441','#626e43','#777747','#8a8050'];
const earth = ['#635138','#806643','#90734f','#a18258','#b09365','#b59a6a'];
const sea = ['#172e3f','#193749','#1e4051','#234955','#28525b','#306065','#497477','#6d8b86'];
const band = (palette,a) => palette[Math.max(0,Math.min(palette.length-1,Math.floor(a)))];
const base = noise(81), texture = noise(287);

function colour(map,x,y,r) {
  const u=x/tile,v=y/tile,palette=map.environment?.ground;
  const wide=base(x/101,y/87),grain=texture(x/7,y/6);
  const fleck=grain*.44 + texture(x/19,y/16)*.7 + (r()-.5)*.25;
  const d=map.depth(u,v) + grain*.062;
  const rim=map.cliff?.(u,v);
  if(rim<=0)return escarpment(x,y,rim,grain,palette?.cliff);
  if(d<0) {
    const light=texture(x/43,y/25)*.42+wide*.6;
    return band(palette?.sea||sea,7.4 - 3*Math.log(1-d*1.7)+light);
  }
  if (d<.21) return '#373e40';
  if (d<.98+fleck*.18) return band(palette?.rock||rock,1.25+d*3+fleck);
  const road=map.path(u,v)+fleck*.22;
  const open=Math.max(0,1-Math.hypot(u-map.spawn.x,v-map.spawn.y)/12);
  const tone=3.1+wide*1.55+fleck+base(x/32,y/24)*.86+open*1.35;
  if(road<.97 || d<1.46+fleck*.3) {
    return band(palette?.earth||earth, tone-Math.max(0,(road-.27)*2.85) + (road>2?road*3-4:0));
  }
  return band(palette?.turf||turf,tone);
}

function* undergrowth(g,map,w,h,r) {
  const colours=map.environment?.ground;
  function b(x,y,a,l,c) {
    g.fillStyle=c;
    g.fillRect(Math.round(x),Math.round(y),a,l);
  }
  for(let i=0;i<w*h/28;i++) {
    if(!(i%4096))yield;
    const x=Math.floor(r()*w),y=Math.floor(r()*h);
    const d=map.depth(x/tile,y/tile),a=map.path(x/tile,y/tile);
    if(map.cliff?.(x/tile,y/tile)<=0 || d<-.26) continue;
    if(d<1.2 || a<.74) {
      if(r()<(d<1.2 ? .35 : .09)) {
        const n=d<1.1?2+Math.floor(5*r()):1+Math.floor(3*r());
        b(x,y,n+1,2,'#1a242762');
        b(x,y-1,n,2,d<1.1?'#737067':'#70563f88');
        b(x+1,y-1,n-1,1,'#e6c89088');
      }
      continue;
    }
    const high=texture(x/23,y/21)>.08;
    b(x,y,2,1,r()<.5?'#1a292952':'#d3c78146');
    if(!high && r()>.15) continue;
    const col = base(x/46,y/42)>.24?(colours?.leaf||'#b3a759'):(colours?.grass||'#8a9856');
    for(let j=-1;j<=1;j++){
      const k=1+Math.floor(r()*(high?5:3));
      b(x+2*j,y-k,1,k+1,'#21342c80');
      b(x+j*2+j,y-k-1,1,2,col);
    }
    if(r()<.053) {
      for(let j=0;j<3;j++){
        const u=x+r()*14,v=y+r()*10;
        b(u,v-3,1,4,'#27342f');
        b(u,v-4,2,2,colours?.flower||(j===1?'#d3b570':'#c5b895'));
      }
    }
  }
}

function furrows(g,{x,y,width,height},r) {
  const left=(x-width/2)*tile, top=(y-height/2)*tile;
  for(let j=0; j<height*tile; j++){
    for(let i=0; i<width*tile; i+=2) {
      if(i<r()*4 || width*tile-i<r()*4 || j<r()*3 || height*tile-j<r()*3)continue;
      const ridge=Math.sin(.35*j+.65*Math.sin(i/20));
      g.fillStyle=band(['#423632','#534039','#624936','#72553d','#846342'],2+ridge*1.4+r()*.75);
      g.fillRect(Math.round(left+i),Math.round(top+j),2,1);
    }
  }
}

export function* groundSteps(map) {
  if(map.environment?.interior)return caveFloor(map,tile);
  const w=map.width*tile,h=map.height*tile;
  const g=surface(w,h),r=rng(1290);
  const image=g.createImageData(w,h);
  for(let y=0;y<h;y++) for(let x=0;x<w;x++) {
    if(!x&&!(y%6))yield;
    const rgb=parseInt(colour(map,x,y,r).slice(1),16);
    const p=(y*w+x)*4;
    image.data[p]=rgb>>16;
    image.data[p+1]=rgb>>8&255;
    image.data[p+2]=rgb&255;
    image.data[p+3]=255;
  }
  g.putImageData(image,0,0);
  yield* undergrowth(g,map,w,h,r);
  if(map.garden) furrows(g,map.garden,r);
  return g.canvas;
}

// Stratified rock, broken ledges, moss and dark fissures at the inland rim.
function escarpment(x,y,d,grain,palette){
  const seam=texture(x/22,y/48),crack=texture(x/6,y/32);
  const ledge=(-d*16+seam*9+grain*2)%35;
  const tone=ledge<4?6:ledge<8?4:ledge>31?0:3;
  if(!palette&&(d< -6 && seam>.18 || ledge<5 && grain>.21))
    return band(['#203937','#315044','#566743','#7e854b'],1.7+grain*2);
  return band(palette||['#202630','#32343b','#45454a','#59544f','#726857','#918065','#ad996e'],
    tone+seam*1.7+grain*.8+(crack<-.58?-2:0));
}
