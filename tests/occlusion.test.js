import test from 'node:test';
import assert from 'node:assert/strict';
import {obscures,opacityCap,occlusionPass,occlusionLayer,opacityAt} from '../src/art/occlusion.js';

const art=(w,h,opaque=true)=>({image:{width:w,height:h},mask:new Uint8Array(w*h*4).fill(opaque?255:0)});
const hero={o:{id:'player'},X:80,Y:80,art:art(25,34)};
test('only actual scenery pixels in the hero window fade; NPCs never fade',()=>{
  const entry={X:80,Y:109,art:art(92,80)};
  for(const id of ['banyan','palm','treehouse','fern'])assert.equal(obscures(hero,{...entry,o:{id}}),true);
  for(const id of ['islander','boatman','elder','woodcutter','cow','snake'])
    assert.equal(obscures(hero,{...entry,o:{id}}),false);
  // The renderer supplies draw order, including a deck with a lifted anchor.
  assert.equal(obscures(hero,{...entry,Y:70,o:{id:'treehouse'}}),true);
  assert.equal(obscures(hero,{...entry,X:300,o:{id:'banyan'}}),false);
  assert.equal(obscures(hero,{...entry,art:art(92,80,false),o:{id:'banyan'}}),false);
});

// One-pixel canvas stand-in exercises the exact source-over/destination-out
// sequence, independently of a browser or image assets.
function pixelCanvas(){
  const canvas={width:1,height:1,pixel:0,alpha:0};
  return {canvas,globalAlpha:1,globalCompositeOperation:'source-over',
    clearRect(){canvas.pixel=0;canvas.alpha=0;},
    drawImage(img){
      const a=img.alpha*this.globalAlpha;
      if(this.globalCompositeOperation==='destination-out'){
        canvas.alpha*=1-a;return;
      }
      const out=a+canvas.alpha*(1-a);
      if(out)canvas.pixel=(img.pixel*a+canvas.pixel*canvas.alpha*(1-a))/out;
      canvas.alpha=out;
    }
  };
}
test('a stack of foliage has the same opacity as one tree, and obeys opaque sprite order',()=>{
  const leaf={pixel:0,alpha:1},person={pixel:1,alpha:1};
  for(const count of [1,2,10,80]){
    const g=pixelCanvas(),cover=pixelCanvas(),pass=occlusionPass(g,cover,{alpha:1-opacityCap},hero);
    pass.sprite(person,0,0,false);
    for(let i=0;i<count;i++)pass.sprite(leaf,0,0,true);
    pass.finish();
    assert.equal(g.canvas.pixel,1-opacityCap);
    assert.equal(g.canvas.alpha,1);
  }
  const g=pixelCanvas(),cover=pixelCanvas(),pass=occlusionPass(g,cover,{alpha:1-opacityCap},hero);
  pass.sprite(leaf,0,0,true);
  pass.sprite(person,0,0,false);
  pass.finish();
  assert.equal(g.canvas.pixel,1);
  assert.equal(g.canvas.alpha,1);
});

test('the cutaway fades smoothly from the player to unchanged scenery',()=>{
  assert.equal(opacityAt(17),opacityCap);
  for(let i=1;i<=60;i++)assert.ok(opacityAt(i)>=opacityAt(i-1)&&opacityAt(i)-opacityAt(i-1)<.09);
  assert.equal(opacityAt(38),1);
  assert.ok(opacityAt(30)>.5);
});


// Capture the actual cached mask, including its transparent exterior.
// No browser or graphics dependency is needed for this regression test.
test('the mask erases only a small feathered circle, leaving the rest of a sprite untouched',t=>{
  let pixels;
  globalThis.document={createElement(){
    const canvas={};
    canvas.getContext=()=>({
      canvas,createImageData(w,h){return {width:w,height:h,data:new Uint8ClampedArray(w*h*4)};},
      putImageData(image){pixels=image;}
    });
    return canvas;
  }};
  t.after(()=>delete globalThis.document);
  occlusionLayer();
  const {width:w,height:h,data}=pixels;
  assert.deepEqual([w,h],[76,76]);
  const alpha=(x,y)=>data[(y*w+x)*4+3];
  const c=w/2;
  assert.equal(alpha(c,c),Math.round(255*(1-opacityCap)));
  assert.equal(alpha(c,c-21),alpha(c,c));
  assert.ok(alpha(c+30,c)>0&&alpha(c+30,c)<alpha(c,c));
  assert.equal(alpha(0,c),0);
  assert.equal(alpha(1,1),0);
  assert.equal(alpha(c+30,c),alpha(c,c+30));
});
