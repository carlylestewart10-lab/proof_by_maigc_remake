const ink='#211c26',gold='#f9c459',cream='#ffe6ad';
function feathers(p,x,y,[band,trim,jewel]){
  const {box,line}=p;
  const b=(u,v,w,h,c)=>box(x+u,y+v,w,h,c);
  const l=(u,v,a,z,c,w=1)=>line(x+u,y+v,x+a,y+z,c,w);
  b(-7,0,14,4,band);b(-6,0,12,2,trim);
  for(const [u,v,a,z,c] of [[-5,-1,-10,-12,'#77b49b'],[-2,-2,-3,-15,'#e0ad5f'],[2,-2,4,-12,'#b47388'],[5,-1,10,-8,'#619a8c']]){
    l(u,v,a,z,'#292c2c',3);l(u,v,a,z,c,2);l(a,z,a+1,z+3,'#edd29e');
  }
  for(let i=-5;i<6;i+=4)b(i,1,2,2,'#7d5148');
  b(-1,1,2,3,jewel);
}
function detail(p,style,y,[root,shine],[dark,cloth,trim],up){
  const {box,oval,line,poly,dot}=p;
  switch(style){
    case 'straw':
      poly([-12,y-4,-1,y-12,2,y-12,13,y-4],ink);
      poly([-10,y-4,0,y-11,11,y-4],cloth);
      line(-7,y-5,0,y-10,trim,2);
      box(-13,y-5,27,3,ink);box(-12,y-5,25,2,trim);break;
    case 'wrap':
    case 'hood':
      oval(0,y-7,8,4,ink);oval(0,y-7,7,3,cloth);
      line(-7,y-6,4,y-10,trim,2);line(1,y-8,6,y-6,dark,2);
      if(style==='wrap')oval(0,y-6,1,1,gold);
      else for(const x of [-8,6])box(x,y-5,3,11,cloth);
      break;
    case 'curls':
    case 'flowers':
      for(const x of [-7,-4,0,4,7]){
        const top=y-8+Math.floor(Math.abs(x)/2);
        oval(x,top,3,3,root);box(x-2,top-2,3,1,shine);
      }
      if(style==='flowers')for(const x of [-7,-3,1,5]){
        oval(x,y-5,2,1,x%3?'#ff8560':cream);dot(x,y-5,gold);
      }
      break;
    case 'bun':
    case 'knot':
      oval(-2,y-10,style==='bun'?5:3,4,ink);oval(-2,y-10,3,3,root);
      box(-4,y-12,4,1,shine);box(-6,y-8,9,2,trim);
      if(style==='bun')line(-6,y-11,4,y-8,gold);
      break;
    case 'braids':
      for(const d of [-1,1]){
        for(let j=0;j<4;j++)oval(d*(7+j%2),y+3*j,2,2,root);
        box(7*d-1,y+8,3,2,gold);
      }
      break;
    case 'scarf':
      box(-8,y-6,17,4,cloth);box(-7,y-6,15,1,trim);
      line(-7,y-5,-11,y,cloth,3);line(-8,y-4,-10,y+3,trim);
      break;
    case 'crest':
      for(const x of [-4,-1,2])line(x,y-6,x-2,y-11+(x+4)%4,root,3);
      line(-5,y-10,0,y-7,shine,2);break;
    case 'crop':
      line(-6,y-4,5,y-7,shine,2);box(-7,y-3,4,2,root);break;
  }
}


// Coordinates are relative to the eye row. Expressions move with the head.
export const shapes={
  round:{width:6,radius:6,eyes:3,mouth:4},
  broad:{width:7,radius:5,eyes:3,mouth:4},
  long:{width:6,radius:7,eyes:3,mouth:5},
  oval:{width:6,radius:5,eyes:3,mouth:4,fineExpression:true}
};

function hatLayer(p,{hat,hatColor, hair},y,up){
  const {box,oval,line,dot,poly}=p,[dark,cloth,trim]=hatColor;
  if(hat==='feathers')return feathers(p,0,y-7,hatColor);
  if(hat==='field'){
    poly([-8,y-5,-5,y-11,5,y-11,8,y-5],ink);
    box(-5,y-10,11,5,cloth);box(-6,y-7,13,2,dark);
    box(-12,y-5,25,3,ink);box(-11,y-5,23,2,trim);
  }else if(hat==='patched'){
    poly([-10,y-4,-9,y-10,-5,y-12,5,y-10,9,y-5,9,y-3],ink);
    poly([-9,y-5,-7,y-10,-4,y-11,5,y-9,8,y-5],cloth);
    box(-7,y-9,4,3,'#956943');dot(-6,y-9,gold);
    line(-9,y-4,7,y-6,trim,2);
  }else if(['wool','cap','bonnet'].includes(hat)){
    oval(hat==='wool'?-1:0,y-7,8,4,ink);
    oval(hat==='wool'?-1:0,y-7,7,3,cloth);
    box(-8,y-6,17,3,dark);box(-7,y-5,15,1,trim);
    if(hat==='bonnet'){oval(-7,y-6,2,2,cream);dot(-7,y-6,gold);}
  }else detail(p,hat,y,hair,hatColor,up);
}

export function head(p,look,{side,up,y},{talk,blink,pleased}){
  const {box,oval,line,dot,poly}=p;
  const {shape,style,hair,skin,beard}=look;
  const [root,shine]=hair,[shade,mid,light]=skin;
  const {width:w,radius:r,eyes,mouth}=shapes[shape],x=side?2:0;
  const ovalFace=shape==='oval';
  if(style==='silver'||style==='waves'){
    for(const d of [-1,1]){
      oval(d*7,y+3,3,7,root);
      line(d*8,y+1,d*8,y+8,shine);
    }
  }
  oval(0,y,8,8,ovalFace?'#302a33':ink);
  oval(0,y-1,7,7,look.hairBase||root);
  if(!up){
    oval(x,y+1,w,r,shade);
    box(x-w+1,y-1,2*w-2,6,mid);
    box(x-w+2,y+1,2*w-4,3,light);
    if(!ovalFace){
      oval(x,y+2,w-1,r-2,mid);
      box(x-w+1,y-3,2*w-2,3,mid);
      box(x-w+2,y-2,2*w-4,6,light);
      box(x-w-1,y,2,3,mid);
      if(look.earring)box(x-w-1,y+3,2,2,gold);
    }
    if(beard){
      const end=y+(beard==='long'?11:beard==='rough'?9:7);
      poly([-6,y+2,-3,y+4,3,y+4,6,y+2,6,y+6,1,end,-2,end,-6,y+6],root);
      poly([-5,y+4,0,y+5,5,y+4,4,y+7,0,end-1,-4,y+7],shine);
      if(beard==='rough'){box(-6,y+5,2,3,shine);box(2,y+7,2,3,root);}
      box(x-2,y+mouth-1,5,2,mid);
    }
    for(const u of [side&&!ovalFace?0:-eyes,ovalFace?eyes:eyes-1]){
      box(x+u,y+(blink?1:0),2,blink?1:2,ovalFace?'#28282d':ink);
    }
    const lip=ovalFace?'#714c42':'#63332f';
    box(x-1,y+mouth,3,talk?2:1,talk?ink:lip);
    if((pleased||look.smile)&&!talk){dot(x-2,y+mouth-1,lip);dot(x+2,y+mouth-1,lip);}
    if(!ovalFace&&!beard){dot(x-4,y+2,mid);dot(x+3,y+2,mid);}
    if(look.jewel)dot(x,y-2,look.jewel);
  }
  if(style!=='silver'){
    box(-6,y-6,13,3,root);
    if(style==='waves'){
      for(const u of [-5,-1,3])oval(u,y-6,3,2,shine);
      box(-4,y-7,3,1,root);box(2,y-5,2,1,root);
      box(-6,y-5,3,3,shine);
    }else if(style==='tousled'){
      box(-5,y-8,5,3,root);box(-5,y-7,4,1,shine);
      box(2,y-5,3,4,root);box(-6,y-3,2,5,root);line(0,y-6,3,y-9,root);
    }else detail(p,style,y,hair,look.coat,up);
  }
  hatLayer(p,look,y,up);
}
