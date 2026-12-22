import {masterSeat,handover} from './places/cave.js';

// Each clip is a timeline of simultaneous tracks, in seconds. Cast entries
// refer to an entity ID or UID. Effects can follow any member of the cast.
export function filmFor(id,map,s){
  const {x,y}=s.player;
  const at=name=>map.objects.find(o=>o.id===name);
  switch(id){
    case 'gate':{
      const gate=at('gate'),u=gate.x,v=gate.y;
      return {duration:6,camera:[[0,x,y-1,253],[1.6,u,v-2.7,151],[4.7,u,v-2.7,151],[6,x,y-1,253]],
        cast:{player:[[0,x,y,'up']]},
        effects:[[0,6,'door',{anchor:'gate',start:2.25,end:4.65}],
          [1,5.8,'runes',{anchor:'gate'}],[2.15,5.45,'dust',{anchor:'gate'}]],
        sounds:[[1,'gate'],[2.2,'stone']]};
    }
    case 'burn':return {duration:9,
      camera:[[0,x,y-1,216],[1.6,18.45,13.65,113],[4.2,18.8,13.5,103],[5.4,19.6,13.7,114],[8.9,19.6,14,137]],
      cast:{player:[[0,x,y],[1.3,16.7,14.6,'right'],[5.4,16.7,14.6,'right'],[6,18.1,15.9,'right'],[6.45,19.3,15.9,'right']],
        master:[[0,masterSeat.x,masterSeat.y,masterSeat.face,masterSeat.standing],[1.2,18.1,14,'left'],[4,18.1,14,'right']]},
      effects:[[1.25,9,'handOff'],[1.25,2.35,'arc',{from:[17.05,13.85],to:[17.85,13.3],rise:4,turn:0}],
        [2.35,4.32,'pages',{anchor:'master'}],
        [4.32,5.22,'arc',{from:[18.45,13.2],to:[20.5,14.6],rise:26,turn:1}],
        [5.13,9,'blaze',{anchor:'fire'}],[5.65,7.7,'cry',{anchor:'player',text:'NO!'}]],
      sounds:[[2.45,'paper'],[3.4,'paper'],[4.4,'paper'],[5.15,'flame'],[5.8,'thud']]};
    case 'parcel':return {duration:12,
      camera:[[0,19,14,198],[3.8,26.9,15.4,146],[6.6,27.2,15.5,114],[11,27.2,15.5,102]],
      cast:{master:[[0,masterSeat.x,masterSeat.y,masterSeat.face,masterSeat.standing],[.4,18.1,14],[1.5,20,17.2],[3.9,27.1,16.5,'right'],[5.35,handover.master.x,handover.master.y,handover.master.face]],
        player:[[0,x,y],[.9,x,y],[1.9,21,16.1],[3.95,handover.player.x,handover.player.y,handover.player.face]]},
      effects:[[4,12,'lid',{anchor:'seaChest'}],[4.9,5.8,'bundle',{anchor:'master'}],
        [5.8,6.6,'unwrap',{anchor:'master'}],[6.6,12,'cover',{name:s.name||'✧'}],[10.8,12,'fade']],
      sounds:[[4,'thud'],[4.9,'paper'],[5.8,'paper'],[7,'chime']]};
    default:throw Error('Unknown cutscene '+id);
  }
}
