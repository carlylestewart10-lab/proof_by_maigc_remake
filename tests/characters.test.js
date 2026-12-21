import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {appearance,cast,character,islanders,boatCrew} from '../src/content/characters.js';
import {crescent} from '../src/content/places/crescent.js';
import {makeMap} from '../src/game/terrain.js';
import {portrait} from '../src/art/portraits.js';
import {characterSprite,compose,eyeHeight} from '../src/art/islanders.js';
import {shapes} from '../src/art/heads.js';

// Integer raster for the two operations used by character art. Check final
// visible pixels, including crop, overdraw and the order of facial features.
function canvas(){
  const c={};
  c.getContext=()=>{
    if(c.ctx)return c.ctx;
    const {width:w,height:h}=c;
    const pixels=c.pixels=new Uint32Array(w*h);
    return c.ctx={canvas:c,
      fillRect(x,y,width,height){
        const color=parseInt(this.fillStyle.slice(1)+'ff',16);
        for(let j=Math.max(y,0);j<Math.min(h,y+height);j++)
          for(let i=Math.max(x,0);i<Math.min(w,x+width);i++)pixels[j*w+i]=color;
      },
      drawImage(src,x,y,a,b,u,v,width,height){
        for(let j=0;j<height;j++)for(let i=0;i<width;i++){
          const color=src.pixels[(y+Math.floor(j*b/height))*src.width+x+Math.floor(i*a/width)];
          if(color)pixels[(j+v)*w+i+u]=color;
        }
      }
    };
  };
  return c;
}
globalThis.document={createElement:canvas};

test('Adaria retains the original 16 world frames and four expressions',()=>{
  const hash=createHash('sha256');
  const record=c=>hash.update(Buffer.from(c.pixels.buffer));
  for(const face of ['down','left','right','up'])for(let n=0;n<4;n++)
    record(characterSprite({id:'healer',face},n,{inventory:{}}));
  for(let n=0;n<4;n++)record(portrait('healer',{talk:n&1,blink:n&2}));
  assert.equal(hash.digest('hex'),'9214671e965c98c0a67bdf0aad3409c33ff5959d16cf74e87b7d2e85db43ce3c');
});

test('every face speaks below its eyes, independently of height, hat and beard',()=>{
  const crowd=makeMap(crescent).residents.filter(o=>['islander','boatman'].includes(o.id));
  const seen=new Set();
  for(const who of [...Object.keys(cast),...crowd]){
    const idle=portrait(who).pixels;
    const changed=expression=>{
      const frame=portrait(who,expression).pixels;
      return Array.from(frame,(c,i)=>c!==idle[i]?Math.floor(i/40):-1).filter(y=>y>=0);
    };
    const eyes=changed({blink:true}),mouth=changed({talk:true});
    assert.ok(eyes.length&&mouth.length&&Math.max(...eyes)<Math.min(...mouth),JSON.stringify(who));
    const signature=Buffer.from(idle.buffer).toString('base64');
    assert.ok(!seen.has(signature),'Duplicate portrait: '+(who.name||who));
    seen.add(signature);
    if(who.id)assert.deepEqual(appearance(who),appearance({id:who.id,variant:who.variant}));
  }
});

test('the traveller keeps the pre-rework face and hair in every direction and stride',()=>{
  const hash=createHash('sha256');
  for(const face of ['down','left','right','up'])for(let n=0;n<4;n++){
    const c=characterSprite({id:'player',face},n,{inventory:{}});
    for(let y=-32;y< -15-n%2;y++){
      const centre=(c.height+y)*c.width+c.width/2;
      hash.update(Buffer.from(c.pixels.slice(centre-8,centre+8).buffer));
    }
  }
  assert.equal(hash.digest('hex'),'dc310d8150e9ec0f7ebd9dd18249d4a3407784529218eb7d4499634e58571705');
});

test('sideways eyes remain separated at world scale',()=>{
  const crowd=makeMap(crescent).residents.filter(o=>['islander','boatman'].includes(o.id));
  for(const o of [...Object.keys(cast).map(id=>({id})),...crowd]){
    const look=appearance(o);
    if(look.shape==='oval')continue; // Covered by the original-frame test.
    const c=characterSprite({...o,face:'right'},0,{inventory:{}});
    const start=(c.height-20-look.height)*c.width+c.width/2;
    const compact=look.shape==='compact',ink=compact?0x201c24ff:0x211c26ff;
    assert.equal(c.pixels[start+(compact?1:2)],ink,o.name||o.id);
    assert.notEqual(c.pixels[start+(compact?3:4)],ink,o.name||o.id);
    assert.equal(c.pixels[start+(compact?4:5)],ink,o.name||o.id);
  }
});


test('gender and expression stay consistent from the roster to dialogue',()=>{
  const crowd=makeMap(crescent).residents.filter(o=>['islander','boatman'].includes(o.id));
  const roster=new Map([...islanders,...boatCrew].map(o=>[o.name,o.gender]));
  for(const o of crowd){
    assert.equal(appearance(o).gender,roster.get(o.name));
    assert.equal(appearance({id:o.id,variant:o.variant}).gender,roster.get(o.name));
  }
  for(const look of Object.values(cast))assert.ok(look.gender);
  assert.equal(character({gender:'female'}).feminine,true);
  assert.equal(character({gender:'female',feminine:false}).feminine,false);
  for(const id of ['farmer','herder','weaver']){
    assert.equal(cast[id].gender,'female');
    assert.notDeepEqual(portrait(id).pixels,portrait(id,{talk:true}).pixels);
  }
});

test('resting mouths have no raised smile corners in the world or portrait source',()=>{
  const crowd=makeMap(crescent).residents.filter(o=>['islander','boatman'].includes(o.id));
  for(const who of [...Object.keys(cast),...crowd]){
    const look=appearance(who);
    if(!look.feminine||look.shape==='oval')continue;
    for(const face of ['down','right'])for(const expression of [undefined,{}]){
      const c=compose(look,face,0,{},expression);
      const lip=c.height-eyeHeight(look)+shapes[look.shape].mouth;
      const x=c.width/2+(face==='right'?2:0);
      const at=(x,y)=>c.pixels[y*c.width+x];
      const colour=0x713938ff;
      assert.equal(at(x,lip),colour,JSON.stringify(who));
      for(const dx of [-2,-1,0,1,2])
        assert.notEqual(at(x+dx,lip-1),colour,JSON.stringify(who));
    }
  }
});
