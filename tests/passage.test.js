import test from 'node:test';
import assert from 'node:assert/strict';
import {crescent} from '../src/content/places/crescent.js';
import {underhaven} from '../src/content/places/underhaven.js';
import {makeMap} from '../src/game/terrain.js';
import {newGame,packSave,loadGame} from '../src/game/state.js';
import {stageActors} from '../src/game/procession.js';
import {scenes} from '../src/content/passage.js';
import {passageInteraction,doorOpen} from '../src/game/passage.js';
import {routeTo} from '../src/game/navigation.js';
import {objective} from '../src/game/journey.js';

test('each passage target is unique and reachable, and the ending grants no proof credit',()=>{
  for(const place of [crescent,underhaven]){
    const map=makeMap(place),s=newGame(map);
    for(const [i,[key,side,target]] of scenes.entries()){
      if(side!==map.id)continue;
      s.passage=i;stageActors(map,s);
      assert.deepEqual(objective(s).targets,[target]);
      const matches=map.objects.filter(o=>(o.name||o.id)===target);
      assert.equal(matches.length,1,target);
      const [o]=matches;
      assert.ok(routeTo(map,s,o,true),target+' on '+side);
      const page=passageInteraction(s,o);
      assert.equal(s.passage,i);
      let reply=page;
      while(s.passage===i)reply=reply.choices?reply.choices[0].next():reply.next();
      assert.equal(loadGame(packSave(s),map).passage,i+1);
      if(i===scenes.length-1){
        while(reply.next)reply=reply.next();
        assert.match(reply.text,/Forty-seven/);
      }
    }
    assert.ok(doorOpen(s));
    assert.deepEqual(s.proofs,{});
  }
});
