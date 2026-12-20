import {sprite} from './pixels.js';
import {rng} from '../random.js';

const ink='#211e26';
function leaves(p,r,x,y,w,h,tint){
  const {oval,box,line}=p;
  const green=[['#112c2d','#17433a','#27604a','#468050','#83a553'],['#132b30','#17423f','#21584e','#397960','#65a264'],['#162d29','#23503b','#3a6940','#658847','#a7af56']][tint];
  oval(x,y,w,h,green[0]);
  for(let i=0;i<48;i++){
    const a=r()*6.28,b=Math.sqrt(r()),u=x+Math.round(Math.cos(a)*b*w*.89),v=y+Math.round(Math.sin(a)*b*h*.76);
    const c=v>y+h*.25?1:v>y-h*.35?2:3;
    oval(u,v,4+Math.floor(r()*6),4,green[c]);
    for(let j=0;j<4;j++)box(u+r()*10-6,v+r()*5-4,2+r()*3,2,green[c+1]);
  }
  for(let i=0;i<4;i++){
    const u=x+(r()-.5)*w*1.6,n=h+10+r()*44;
    for(let j=0;j<n;j++){
      const a=u+Math.sin(j/7)*2;
      line(a,y+j,a+1,y+j,green[0]);
      if(j%6===0)box(a+(j%12?1:-3),y+j,4,3,green[3]);
    }
  }
}

function trunk(p,r,h,w){
  const {poly,box,line}=p;
  for(const d of [-1,1]){
    line(0,-h*.5,30*d,-h*.87,ink,9);
    line(0,-h*.5,30*d,-h*.87,'#62402e',6);
  }
  poly([-w*2,-1,-w,-20,-w,-h,w,-h,w,-22,w*2,-3,2,0],ink);
  for(let j=-w+2;j<w-1;j+=3){
    const c=j>2?'#49312a':r()<.5?'#735037':'#98613a';
    line(j,-h,j,-18,c,3);line(j,-18,j*1.65,-5,c,3);
    for(let i=0;i<6;i++)box(j,-12-r()*(h-12),1,6,'#3e302b');
  }
}
export function banyan(o,frame=0,s,under=false){
  const r=rng(193+o.variant*391),h=132+Math.floor(r()*60);
  return sprite(174,254,p=>{
    trunk(p,r,h,7+o.variant%4);
    const {line,box}=p;
    // Hanging lianas remain in view when the camera is beneath the crown.
    for(let i=0;i<3;i++){
      const x=(i-1)*23+(r()-.5)*8, len=h*.45+r()*45;
      for(let j=0;j<len;j+=2){
        const a=x+Math.sin(j/12+i)*3;
        line(a,-h+18+j,a,-h+20+j,'#294632');
        if(j%14===0)box(a-2,-h+18+j,5,3,'#53734a');
      }
    }
    if(under){
      // Sparse high branches frame the cutaway, so trunks never look sawn off.
      leaves(p,r,0,-h-4,15,8,o.variant%3);
      for(const d of [-1,1])leaves(p,r,d*30,-h*.87,15,7,(o.variant+1)%3);
    }else{
      for(const d of [-1,1])leaves(p,r,d*34,-h+10,38,23,o.variant%3);
      leaves(p,r,-4,-h-8,47,31,(o.variant+1)%3);
    }
    if(o.monkey)monkey(p,h,frame);
  });
}
export function fern(o){
  const r=rng(234+o.variant*312);
  const scale=.7+r()*.7;
  return sprite(50,36,({line,box,poly})=>{
    for(let i=-15;i<=15;i+=4){
      const x=i*scale,y=(-7-r()*15)*scale;
      line(0,-1,x,y,'#19382d',2);
      if(o.variant%3===0){
        poly([0,-2,x*.35,y*.7,x,y,x*.85,y*.22],'#365d3a');
        line(x*.1,-2,x,y,'#78914b');
      }else{
        for(let j=2;j<=6;j++){
          const u=x*j/6,v=y*j/6;
          line(u,v,u+(i<0?-4:4),v-3,'#365e3a',2);
          box(u,v-1,2,2,'#8a9c55');
        }
      }
      if(r()<.13)box(x,y,3,3,'#b97b43');
    }
  });
}

export function treehouse(o,n,s,under=false){
  const r=rng(442+o.variant*653);
  return sprite(212,206,p=>{
    const {box,line,poly}=p;
    trunk(p,r,157,17);
    for(const d of [-1,1]){
      if(!under){leaves(p,r,d*59,-130,38,24,o.variant%3);
      leaves(p,r,d*34,-163,43,28,(o.variant+1)%3);}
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
function monkey({box,oval,line,dot},h,frame){
  const x=24,base=-Math.round(h*.61),fur='#5f4834',light='#907453';
  line(0,base+4,39,base-2,ink,3);
  line(0,base+4,39,base-2,'#79543b',2);
  const sway=Math.round(Math.sin(frame*Math.PI/4)*2);
  line(x-3,base-3,x-10,base+2,fur,2);
  line(x-10,base+2,x-9+sway,base+11,fur,2);
  line(x-9+sway,base+11,x-4+sway,base+13,fur,2);
  oval(x,base-4,4,5,fur);oval(x+1,base-4,2,3,light);
  oval(x+3,base-10+(frame===5?1:0),3,3,fur);
  box(x+4,base-11,2,3,'#ad9271');dot(x+5,base-10,ink);
  line(x+2,base-5,x+6,base-1,light);line(x-1,base-2,x+3,base,light);
}
