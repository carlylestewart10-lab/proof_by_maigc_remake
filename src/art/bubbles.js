// World art stays on a low-resolution canvas. Speech uses the same world
// coordinates but is drawn by the browser at display resolution.
export function bubbleLayout(canvas,rect,bubble){
  const sx=rect.width/canvas.width,sy=rect.height/canvas.height;
  const unit=Math.min(sx,sy,Math.max(1,rect.width-8)/bubble.width);
  const width=bubble.width*unit,height=bubble.height*unit;
  return {unit,width,height,
    left:rect.left+Math.max(4,Math.min(rect.width-width-4,bubble.x*sx-width/2)),
    top:rect.top+Math.max(4,Math.min(rect.height-height-4,bubble.y*sy-height/2))};
}
export function worldSpeech(canvas,bubble){
  const node=document.getElementById?.('world-speech');
  if(!node)return;
  if(!bubble){node.hidden=true;return;}
  const {unit,width,height,left,top}=bubbleLayout(canvas,canvas.getBoundingClientRect(),bubble);
  Object.assign(node.style,{left:left+'px',top:top+'px',width:width+'px',height:height+'px',
    fontSize:bubble.font*unit+'px',borderWidth:2*unit+'px'});
  node.style.setProperty('--bubble-unit',unit+'px');
  node.dataset.tail=String(!!bubble.tail);
  node.dataset.cry=String(!!bubble.tail);
  if(node.textContent!==bubble.text)node.textContent=bubble.text;
  node.hidden=false;
}
