import {climb,climbStep,onDeck} from './platforms.js';
import {helped,canSail} from './journey.js';
import {types} from '../content/entities.js';
import {conversation,observations,launchLesson} from './story.js';
import {withinReach,routeTo,move} from './navigation.js';
import {collect} from './inventory.js';

export function verb(o,s) {
  const t = types[o.id];
  if(o.id==='treehouse')return s.deck?'Descend':'Climb';
  if (t.talkative) return 'Speak to';
  if (t.choppable) return s.inventory.axe?'Chop':'Examine';
  if (t.gatherable) return 'Gather';
  if (t.group==='animals' && s.inventory.grain && !s.fed.has(o.uid)) return 'Feed';
  return 'Examine';
}

export function interact(s,o) {
  if(s.climb)return;
  if(s.deck && o===s.deck)return climb(s,o);
  if (!o || types[o.id].scenery || s.removed.has(o.uid) || !withinReach(s.player,o)) return;
  const t = types[o.id];
  if(o.id==='treehouse')return climb(s,o);
  if (t.talkative) return conversation(s,o.id,t.name);
  if (t.choppable && !s.inventory.axe)return 'You need an axe. Ask Bram on the west side of the clearing.';
  if (t.choppable) return collect(s,o,'wood',2);
  if (t.gatherable) return collect(s,o,t.yields);
  if (t.group==='animals') {
    if(s.exploring && !s.inventory.grain)return 'The cow goes back to grazing.';
    if (!s.fed.has(o.uid) && s.inventory.grain) {
      s.inventory.grain--;
      s.fed.add(o.uid);
      return o.id==='cow' ? 'A rough tongue brushes your palm.' : 'The hen pecks up the grain.';
    }
    return s.fed.has(o.uid) ? 'Already fed.' : 'Try bringing barley from the field.';
  }
  if(o.repair==='farmer')return helped(s,o.repair)?'The new rails hold firm.':'A hen could walk straight through that gap.';
  if(o.repair==='herder')return helped(s,o.repair)?'Lift and turn. Buttercup hasn’t worked it out yet.':'The latch lifts with a nudge.';
  return observations[o.id];
}

export function stop(s) {
  s.target = null;
  s.route = [];
  s.player.moving = false;
}

export function walkTo(map,s,point,o=null) {
  if(s.climb || (o && types[o.id].scenery))return;
  if(s.deck){
    if(onDeck(s.deck,point.x,point.y))o=null;
    else if(o===s.deck)return climb(s,o);
    else return 'Descend the ladder first.';
  }
  stop(s);
  if (o && withinReach(s.player,o)) return interact(s,o);
  if(!o && map.cliff?.(point.x,point.y)<=0)return 'The cliff is too steep.';
  if (!o && map.water(point.x,point.y)) {
    if(map.exploring)return 'Your raft is moored in the bay.';
    if (!canSail(s)) return s.inventory.raft ? launchLesson(s) : 'You need a raft to leave the shore.';
  }
  const route = routeTo(map,s,o || point,Boolean(o));
  if (!route) return 'No clear path. Try another approach.';
  s.target = o;
  s.route = route;
}

export function advance(map,s,dx,dy,dt,run=false) {
  if(s.climb)return climbStep(s,dt);
  if(!s.exploring && (dx||dy) && s.inventory.raft && !canSail(s) &&
      map.water(s.player.x+dx*.33,s.player.y+dy*.33))return launchLesson(s);
  const message = move(map,s,dx,dy,dt,run);
  if(map.destination && !s.departed && map.depth(s.player.x,s.player.y)<-4){
    s.departed=true;
    stop(s);
    return {destination:map.destination};
  }
  if (s.target && !s.route.length) {
    const obj = s.target;
    s.target = null;
    return interact(s,obj);
  }
  return message;
}
