import {portrait} from '../art/portraits.js';

const el=id=>document.getElementById(id);

// Short beats inside a sentence, longer ones between thoughts.
function beat(letter,pace) {
  if(letter==='…')return 470;
  if('.!?'.includes(letter))return 215;
  if(',;:—'.includes(letter))return 115;
  if(letter==='\n')return 85;
  return pace;
}

export function speech() {
  const canvas=el('portrait'), line=el('words'), tail=el('remaining');
  const button=el('continue'), paper=el('speech');
  let timer=null,finish=null;

  function stop(){
    clearTimeout(timer);
    finish=null;
    canvas.hidden=true;
  }

  function reveal(){
    if(!finish)return false;
    finish();
    return true;
  }
  el('line').onclick=canvas.onclick=reveal;

  function play({speaker,text,pleased,action}) {
    const reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const pace={woodcutter:19,fisher:26,elder:24,farmer:17,healer:27}[speaker?.id||speaker] || 21;
    const frames=new Map();
    let previous;
    function face(talk,blink) {
      if(!speaker)return;
      const key=Number(talk)+2*Number(blink);
      if(previous===key)return;
      previous=key;
      if(!frames.has(key))frames.set(key,portrait(speaker,{talk,blink,pleased}));
      canvas.getContext('2d').drawImage(frames.get(key),0,0);
    }

    // The complete line is announced once. The invisible tail reserves the
    // rest of each line, keeping the parchment and buttons still as we speak.
    el('transcript').textContent=text;
    const label=action?action+' >>':'>>';
    canvas.hidden=!speaker;
    finish=()=>{
      clearTimeout(timer);
      finish=null;
      line.textContent=text;
      tail.textContent='';
      face(false,false);
      paper.dataset.reading='false';
      button.textContent=label;
      button.setAttribute('aria-label',action || 'Continue');
    };
    if(!speaker || reduced)return finish();
    paper.dataset.reading='true';
    button.textContent='Show all';
    button.setAttribute('aria-label','Show all');
    const letters=Array.from(text);
    let offset=0,index=0;
    function tick(){
      const letter=letters[index++];
      offset+=letter.length;
      if(offset>=text.length)return finish();
      line.textContent=text.slice(0,offset);
      tail.textContent=text.slice(offset);
      const delay=beat(letter,pace);
      face(delay===pace && index%9<5,index%97>=92);
      timer=setTimeout(tick,delay);
    }
    tick();
  }
  return {play,reveal,stop};
}
