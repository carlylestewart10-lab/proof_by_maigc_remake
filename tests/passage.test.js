import test from 'node:test';
import assert from 'node:assert/strict';
import {crescent} from '../src/content/places/crescent.js';
import {underhaven} from '../src/content/places/underhaven.js';
import {makeMap} from '../src/game/terrain.js';
import {newGame,packSave,loadGame} from '../src/game/state.js';
import {passage} from '../src/content/passage.js';
import {passageInteraction,doorOpen} from '../src/game/passage.js';
import {routeTo} from '../src/game/navigation.js';
import {objective} from '../src/game/journey.js';

test('each passage target is unique and reachable, and the ending grants no proof credit',()=>{
  for(const place of [crescent,underhaven]){
    const map=makeMap(place),s=newGame(map);
    for(const [i,[side,target]] of passage.entries()){
      if(side!==map.id)continue;
      s.passage=i;
      assert.deepEqual(objective(s).targets,[target]);
      const matches=map.objects.filter(o=>(o.name||o.id)===target);
      assert.equal(matches.length,1,target);
      const [o]=matches;
      assert.ok(routeTo(map,s,o,true),target+' on '+side);
      const page=passageInteraction(s,o);
      assert.equal(s.passage,i);
      const reply=page.next();
      assert.equal(loadGame(packSave(s),map).passage,i+1);
      if(i===passage.length-1)assert.match(reply.next().text,/Forty-seven/);
    }
    assert.ok(doorOpen(s));
    assert.deepEqual(s.proofs,{});
  }
});
