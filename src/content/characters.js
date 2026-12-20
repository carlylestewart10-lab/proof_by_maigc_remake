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
const base={
  shape:'round',skin:skins[2],hair:hair[5],style:'crop',hat:null,beard:null,
  outfit:'tunic',coat:dyes[0],tool:null,width:6,height:0
};
export function character(parts){
  const look={...base,...parts};
  look.hand??=look.skin[1];
  look.hatColor??=look.coat;
  look.background??=look.coat[0];
  return look;
}

export const cast={
  player:character({outfit:'traveller',coat:coats.player,style:'tousled'}),
  elder:character({shape:'long',hair:hair[3],style:'waves',beard:'long',outfit:'robe',coat:coats.elder,tool:'cane'}),
  woodcutter:character({shape:'broad',skin:skins[4],hair:hair[4],beard:'short',hat:'cap',outfit:'work',coat:coats.woodcutter,tool:'axe'}),
  farmer:character({style:'braids',hair:hair[4],hat:'field',hatColor:dyes[2],outfit:'work',coat:coats.farmer,tool:'grain'}),
  herder:character({style:'waves',hair:['#74442a','#cc914a'],hat:'bonnet',smile:true,coat:coats.herder,outfit:'work',tool:'crook'}),
  cook:character({shape:'broad',style:'curls',hat:'wool',smile:true,coat:coats.cook,outfit:'work',tool:'pot'}),
  weaver:character({shape:'long',skin:skins[4],style:'braids',hair:hair[2],hat:'wrap',earring:true,coat:coats.weaver,outfit:'work',tool:'yarn'}),
  fisher:character({shape:'long',skin:skins[0],style:'waves',hair:['#443937','#ac9884'],hat:'patched',beard:'rough',coat:coats.fisher,outfit:'work',tool:'rod'}),
  healer:character({
    shape:'oval',skin:['#975b43','#c38458','#e7ac78'],hair:['#57464d','#c8b4a0'],style:'silver',hairBase:'#74636a',jewel:'#e5ba69',
    hat:'feathers',hatColor:['#503843','#d1ad61','#7cceb2'],outfit:'shawl',
    coat:['#3c2748','#79578c','#bfa0c2'],tool:'orb',height:4,hand:'#c18252',background:'#49394f'
  })
};

const styles=['bun','crop','curls','crop','braids','crop','crop','knot','crop','crop','flowers','crest'];
const hats=[null,'straw',null,'wrap',null,null,'scarf',null,'hood',null,null,null];
function resident(i){
  const j=i%styles.length;
  return character({
    shape:['round','broad','long'][Math.floor(i/4)%3],skin:skins[(i*3)%skins.length],
    hair:hair[(i+Math.floor(i/12)*2)%hair.length],style:styles[j],hat:hats[j],
    beard:j===5?'short':null,earring:i%2===0,
    coat:dyes[(i*5+Math.floor(i/8))%dyes.length],
    outfit:['dress','satchel','tunic'][i%3],tool:i%7===2?'stick':i%7===4?'fruit':null,
    width:[6,5,7,5,6][i%5],height:[0,2,-2,1,-1,3,-2][i%7]
  });
}

const residents=[];
export function appearance(speaker){
  const {id,variant=0}=typeof speaker==='string'?{id:speaker}:speaker;
  if(Object.hasOwn(cast,id))return cast[id];
  if(id==='islander'||id==='boatman')return residents[variant]??=resident(variant);
  throw Error('Missing character appearance: '+id);
}
