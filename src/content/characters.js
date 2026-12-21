const dyes=[
  ['#153638','#278479','#82c5a2'],['#60293a','#be4840','#ff9671'],
  ['#593028','#c4872c','#ffda73'],['#282946','#4a5e99','#97b8db'],
  ['#493352','#99527d','#ea99a1'],['#36432f','#75833d','#bfc964'],
  ['#5f4236','#c29767','#ffe8ae'],['#3c2736','#82402f','#da7845']
];
const skins=[
  ['#803d2a','#c16a3c','#f39b58'],['#602c23','#995034','#d17d4d'],
  ['#aa5638','#df8a50','#ffc57c'],['#4c2727','#804032','#b96545'],
  ['#8c4935','#d37952','#ffaf79']
];
const hair=[['#2e2229','#5e3940'],['#442325','#89412e'],['#271f29','#46384b'],
  ['#625358','#d5c4aa'],['#633324','#be6438'],['#312028','#654332']];
const coats={
  player:['#263543','#345367','#547783'],
  elder:['#403139','#66424a','#935542'],
  woodcutter:['#5c2527','#9e3629','#e86538'],
  cook:['#504536','#a58f6c','#e3cd99'],
  herder:['#414632','#677338','#a5a451'],
  weaver:['#42364e','#6c577c','#a589ab'],
  farmer:['#464037','#6e5640','#ab7642'],
  fisher:['#243335','#315048','#51736a']
};

// Each palette runs from shadow to highlight. The same recipe feeds both views.
const village={shape:'compact',skin:['#ac633f','#e39c5b','#f6bf79'],hair:['#482b25','#76432b'],style:'fringe'};
const base={
  shape:'round',skin:skins[2],hair:hair[5],style:'crop',hat:null,beard:null,
  outfit:'tunic',coat:dyes[0],tool:null,width:6,height:0
};
export function character(parts){
  const look={...base,...parts};
  look.feminine??=look.gender==='female';
  look.hand??=look.skin[1];
  look.hatColor??=look.coat;
  look.background??=look.coat[0];
  return look;
}

export const cast={
  master:character({gender:'male',...village,shape:'long',hair:['#a69a89','#eee2c5'],beard:'long',outfit:'robe',coat:['#262337','#50415c','#b58a52'],height:2}),
  player:character({gender:'male',...village,outfit:'traveller',coat:coats.player,style:'tousled'}),
  elder:character({gender:'male',...village,hair:['#968777','#d7cfb5'],beard:'long',outfit:'robe',coat:coats.elder,tool:'cane'}),
  woodcutter:character({gender:'male',...village,hat:'cap',background:'#47232a',outfit:'work',coat:coats.woodcutter,tool:'axe'}),
  farmer:character({gender:'female',...village,shape:'broad',hair:['#7e452d','#be7542'],style:'braids',hat:'field',outfit:'work',coat:coats.farmer,tool:'grain'}),
  herder:character({gender:'female',...village,shape:'round',style:'waves',hair:['#80502d','#d79a51'],hat:'bonnet',coat:coats.herder,outfit:'work',tool:'crook'}),
  cook:character({gender:'male',...village,hat:'wool',coat:coats.cook,outfit:'work',tool:'pot'}),
  weaver:character({gender:'female',...village,shape:'long',style:'ponytail',hair:['#392735','#844d58'],hat:'wrap',earring:true,coat:coats.weaver,outfit:'work',tool:'yarn'}),
  fisher:character({gender:'male',...village,hat:'patched',coat:coats.fisher,outfit:'work',tool:'rod'}),
  healer:character({gender:'female',
    shape:'oval',skin:['#975b43','#c38458','#e7ac78'],hair:['#57464d','#c8b4a0'],style:'silver',hairBase:'#74636a',jewel:'#e5ba69',
    hat:'feathers',hatColor:['#503843','#d1ad61','#7cceb2'],outfit:'shawl',
    coat:['#3c2748','#79578c','#bfa0c2'],tool:'orb',height:4,hand:'#c18252',background:'#49394f'
  })
};

export const islanders=[
  {name:'Lior',gender:'male'},{name:'Mika',gender:'female'},{name:'Eren',gender:'male'},
  {name:'Hana',gender:'female'},{name:'Nima',gender:'female'},{name:'Rafi',gender:'male'},
  {name:'Kesh',gender:'male'},{name:'Yara',gender:'female'},{name:'Nuri',gender:'male'},
  {name:'Aven',gender:'male'},{name:'Mira',gender:'female'},{name:'Dara',gender:'female'},
  {name:'Sela',gender:'female'},{name:'Iren',gender:'male'},{name:'Runa',gender:'female'},
  {name:'Kato',gender:'male'},{name:'Luma',gender:'female'},{name:'Zari',gender:'female'},
  {name:'Nash',gender:'male'},{name:'Tavi',gender:'male'},{name:'Oren',gender:'male'},
  {name:'Veya',gender:'female'},{name:'Sima',gender:'female'},{name:'Rian',gender:'male'},
  {name:'Amra',gender:'female'},{name:'Hali',gender:'female'},{name:'Toren',gender:'male'},
  {name:'Jessa',gender:'female'},{name:'Raya',gender:'female'},{name:'Maren',gender:'female'},
  {name:'Nilo',gender:'male'},{name:'Kira',gender:'female'},{name:'Teren',gender:'male'},
  {name:'Lina',gender:'female'},{name:'Ivo',gender:'male'},{name:'Sana',gender:'female'},
  {name:'Deni',gender:'male'},{name:'Asha',gender:'female'},{name:'Nera',gender:'female'},
  {name:'Zeno',gender:'male'},{name:'Arin',gender:'male'},{name:'Lani',gender:'female'},
  {name:'Nami',gender:'female'},{name:'Rilo',gender:'male'},{name:'Yani',gender:'female'},
  {name:'Tova',gender:'female'},{name:'Esha',gender:'female'},{name:'Rami',gender:'male'},
  {name:'Tari',gender:'female'},{name:'Nira',gender:'female'},{name:'Rika',gender:'female'},
  {name:'Ansel',gender:'male'},{name:'Milo',gender:'male'},{name:'Esra',gender:'female'},
  {name:'Vani',gender:'female'},{name:'Kavi',gender:'male'},
  {name:'Reader',gender:'male',variant:97},{name:'Physician',gender:'male',variant:98},
  {name:'Gravedigger',gender:'male',variant:99},{name:'Aunt Ida',gender:'female',variant:100},
  {name:'Pallbearer',gender:'male',variant:101},{name:'Florist',gender:'female',variant:102},
  {name:'Old friend',gender:'male',variant:103},{name:'Neighbour',gender:'female',variant:104},
  {name:'Mourner',gender:'female',variant:105},{name:'Oswald',gender:'male',variant:106},
  {name:'Bartholomew',gender:'male',variant:107}
];
export const boatCrew=[
  {name:'Soren',gender:'male',variant:56},{name:'Ilya',gender:'female',variant:57},{name:'Tala',gender:'female',variant:58}
];

export const underhavenResidents=[
  {name:'Elspeth',gender:'female',variant:59},
  {name:'Beatrice',gender:'female',variant:60},
  {name:'Silas',gender:'male',variant:61},
  {name:'Una',gender:'female',variant:62},
  {name:'Orla',gender:'female',variant:63},
  {name:'Hector',gender:'male',variant:64},
  {name:'Mabel',gender:'female',variant:65},
  {name:'Idris',gender:'male',variant:66},
  {name:'Moss',gender:'male',variant:67},
  {name:'Nellie',gender:'male',variant:68},
  {name:'Opal',gender:'female',variant:69},
  {name:'Cyril',gender:'male',variant:70},
  {name:'Rowan',gender:'male',variant:71},
  {name:'Petra',gender:'female',variant:72},
  {name:'Fenn',gender:'male',variant:73},
  {name:'Iona',gender:'female',variant:74},
  {name:'Bramwell',gender:'male',variant:75},
  {name:'Vesper',gender:'female',variant:76},
  {name:'Jasper',gender:'male',variant:77},
  {name:'Mavis',gender:'female',variant:78},
  {name:'Cora',gender:'female',variant:79},
  {name:'Sable',gender:'female',variant:80},
  {name:'Alden',gender:'male',variant:81},
  {name:'Agnes',gender:'female',variant:82},
  {name:'Ivolette',gender:'female',variant:83},
  {name:'Rufus',gender:'male',variant:84},
  {name:'Astrid',gender:'female',variant:85},
  {name:'Fenna',gender:'female',variant:86},
  {name:'Cedric',gender:'male',variant:87},
  {name:'Nessa',gender:'female',variant:88},
  {name:'Edda',gender:'female',variant:89},
  {name:'Horace',gender:'male',variant:90},
  {name:'Iris',gender:'female',variant:91},
  {name:'Ada',gender:'female',variant:92},
  {name:'Caspar',gender:'male',variant:93},
  {name:'Elowen',gender:'female',variant:94},
  {name:'Ivor',gender:'male',variant:95},
  {name:'Maeve',gender:'female',variant:96}
];

const styles=['bun','crop','curls','crop','braids','crop','crop','knot','crop','crop','flowers','crest'];
const hats=[null,'straw',null,'wrap',null,null,'scarf',null,'hood',null,null,null];
const looseStyles=['waves','ponytail','braids','curls','waves','bun'];
function resident(i,gender){
  const j=i%styles.length;
  const female=gender==='female';
  const style=female&&styles[j]==='crop'?looseStyles[Math.floor(i/2)%looseStyles.length]:styles[j];
  return character({
    gender,
    shape:['round','broad','long'][Math.floor(i/4)%3],skin:skins[(i*3)%skins.length],
    hair:hair[(i+Math.floor(i/12)*2)%hair.length],style,hat:hats[j],hatColor:hats[j]==='straw'?['#593028','#cf8536','#f9c459']:undefined,
    beard:!female&&j===5?'short':null,earring:i%2===0,
    coat:dyes[(i*5+Math.floor(i/8))%dyes.length],
    outfit:['dress','satchel','tunic'][i%3],tool:i%7===2?'stick':i%7===4?'fruit':null,
    width:[6,5,7,5,6][i%5],height:[0,2,-2,1,-1,3,-2][i%7]
  });
}

const residents={islander:[],boatman:[]};
export function appearance(speaker){
  const {id,variant=0}=typeof speaker==='string'?{id:speaker}:speaker;
  if(Object.hasOwn(cast,id))return cast[id];
  if(id==='islander'||id==='boatman'){
    const member=id==='islander'?(variant<56?islanders[variant]:variant>=97?islanders.find(o=>o.variant===variant):underhavenResidents.find(o=>o.variant===variant)):boatCrew.find(o=>o.variant===variant);
    return residents[id][variant]??=resident(variant,member?.gender??'male');
  }
  throw Error('Missing character appearance: '+id);
}
