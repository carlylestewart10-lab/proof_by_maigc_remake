// A short, low plucked note for gathering. Binding a page adds a fifth.
let audio,enabled=true;
export function sound(event) {
  if(!enabled || !window.AudioContext)return;
  audio??=new AudioContext();
  if(audio.state==='suspended')audio.resume().catch(()=>{});
  if(['paper','stone','flame','thud'].includes(event)){
    const [duration,hz,volume]={paper:[.24,3700,.042],stone:[2.45,190,.35],flame:[2.6,820,.12],thud:[.65,120,.55]}[event];
    const noise=audio.createBuffer(1,Math.ceil(duration*audio.sampleRate),audio.sampleRate);
    const samples=noise.getChannelData(0);
    for(let i=0;i<samples.length;i++){
      const p=i/samples.length;
      samples[i]=(Math.random()*2-1)*volume*Math.min(1,p*40)*(1-p)**(event==='stone'?.4:2)*(.8+.2*Math.sin(i/713));
    }
    const src=audio.createBufferSource(),filter=audio.createBiquadFilter();
    src.buffer=noise;filter.frequency.value=hz;src.connect(filter);filter.connect(audio.destination);src.start();
    return;
  }
  const notes=event==='chime'?[440,659.25,880,1108.73]:event==='page'?[146.83,220]:[164.81];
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
