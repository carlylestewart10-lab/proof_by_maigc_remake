// A small seeded pixel landscape. The proof editor never depends on the art.
export function night(){
  const sky=document.getElementById('night'),book=document.getElementById('book');
  let seed=41;
  const rand=()=>((seed=seed*16807%2147483647)/2147483647);
  const paper=document.createElement('canvas');
  paper.width=paper.height=120;
  const grain=paper.getContext('2d');
  for(let i=0;i<3400;i++){
    grain.fillStyle=rand()<.6?'#6b372314':'#fff4d638';
    grain.fillRect(120*rand()|0,120*rand()|0,rand()<.99?1:4,1);
  }
  document.documentElement.style.setProperty('--noise','url('+paper.toDataURL()+')');
  const pen=book.getContext('2d');
  for(let i=1;i<=12;i++){
    const h=Math.floor(i/5);
    for(const x of [i,25-i]){
      for(const [y,n,c] of [[6,14,'#100e1a'],[6,13,'#bb7140'],[5,12,'#72432d'],[4,11,'#e6b069'],[4,9,'#ffdf99'],[4,1,'#fff6cf']]){
        pen.fillStyle=c;pen.fillRect(x,y+h,1,n);
      }
      if(i>3&&i<11){pen.fillStyle='#ad733e';for(let y=8;y<=12;y+=3)pen.fillRect(x,y+h,1,1);}
    }
  }
  pen.fillStyle='#72432d';pen.fillRect(12,7,2,13);
  pen.fillStyle='#ffdf84';pen.fillRect(12,0,1,5);pen.fillRect(10,2,5,1);pen.fillRect(18,1,2,2);
  function draw(){
    seed=755;
    const w=sky.width=Math.ceil(innerWidth/3),h=sky.height=Math.ceil(innerHeight/3);
    const g=sky.getContext('2d');
    function rect(x,y,a,b,c){g.fillStyle=c;g.fillRect(Math.floor(x),Math.floor(y),Math.ceil(a),Math.ceil(b));}
    const gradient=g.createLinearGradient(0,0,0,h);
    ['#0e1529','#1e2e48','#455477','#a47879','#364659','#0f192a'].forEach((c,i)=>gradient.addColorStop(i/5,c));
    rect(0,0,w,h,gradient);
    for(let i=0;i<w*h/540;i++){
      const x=rand()*w,y=rand()*.5*h;
      rect(x,y,1,1,rand()<.5?'#f1dbadad':'#bfcde37a');
      if(rand()<.05){rect(x-1,y,3,1,'#fff6ca88');rect(x,y-1,1,3,'#fff4c588');}
    }
    const mx=w*.103,my=h*.193,r=Math.min(15,w*.033);
    for(let y=-r*2;y<=r*2;y++)for(let x=-r*2;x<=r*2;x++){
      const d=Math.hypot(x,y);
      if(d>r*2)continue;
      const lit=d<r&&Math.hypot(x-r*.47,y+r*.27)>r*.87;
      rect(mx+x,my+y,1,1,lit?'#ffedbb':d<r?'#475476':d<r*1.38?'#ffe9a518':'#ffe9a509');
    }
    for(let i=0;i<w/8;i++){
      let x=rand()*w,y=(.29+rand()*.33)*h;
      for(let j=0;j<6;j++)rect(x+rand()*20,y+rand()*4,rand()*24+4,1+rand(),'#f1b79317');
    }
    function pine(x,y,size,color){
      rect(x-1,y-size,2,size+1,color);
      for(let j=1;j<size*.92;j++){
        const radius=Math.ceil((j*.19)*(1-(j%7)/15)+rand()*.9);
        rect(x-radius,y-size+j,2*radius+1,1,color);
        if(rand()<.4)rect(x-radius-1,y-size+j+1,radius*2+3,1,color);
      }
    }
    for(let layer=0;layer<5;layer++){
      const color=['#535575','#383e5b','#24354a','#152837','#0b1925'][layer];
      for(let x=0;x<w;x++){
        const y=h*(.5+.106*layer+.066*Math.sin(x*.034+layer*3)+.037*Math.cos(x*.074+layer*7)+.012*Math.cos(x*.31))+rand()*2;
        rect(x,y,1,h,color);
        if(layer>1&&rand()<.24)pine(x,y,(.04+rand()*.09)*h*(layer-1)*.62,color);
      }
    }
    // Watchtower and lanterns on the east ridge.
    const tx=Math.floor(w*.907),ty=Math.floor(h*.56);
    rect(tx-7,ty-19,15,h*.28,'#192335');
    rect(tx-5,ty-18,4,32,'#263248');
    for(let i=0;i<19;i++)rect(tx-i*.56,ty-37+i,1+i*1.13,1,'#111d31');
    rect(tx,ty-42,1,9,'#101c2c');rect(tx+1,ty-42,6,3,'#b26b49');
    for(const x of [-4,1,4]){rect(tx+x,ty-15,2,4,'#eaa45f');rect(tx+x,ty-14,1,2,'#ffe8a2');}
    rect(tx-8,ty-9,17,2,'#101b2e');rect(tx-2,ty-3,2,4,'#e9a762');
    for(let x=tx-32;x<tx+32;x++){
      const y=ty+10+Math.abs(x-tx)*.73+rand()*3;
      rect(x,y,1,h*.35,'#132535');
      if(rand()<.2)pine(x,y,7+rand()*12,'#132535');
    }
    for(let i=0;i<w;i+=3+rand()*9)pine(i,h+10,(.05+rand()*.2)*h+Math.pow(Math.abs(2*i/w-1),7)*h*.33,'#09151f');
  }
  draw();window.addEventListener('resize',draw);
}
