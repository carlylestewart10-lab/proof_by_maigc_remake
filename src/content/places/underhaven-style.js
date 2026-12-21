const cyan=[45,249,232],amber=[255,143,53],purple=[157,87,251];
export const cave={
  tint:'#23143b19',edge:[7,6,28],shade:.56,shadow:.68,
  ground:{
    sea:['#080c21','#0a1128','#101b37','#102b46','#103c57','#175771','#217988','#52bbb7'],
    turf:['#101227','#111b30','#13273b','#143442','#1b434c','#225655','#31685e'],
    earth:['#222038','#302941','#403650','#524365','#635574','#776484'],
    rock:['#28233b','#34314b','#45405c','#5b5478','#746d93'],
    cliff:['#141222','#242139','#343049','#49415f','#605271','#796688','#987e9b'],
    leaf:'#41a88e',grass:'#2c8078',flower:'#82e6d9'
  },
  lights:{
    glowcaps:[{y:-2,r:38,rgb:cyan,pulse:.6,stagger:true,strength:.38,ground:true},{y:-19,r:40,rgb:cyan,pulse:1.05,stagger:true,strength:.72}],
    rootSpire:[{y:-47,r:68,rgb:purple,pulse:.55,stagger:true,strength:.7}],
    rootHome:[{y:4,r:48,rgb:amber,pulse:.75,stagger:true,strength:.42,ground:true},{y:-20,r:78,rgb:amber,pulse:.86,stagger:true,strength:.68},
      ...[-30,30].map(x=>({x,y:-33,r:29,rgb:amber})),
      {y:-56,r:50,rgb:cyan,pulse:1,stagger:true,strength:.48}],
    player:[{y:-8,r:44,rgb:[123,197,231],pulse:0,behind:true,strength:.43}]
  },
  air:[{seed:11,colour:'#66dfed',spacing:48,drift:.7},{seed:92,colour:'#bdffeb',spacing:84,front:true,size:2}]
};
