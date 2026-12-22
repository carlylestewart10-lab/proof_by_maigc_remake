import test from 'node:test';
import assert from 'node:assert/strict';
import {bubbleLayout,worldSpeech} from '../src/art/bubbles.js';

test('world speech is laid out in display pixels and clamped to the viewport',()=>{
  const canvas={width:320,height:180},rect={left:0,top:0,width:1280,height:720};
  const speech={x:160,y:90,width:180,height:30,font:10};
  assert.deepEqual(bubbleLayout(canvas,rect,speech),{
    unit:4,width:720,height:120,left:280,top:300
  });
  assert.equal(bubbleLayout(canvas,rect,{...speech,x:0}).left,4);
  assert.equal(bubbleLayout(canvas,rect,{...speech,x:320}).left,556);
});

test('the speech overlay uses live text for the coffin and cry and hides between them',t=>{
  const node={style:{setProperty(){}},dataset:{},hidden:true};
  globalThis.document={getElementById:()=>node};
  t.after(()=>delete globalThis.document);
  const canvas={width:320,height:180,getBoundingClientRect:()=>({left:0,top:0,width:1280,height:720})};
  worldSpeech(canvas,{x:160,y:90,width:180,height:30,font:10,text:'Would somebody PLEASE\nexplain what’s going on?'});
  assert.equal(node.style.fontSize,'40px');
  assert.equal(node.hidden,false);
  assert.match(node.textContent,/PLEASE/);
  worldSpeech(canvas,{x:160,y:80,width:38,height:21,font:14,text:'NO!',tail:true});
  assert.equal(node.textContent,'NO!');
  assert.equal(node.style.fontSize,'56px');
  assert.equal(node.dataset.tail,'true');
  worldSpeech(canvas);
  assert.equal(node.hidden,true);
});
