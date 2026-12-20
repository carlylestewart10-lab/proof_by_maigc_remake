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
function detail(p,style,y,[root,shine],[dark,cloth,trim],side){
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
      else for(const x of [-8,side?8:6])box(x,y-5,3,11,cloth);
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
        for(let j=0;j<4;j++)oval(d*(7+j%2)+(side&&d>0?2:0),y+3*j,2,2,root);
        box(7*d-1+(side&&d>0?2:0),y+8,3,2,gold);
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
  compact:{width:5,radius:5,eyes:3,mouth:4},
  round:{width:6,radius:5,eyes:3,mouth:4},
  broad:{width:7,radius:5,eyes:3,mouth:4},
  long:{width:6,radius:6,eyes:3,mouth:5},
  oval:{width:6,radius:5,eyes:3,mouth:4,fineExpression:true}
};

function hatLayer(p,{hat,hatColor,hair},y,side){
  const {box,oval,line,dot,poly}=p,[dark,cloth,trim]=hatColor;
  if(hat==='feathers')return feathers(p,0,y-7,hatColor);
  if(hat==='cap'){
    oval(0,y-5,7,4,dark);box(-7,y-4,15,3,trim);box(-6,y-4,12,1,'#bd935f');
  }else if(hat==='field'){
    poly([-8,y-5,-5,y-11,5,y-11,8,y-5],ink);
    box(-5,y-10,11,5,cloth);box(-6,y-7,13,2,dark);
    box(-12,y-5,25,3,ink);box(-11,y-5,23,2,trim);
  }else if(hat==='patched'){
    poly([-10,y-4,-9,y-10,-5,y-12,5,y-10,9,y-5,9,y-3],ink);
    poly([-9,y-5,-7,y-10,-4,y-11,5,y-9,8,y-5],cloth);
    box(-7,y-9,4,3,'#956943');dot(-6,y-9,gold);
    line(-9,y-4,7,y-6,trim,2);
  }else if(['wool','bonnet'].includes(hat)){
    oval(hat==='wool'?-1:0,y-7,8,4,ink);
    oval(hat==='wool'?-1:0,y-7,7,3,cloth);
    box(-8,y-6,17,3,dark);box(-7,y-5,15,1,trim);
    if(hat==='bonnet'){oval(-7,y-6,2,2,cream);dot(-7,y-6,gold);}
  }else detail(p,hat,y,hair,hatColor,side);
}

// A directional pose controls the hairline, cheek and eye spacing together.
// At world scale the compact face leaves its smile implied by the cheek.
function face(p,look,{side,y},expression){
  const {box,oval,dot,poly}=p;
  const {shape,skin,beard,hair}=look;
  const [shade,mid,light]=skin,[root,shine]=hair;
  const {width:w,radius:r,eyes,mouth}=shapes[shape];
  const {talk,blink,pleased}=expression||{};
  const x=side?2:0;
  if(shape==='oval'){
    oval(x,y+1,w,r,shade);box(x-5,y-1,10,6,mid);box(x-4,y+1,8,3,light);
    for(const u of [-eyes,eyes])box(x+u,y,2,2,'#28282d');
    box(x-1,y+mouth,3,1,'#714c42');
    if(look.jewel)dot(x,y-2,look.jewel);
    return;
  }
  const compact=shape==='compact';
  if(compact){
    box(x-5,y-1,10,6,shade);box(x-4,y-2,9,7,mid);
    if(expression){
      oval(x,y+3,5,4,mid);
      box(x-4,y,8,5,light);
    }else box(x-4,y,8,4,light);
    box(x-4,y+3,2,1,'#d97d52');box(x-6,y+1,1,2,'#d18a52');
  }else{
    oval(x,y+1,w,r,shade);box(x-w+1,y-2,2*w-2,7,mid);box(x-w+2,y,2*w-4,4,light);
    box(x-7,y+1,2,3,mid);
  }
  if(look.feminine){
    // A tapered jaw and a hint of colour below the eyes.
    box(x-3,y+4,7,2,mid);
    box(x-2,y+5,5,1,light);
    if(!side){
      box(-5,y+2,2,1,mid);box(4,y+2,2,1,mid);
      if(look.mood==='wry'){dot(-4,y+3,shade);dot(4,y+3,shade);}
    }
  }
  if(look.earring)box(x-w-1,y+4,2,2,gold);
  // Leave at least one skin pixel between the eyes even when turned.
  const eyeWidth=compact&&!expression?1:2;
  const left=side?(compact?-1:0):-eyes,right=compact?2:eyes;
  const eyeInk=compact?'#201c24':ink;
  for(const u of [left,right]){
    const h=look.feminine||expression&&compact?2:3;
    box(x+u,y+(blink?1:0),blink?2:eyeWidth,blink?1:h,eyeInk);
    if(look.feminine&&!side){
      const outer=u===left?u-1:u+eyeWidth;
      dot(outer,y,eyeInk);
      if(expression&&!blink){
        box(u,y-2-(look.mood==='wry'&&u===left?1:0),2,1,root);
      }
    }
  }
  if(beard==='long'){
    oval(x,y+5,5,3,root);box(x-3,y+4,7,5,shine);box(x-2,y+8,4,2,shine);
    box(x-4,y+3,9,2,'#e8d6b5');
  }else if(beard){
    oval(x,y+5,5,4,root);box(x-4,y+4,8,2,shine);
    if(beard==='rough')poly([x-5,y+5,x+5,y+5,x+4,y+9,x,y+11,x-4,y+8],root);
  }
  if(look.feminine&&!beard){
    const lip=y+mouth,colour='#713938';
    if(talk){
      box(x-1,lip,3,2,ink);box(x,lip+1,2,1,'#c77364');
    }else{
      box(x-1,lip,3,1,colour);
      if(pleased||look.mood==='warm')dot(x-2,lip-1,colour);
      if(pleased||look.mood==='warm'||look.mood==='wry')dot(x+2,lip-1,colour);
    }
    return;
  }
  if(expression||beard||!compact){
    const lip=y+(beard==='short'?5:mouth);
    box(x-1,lip,talk||beard?3:2,talk?2:1,talk?ink:beard?'#655248':shade);
    if(talk&&beard==='short')box(x-1,lip+1,3,1,'#c67756');
    if(pleased&&!talk){dot(x-2,lip-1,shade);dot(x+1,lip-1,shade);}
  }
}

export function head(p,look,pose,expression){
  const {box,oval,line,dot,poly}=p,{up,y}=pose;
  const {shape,style,hair}=look,[root,shine]=hair;
  if(style==='ponytail'){
    const a=pose.side?-9:-7;
    oval(a,y-3,4,5,ink);oval(a,y-3,3,4,root);
    poly([a-2,y-4,a+2,y-3,a+1,y+6,a-5,y+10,a-3,y+3],root);
    line(a-2,y-1,a-3,y+6,shine);
    box(a-2,y-5,5,2,look.coat[2]);
  }
  if(style==='silver'||style==='waves'){
    for(const d of [-1,1]){
      oval(d*7,y+3,3,7,root);
      line(d*8,y+1,d*8,y+8,shine);
    }
  }
  if(shape==='compact'){
    oval(0,y,7,7,'#201c24');box(-6,y-4,13,9,'#201c24');
    oval(-1,y-2,6,5,root);box(-6,y-4,12,7,root);
  }else{
    const h=y-(shape==='oval'?0:1);
    oval(0,h,8,8,shape==='oval'?'#302a33':ink);
    oval(0,h-1,7,7,look.hairBase||root);
  }
  if(!up)face(p,look,pose,expression);
  if(style==='fringe'||style==='tousled'){
    for(const [u,v,w] of [[-6,-6,5],[-2,-8,5],[2,-6,4],[-4,-4,5],[0,-6,4]]){
      const row=y+v-(expression?2:0);
      box(u,row,w,5,root);box(u,row,w-1,1,shine);
    }
    if(style==='tousled'){
      box(-5,y-8,4,3,root);box(-4,y-7,4,1,shine);
      box(2,y-5,3,4,root);box(-5,y-4,3,4,root);box(-6,y-3,2,5,root);
      line(0,y-7,3,y-9,root);dot(1,y-7,'#ab6736');
    }
  }else if(style!=='silver'){
    box(-6,y-6,13,4,root);box(-5,y-7,6,1,shine);
    detail(p,style,y,hair,look.coat,pose.side);
  }
  if(look.feminine&&shape!=='oval'&&!up){
    box(-6,y-4,2,5,root);box(-5,y-4,3,2,root);
    line(-5,y-4,-3,y-5,shine);
    if(!pose.side)box(5,y-4,2,4,root);
  }
  hatLayer(p,look,y,pose.side);
}
