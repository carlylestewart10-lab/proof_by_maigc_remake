import {plantSpaced} from '../../game/growth.js';
import {rng,noise} from '../../random.js';
import {pairedSites,opposite} from '../../game/correspondence.js';

// A small paired lighting study, separate from the campaign and save files.
const bounds={width:52,height:38};
const sites=pairedSites(bounds,{
  landing:{surface:{x:26,y:19}},
  west:{surface:{x:16,y:19}},
  east:{surface:{x:35,y:18}},
  north:{surface:{x:30,y:7}},
  south:{surface:{x:24,y:23}},
  far:{surface:{x:41,y:26}},
  cove:{surface:{x:11,y:26}}
});
const shore=[[2,15],[8,6],[19,4],[34,5],[41,3],[49,10],[50,20],[46,29],[39,34],[32,33],[27,28],[21,30],[13,33],[5,29]];
const paths=[[[8,24],[15,20],[18,16],[26,19],[30,18],[34,17],[44,21]],
  [[28,11],[25,14],[26,19],[23,23],[20,26],[12,27]],
  [[26,19],[31,23],[41,27]]];
const cyan=[45,249,232],amber=[255,143,53],purple=[157,87,251];
const cave={
  tint:'#23143b19',edge:[7,6,28],shade:.56,shadow:.68,
  ground:{
    sea:['#080c21','#0a1128','#101b37','#102b46','#103c57','#175771','#217988','#52bbb7'],
    turf:['#101227','#111b30','#13273b','#143442','#1b434c','#225655','#31685e'],
    earth:['#222038','#302941','#403650','#524365','#635574','#776484'],
    rock:['#28233b','#34314b','#45405c','#5b5478','#746d93'],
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
const field=noise(981);
function grove(lower){
  const coords=lower?sites.below:sites.above;
  const orient=(x,y)=>lower?opposite(bounds,{x,y}):{x,y};
  return {
    ...bounds,id:lower?'grove-below':'grove-above',exploring:true,
    name:lower?'Underhaven':'Crescent Bay',spawn:coords.landing,sites:coords,
    coast:shore,paths,inverted:lower,
    environment:lower?cave:{air:[{seed:17,spacing:85,colour:'#f4d690'}]},
    populate({put,path,depth}){
      for(const [key,site] of Object.entries(coords)){
        if(key==='landing')continue;
        const {x,y}=site;
        put(lower?'rootHome':'tent',x,y,Math.floor(x)%6);
      }
      const r=rng(8988);
      // Candidate tests use surface coordinates on both sides. Each side
      // can still choose independent decorative vegetation and materials.
      plantSpaced(1100,()=>{
        const a=r()*bounds.width,b=r()*bounds.height;
        const {x,y}=orient(a,b);
        if(depth(x,y)<1.6||path(x,y)<2.5||Math.hypot((a-26)/14,(b-19)/10)<1)return;
        if(Object.values(sites.above).some(c=>Math.abs(c.x-a)<5.7&&Math.abs(c.y-b)<10))return;
        return {x,y,gap:3.7+field(a/8,b/8)};
      },(x,y,i)=>put(lower?'rootSpire':'banyan',x,y,i%10));
      const scatter=rng(724);
      for(let i=0;i<660;i++){
        const x=scatter()*bounds.width,y=scatter()*bounds.height;
        if(depth(x,y)<1.25||path(x,y)<1.35||field(x/4,y/4)<-.32)continue;
        if(Object.values(coords).some(c=>Math.hypot(c.x-x,c.y-y)<2.35))continue;
        const lit=i%6===0;
        put(lower?(lit?'glowcaps':'plume'):'fern',x,y,i%12);
      }
      for(const [x,y] of [[20,18],[31,16],[32,22],[23,21],[28.6,20.7],[15,23],[34.6,19.5]]){
        put(lower?'glowcaps':'fern',x,y,x|0);
      }
    }
  };
}
export const upperGrove=grove(false),lowerGrove=grove(true);
