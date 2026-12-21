import {sprite} from './pixels.js';
import {rng} from '../random.js';

const ink='#211e26';
const greens=[
  ['#102c29','#194638','#287052','#479468','#82b66f'],
  ['#122e30','#1b4947','#286a58','#45967a','#8bc29a'],
  ['#1a3025','#2c5136','#3e7747','#65994e','#a6bf70']
];

// Crown silhouettes are built from overlapping, irregular leafy sprays.
// No solid ellipse is placed behind them.
function leaves(p,r,x,y,w,h,tint){
  const {poly,box,line}=p,g=greens[tint%3],clusters=[];
  for(let i=0;i<42;i++){
    const a=r()*Math.PI*2,b=Math.sqrt(r());
    clusters.push([x+Math.cos(a)*b*w*.92,y+Math.sin(a)*b*h*.88,5+r()*7,3+r()*6]);
  }
  clusters.sort((a,b)=>a[1]-b[1]);
  function spray(u,v,a,b,c){
    poly([u-a,v+2,u-a*.86,v-b*.5,u-a*.38,v-b*.72,u-a*.1,v-b,
      u+a*.25,v-b*.8,u+a*.66,v-b*.7,u+a,v-b*.15,u+a*.8,v+b*.45,
      u+a*.3,v+b*.72,u,v+b,u-a*.45,v+b*.62],c);
  }
  for(const [u,v,a,b] of clusters){
    const shade=v>y+h*.26?1:v>y-h*.38?2:3;
    spray(u,v,a+1,b+1,g[0]);
    spray(u,v,a,b,g[shade]);
    // Layer little angular leaves over the larger silhouette, with darker
    // undersides and small sunlit edges rather than a flat fill.
    for(let j=0;j<7;j++){
      const q=u+(r()-.5)*a*1.5,z=v-b*.7+r()*b*1.3,c=Math.min(4,shade+(j%4===0?1:0));
      const n=2+r()*4,m=1+r()*2;
      poly([q-n,z,q-1,z-m,q+n,z-m*.3,q+n-2,z+m,q,z+m+1],g[shade-1]);
      poly([q-n+1,z,q,z-m,q+n,z-m*.3,q+n-2,z+m,q,z+m],g[c]);
      if(j%2===0)box(q-1,z-m,2,1,g[Math.min(4,c+1)]);
    }
  }
  for(let i=0;i<3;i++){
    const u=x+(r()-.5)*w*1.5,n=h+8+r()*34;
    for(let j=0;j<n;j++){
      const a=u+Math.sin(j/7+i)*2;
      box(a,y+j,1,1,g[0]);
      if(j%8===0)box(a+(j%16?1:-3),y+j,3,2,g[2]);
    }
  }
}

// Fan-shaped, curved fronds with separate leaflets and a thin central rib.
function frond(p,x,y,a,len,width,g,bend=.22){
  const {poly,line}=p,dx=Math.cos(a),dy=Math.sin(a),nx=-dy,ny=dx;
  function at(t){return [x+dx*len*t+nx*len*bend*t*t,y+dy*len*t+ny*len*bend*t*t];}
  for(let j=12;j>=1;j--){
    const t=j/13,[u,v]=at(t),[e,f]=at(Math.min(1,t+.14));
    const w=width*Math.sin(Math.PI*t)**.7;
    for(const d of [-1,1]){
      const q=u+nx*d*w+dx*len*.12,z=v+ny*d*w+dy*len*.12;
      poly([u,v,u+nx*d*w*.5-dx*3,v+ny*d*w*.5-dy*3,q,z,e,f],g[0]);
      poly([u,v,u+nx*d*w*.46,v+ny*d*w*.46,q,z,e-1,f],g[d===-1?3:2]);
      line(u,v,q,z,g[1]);
    }
    line(u,v,e,f,g[4]);
  }
}
function broadLeaf(p,x,y,a,len,w,g){
  const {poly,line}=p,dx=Math.cos(a),dy=Math.sin(a),nx=-dy,ny=dx;
  const at=(t,d)=>[x+dx*len*t+nx*d,y+dy*len*t+ny*d];
  const edge=[...at(0,0)];
  for(let i=1;i<7;i++){
    const t=i/7;edge.push(...at(t,Math.sin(t*Math.PI)*w*(i%2?.9:1)));
  }
  edge.push(...at(1,0));
  for(let i=6;i>0;i--){
    const t=i/7;edge.push(...at(t,-Math.sin(t*Math.PI)*w*(i%2?.9:1)));
  }
  poly(edge,g[0]);
  poly([...at(.06,0),...at(.33,w*.76),...at(.66,w*.77),...at(.98,0),...at(.6,-w*.8),...at(.24,-w*.65)],g[2]);
  poly([...at(.08,0),...at(.33,w*.76),...at(.66,w*.77),...at(.98,0)],g[3]);
  line(...at(0,0),...at(1,0),g[4]);
  for(let i=1;i<5;i++){
    const t=i/5,w2=Math.sin(t*Math.PI)*w*.8;
    for(const d of [-1,1])line(...at(t,0),...at(t+.09,d*w2),g[1]);
  }
}

function trunk(p,r,h,w){
  const {poly,box,line}=p;
  for(const d of [-1,1]){
    line(0,-h*.52,30*d,-h*.87,'#26332b',9);
    line(0,-h*.52,30*d,-h*.87,'#66513a',5);
  }
  poly([-w*2,-1,-w,-20,-w,-h,w,-h,w,-22,w*2,-3,2,0],'#24312a');
  for(let j=-w+2;j<w-1;j+=3){
    const c=j>2?'#3e392d':r()<.5?'#68593d':'#88805a';
    line(j,-h,j,-18,c,3);line(j,-18,j*1.65,-5,c,3);
    for(let i=0;i<6;i++)box(j,-12-r()*(h-12),1,6,'#293b2d');
  }
  for(const d of [-1,1]){
    line(d*w*.5,-19,d*w*2,-2,'#46523b',3);
    line(d*w*.6,-16,d*w*1.8,-3,'#738157',1);
  }
}
export function banyan(o,frame=0){
  const r=rng(193+o.variant*391),h=95+Math.floor(r()*57);
  return sprite(168,218,p=>{
    trunk(p,r,h,9+o.variant%5);
    const {line,box}=p;
    for(let i=0;i<6;i++){
      const x=(i-2.5)*15+(r()-.5)*8,len=h*.48+r()*40;
      for(let j=0;j<len;j+=2){
        const a=x+Math.sin(j/14+i)*3;
        line(a,-h+14+j,a,-h+16+j,'#294632');
        if(j%10===0)box(a-2,-h+14+j,4,3,'#557e4a');
      }
    }
    leaves(p,r,-31,-h+9,32,18,o.variant);
    leaves(p,r,30,-h+4,33,18,o.variant+1);
    leaves(p,r,-3,-h-13,38,22,o.variant+2);
    if(o.monkey)monkey(p,h,frame);
  });
}
export function kapok(o){
  const r=rng(883+o.variant*371),h=124+Math.floor(r()*45);
  return sprite(150,236,p=>{
    trunk(p,r,h,6+o.variant%3);
    for(const d of [-1,1]){
      p.line(0,-h*.6,d*43,-h*.78,'#314431',8);
      p.line(0,-h*.6,d*43,-h*.78,'#75684c',4);
      leaves(p,r,d*42,-h*.8,29,14,o.variant+1);
      leaves(p,r,d*20,-h+3,25,16,o.variant+2);
    }
    leaves(p,r,-4,-h-19,31,17,o.variant);
  });
}
export function palm(o){
  const r=rng(487+o.variant*331),h=83+Math.floor(r()*58),lean=(r()-.5)*34;
  const g=greens[(o.variant+1)%3];
  return sprite(138,202,p=>{
    for(let j=0;j<h;j++){
      const x=lean*(j/h)**1.7;
      p.box(x-4,-j-1,9,1,'#343c2b');
      p.box(x-3,-j-1,5,1,j%7<2?'#544b34':'#887759');
      p.box(x-2,-j-1,1,1,'#aa9871');
    }
    const angles=[-2.86,-2.42,-1.94,-1.39,-.86,-.33,.23,2.86];
    for(const a0 of angles){
      const a=a0+(r()-.5)*.34;
      const spread=.65+Math.abs(Math.cos(a))*.35;
      frond(p,lean,-h,a,(36+r()*21)*spread,6+r()*4,g,Math.cos(a)*(.2+r()*.33));
    }
    p.oval(lean,-h+2,4,5,'#55683e');
  });
}
export function fern(o){
  const r=rng(234+o.variant*312),g=greens[o.variant%3];
  return sprite(52,45,p=>{
    for(let i=0;i<7;i++){
      const a=-Math.PI+i*Math.PI/6+(r()-.5)*.22;
      frond(p,0,-3,a,13+r()*12,4+r()*2,g,(r()-.5)*.35);
    }
  });
}
export function broadleaf(o){
  const r=rng(776+o.variant*231),g=greens[o.variant%3];
  return sprite(68,54,p=>{
    for(let i=0;i<8;i++){
      const a=-Math.PI+i*Math.PI/7+(r()-.5)*.45;
      broadLeaf(p,0,-4,a,17+r()*17,4+r()*6,g);
    }
    for(let i=0;i<3;i++)broadLeaf(p,0,-3,-2.75+i*.9,10+r()*10,4+r()*3,g);
  });
}

export function treehouse(o){
  const r=rng(442+o.variant*653);
  return sprite(212,206,p=>{
    const {box,line,poly}=p;
    trunk(p,r,157,17);
    for(const d of [-1,1]){
      leaves(p,r,d*59,-130,38,24,o.variant%3);
      leaves(p,r,d*34,-163,43,28,(o.variant+1)%3);
      line(d*10,-14,d*58,-70,ink,9);
      line(d*10,-14,d*58,-70,'#855739',5);
    }
    const roof=[['#5b3029','#a84b2c','#e08742'],['#4e3524','#a16c32','#edb959'],['#243331','#396352','#7c9956']][o.variant%3];
    // Deck planking and pegged fascia.
    box(-68,-109,136,55,ink);box(-66,-66,132,9,'#673826');
    for(let i=0;i<8;i++){
      box(-65,-107+i*5,130,4,i%2?'#b17a49':'#9e633b');
      for(let j=0;j<7;j++)box(-64+r()*115,-107+i*5+r()*3,9,1,'#d49957');
    }
    box(-65,-67,130,2,'#edb568');
    for(const x of [-62,-38,-15,15,38,62]){
      box(x-2,-68,5,12,'#442927');box(x,-65,2,2,'#ba8950');
    }
    box(-44,-145,88,40,ink);
    for(let i=-41;i<42;i+=6)box(i,-140,5,32,i%3?'#a5673c':'#85452e');
    box(-10,-133,20,27,ink);box(-8,-131,16,25,'#482228');
    for(const d of [-1,1]){
      const x=d*27;
      box(x-9,-130,18,16,ink);box(x-7,-128,14,12,'#ffb748');
      box(x-5,-127,9,7,'#ffe695');box(x-1,-128,2,12,'#623629');
      box(x-8,-123,16,2,'#763720');
      line(d*43,-139,d*43,-105,'#3c2522',4);
      line(d*64,-107,d*64,-69,ink,3);
      for(const y of [-108,-89,-70]){
        box(d*64-3,y-14,6,16,ink);box(d*64-2,y-13,4,14,'#ad6a40');box(d*64-2,y-13,4,2,'#ffd07c');
      }
    }
    poly([-55,-134,-32,-158,0,-179,29,-160,56,-134],ink);
    for(let j=0;j<7;j++){
      const w=6+j*7,y=-175+j*6;
      poly([-w-5,y+8,-w+4,y,w-4,y,w+5,y+8],roof[0]);
      for(let x=-w;x<=w;x+=3)box(x,y+2,3,3+r()*4,roof[r()<.4?2:1]);
    }
    // Different eaves, vine curtains and lamps on each landing.
    for(const d of [-1,1]){
      const u=d*53;
      for(let i=0;i<3;i++){
        const len=21+r()*42;
        for(let j=0;j<len;j++){
          const a=u+d*i*6+Math.sin(j/6+i)*2;
          box(a,-145+j,2,2,'#1d3529');
          if(j%5===0){
            box(a-2,-145+j,6,4,'#35633b');
            box(a,-145+j,4,2,r()<.18?'#f28042':'#8aa641');
          }
        }
      }
      const x=d*43;
      line(x,-133,x,-119,ink,2);box(x-4,-119,9,12,ink);
      box(x-3,-117,7,8,'#e77e35');box(x-2,-116,4,5,'#ffe89a');
    }
    if(o.variant%2){
      line(-30,-134,30,-134,ink,2);
      for(let i=-28;i<30;i+=10)
        poly([i,-133,i+8,-133,i+4,-125],i%4?'#ffd480':'#c34229');
    }
    for(const d of [-1,1]){
      box(d*8-2,-72,5,72,ink);box(d*8-1,-71,3,70,'#ca8744');
      box(d*8-1,-71,1,69,'#ffe19b');
    }
    for(let y=-65;y<-2;y+=7){
      box(-9,y,19,5,ink);box(-8,y,17,3,'#c38340');box(-8,y,17,1,'#ffdf8b');
    }
  });
}

// A small, naturally proportioned monkey perched on a low branch.
export function monkey({box,oval,line,dot},h,frame,offset=0){
  const x=24+offset,base=-Math.round(h*.61),fur='#5f4834',light='#907453';
  line(offset,base+4,39+offset,base-2,ink,3);
  line(offset,base+4,39+offset,base-2,'#79543b',2);
  const sway=Math.round(Math.sin(frame*Math.PI/4)*2);
  line(x-3,base-3,x-10,base+2,fur,2);
  line(x-10,base+2,x-9+sway,base+11,fur,2);
  line(x-9+sway,base+11,x-4+sway,base+13,fur,2);
  oval(x,base-4,4,5,fur);oval(x+1,base-4,2,3,light);
  oval(x+3,base-10+(frame===5?1:0),3,3,fur);
  box(x+4,base-11,2,3,'#ad9271');dot(x+5,base-10,ink);
  line(x+2,base-5,x+6,base-1,light);line(x-1,base-2,x+3,base,light);
}
