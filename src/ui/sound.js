// A short, low plucked note for gathering. Binding a page adds a fifth.
let audio,enabled=true;
export function sound(event) {
  if(!enabled || !window.AudioContext)return;
  audio??=new AudioContext();
  if(audio.state==='suspended')audio.resume().catch(()=>{});
  const notes=event==='page'?[146.83,220]:[164.81];
  notes.forEach((f,i)=>{
    const o=audio.createOscillator(),g=audio.createGain(),at=audio.currentTime+i*.11;
    o.frequency.value=f;o.type='triangle';o.connect(g);g.connect(audio.destination);
    g.gain.setValueAtTime(.0001,at);g.gain.exponentialRampToValueAtTime(.065,at+.015);
    g.gain.exponentialRampToValueAtTime(.0001,at+.48);o.start(at);o.stop(at+.49);
  });
}
export function toggleSound() {
  enabled=!enabled;
  if(enabled)sound();
  return enabled;
}
