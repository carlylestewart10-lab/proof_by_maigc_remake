import {pixels} from './pixels.js';

const colours = {
  k:'#18181f', b:'#534143', v:'#585768', p:'#878992', i:'#d8ceaf',
  t:'#774536', o:'#bd7436', y:'#e8b453', s:'#ffebaf', g:'#afb168',
  h:'#718354', a:'#c2cb91', w:'#fff9dd', r:'#9d4031'
};
const icons = {
  lens:['     kk     ','    kyyk    ','   kkkkkk   ','  ksyyyyok  ',' kyskaaggok ',' kykawiahok ',' kykaiahhok ',' kokahhhkok ','  kokkkkok  ','   kooo k   ','    kkkk    '],
  boots:[' kkk  kkk   ',' kyyk kyyk  ',' ktok ktok  ',' ktok ktok  ',' ktokkktokk ',' ktoooktoook',' kkkkkkkkkkk'],
  seal:['   kkk   ','  kyssk  ',' kysyyyk ',' koykkyk ','  kooyk  ','   kyk   ','  kyyyk  ',' koooook ',' kkkkkkk '],
  axe:['        kk     ','      kkwwkk   ','     kippwwikk ','     kkpvppiik ','     kyotkppwk ','    kkok kkwwk ','    kok   kiik ','   kok     kk  ','  kok          ',' koyk          ',' ktk           ',' kk            '],
  bag:['     kkkkkk     ','    kyttttok    ','   kkttkkttkk   ','  kooyyyyyyoook ',' ktooooooooootk ',' kooyyyooooootk ','kotttooooootttkk','kottkkkyykktttok','koktttkyyktttkok','kokokkkttkkkokok','kokoyoooooookkok','ktkoooooooootktk','kkkttttttttttkkk','   kkkkkkkkkk   '],
  wood:['        kkk   ','       kyookk ','     kkotoook ','   kkoytototk ','  koytotottk  ',' kkkototttk   ','kysyktotkk    ','kyoykttk      ','koyyktk       ',' kkkk         '],
  fibre:['      a  g     ','   g  ga gh   g','   hg ga hg gg ','  g ghgg ghgh  ',' hgh ggh gh    ',' gghhgghhg     ','   gghghhg     ','    oyyyo      ','    gtkgh      ','   hg ghgg     '],
  raft:['      k       ','      ksk     ','      kyssk   ','      kysssk  ','      kyssssk ','      kyyyk   ','   kkkokkkkk  ',' kkoyyoyyyokk ','ktoottoooootk ',' ktooyooyotk  ','  kkkkkkkkk   '],
  book:['  kkkkkkkk   ',' kyyyyyyykk  ','kroooooookkk ','krkrrrrrkrkk ','krkrryrrkrkk ','krkrysyrookk ','krkrryrrkrkk ','krkrrrrrkrkk ','kroooooookkk ','kttttttttkk  ','kssssssssk   ',' kkkkkkkkk   '],
  rope:['    kkkkkk    ','  kkyosyoykk  ',' kyokkkkkoyok ',' kokkyyookkyk ','kyokookkyokok ','kokkykkkkykyk ','kykook  kykok ','kokkykkkyokyk ',' kyokoyyokyok ','  koykkkkook  ','   koyooykyok ','    kkkkk kykk','           ko '],
  barleySack:['    kk  kk   ','    kyyyyk   ','     kttk    ','    kroork   ','   kysssyok  ','  kyssyyyook ',' kyssyoyyyotk',' kyssyooyyotk',' kyyyyooyyotk',' koyyooyyootk',' ktoooyoottkk','  kkkkkkkkk  '],
  milk:['    kkkk    ','    kyok    ','   kttttk   ','    kiik    ','   kwiwik   ','  kwwwwvik  ',' kwwwwwivik ',' kiwwwiiivk ',' kwwwwwwivk ',' kwwwwwwivk ',' kwwwwwiivk ','  kiiiiivk  ','   kkkkkk   '],
  biscuits:['       kkkk   ','     kkyssyk  ','    kysoyyook ','   kykyooysok ',' kkkkkyyoyoook','kysssykkoyook ','kysyoyyokkkk  ','kysyytyok     ','koyoyyyok     ',' ktooyotk     ','  kkkkkk      '],
  seaChart:[' kkkk    kkkkk ','kossykkkkyssyk ','kyswsyysssssyk ','kyshhsysrshsyk ','kyshggysrsghyk ','kyssgsysrsssyk ','kysrssyrssgsyk ','kysrrrysshgsyk ','kyssysysggssyk ','kysskkysssyyok ','kkkk  kyykkkktk','       kktkkkk '],
  grain:['       s  s  ','   s   y yy  ','  sy  sy yy  ','  oy yyyyot  ','  oyooyoyo   ','  oyooyto    ','   totyt     ','  gggggg     ','    otot     ','    otoo     ']
};

export const itemImage = id => pixels(icons[id==='returnedBook'?'book':id],colours).toDataURL();
