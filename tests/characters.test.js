import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {appearance,cast} from '../src/content/characters.js';
import {crescent} from '../src/content/places/crescent.js';
import {makeMap} from '../src/game/terrain.js';
import {portrait} from '../src/art/portraits.js';
import {characterSprite} from '../src/art/islanders.js';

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
