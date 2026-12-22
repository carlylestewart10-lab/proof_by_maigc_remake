import {worldSpeech} from './bubbles.js';
import {surface} from './pixels.js';
import {smooth,clamp} from '../game/timeline.js';

const ink='#211621',gold='#ffcf72',paper='#ffe3a6';
const mix=(a,b,p)=>a+(b-a)*p;
function box(g,x,y,w,h,c){
  g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));
}
function glow(g,x,y,r,c){
  const light=g.createRadialGradient(x,y,0,x,y,r);
  light.addColorStop(0,c);light.addColorStop(1,'transparent');
  g.save();g.globalCompositeOperation='lighter';g.fillStyle=light;g.fillRect(x-r,y-r,r*2,r*2);g.restore();
}
function book(g,x,y,scale=1,turn=0){
  g.save();g.translate(Math.round(x),Math.round(y));g.rotate(turn);g.scale(scale,scale);
  box(g,-7,-8,14,17,ink);box(g,-6,5,12,3,paper);box(g,-6,-7,12,13,'#873932');
  box(g,-5,-7,1,14,'#c48746');box(g,-4,-6,9,1,gold);box(g,-4,4,9,1,gold);
  box(g,-2,-3,5,5,'#54222b');box(g,0,-3,1,5,gold);box(g,-2,-1,5,1,gold);
  box(g,-6,1,2,3,'#402426');g.restore();
}
function particles(g,x,y,p,fire){
  for(let i=0;i<55;i++){
    const k=(p*2+i*.618)%1,d=Math.sin(i*17);
    g.globalAlpha=(1-k)*Math.min(1,6*p,6*(1-p));
    if(fire){
      box(g,x+d*(5+16*k)+4*Math.sin(i+13*k),y-6-62*k,1+i%3,1+i%4,[gold,'#ed6532',paper][i%3]);
    }else{
      const top=i%3===0;
      box(g,x+d*(top?33:15+k*22),y+(top?72*(k*k-1):-10*k),2+i%3,2+i%2,top?'#827761':'#cfae80');
    }
  }
  g.globalAlpha=1;
}
// Paint the close-up directly on the display canvas. Page marks and type
// stay sharp through the zoom, independent of the world pixel grid.
function reveal(g,w,h,p,name){
  const a=smooth(clamp(p*4)),scale=h/102*(.24+.76*a);
  g.save();
  g.fillStyle='rgba(12,8,17,'+(.84*a)+')';
  g.fillRect(-w/2,-h/2,w,h);
  g.scale(scale,scale);
  box(g,-56,-40,112,81,ink);box(g,-54,-38,108,77,'#77342c');
  box(g,-50,-35,100,70,'#bc7849');box(g,-48,-33,96,66,'#702c2b');
  for(let d of [-1,1]){
    for(let i=0;i<5;i++)box(g,d<0?-46+i:1,-32+i,46-i,64-2*i,['#9b734f','#c19762','#e9c389','#ebcf96','#f7dfab'][i]);
    for(let j=0;j<7;j++)box(g,d*23+Math.sin(4*j)*15,20+Math.cos(j)*4,1+j%3,2,'#d3b583');
  }
  box(g,-1,-32,2,64,'#9b724c');box(g,-50,6,6,11,'#432326');
  // Leave a real gap in the writing for the formula.
  g.strokeStyle='#a6774c';g.lineWidth=.52;g.lineCap='round';
  g.beginPath();
  for(const [y,end] of [[-22,-9],[-19,-6],[-16,-12],[-13,-18],[12,-8],[15,-10],[18,-6],[21,-17]]){
    g.moveTo(-37,y);g.lineTo(end,y);
  }
  g.stroke();
  g.fillStyle='#57311e';g.textAlign='center';
  g.font='bold 14px "Cambria Math","DejaVu Serif",Georgia,serif';
  g.fillText('¬P',-22,5);
  g.globalAlpha=clamp((p-.25)*5);
  g.font='italic bold 9px Georgia,serif';
  g.fillText(name,22,2,35);
  g.beginPath();g.moveTo(7,6);g.lineTo(37,6);g.stroke();
  g.restore();
}
export function cinema(canvas,scene,map,state,clip){
  // One padded world buffer per clip. Only the crop changes during a zoom.
  const w=canvas.width,h=canvas.height,aspect=Math.max(1.6,Math.min(2.3,w/h));
  const widest=Math.max(...clip.camera.map(key=>key[3]));
  const height=2*Math.ceil(widest/2)+4,width=2*Math.ceil(widest*aspect/2)+4;
  const destH=Math.min(h*.9,w/aspect),destW=destH*aspect;
  const g=canvas.getContext('2d'),frame=surface(width,height).canvas;
  const anchors=new Map(map.objects.map(o=>[o.id,o]));
  return (shot,time)=>{
    for(const {kind,props,age} of shot.effects){
      if(kind==='handOff')shot.cast.player.emptyHanded=true;
      if(kind==='door')shot.cast[props.anchor]={aperture:Math.round(16*smooth(clamp((age-props.start)/(props.end-props.start))))};
      if(kind==='lid')shot.cast[props.anchor]={open:true};
    }
    shot.screen=frame;
    const project=scene.draw(shot.cast.player?.emptyHanded?{...state,inventory:{...state.inventory,book:0}}:state,time,null,shot),c=frame.getContext('2d');
    let cry;
    for(const {kind,props={},p,age} of shot.effects){
      const o=shot.cast[props.anchor]?.x!=null?shot.cast[props.anchor]:anchors.get(props.anchor);
      const [x,y]=o?project(o.x,o.y):[width/2,height/2];
      c.save();
      switch(kind){
        case 'arc':{
          const a=project(...props.from),b=project(...props.to);
          book(c,mix(a[0],b[0],p),mix(a[1],b[1],p)-4*props.rise*p*(1-p),1,p*props.turn*6.28);break;
        }
        case 'pages':
          box(c,x-10,y-16,20,11,'#783532');box(c,x-9,y-15,18,8,paper);
          box(c,x,y-15,1,8,'#845439');box(c,x+Math.cos(p*14)*7,y-16,2,8,'#fffae1');break;
        case 'runes':
          for(let i=0;i<8;i++)if(age>i*.17){
            const u=x+(i%2?25:-25),v=y-19-14*Math.floor(i/2);
            glow(c,u,v,13,'#32caa998');box(c,u-1,v-3,3,7,'#beffe6');box(c,u-3,v-1,7,3,'#76ffde');
          }
          break;
        case 'dust':particles(c,x,y,p,false);break;
        case 'blaze':{
          const k=Math.min(1,age*8)*(1-p)**2;
          glow(c,x,y-17,128*k+24,'#ff8726ce');
          for(let i=-9;i<=9;i++){
            const a=k*(34+10*Math.sin(time*31+i*3)-2*Math.abs(i));
            box(c,x+i,y-8-a,2,a,i%3?gold:'#fff4ac');
          }
          particles(c,x,y,p,true);break;
        }
        case 'cry':{
          cry={x:x+9+Math.round(Math.sin(age*55)*(1-p)),y:y-52.5,
            width:38,height:21,font:14,text:props.text,tail:true};
          break;
        }
        case 'bundle':case 'unwrap':{
          const v=y-14;
          book(c,x,v);
          const r=kind==='bundle'?0:p*15;
          for(const d of [-1,1])box(c,x+(d===1?0:-10)+d*r,v-9,10,18,'#ab855c');
          box(c,x-10,v,20,2,'#ebbf7b');break;
        }
      }
      c.restore();
    }
    g.imageSmoothingEnabled=false;
    box(g,0,0,w,h,'#08070c');
    const cropH=shot.camera.height,cropW=cropH*aspect;
    const cropX=(width-cropW)/2+shot.offsetX,cropY=(height-cropH)/2+shot.offsetY;
    const scale=destH/cropH;
    g.drawImage(frame,cropX,cropY,cropW,cropH,(w-destW)/2,(h-destH)/2,destW,destH);
    worldSpeech(canvas,cry&&{...cry,x:(cry.x-cropX)*scale+(w-destW)/2,y:(cry.y-cropY)*scale+(h-destH)/2,
      width:cry.width*scale,height:cry.height*scale,font:cry.font*scale});
    g.save();g.translate(w/2,h/2);
    for(const {kind,p,props} of shot.effects){
      if(kind==='cover')reveal(g,destW,destH,p,props.name);
      if(kind==='fade'){
        g.globalAlpha=smooth(p);g.fillStyle='#000';
        g.fillRect(-destW/2,-destH/2,destW,destH);
      }
    }
    g.restore();
  };
}
