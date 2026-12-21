import {sprite} from './pixels.js';
import {characterSprite} from './islanders.js';

// Small cutaways share the dialogue parchment and the actual character art.
export function interior(canvas,room){
  canvas.hidden=!room;
  if(!room)return;
  const cave=room==='cave',meeting=room==='trunk';
  const art=sprite(200,70,({box,line,oval})=>{
    box(-100,-70,200,70,cave?'#191729':'#271d29');
    for(let j=0;j<14;j++){
      const x=-100+j*15;
      box(x,-63,14,56,cave?'#302535':j%2?'#483039':'#503238');
      line(x,-54,x+2,-18,'#382735',2);
      if(!cave)box(x,-10,14,7,'#956042');
    }
    for(const d of [-1,1])for(let i=0;i<6;i++){
      const x=d*(93-i*7);
      line(x,-70,x+d*9,-40+i*4,'#68403a',5);
      line(x+d*9,-40+i*4,x+d*20,-8,'#a26546',2);
    }
    if(cave){
      for(const x of [18,47]){
        box(x-2,-58,25,31,'#251b27');box(x,-56,21,27,'#cd9e6a');
        oval(x+10,-45,5,6,'#664339');oval(x+10,-36,8,4,'#78493b');
        box(x+6,-46,9,5,'#c89b68');box(x+8,-45,2,1,'#482f28');box(x+12,-45,2,1,'#482f28');
      }
      oval(-6,-11,19,4,'#6d3430');oval(-6,-13,10,3,'#e36734');
      for(let j=0;j<8;j++)line(-13+2*j,-13,-11+2*j,-16-j%3*3,'#ffc465',2);
    }else if(meeting){
      box(-95,-68,190,6,'#b17350');
      for(const y of [-20,-54]){box(-22,y,44,5,'#97603d');box(-13,y-2,26,3,'#ffe5a5');}
      for(const x of [-72,72]){oval(x,-35,7,10,'#36aaab');oval(x,-35,4,6,'#a9fff1');}
    }else{
      for(const x of [-61,-51])line(x,-69,x,-9,'#b47c49',3);
      for(let y=-65;y<-10;y+=7)box(-61,y,12,2,'#e2b874');
      line(2,-13,19,-44,'#dba56b',3);box(-3,-18,11,8,'#afb3b0');
      box(22,-14,17,6,'#f0d6a4');line(23,-14,30,-11,'#9e704b');
      box(28,-12,4,3,'#c63737');
    }
  });
  const g=canvas.getContext('2d');
  g.drawImage(art,0,0);
  function actor(id,variant,x,flip){
    const img=characterSprite({id,variant,face:'down'},0,{inventory:{}});
    g.save();g.translate(x,flip?7:60);if(flip)g.scale(1,-1);
    g.drawImage(img,-(img.width>>1),-img.height);g.restore();
  }
  if(cave)actor('elder',0,60);
  else if(meeting){actor('islander',106,56);actor('islander',60,146,true);}
  else {actor('player',0,76);actor('islander',61,144,true);}
}
