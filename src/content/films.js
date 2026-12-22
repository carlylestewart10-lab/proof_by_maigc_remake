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
        sounds:[[1,'chime'],[2.2,'stone'],[4.55,'thud']]};
    }
    case 'burn':return {duration:9,
      camera:[[0,x,y-1,216],[1.6,18.45,13.65,113],[4.2,18.8,13.5,103],[5.4,19.6,13.7,114],[8.9,19.6,14,137]],
      cast:{player:[[0,x,y],[1.3,16.7,14.6,'right'],[5.4,16.7,14.6,'right'],[6,18.1,15.9,'right'],[6.45,19.3,15.9,'right']],
        master:[[0,18.1,14,'down',false],[1.2,18.1,14,'left'],[4,18.1,14,'right']]},
      effects:[[1.25,9,'handOff'],[1.25,2.35,'arc',{from:[17.05,13.85],to:[17.85,13.3],rise:4,turn:0}],
        [2.35,4.32,'pages',{anchor:'master'}],
        [4.32,5.22,'arc',{from:[18.45,13.2],to:[20.5,14.6],rise:26,turn:1}],
        [5.13,9,'blaze',{anchor:'fire'}],[5.65,7.7,'cry',{anchor:'player',text:'NO!'}]],
      sounds:[[2.45,'paper'],[3.4,'paper'],[4.4,'paper'],[5.15,'flame'],[5.8,'thud']]};
    case 'desk':return {duration:3.9,
      camera:[[0,19,14,163],[3.8,23.4,13.4,185]],
      cast:{master:[[0,18.1,14],[.75,18.5,12.3],[3.2,24.5,12.3],[3.8,25.2,13.6,'down']]}};
    case 'lens':return {duration:5,camera:[[0,25.2,13,163],[4.9,25.2,13,130]],
      effects:[[0,5,'artifact',{anchor:'master',title:'Lens of Unbinding'}]],sounds:[[.6,'chime'],[4.5,'page']]};
    case 'parcel':return {duration:12,
      camera:[[0,25,13,198],[2,27.7,15.2,130],[4,27.7,15.2,130],[6.1,27,12,110],[11,27,12,102]],
      cast:{master:[[0,25.2,13.6],[1.8,27.1,16.5,'right'],[3.7,27.1,16.5,'up'],[5.8,26.9,13.45,'up']],
        player:[[0,x,y],[2.1,24.9,15.5,'right'],[4.6,24.9,15.5],[6,25.6,13.7,'right']]},
      effects:[[2,12,'lid',{anchor:'seaChest'}],[3.2,5.8,'bundle',{anchor:'master'}],
        [5.8,6.6,'unwrap',{anchor:'study'}],[6.6,12,'cover',{name:s.name||'✧'}],[10.8,12,'fade']],
      sounds:[[2,'thud'],[3.4,'paper'],[5.8,'paper'],[7,'chime']]};
    default:throw Error('Unknown cutscene '+id);
  }
}
