import {sprite, pixels} from './pixels.js';

const ink = '#241d34';
const palette = {k:ink,b:'#453055',v:'#503685',p:'#7546be',l:'#a578ea',i:'#e0c4fa',
  t:'#86472b',o:'#e58a28',y:'#ffca46',s:'#fff4b1',d:'#472b33',m:'#169493',a:'#5feed5',w:'#f7ffff'};
const hat = pixels([
  '             kkkkkk     ',
  '           kkllppvkk    ',
  '          klppvvkkvk    ',
  '         klpppvvk kk    ',
  '         klppppvk       ',
  '        klpppppvvk      ',
  '       klppssppvvk      ',
  '       klppoyppvvvk     ',
  '      kpppppppppvvk     ',
  '     kkoopppppvvvokk    ',
  '   kkvktyyooooyyytkpk   ',
  ' kkllpvktttysytttkpvvkk ',
  'klpppppvkkkoookkkvpvvvbk',
  ' kkvvpppppvvvvppppvvbkk ',
  '   kkkvvvvvvvvvvvbbkk   ',
  '      kkkkkkkkkkkkk     '
],palette);

const staff = pixels([
  '   s   ',
  '  kmk  ',
  ' kswak ',
  ' kwaak ',
  'ykammky',
  ' koyok ',
  '  ksk  ',
  '  kok  ',
  '  ktk  ',
  '  kok  ',
  '  kyk  ',
  '  ktk  ',
  '  kok  ',
  '  kok  ',
  '  ktk  ',
  '  kok  ',
  '  ktk  ',
  '  ktk  ',
  '  kkk  '
],palette);

export function wizard(direction,frame,lit=false) {
  return sprite(36,38,({box,stamp,poly,oval,line,dot})=>{
    const up=direction==='up', side=direction==='left'||direction==='right';
    const dy=frame%2 ? -1 : 0;
    const boot = (x,y) => {box(x,y-4,5,4,ink);box(x+1,y-3,3,2,'#965130');};
    boot(-5,frame===1?-2:0); boot(1,frame===3?-2:0);
    const cape=(x,y,c) => poly([-4+x,-14+y,4+x,-14+y,7+x,-4+y,x,-2+y,-7+x,-4+y],c);
    cape(0,dy,ink); cape(0,dy-1,'#3a2768');
    box(-4,dy-11,7,7,'#5634a1'); box(-3,dy-11,2,7,'#9464cd');
    line(-5,dy-6,4,dy-6,'#ed9c3d'); box(-2,dy-7,5,2,'#44263c');
    box(-6,dy-21,12,12,ink); oval(0,dy-16,6,5,ink);
    if(!up){
      const x=side?2:0;
      box(x-4,dy-18,8,6,'#a75934');box(x-4,dy-16,8,4,'#f19854');
      box(x-3,dy-16,7,4,'#ffcd80');
      box(x-3+(side?3:0),dy-16,1,3,ink);box(x+2,dy-16,1,3,ink);
      box(x-4,dy-13,2,1,'#ec7554'); dot(x+3,dy-13,'#ec7554');
      box(-5,dy-11,11,2,'#bd4525');box(-4,dy-11,9,1,'#ff992c');
      box(-6,dy-11,3,4,'#6a42a3'); box(-6,dy-8,2,2,'#ffab64');
    } else {
      box(-4,dy-15,8,4,'#6d382b');box(-5,dy-11,11,2,'#e97924');
      box(-3,dy-9,7,5,'#492431');box(-2,dy-8,5,3,'#bc6b2a');box(0,dy-7,1,1,'#ffcd48');
    }
    stamp(staff,9,dy-1); box(7,dy-10,3,3,ink);box(7,dy-10,2,2,'#ffc07a');
    stamp(hat,0,dy-16);
    if(lit) {line(-3,dy-22,4,dy-22,'#ffe765');dot(1,dy-23,'white');}
  });
}

export function hen(frame) {
  return sprite(16,16,({box,oval,dot})=>{
    const y=frame%2;
    box(-3,-3,1,3,'#9b4c22');box(1,-3,1,3-y,'#9b4c22');
    oval(0,-6-y,5,4,'#733f2a');oval(0,-6-y,4,3,'#ffe4b4');
    box(-6,-10-y,3,4,'#fff5de');box(-3,-8-y,5,2,'#fffdf5');
    const a=frame===2?4:0;
    oval(3,-9+a,3,3,'#8b482a');oval(3,-9+a,2,2,'#fff2d4');
    box(2,-13+a,3,2,'#ed4631');dot(4,-9+a,ink);box(6,-9+a,2,2,'#ffa121');
  });
}

export function keeper() {
  return sprite(24,30,({box,oval,dot,line})=>{
    box(-5,-5,4,5,ink);box(1,-5,4,5,ink);
    oval(0,-9,7,7,'#392734');box(-5,-13,11,9,'#387778');
    box(-5,-7,2,4,'#499396');box(-5,-8,10,1,'#5b3526');
    box(-6,-21,13,10,ink);box(-5,-20,11,9,'#9d4f30');box(-4,-18,9,6,'#e9955a');
    for (const x of [-3,2]) box(x,-16,1,2,ink);
    oval(0,-11,4,3,'#dad4bc');box(-2,-13,4,1,'#fff2cf'); dot(0,-12,ink);
    oval(0,-21,6,5,'#70322d');oval(-1,-22,5,4,'#bf462a');line(-6,-20,6,-20,'#fbac3b',2);
    box(-6,-10,2,3,'#e99762');box(5,-10,2,3,'#e99762');
  });
}

const icons = {
  staff:['            s   ','           kamk ','          kswaak','         kkmaak ','         okkmk  ','         kyok   ','        kktk    ','       kykk     ','      kok       ','     kok        ','    ktk         ','   kok          ','  kok           ',' ktk            ',' kk             '],
  axe:['        kk     ','      kkwwkk   ','     kippwwikk ','     kkpvppiik ','     kyotkppwk ','    kkok kkwwk ','    kok   kiik ','   kok     kk  ','  kok          ',' koyk          ',' ktk           ',' kk            '],
  pick:['     kkkkk      ','   kkiwwwikk    ','  kiipvpppiikk  ',' kiikkyokkkkik  ','kk   kok   kkk  ','    kok         ','   kok          ','  kok           ',' kok            ',' ktkk           ',' kk             '],
  bag:['     kkkkkk     ','    kyttttok    ','   kkttkkttkk   ','  kooyyyyyyoook ',' ktooooooooootk ',' kooyyyooooootk ','kotttooooootttkk','kottkkkyykktttok','koktttkyyktttkok','kokokkkttkkkokok','kokoyoooooookkok','ktkoooooooootktk','kkkttttttttttkkk','   kkkkkkkkkk   '],
  wood:['        kkk   ','       kyookk ','     kkotoook ','   kkoytototk ','  koytotottk  ',' kkkototttk   ','kysyktotkk    ','kyoykttk      ','koyyktk       ',' kkkk         '],
  fibre:['      a  g     ','   g  ga gh   g','   hg ga hg gg ','  g ghgg ghgh  ',' hgh ggh gh    ',' gghhgghhg     ','   gghghhg     ','    oyyyo      ','    gtkgh      ','   hg ghgg     '],
  berries:['    g    gg   ','  gggh gghg   ','    hghhg     ','   krrkkrrk   ','  ksrrekvrre  ','  krrekrrekk  ','   kekrsrrek  ','     krreeek  ','      kkkkk   '],
  stone:['      kkkk    ','   kkkiiwik   ','  kiiiippvik  ',' kiippvvvvik  ',' kpvvpvvvbvk  ','  kbbvbbbkk   ','   kkkkkk     '],
  raft:['      k       ','      ksk     ','      kyssk   ','      kysssk  ','      kyssssk ','      kyyyk   ','   kkkokkkkk  ',' kkoyyoyyyokk ','ktoottoooootk ',' ktooyooyotk  ','  kkkkkkkkk   '],
  sun:['       s       ','  y    y    s  ','   y  yyy  y   ','    yoyyyo     ','   oyyssyyo    ','   oysysyno    ','syyoysysyoyyys ','   oyssssyo    ','   ooyyyyo     ','  y  oooo  y   ',' y     y    y  ','       s       '],
  tide:['       w      ','      wa      ','     wwaa     ','    waaamm    ','   waaaamm    ','  wwaaaaamm   ','  waaaammmb   ','   aaammmb    ','    mmmbb     ','     bbb      '],
  moon:['     iiiii    ','   iiiil      ','  iilll     i ',' iilll     ili',' iilll      i ',' illll        ',' illlll      i',' lllllll    il','  lllllliiill ','   ppllllllp  ','     ppppp    '],
  star:['       s      ','      sys     ','     syoys    ','   ksyoyoysk  ',' syyyoysyoyyys','   ksyoyoysk  ','     syoys    ','      sys     ','       s      ']
};

export function icon(id) {
  const metal = id==='axe'||id==='pick'||id==='stone';
  return pixels(icons[id], {...palette, g:'#90ca4f', h:'#468758', r:'#fa4741', e:'#a4263c',
    ...(metal ? {i:'#aac4ce',p:'#72809a',v:'#48495c'} : {})});
}
