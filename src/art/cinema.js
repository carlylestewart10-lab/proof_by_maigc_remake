import {surface,sprite} from './pixels.js';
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
function label(g,text,x,y,size,c,max=250){
  g.fillStyle=c;g.font='bold '+size+'px monospace';g.textAlign='center';g.fillText(text,Math.round(x),Math.round(y),max);
}
function book(g,x,y,scale=1,turn=0){
  g.save();g.translate(Math.round(x),Math.round(y));g.rotate(turn);g.scale(scale,scale);
  box(g,-7,-8,14,17,ink);box(g,-6,5,12,3,paper);box(g,-6,-7,12,13,'#873932');
  box(g,-5,-7,1,14,'#c48746');box(g,-4,-6,9,1,gold);box(g,-4,4,9,1,gold);
  box(g,-2,-3,5,5,'#54222b');box(g,0,-3,1,5,gold);box(g,-2,-1,5,1,gold);
  box(g,-6,1,2,3,'#402426');g.restore();
}
function lensArt(edge=false){
  return sprite(90,96,({oval,box,line,dot})=>{
    if(edge){
      oval(0,-85,8,8,'#92542b');oval(0,-45,38,38,'#92542b');
      return;
    }
    for(const [r,c] of [[8,ink],[6,'#b86a35'],[4,gold],[3,ink]])oval(0,-85,r,r,c);
    for(const [r,c] of [[38,ink],[36,'#a3572c'],[34,'#ffda80'],[32,'#b27636'],[29,ink],[27,'#4784b1'],[25,'#83c7ee'],[21,'#a9def8'],[16,'#c6eeff']])
      oval(0,-45,r,r,c);
    for(let i=0;i<32;i++){
      const a=i*Math.PI/16,x=Math.cos(a),y=Math.sin(a);
      line(x*31,-45+y*31,x*34,-45+y*34,i%4?'#81522c':'#fff7a4',2);
      if(i%4===0)oval(x*33,-45+y*33,2,2,'#fff4bd');
    }
    line(-21,-52,-13,-63,'#b9fff1',2);line(-12,-64,-5,-66,'#8fcbbe');
    line(23,-60,10,-50,'#79b5dc');line(10,-50,15,-49,'#79b5dc');line(15,-49,6,-42,'#79b5dc');
    line(11,-50,8,-55,'#79b5dc');box(-16,-58,2,2,'#fffadc');dot(10,-31,'#fff5bb');
  });
}
function turnLens(c,face,edge,k,p){
  // Project the two faces and the thickness of the brass rim about a vertical axis.
  const angle=2*Math.PI*smooth(clamp((p-.08)/.7));
  const front=Math.cos(angle),side=Math.sin(angle),scale=.14+.86*k;
  c.save();c.scale(scale,scale);
  const thickness=4*Math.abs(side),width=Math.max(1,90*Math.abs(front));
  for(let dx=-Math.ceil(thickness);dx<=Math.ceil(thickness);dx++)
    c.drawImage(edge,dx-width/2,-51,width,96);
  c.translate(side*(front<0?-4:4),0);
  c.scale(front,1);c.drawImage(face,-45,-51);
  if(front<0)c.scale(-1,1);
  label(c,front<0?'¬':'→ ⊥',0,5,13,'#244464');
  c.restore();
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
function reveal(g,w,h,p,name){
  const a=smooth(clamp(p*4)),x=w/2,y=h/2;
  box(g,0,0,w,h,'rgba(12,8,17,'+(.84*a)+')');
  g.translate(x,y);g.scale(.24+.76*a,.24+.76*a);
  box(g,-56,-40,112,81,ink);box(g,-54,-38,108,77,'#77342c');
  box(g,-50,-35,100,70,'#bc7849');box(g,-48,-33,96,66,'#702c2b');
  for(let d of [-1,1]){
    for(let i=0;i<5;i++)box(g,d<0?-46+i:1,-32+i,46-i,64-2*i,['#9b734f','#c19762','#e9c389','#ebcf96','#f7dfab'][i]);
    for(let j=0;j<7;j++)box(g,d*23+Math.sin(4*j)*15,20+Math.cos(j)*4,1+j%3,2,'#d3b583');
  }
  box(g,-1,-32,2,64,'#9b724c');box(g,-50,6,6,11,'#432326');
  for(let j=0;j<10;j++)box(g,-39,-22+j*4,17+9*Math.sin(j*4),1,'#ac825b');
  box(g,-36,-4,26,14,'#f7dfab');label(g,'¬P',-23,6,11,'#754833');
  g.globalAlpha=clamp((p-.25)*5);label(g,name,22,2,10,'#593029',36);
  box(g,7,6,30,1,'#b28a5b');
}
export function cinema(canvas,scene,map,state,clip){
  // One padded world buffer per clip. Only the crop changes during a zoom.
  const w=canvas.width,h=canvas.height,aspect=Math.max(1.6,Math.min(2.3,w/h));
  const widest=Math.max(...clip.camera.map(key=>key[3]));
  const height=2*Math.ceil(widest/2)+4,width=2*Math.ceil(widest*aspect/2)+4;
  const destH=Math.min(h*.9,w/aspect),destW=destH*aspect;
  const g=canvas.getContext('2d'),frame=surface(width,height).canvas,lens=clip.effects.some(e=>e[2]==='artifact')?[lensArt(),lensArt(true)]:null;
  const anchors=new Map(map.objects.map(o=>[o.id,o]));
  return (shot,time)=>{
    for(const {kind,props,age} of shot.effects){
      if(kind==='handOff')shot.cast.player.emptyHanded=true;
      if(kind==='door')shot.cast[props.anchor]={aperture:Math.round(16*smooth(clamp((age-props.start)/(props.end-props.start))))};
      if(kind==='lid')shot.cast[props.anchor]={open:true};
    }
    shot.screen=frame;
    const project=scene.draw(shot.cast.player?.emptyHanded?{...state,inventory:{...state.inventory,book:0}}:state,time,null,shot),c=frame.getContext('2d');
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
          const u=x-8+Math.round(Math.sin(age*55)*(1-p)),v=y-61;
          box(c,u-2,v-2,38,21,ink);box(c,u,v,34,17,paper);
          for(let j=0;j<5;j++)box(c,u+15+j,v+17+j,6-j,1,paper);
          label(c,props.text,u+17,v+13,14,'#772c24');break;
        }
        case 'artifact':{
          const k=smooth(clamp(p*4))*smooth(clamp((1-p)*5)),u=mix(x,width/2,k),v=mix(y-15,height/2-9,k);
          box(c,0,0,width,height,'rgba(164,216,244,'+(.97*k)+')');
          glow(c,u,v,75*k+12,'#b2e3ff94');
          c.translate(Math.round(u),Math.round(v));
          turnLens(c,...lens,k,p);
          c.globalAlpha=smooth(clamp((k-.8)*5));
          label(c,props.title,0,60,11,'#233e5b');
          break;
        }
        case 'bundle':case 'unwrap':{
          const v=y-14;
          book(c,x,v);
          const r=kind==='bundle'?0:p*15;
          for(const d of [-1,1])box(c,x+(d===1?0:-10)+d*r,v-9,10,18,'#ab855c');
          box(c,x-10,v,20,2,'#ebbf7b');break;
        }
        case 'cover':reveal(c,width,height,p,props.name);break;
        case 'fade':c.globalAlpha=smooth(p);box(c,0,0,width,height,'#000');break;
      }
      c.restore();
    }
    g.imageSmoothingEnabled=false;
    box(g,0,0,w,h,'#08070c');
    const cropH=shot.camera.height,cropW=cropH*aspect;
    g.drawImage(frame,(width-cropW)/2+shot.offsetX,(height-cropH)/2+shot.offsetY,
      cropW,cropH,(w-destW)/2,(h-destH)/2,destW,destH);
  };
}
