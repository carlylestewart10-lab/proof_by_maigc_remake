import {order} from '../content/passage.js';
import {passageInteraction} from './passage.js';
import {moveOnLadder,onDeck,sameLevel} from './platforms.js';
import {helped,canSail} from './journey.js';
import {types} from '../content/entities.js';
import {conversation,observations,launchLesson} from './story.js';
import {withinReach,routeTo,move,canStand,inBounds} from './navigation.js';
import {collect} from './inventory.js';

export function verb(o,s) {
  const t = types[o.id];
  if(o.id==='caveExit')return 'Climb';
  if(o.id==='monkey')return 'Catch';
  if (t.talkative) return 'Speak to';
  if (t.choppable) return s.inventory.axe?'Chop':'Examine';
  if (t.gatherable) return 'Gather';
  if (t.group==='animals' && s.inventory.grain && !s.fed.has(o.uid)) return 'Feed';
  return 'Examine';
}

export function interact(s,o) {
  if(s.climb)return;
  if(o && !sameLevel(s.deck,o.deck))return;
  if (!o || o.hidden || types[o.id].scenery || s.removed.has(o.uid) || !withinReach(s.player,o)) return;
  const t = types[o.id];
  if(s.flight)return;
  // The monkey and the basket share a footprint on the second attempt.
  if(o.id==='basket'&&s.passage===order.bait&&!s.bay.monkeyFled)o={id:'monkey'};
  const story=passageInteraction(s,o);
  if(story||o.id==='monkey')return story;
  if (t.talkative) return conversation(s,o.id,o.name||t.name,o.voice,o);
  if (t.choppable && !s.inventory.axe)return s.bay?'You need an axe to chop this tree.':'You need an axe. Ask Bram on the west side of the clearing.';
  if (t.choppable) return collect(s,o,'wood',2);
  if (t.gatherable) return collect(s,o,t.yields);
  if (t.group==='animals') {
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
  if(s.deck && !onDeck(s.deck,point.x,point.y) && !o)return 'Descend the ladder first.';
  if(o&&!sameLevel(s.deck,o.deck))return 'Find a ladder to reach that landing.';
  stop(s);
  if(!o&&!inBounds(map,point.x,point.y))return 'You cannot travel beyond this map.';
  if (o && withinReach(s.player,o)) return interact(s,o);
  if(!s.deck && !o && map.cliff?.(point.x,point.y)<=0)return 'The cliff is too steep.';
  if (!s.deck && !o && map.water(point.x,point.y) && !canSail(s)) {
    return s.inventory.raft && !s.bay ? launchLesson(s) : 'You need a raft to leave the shore.';
  }
  const route = routeTo(map,s,o || point,Boolean(o));
  if (!route) return 'No clear path. Try another approach.';
  s.target = o;
  s.route = route;
}

export function advance(map,s,dx,dy,dt,run=false) {
  if(map.exploring && moveOnLadder(map,s,dy,dt,canStand))return;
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
