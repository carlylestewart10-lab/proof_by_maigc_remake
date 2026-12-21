import test from 'node:test';
import assert from 'node:assert/strict';
import {upperGrove,lowerGrove} from '../src/content/places/grove.js';
import {opposite,pairedSites} from '../src/game/correspondence.js';
import {makeMap} from '../src/game/terrain.js';
import {canStand} from '../src/game/navigation.js';
import {newGame} from '../src/game/state.js';

test('both groves share terrain, named sites and trees through a reversible half turn',()=>{
  const a=makeMap(upperGrove),b=makeMap(lowerGrove);
  for(const m of [a,b])assert.ok(canStand(m,newGame(m),m.spawn.x,m.spawn.y));
  for(const [name,p] of Object.entries(a.sites)){
    assert.deepEqual(opposite(a,p),b.sites[name]);
    assert.deepEqual(opposite(b,b.sites[name]),p);
  }
  const offset={x:1,y:3};
  assert.deepEqual(pairedSites(a,{trunk:{surface:a.spawn,underside:offset}}).below.trunk,offset);
  for(let x=1;x<a.width;x++)for(let y=1;y<a.height;y++){
    const q=opposite(a,{x,y});
    assert.equal(a.depth(x,y),b.depth(q.x,q.y));
    assert.equal(a.path(x,y),b.path(q.x,q.y));
  }
  const trees=a.objects.filter(o=>o.id==='banyan').map(o=>opposite(a,o));
  assert.ok(trees.length);
  assert.deepEqual(trees,b.objects.filter(o=>o.id==='rootSpire').map(({x,y})=>({x,y})));
});
