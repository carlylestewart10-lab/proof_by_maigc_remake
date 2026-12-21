import {sprite} from './pixels.js';
import {rng} from '../random.js';

// The two views meet at the broadest part. Underhaven sees the other
// pole of the fruit after a half turn, including the reversed spade scar.
const gold=['#602d26','#984127','#bf5722','#e47a1c','#f39e1c','#ffbe29','#ffda54','#ffe991'];
const blush=['#512335','#752337','#982235','#b82d32','#d64431','#ef6034','#ff8752','#ffb67b'];
const green=['#39352b','#545127','#76722a','#9b9827','#b8af29','#dbca3c','#f3db60','#ffe390'];
export function mango(o,exposed){
  const lower=!!o.variant,r=rng(454);
  return sprite(118,93,({box,dot,line,oval,poly})=>{
    const soil=lower?['#16132b','#362242','#53405b','#876476']:['#342023','#633829','#925636','#be8151'];
    oval(0,-8,53,8,'#170e20a6');
    oval(0,-10,48,9,soil[0]);
    for(let h=0;h<=58;h++){
      const t=h/58,side=lower?-1:1;
      const radius=41*Math.sqrt(1-t*t)*(1+(lower?-.18:.1)*t);
      const centre=lower?16*t*t:-13*t;
      for(let x=Math.floor(centre-radius);x<=Math.ceil(centre+radius);x++){
        const u=(x-centre)/(radius||1);
        const z=Math.sqrt(Math.max(0,1-u*u))*Math.sqrt(1-t*t);
        const y=-10-h+Math.round(5*z);
        const light=.78*z-.38*u+.52*t;
        const n=r(),grain=(n-.5)*.66+Math.sin(x*.44+h*.35)*.13;
        const k=Math.max(0,Math.min(7,Math.floor(.65+light*6.45+grain-Math.max(0,9-h)*.26)));
        const red=t*.92+u*side*.34+grain*.23+Math.sin(x*.29+h*.12)*.055;
        const palette=(!lower&&red>.43)?blush:lower&&red>.7?green:gold;
        const gleam=((u+.48)/.22)**2+((t-.58)/.24)**2;
        let colour=palette[k];
        if(gleam<1+n*.35)colour=gleam<.35?'#fff6b3':palette[Math.min(7,k+1)];
        if(n>.977&&z>.28)colour=palette[Math.min(7,k+2)];
        if(Math.abs(u)>.98||h===58)colour=palette[0];
        box(x,y,1,2,colour);
      }
    }
    if(!lower){
      oval(-12,-66,6,2,'#6b3220');
      line(-13,-67,-19,-81,'#3e261f',5);line(-12,-68,-18,-80,'#905b2a',2);
      line(-16,-77,-9,-81,'#593727',3);
      poly([-12,-80,0,-88,18,-89,34,-82,47,-69,28,-71,10,-73],'#133b26');
      poly([-10,-81,4,-87,18,-87,34,-81,44,-71,22,-77],'#47802b');
      poly([-9,-81,9,-85,20,-84,35,-78,11,-81],'#87b738');
      line(-13,-80,13,-81,'#b7ca56');line(13,-81,39,-74,'#81a33b');
      for(let i=0;i<4;i++)line(4+i*6,-80+i,11+i*6,-76+i,'#53862e');
    }
    const a=lower?-1:1;
    for(let j=0;j<20;j++){
      const x=a*22+Math.round(j*.52+Math.sin(j*.4));
      dot(x,-9-j,'#95472f');dot(x+1,-9-j,'#ffe593');
    }
    for(let j=0;j<82;j++){
      const x=r()*96-48,y=-3-.0035*x*x-r()*3;
      if(exposed&&Math.abs(x-a*22)<6)continue;
      const size=1+Math.floor(r()*3);
      oval(x,y,size+1,size,soil[1]);box(x-1,y-size,2,1,soil[2+j%2]);
    }
  });
}
