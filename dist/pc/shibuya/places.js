// Local metres, east and south. Reuse the game's carriageway guides and
// supplement the unassisted streets with simplified OpenStreetMap traces.
// Names are for orientation in this game, not address or traffic guidance.
const dogen=['DOGENZAKA','道玄坂'],bunka=['BUNKAMURA DORI','文化村通り'];
const jingu=['JINGU DORI','神宮通り'],meiji=['MEIJI DORI','明治通り'];
const yamate=['YAMATE DORI','山手通り'],tamagawa=['ROUTE 246','玉川通り'];
const shoto=['SHOTO','松濤'],sakura=['SAKURAZAKA','さくら坂'];
const west=['SHIBUYA WEST','渋谷駅西口'],station=['SHIBUYA STATION','渋谷駅前'];
const miyamasu=['MIYAMASUZAKA','宮益坂'],park=['KOEN DORI','公園通り'];
const mall=['DOGENZAKA-SHITA','106前'];
const hilltop=['SAKURAZAKA','さくら坂上'];
const sideStreets=[
  [hilltop,10,[172,469,177,452,184,426,186,414]],
  [sakura,9,[186,414,186,408,197,378,207,353,228,301,234,286]],
  [west,13,[234,286,226,274,215,263,206,242]],
  [jingu,12,[206,242,197,219,184,184]],
  [jingu,9,[154,71,155,95,158,117,164,144,177,184,197,226,204,244]],
  [jingu,9,[188,31,178,62,172,77,173,93,175,108,184,129,192,142,194,150,190,171,189,182,195,200]],
  [['CENTER GAI','センター街'],9,[166,0,164,-10,156,-18,142,-32,124,-49,117,-52,90,-58,74,-62,55,-69,7,-90,-27,-107,-66,-127,-110,-147,-134,-162,-149,-174]],
  [['INOKASHIRA DORI','井ノ頭通り'],9,[206,-93,173,-98,137,-107,102,-116,50,-123,26,-129,17,-133,-11,-149,-26,-167,-44,-195,-70,-240,-90,-271,-106,-288,-141,-308,-156,-320,-222,-386,-263,-430]],
  [['UDAGAWA DORI','宇田川通り'],6,[-11,-149,-20,-146,-48,-158,-92,-177,-129,-191,-175,-212,-192,-220,-228,-259,-246,-291]],
  [['SPAIN ZAKA','スペイン坂'],4,[18,-136,28,-161,32,-174,32,-181,35,-206,31,-228]],
  [['ORGAN ZAKA','オルガン坂'],7,[65,-307,9,-306,-42,-300,-77,-296,-106,-288]],
  [['ORCHARD ROAD','オーチャードロード'],8,[-145,-103,-184,-146,-205,-179,-229,-214]],
  [['DOGENZAKA KOJI','道玄坂小路'],5,[-82,-76,-70,-39,-67,-21,-67,3,-72,41,-71,56,-68,65]],
  [['SHIBUYA CHUO DORI','渋谷中央通り'],6,[166,172,113,195,50,223,26,233,34,254,8,265,-23,277]],
  [['URA-SHIBUYA DORI','裏渋谷通り'],7,[-223,252,-277,263,-316,270,-349,280,-361,287,-391,328,-402,352,-411,382,-421,399,-436,412,-454,422,-484,432,-502,432,-536,425,-575,409,-602,411]],
  [['CAT STREET','キャットストリート'],7,[398,-504,381,-445,365,-392,352,-347,344,-341]],
  [['MITAKE DORI','美竹通り'],8,[343,-251,389,-236,427,-222,520,-185,582,-145]],
  // PLATEAU road segments beyond the traffic paths.
  [meiji,15,[332,-435,335,-486,348,-527,375,-579,427,-661,477,-737,520,-806,564,-880,595,-940]],
  [meiji,15,[542,300,612,360,656,400,694,439,728,483,788,553,852,611,900,664,922,701]],
  [yamate,17,[-805,740,-805,834,-802,880,-802,952]],
  [tamagawa,17,[370,188,431,177,485,161,549,139,580,69,638,-7,668,-58]],
  [park,10,[48,-490,43,-523]],
  [shoto,11,[-511,101,-553,123,-615,157,-655,180,-687,193]],
];
// Small landmark zones. The road immediately after either fork gets its
// own name. A marker's text position on the minimap is never used here.
const landmarks=[
  [83,8,25,16,mall],[49,4,12,8,mall],
  [184,12,26,23,['SCRAMBLE CROSSING','スクランブル交差点']],
  [354,5,23,20,['MIYAMASUZAKA','宮益坂下']],
  [-212,233,20,20,['DOGENZAKA-UE','道玄坂上']],
  [232,286,14,15,['SAKURAZAKA','さくら坂下']],
  [211,249,16,16,west],
  [-151,-102,12,12,bunka],
  [-311,420,17,19,tamagawa]
];
// Off the named roads use nearby district or landmark names only.
const areas=[
  [273,130,'SHIBUYA STATION','渋谷駅前'],[179,171,'SHIBUYA WEST','渋谷駅西口'],
  [181,365,'SAKURAGAOKA','桜丘町'],[209,583,'SAKURAGAOKA','桜丘町'],
  [30,489,'SAKURAGAOKA','桜丘町'],[-29,739,'HACHIYAMACHO','鉢山町'],
  [-112,136,'DOGENZAKA','道玄坂'],[-326,147,'MARUYAMACHO','円山町'],
  [-449,264,'SHINSEN','神泉駅周辺'],[-493,382,'SHINSENCHO','神泉町'],
  [-515,-134,'SHOTO','松濤'],[-375,-17,'SHOTO','松濤'],[-610,57,'SHOTO','松濤'],
  [-893,-489,'TOMIGAYA','富ヶ谷'],[-192,-490,'KAMIYAMACHO','神山町'],
  [-149,-245,'UDAGAWACHO','宇田川町'],[18,-116,'UDAGAWACHO','宇田川町'],
  [144,-297,'JINNAN','神南'],[183,-515,'JINNAN','神南'],
  [298,-237,'MIYASHITA PARK','宮下公園'],[552,-649,'JINGUMAE','神宮前'],
  [476,47,'SHIBUYA','渋谷'],[452,-221,'SHIBUYA','渋谷'],
  [582,275,'SHIBUYA','渋谷'],[837,642,'HIGASHI','東'],
  [-947,770,'OHASHI','大橋'],[-532,873,'SUGEKARI','菅刈小学校周辺'],
];
const fallback=['SHIBUYA','渋谷'];
const tile=(x,z)=>x+128*z;
let active,index;
function build(guide){
  const cells=new Map();
  function add(x,z,X,Z,r,name,penalty=0){
    const u=X-x,v=Z-z,d=u*u+v*v;
    if(d===0)return;
    const segment={x,z,u,v,inv:1/d,max:r*r,name,penalty};
    const i1=Math.floor((Math.max(x,X)+r)/48),j1=Math.floor((Math.max(z,Z)+r)/48);
    for(let i=Math.floor((Math.min(x,X)-r)/48);i<=i1;i++)
      for(let j=Math.floor((Math.min(z,Z)-r)/48);j<=j1;j++){
        const k=tile(i,j);
        if(!cells.has(k))cells.set(k,[]);
        cells.get(k).push(segment);
      }
  }
  for(let i=0;i<guide.length&&i<8;i++){
    const path=guide[i],radius=[13,11,13,16,11,14,19,17][i];
    for(let j=1;j<path.length;j++){
      const a=path[j-1],b=path[j],x=(a.x+b.x)*.5,z=(a.z+b.z)*.5;
      // Guides share several approaches. Do not let a shared segment
      // borrow the name of the road on the other side of the junction.
      if(i===1&&x>87||i===2&&x<180||i===2&&z< -430&&x>321)continue;
      let name;
      if(i===0)name=x>354?miyamasu:x>184?station:dogen;
      else if(i===1)name=x< -149?shoto:bunka;
      else if(i===2||i===5)name=jingu;
      else if(i===3)name=meiji;
      else if(i===4)name=park;
      else if(i===6)name=tamagawa;
      else name=yamate;
      add(a.x,a.z,b.x,b.z,radius,name);
    }
  }
  // Keep the main street's label across the mouth of a side street.
  // An offset travel lane can be closer to the side street's endpoint
  // than to its own centreline even when driving straight through.
  for(const [name,r,p] of sideStreets){
    const penalty=r<=9&&name!==sakura&&name!==jingu?25:0;
    for(let j=2;j<p.length;j+=2)add(p[j-2],p[j-1],p[j],p[j+1],r,name,penalty);
  }
  return cells;
}
export function place(c,guide){
  const {x,z}=c;
  for(const [cx,cz,w,h,name] of landmarks)
    if(((x-cx)/w)**2+((z-cz)/h)**2<=1)return name;
  if(active!==guide){index=build(guide);active=guide}
  const nearby=index.get(tile(Math.floor(x/48),Math.floor(z/48)));
  // At a wide intersection a lane offset can put the vehicle nearer
  // the crossing street for a few metres. Prefer the aligned street
  // there, irrespective of which direction along it the car faces.
  const hasHeading=Number.isFinite(c.a);
  const east=hasHeading?Math.sin(c.a):0,south=hasHeading?-Math.cos(c.a):0;
  let best=Infinity,label;
  if(nearby)for(const b of nearby){
    const dx=x-b.x,dz=z-b.z;
    const t=Math.min(1,Math.max(0,(dx*b.u+dz*b.v)*b.inv));
    const d=(dx-t*b.u)**2+(dz-t*b.v)**2;
    if(d>b.max)continue;
    const score=d+b.penalty+49*(b.u*south-b.v*east)**2*b.inv;
    if(score<best){best=score;label=b.name}
  }
  if(label)return label;
  let ref;
  for(const a of areas){
    const d=(x-a[0])**2+(z-a[1])**2;
    if(d<best){ref=a;best=d}
  }
  return best<190**2?[ref[2],ref[3]]:fallback;
}
