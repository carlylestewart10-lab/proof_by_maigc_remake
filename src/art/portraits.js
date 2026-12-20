import {appearance} from '../content/characters.js';
import {compose,eyeHeight} from './islanders.js';
import {shapes} from './heads.js';
import {surface} from './pixels.js';

// Frame the same front-facing character around the eye row. The tall
// feather crown needs extra room above it.
export function portrait(speaker,expression={}){
  const look=appearance(speaker);
  const tall=look.hat==='feathers',size=tall?31:26;
  const inset=tall?22:15;
  const g=surface(40,40);
  g.fillStyle=look.background;
  g.fillRect(0,0,40,40);
  const {fineExpression,mouth}=shapes[look.shape];
  const image=compose(look,'down',0,{axe:true},fineExpression?{}:expression);
  const top=image.height-eyeHeight(look)-inset;
  g.drawImage(image,Math.floor((image.width-size)/2),top,size,size,0,0,40,40);
  // Preserve the original small expression strokes at display resolution.
  if(fineExpression){
    const eye=Math.round(inset*40/size);
    if(expression.talk){
      g.fillStyle='#37272d';g.fillRect(19,eye+Math.round(mouth*40/size),4,2);
    }
    if(expression.blink){
      g.fillStyle='#947052';g.fillRect(13,eye-1,4,2);g.fillRect(24,eye-1,4,2);
    }
  }
  return g.canvas;
}
