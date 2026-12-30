import {matsui} from './matsui.js'
import {greeters} from './akiba-wave.js'
import {letters} from './akiba-relief.js'
const art=typeof Image==='function'?new Image():null
export function prepareAkibaArt(){
 if(!art||art.complete&&art.naturalWidth)return Promise.resolve()
 if(!art.getAttribute('src'))art.src=new URL('./akiba-summer.webp',import.meta.url).href
 return art.decode().catch(()=>{})
}
// Storefront coordinates in metres. Front plane v=0, negative v goes inside.
export function electricTown(frame,texture,raincoat){
 const ink=0x101729,brass=0xc3976d,al=0x8d97aa,cream=0xf4ead5,light=0xfff6ce,teal=0x115b61,glass=0x23415a
 function panel(o,u,b,v,w,h,id){
  const a=u-w/2,c=u+w/2
  o.quad([a,b+h,v],[c,b+h,v],[c,b,v],[a,b,v],0xffffff,id,[[.001,.001],[.999,.001],[.999,.999],[.001,.999]])
 }
 function decal(id,w,h,paint){texture(id,w,h,(g,W,H)=>{
  const rect=(x,y,a,b,c)=>{g.fillStyle=c;g.fillRect(x,y,a,b)}
  function type(s,x,y,size,c,w=W*.94,font='"Hiragino Sans","Noto Sans CJK JP",sans-serif'){
   g.fillStyle=c;g.font='bold '+size+'px '+font;g.textAlign='center';g.textBaseline='middle';g.fillText(s,x,y,w)
  }
  paint(rect,type,g,W,H)
 })}
 decal('akStation',1536,256,(r,t)=>{
  r(0,0,1536,256,'#f7eddc');r(0,236,1536,20,'#263751')
  // A front-facing train pictogram with two windows and two amber lights.
  r(55,34,154,141,'#263751');r(86,21,92,13,'#263751')
  for(const x of [70,140]){r(x,53,54,63,'#ecf8fb');r(x+14,135,26,20,'#ffbd56')}
  for(let i=0;i<4;i++)for(const dir of [-1,1])r(121+dir*(37+9*i),175+i*9,22,9,'#263751')
  t('秋 葉 原 駅',626,89,133,'#152327',680);t('Akihabara Station',627,193,50,'#24313b')
  r(997,29,3,178,'#888');t('電気街口',1260,91,96,'#1a2734');t('Electric Town Gate',1260,185,42,'#263443',475)
 })
 decal('akRoutes',1024,128,(r,t)=>{
  r(0,0,1024,128,'#14212d')
  ;['山手線','京浜東北線','総武線'].forEach((s,i)=>{
   const x=i*341
   if(i)r(x-1,21,2,85,'#ba995c')
   t(s,x+170,43,43,'white',285)
   t(['Yamanote Line','Keihin-Tohoku Line','Sobu Line'][i],x+170,92,22,'#fff1c4',300)
  })
 })
 // Single decoded atlas, uploaded as panels only on approach to this block.
 for(let k=0;k<6;k++)decal('akShow'+k,768,390,(r,t,g,W,H)=>{
  const c=['#c13a74','#1264ac','#7538a8','#a02242','#173167','#174793'][k]
  r(0,0,W,H,c)
  if(art?.naturalWidth)g.drawImage(art,768*(k%2)+2,Math.floor(k/2)*341+2,764,336,0,0,768,342)
  const text=['きらめきステージ！','蒼空の翼','花火と雨音','夕焼けコード','午前零時の電波','天空の騎士'][k]
  g.save();g.shadowBlur=5;g.shadowColor=c
  t(text,525,287,58,'#fff',458,'serif');g.restore()
  r(0,342,768,48,'#fff8eb')
  t(['SUMMER LIVE   •   2019.07.20','NEW SEASON    ON AIR','夏まつり   秋葉原限定フェア','1st ALBUM   •   NOW ON SALE','AKIHABARA   NIGHT  2019','コミックス最新刊    好評発売中'][k],384,368,30,c)
 })
 decal('akGoods',512,512,(r,t)=>{
  r(0,0,512,512,'#272339')
  for(let j=0;j<4;j++){
   for(let i=0;i<9;i++){
    const x=4+i*56,y=j*128+9
    r(x,y,50,93,['#9be2ff','#ff98a5','#9e83e6','#ffd887','#9eabff'][(i*7+j*3)%5])
    r(x+3,y+4,44,10,'#fff');r(x+8,y+24,32,41,'#373665');r(x+3,y+74,44,16,'#fff4eb')
    t('★',x+24,y+45,24,'#ffeea7')
   }
   r(0,j*128+105,512,13,'#ffdb93');r(0,j*128+118,512,4,'#fffcde')
  }
 })
 function rack(o,u,v,w,h=1.51,b=.08){
  o.box(u,b,v,w,h,.44,ink);panel(o,u,b+.04,v+.233,w-.07,h-.08,'akGoods')
  for(let j of [-1,1])o.box(u+j*w*.45,.01,v,.08,.13,.12,al)
 }
 function canopy(o,x,y,v,w,d,c){
  o.box(x,y,v-d/2,w,.19,d,c);o.box(x,y-.11,v,w,.32,.14,c)
  o.box(x,y-.14,v-.19,w-.17,.055,.095,light)
  for(let j=-1;j<=1;j++)o.box(x+j*w*.42,y-.15,v-d/2,.07,.16,d,al)
 }
 // Lettering for the station block, separate from the illustrated shop posters.
 const slogan='電気街の夜に星を灯そう！'
 for(let k=0;k<3;k++)decal('hoshimadoPop'+k,1024,552,(r,t,g,W,H)=>{
  const bg=['#fbb55e','#57dac4','#ec76a5'][k],navy='#232349'
  r(0,0,W,H,bg)
  for(let i=0;i<30;i++){
   const p=i*Math.PI/15
   g.beginPath();g.moveTo(490,262)
   for(let a of [p,p+.096])g.lineTo(490+1100*Math.cos(a),262+1100*Math.sin(a))
   g.fillStyle='#ffffff44';g.fill()
  }
  for(let x=8;x<W;x+=24)for(let y=8;y<H;y+=24){
   g.fillStyle='#ffffff85';g.beginPath();g.arc(x,y,3,0,Math.PI*2);g.fill()
  }
  for(const [x,y,size] of [[77,97,95],[935,425,101],[84,472,54],[935,87,64]])t('★',x,y,size,navy)
  g.save();g.translate(512,262);g.rotate(-.062)
  g.font='900 157px "Hiragino Kaku Gothic ProN","Noto Sans CJK JP",sans-serif'
  g.textAlign='center';g.textBaseline='middle';g.lineJoin='round'
  const rows=[slogan.slice(0,6),slogan.slice(6)]
  rows.forEach((s,j)=>{
   const y=j?103:-98
   for(const [c,d,l] of [[navy,4,43],['#fffafb',0,35],[navy,0,17]]){
    g.lineWidth=l;g.strokeStyle=c;g.strokeText(s,0,y+d,916)
   }
   g.fillStyle=j?'#ff3071':'#fffce1';g.fillText(s,0,y,916)
  })
  g.restore()
 })
 // Open station hall, ticket gates and the neighbouring hoshimado storefronts.
 {
  const o=frame(6683,-4289,0),{box:B,sign:S,glow:G}=o
  // Keep the concourse and the shallow hoshimado vestibule walkable.
  frame(6662.65,-4289).reserve(37.3,31,19)
  for(let z of [-4289,-4303.4])frame(6682.65,z).reserve(3.3,z===-4289?11.6:16.6,19)
  frame(6719.5,-4289).reserve(49,2,19)
  frame(6719.5,-4297).reserve(49,23,19)
  frame(6695.55,-4298).reserve(1.2,13,5)
  frame(6695.55,-4297).reserve(1.2,1.5,5)
  for(const x of [6683.72,6696.28])frame(x,-4288.8).reserve(1.32,1.8,5.3)
  B(0,5.3,-15.73,78,4.53,30.54,0xbb9690)
  B(0,9.83,-4.86,78,9.07,8.8,0xbb9690)
  B(0,-.29,-14.97,78,.31,32.06,0x68616a)
  B(-24,0,-20.4,30,5.31,21.2,0x483535)
  B(31,0,-20.4,16,5.31,21.2,0x483535)
  for(let i=-13;i<=13;i++){
   let u=i*2.85
   B(u,5.6,-.32,.07,12.9,.24,0x7e6164)
   B(u,7,-.27,2.73,3.84,.45,glass)
   B(u,7.24,0,2.55,3.34,.11,i%4?0x724d3e:0xeebe83)
   B(u,7,.1,.09,3.7,.15,ink)
   B(u,10.18,.05,2.64,.08,.29,light)
  }
  for(let b of [5.3,6.8,10.9,11.35,17.6,18.8])B(0,b,-.09,78,.18,1.14,b>17?0x433151:0xe8c4af)
  for(let i=-3;i<4;i++){
   B(i*10,11.72,-.19,9.84,5.45,.73,0x514068)
   if(i!==-1){
    const k=[2,1,0,0,1,2,0][i+3]
    B(i*10,11.75,.32,9.82,5.46,.48,0x3a294c)
    panel(o,i*10,11.91,.58,9.46,5.1,'hoshimadoPop'+k)
    for(let j of [-1,1]){
     B(i*10+j*4.78,11.8,.63,.087,5.38,.16,brass)
     B(i*10,14.45+j*2.59,.61,9.62,.087,.17,cream)
    }
    B(i*10,11.73,.64,9.61,.074,.49,light)
   }
   for(let j of [-3,0,3]){B(i*10+j,17.2,.38,.13,.08,1.4,ink);B(i*10+j,17,1,.55,.22,.35,light)}
  }
  S(-10,12.1,.36,9.75,4.8,'星窓テラス','#34306a')
  for(let x of [-36,-29,-22,-15,-8]){
   B(x,0,-5.7,6.94,5.35,8,0x623535)
   B(x,0,-1.6,6.83,3.69,.15,0xe5b477)
   for(let i=-2;i<=2;i++){B(x+i*1.3,0,-.66,.085,3.8,.12,brass);B(x+i*1.3,2.93,-1.2,.26,.18,.26,light)}
   rack(o,x-1.75,-1.18,2.63,1.3);rack(o,x+1.75,-1.18,2.63,1.3)
   if(x===-29||x===-15)S(x,3.74,-.23,6.82,1.43,x===-15?'CAFE   •   BAKERY':'星窓テラス','#3b325d')
   else{
    B(x,3.74,-.37,6.82,1.43,.24,0x3b325d)
    for(let k of [-1,1])B(x,4.45+k*.44,-.23,6.56,.036,.04,brass)
   }
   B(x-3.48,-.2,-.52,.39,5.5,1.18,0xd4b097)
  }
  canopy(o,0,5.46,2.5,78,4.8,0x3d3553)
  // A north-south public passage. The ticket line faces west, across from hoshimado.
  for(let v=-30;v<=1;v+=2.5){
   B(7,5.15,v,12,.11,.29,0x373642)
   for(let x of [3.3,7,10.7])B(x,5.11,v,3.24,.06,.18,light)
   B(7,.023,v,12,.005,.023,0x696973)
  }
  for(let x of [-4.35,.72,13.28,18.45]){
   B(x,-.2,-.69,.94,5.55,1.5,0xc9ac99);B(x,0,-.67,1,.74,1.64,al)
   B(x,1.44,.11,.96,.12,.08,0x384765)
   B(x,2.4,.12,.51,.44,.12,light)
  }
  B(7,3.76,2.36,15.7,2.42,.47,0x514040);panel(o,7,3.87,2.62,15.4,2.2,'akStation')
  for(let u of [-5.3]){
   B(u,0,1.57,.27,2.8,.27,al);B(u,1.14,1.57,1.14,1.74,.27,ink)
   panel(o,u,1.21,1.72,1,1.6,'hoshimadoPop2')
  }
  B(-1.8,0,-1.1,5,5.3,1.1,0x633449)
  S(-2.12,3.55,-.32,4.08,1.42,'星窓テラス','#3b325d')
  panel(o,-1.8,.38,-.49,4.63,2.79,'hoshimadoPop2')
  // October 2019. Eastbound from Electric Town, +Z is on the right.
  const west=frame(6696,-4294,-Math.PI/2,4)
  const b=west.box
  // A continuous, sheltered walk. Position along the route is measured east.
  frame(6771.5,-4290.99).reserve(55,1.8,5)
  frame(6771.5,-4297).reserve(55,1.8,5)
  B(65,3.94,-5,104,.2,6.6,0x25232b)
  const deck=x=>.042-.29*Math.max(0,(x-105)/12)
  function strip(x,X,z,Z,h,c){
   o.quad([x,deck(x)+h,z],[X,deck(X)+h,z],[X,deck(X)+h,Z],[x,deck(x)+h,Z],c)
  }
  for(let x=13;x<117;x+=2){
   strip(x,x+2,-8,-2,0,x%4===1?0x55535a:0x595760)
   strip(x,x+.016,-8,-2,.002,0x33313b)
   for(let j=-1;j<=1;j++)strip(x,x+2,-5+j*.12-.05,-5+j*.12+.05,.009,0xffcc39)
   for(let k of [-1,1])strip(x,x+2,-5+k*1.8,-5+k*1.8+.017,.003,0x383741)
   if(x%6===1)B(x,3.89,-5,.86,.06,1.26,0x11121a)
  }
  // Double white ribbon in a figure eight, and the rectangular portals.
  for(let j=0;j<240;j++){
   const p=(i,d)=>[13+i*.375,3.866,-5+d+1.37*Math.sin(i*Math.PI/16)]
   const mirror=(i,d)=>{const [x,y,z]=p(i,d);return [x,y,-10-z]}
   o.quad(mirror(j,-.048),mirror(j,.048),mirror(j+1,.048),mirror(j+1,-.048),0xfff6cf)
   o.quad(p(j,-.048),p(j,.048),p(j+1,.048),p(j+1,-.048),0xfff6cf)
  }
  decal('akMosaic',512,512,(r)=>{
   r(0,0,512,512,'#22262d')
   for(let j=0;j<32;j++)for(let i=-1;i<16;i++)
    r(i*32+(j%2)*16,j*16,31,15,['#124349','#26605b','#307266','#22545a','#143e47','#515f39','#1b4d4f'][(17*i+35*j+j*j+i*i+30)%7])
  })
  for(let k of [-1,1]){
   const edge=-5+k*3
   B(69,-.35,edge+k*.12,96,4.45,.24,0x244d4e)
   for(let x=23;x<117;x+=4){
    panel(frame(6683+x+2,-4294+3*k,k>0?Math.PI:0,4),0,-.27,.02,3.99,4.16,'akMosaic')
    B(x,-.3,edge-k*.09,.27,4.22,.2,0x21232e)
    B(x,.06,edge-k*.21,.126,3.49,.081,0xfffbed)
    if(x>100)B(x,3.56,-5,.13,.13,5.7,0xfff9db)
   }
  }
  function unit(x,k,w,name,color){
   const f=frame(6683+x,-4294+3*k,k>0?Math.PI:0,4)
   f.box(0,0,.065,w,3.72,.13,0x252b36)
   f.sign(0,2.81,.32,w-.14,.73,name,color)
   f.box(0,2.68,.28,w,.045,.31,light)
   return f
  }
  const hotel=unit(25,-1,6.8,'HOTEL   SILVER RAIN','#262544')
  for(let i of [-1,1]){
   hotel.box(i*.84,0,.18,1.63,2.65,.06,0x655442)
   hotel.box(i*.05,.08,.24,.055,2.58,.06,brass)
   hotel.box(i*2.17,.09,.23,.19,2.52,.09,0xffd38b)
  }
  const lock=unit(32,-1,6.7,'コインロッカー   LOCKERS','#274256')
  for(let j=0;j<12;j++)for(let h=0;h<4;h++){
   lock.box(j*.53-2.92,.12+h*.62,.26,.51,.594,.24,0xc2cccc)
   lock.box(j*.53-2.74,.36+h*.62,.395,.077,.15,.04,h%2?0x144543:0x276451)
  }
  const atm=unit(39,-1,5.8,'キャッシュコーナー   ATM','#145f5d')
  for(let i of [-1,0,1]){
   atm.box(i*1.58,0,.28,1.35,2.28,.26,0xadb9d0)
   atm.box(i*1.58,1.14,.425,.88,.61,.04,0x68ddff)
   atm.box(i*1.58,.86,.38,1.23,.15,.46,cream)
  }
  const ice=unit(51,-1,7,'クレープ たんぽぽ','#a75037')
  ice.box(0,.01,.24,6.74,1.04,.36,0xf3ba86)
  for(let j=0;j<14;j++)ice.box(j*.46-3,1.12,.24,.36,.4+j%3*.09,.31,[0xffca83,0xffefdc,0xfc7879][j%3])
  decal('akReset',1024,256,(r,t,g,W,H)=>{
   r(0,0,W,H,'#092238')
   for(let i=0;i<93;i++){
    g.beginPath();g.strokeStyle='hsla('+(168+i*.85)+',80%,70%,.36)'
    for(let j=0;j<=128;j++)g.lineTo(j*8,127+Math.sin(j*.063+i*.022)*(30+i*.83))
    g.stroke()
   }
   t('AKIBA  RESET',512,126,54,'#e5ffff',790)
  })
  for(let x of [33,55,80])panel(frame(6683+x,-4291,Math.PI,4),0,.56,.31,11.6,2.62,'akReset')
  const arc=unit(72,-1,15.6,'STAR DIAL','#67296b')
  for(let i=0;i<11;i++){
   const x=(i-5)*1.36
   arc.box(x,0,.29,1.31,2.51,.27,0xf0efec)
   arc.box(x,.84,.44,1.17,1.45,.04,0x476c81)
   arc.box(x,1.73,.48,.028,.56,.05,al)
   arc.box(x,1.66,.48,.3,.09,.06,cream)
   for(let j=0;j<3;j++)arc.box(x+.34*(j-1),.91,.5,.31,.32+(i+j)%3*.08,.16,[0xff8ba7,0xffdb58,0x79dfed][(i+j)%3])
   arc.box(x,.69,.49,1.23,.15,.24,0xf45681)
   arc.box(x,.14,.44,.71,.36,.05,ink)
  }
  for(const [x,k,title,col] of [[88,-1,'宵の模型店','#633971'],[98,-1,'くすり　日和草','#126856'],[108,1,'日々の糧','#9b4833']]){
   const f=unit(x,k,8.8,title,col)
   for(let j of [-1,0,1])rack(f,j*2.84,.36,2.77,2.4)
  }
  for(let x of [44,92,116]){
   const e=frame(6683+x,-4294,-Math.PI/2,4),w=frame(6683+x,-4294,Math.PI/2,4)
   e.sign(0,2.97,.16,5.3,.71,'↑ 中央改札　昭和通り方面','#192838')
   w.sign(0,2.97,.16,5.3,.71,'↑ 電気街口  Electric Town','#192838')
   for(let j of [-2,2])e.box(j,3.68,0,.042,.31,.042,al)
  }
  // Continue the forecourt to the road without covering the crosswalk.
  for(let i=0;i<11;i++){
   B(126+i*2,-.308,-5,1.98,.065,10.8,i%2?0x363b48:0x353844)
   for(let j=-4;j<=4;j++)B(126+i*2,-.242,-5+j*1.2,2,.006,.018,ink)
  }
  for(let i=0;i<9;i++){
   const q=frame(6818+i*1.45,-4294-i*1.42,.775,3.75)
   q.box(0,-.038,0,2.04,.05,7.2,i%2?0x414653:0x40434f)
   for(let j=-1;j<=1;j++)q.box(0,.014,j*.12,2.05,.019,.096,0xd3a62d)
  }

  for(let j=-1;j<=1;j++)B(126,-.243,-5+j*.12,18,.019,.104,0xd3a62d)
  b(0,2.88,0,6.07,1.04,.37,0x28343c)
  west.sign(0,2.92,.22,5.92,.58,'秋葉原駅 東西自由通路','#192833')
  west.sign(0,3.52,.22,5.92,.36,'↑  Central Gate    つくばエクスプレス','#192833')
  S(10.11,3.18,-1.02,5.41,.61,'東西自由通路  →','#192833')
  for(let x of [8,12])B(x,3.78,-1.02,.056,1.52,.056,al)
  // Summer 2019 west corner. Temporary panels on both faces, set
  // behind the existing concourse columns and clear of the walking path.
  B(18,0,-1,10,5.27,1.96,0x605c5d)
  for(const face of [frame(6701,-4289,0,4),frame(6701,-4291,Math.PI,4)]){
   const panelBox=face.box
   for(let i=0;i<10;i++){
    panelBox(i-4.5,.16,.012,.985,3.29,.054,i%2?0xb1b0ac:0xb6b5b0)
    panelBox(i-4.5,.25,.047,.94,.055,.014,0x939497)
   }
   panelBox(0,.01,.038,10,.16,.11,0x4c5059)
   panelBox(0,3.47,.045,10,.16,.14,0x47474c)
   for(let x of [-3,0,3])panelBox(x,3.45,.132,1.91,.042,.062,light)
  }
  B(17.4,0,-8.13,8.8,4.76,.23,0xc88359)
  B(17.4,.06,-7.83,8.8,1.04,.42,cream)
  S(17.31,3.1,-7.82,8.49,.96,'氷菓みぞれ   ICE CREAM','#1c4e67')
  for(let i=0;i<8;i++)B(14+i,1.13,-7.78,.92,.18,.34,[0xffd7c1,cream,0xabcb81,0x764934][i%4])
  // Frame u runs north along the shop side and south along the ticket side.
  const shop=frame(6684,-4302,Math.PI/2),gates=frame(6696,-4304.5,-Math.PI/2)
  for(const wall of [shop,gates]){
   const b=wall.box
   for(const side of [-1,1]){
    if(wall===gates&&side>0)continue
    const half=wall===shop?3:6.5
    const span=(wall===shop?(side<0?13:18):15.5)-half
    const x=side*(half+span/2)
    b(x,0,-.46,span,5.32,.9,wall===shop?0x65414a:0xb1aca6)
    b(x,.1,.02,span,.28,.1,0x494953)
    b(x,3.78,.07,span,.09,.13,light)
   }
  }
  for(let x of [-9.7,-5.7,6,11,16]){
   shop.box(x,.44,.03,3.6,2.43,.15,brass)
   panel(shop,x,.53,.12,3.42,2.24,'hoshimadoPop'+(Math.round(Math.abs(x))%3))
  }
  shop.box(0,0,-3.54,6,5.3,.23,0x8b5948)
  for(let k of [-1,1]){
   shop.box(k*3,0,-1.7,.17,5.3,3.6,0x57283a)
   rack(shop,k*1.4,-2.89,2.52,1.4)
   shop.box(k*1.51,2.74,-1.8,2.76,.12,.16,light)
  }
  shop.box(0,3.03,0,6.14,2.29,.4,0x522436)
  shop.sign(0,3.22,.33,5.91,1.03,'星窓テラス','#352d58','#fff2d1')
  shop.box(0,3.01,.25,.32,.095,.17,ink)
  shop.box(0,3.025,.345,.05,.024,.02,0x20ff95)
  for(const k of [-1,1]){
   shop.box(k*2.235,.02,-.14,1.48,2.96,.054,0x476070)
   shop.box(k*2.95,0,.04,.1,3.1,.19,brass)
   // Opposing motion tags are independent of the Rainy Night Café entrance.
   const door=(x,y,z,w,h,d,c)=>shop.box(k*x,y,z,w,h,d,c,k*89)
   door(.74,.04,.04,1.47,2.93,.045,0x385462)
   for(let u of [.03,1.45])door(u,.04,.083,.05,2.96,.06,al)
   for(let h of [.05,2.92])door(.74,h,.083,1.46,.078,.06,al)
   door(.74,1.12,.08,1.45,.114,.022,0xb48973)
   door(.17,1.45,.081,.18,.24,.022,cream)
   door(1.2,.19,.075,.063,2.6,.012,0x749191)
  }
  // Gate machines recede down the right side, with a lit paid hall behind.
  gates.box(0,0,-8,13,5.32,.3,0x414652)
  for(let k of [-1,1])gates.box(k*6.51,0,-4,.2,5.32,8.1,0x8f8785)
  for(let v of [-2,-4,-6]){
   gates.box(0,4.84,v,12.8,.08,.27,light)
   for(let u of [-5,5])gates.box(u,0,v,.43,5.3,.49,0xb1adb0)
  }
  gates.box(0,3.84,0,13.1,1.5,.64,0x48454a)
  gates.sign(0,3.06,.41,9.1,.87,'電気街改札   Electric Town Gate','#263751')
  panel(gates,0,2.79,-3.24,8.9,1.13,'akRoutes')
  for(let i=0;i<10;i++){
   const x=(i-4.5)*1.29,b=gates.box
   b(x,.02,-.56,.42,.94,2.36,0x8593a1);b(x,.88,-.56,.45,.19,2.38,ink)
   b(x,.81,.65,.43,.18,.09,0x8ed326);b(x,.38,.65,.24,.22,.08,i===4?0xff311a:0x2eff8f)
   b(x,1.07,.27,.31,.035,.35,0x369ef7)
  }
  for(let i=0;i<4;i++){let x=-12+i*1.04;gates.box(x,0,.29,.96,2.12,.63,al);gates.box(x,1,.63,.67,.59,.1,0x7bdeff);gates.box(x,.7,.65,.65,.12,.12,ink)}
  gates.sign(-10.45,2.17,.67,4.16,.64,'きっぷ   Tickets','#203136')
  for(let i=-1;i<=1;i++){
   B(7+i*.14,.033,-14,.086,.018,34,0xffc540)
   B(9.88,.034,-15.5+i*.14,5.84,.018,.086,0xffc540)
  }
  for(let x of [2,4.5,9.5,12])B(x,.032,-15,.027,.009,30,0x86828b)
  S(7,3.36,-24,6.6,.77,'↑ 電気街北口　 North Exit','#182333')
  for(let x of [4.2,9.8])B(x,4.1,-24,.055,1.26,.055,al)
  for(let x of [-18,-6,0,7,14,24])G(x,4.11,2.68,light,2.4)
 }
 function shell(o,w,h,d,c){
  o.reserve(w,d,h);o.box(0,-.62,-d/2-1,w,h+.62,d-2,c)
  for(let f of [-1,1])o.box(f*(w/2-.18),-.38,-.99,.36,h+.38,2.1,c)
  o.box(0,h-.3,-1,w+.22,.37,2.6,al)
  for(let i=-1;i<=1;i++)o.box(i*w*.24,h,-3,2,.91,1.82,0x687286)
 }
 function retail(o,w,c){
  const B=o.box
  B(0,0,-1.94,w-.4,3.8,.14,0xffe6c1)
  for(let j of [-1,1]){
   B(j*1.37,0,-1.55,.09,3.3,.12,ink)
   rack(o,j*w*.32,-1.4,w*.32,2.48)
   rack(o,j*w*.32,.32,w*.26)
   for(let i=0;i<3;i++)B(j*(1.33+i*w*.115),3.1,-.42,.09,.08,2.68,light)
   o.glow(j*w*.3,3.23,.74,c,2.1)
  }
  B(0,0,-1.78,2.5,2.85,.22,0x57444a);panel(o,0,.21,-1.65,2.34,2.38,'akGoods')
  B(0,0,-.74,2.72,.06,2.7,0x64554f)
 }
 {
  const o=frame(6634,-4290,0),{box:B,sign:S}=o
  shell(o,18.6,26,14,teal);retail(o,18.6,light)
  for(let j of [-1,1]){
   B(j*8.23,3.47,-.69,2.02,22.4,1.8,teal)
   for(let i=0;i<6;i++)B(j*8.23,4+i*3.58,.27,1.68,3.24,.12,glass)
   S(j*8.25,6,.59,1.6,14,'琥珀遊戯','#17505e')
  }
  for(let i=0;i<3;i++){
   let y=5.44+6.17*i
   B(0,y,-.67,14.48,6.16,1.54,0xf3f6ed)
   panel(o,0,y+.17,.14,14.14,5.83,'akShow'+[2,1,3][i])
   B(0,y,.27,14.8,.15,.44,al)
   for(let j=-2;j<=2;j++){B(j*3,y+5.92,.67,.08,.085,1.28,ink);B(j*3,y+5.78,1.29,.45,.22,.25,light)}
  }
  canopy(o,0,3.21,1.82,18.6,4,0xde8547)
  S(0,3.34,.28,14.4,2.08,'AMBER PLAY','#155060','#ffe4af')
  S(0,23.97,.48,17.5,3.84,'AMBER PLAY','#0a525f','#ffe5ae')
  for(let j=-2;j<=2;j++)B(j*3.38,26,-.32,.16,2.5,.16,al)
  for(let j of [-1,1]){B(j*2.39,0,1,.047,2.95,.05,ink);panel(o,j*2.39,.51,1.07,1,2.21,'akShow1')}
 }
 // Comet Bazaar, north frontage. The ribbed fascia returns along the east wall.
 {
  const f=frame(6647.5,-4271.7,Math.PI),{box:B,sign:S}=f
  shell(f,24.6,38,32,0xaab1b4)
  B(0,0,-1.87,24.4,4.55,.34,0xffc076)
  for(let j=-5;j<=5;j++){
   B(j*2.11,.12,-1.49,1.97,3.54,.14,j%3?0x926247:glass)
   B(j*2.11-1.04,.02,-1.27,.094,3.8,.14,0x343031)
   B(j*2.11,.36,-1.34,1.92,.1,.13,brass)
  }
  for(let x of [-11.7,-4.5,3.68,11.7])B(x,-.27,.23,.56,4.83,1.69,cream)
  S(0,3.19,-1.12,7.63,1.21,'AKIHABARA   COMET BAZAAR','#152842','#ffeab5')
  S(7.35,2.53,-1.09,5.74,1.46,'流星みやげ','#3a315d','#ffca82')
  for(let x of [-8,-6,5.9,8,10.1])rack(f,x,.27,1.95,1.52)
  for(let j=0;j<8;j++){
   const y=9+j*3.58
   B(0,y,-.98,24.52,3.6,2.13,0xc2c5c8)
   for(let k=-5;k<=5;k++){
    B(k*2,y+.42,.1,1.93,2.62,.15,(j+k)%4?glass:0xb6b9a5)
    B(k*2,y+1.68,.2,1.92,.072,.08,al)
   }
   B(0,y+3.13,.24,24.57,.42,.48,0xdde1da)
  }
  for(let j=0;j<16;j++)B(-11.93+j*.161,4,.61,.078,33.8,.88,al)
  for(let j=0;j<8;j++)B(-12.35,9+j*3.58,-16,.17,2.66,31.74,glass)
  for(let j=0;j<19;j++)B(-12.46,8.82,-.87-j*1.64,.19,28.6,.11,al)
  B(0,4.42,-.42,24.5,4.68,3.5,0xede3cd)
  B(3.72,4.48,1.41,16.98,4.42,.21,0x156786)
  for(let i=0;i<78;i++)B(-4.6+i*.214,4.5,1.56,.061,4.37,.14,0x184563)
  B(-7.83,4.56,1.44,5.67,4.22,.26,ink)
  panel(f,-7.83,4.77,1.6,5.34,3.83,'akShow3')
  // The front caps and the returns have independent geometry. Keep gaps
  // between strokes open so the vertical ribs remain visible behind them.
  function channel(text,center,b,size,advance,color,depth){
   for(const [j,ch] of [...text].entries()){
    const [rings,faces]=letters[ch]
    const u=center+(j-(text.length-1)/2)*advance
    const p=([x,y],v)=>[u+x*size*.001,b+y*size*.001,v]
    const v=1.66+depth
    for(const ring of rings)ring.forEach((a,i)=>{
     let c=ring[(i+1)%ring.length]
     f.quad(p(a,1.60),p(c,1.60),p(c,v),p(a,v),0x0d2a42)
    })
    for(let [a,c,d] of faces)f.quad(p(a,v),p(c,v),p(d,v),p(d,v),color)
   }
  }
  channel('秋葉原',-1.84,5.94,1.67,1.71,0xffecbd,.25)
  S(4.58,5.33,1.98,7.36,2.83,'彗星市場','#112e4b','#ffdeb6')
  // A faceted comet with a double tail above the entrance.
  for(const [dx,dy] of [[1,0],[0,1],[-1,0],[0,-1]]){
   const x=10.36,y=6.84
   f.quad([x,y,2.27],[x+dx,y+dy,1.84],[x+.31*(dx-dy),y+.31*(dy+dx),1.84],[x-dy,y+dx,1.84],dx+dy>0?0xffe99e:0xffb17d)
  }
  for(let i=0;i<2;i++){
   const y=6.36-.31*i
   f.quad([8.5,y-.78,1.86],[9.79,y,1.86],[9.9,y+.16,1.86],[8.5,y-.7,1.86],0xa6ebff)
  }
  // Recessed entrance, sliding glass, directory, shop windows and magazine stands.
  B(0,.01,-1,6.6,.06,4.31,0x796767)
  for(let x of [-2.96,-1.46,0,1.46,2.96]){
   B(x,0,-.94,.078,3.17,.15,al);B(x,.09,-.89,.15,.14,.17,brass)
  }
  for(let x of [-2.24,2.24]){
   B(x,.18,-.99,1.38,2.88,.065,glass)
   B(x,1.32,-.91,1.39,.12,.087,0xffdb54)
   B(x,1.85,-.9,.76,.54,.08,light)
   panel(f,x,1.89,-.84,.7,.45,'akShow2')
  }
  for(let y of [.16,3,3.16])B(0,y,-.89,6.06,.072,.19,al)
  B(0,.1,-1.21,2.76,2.88,.07,0x422c24)
  for(let k=0;k<5;k++)B(0,2.54+k*.108,-1.13,2.58-k*.27,.047,.055,light)
  for(let x of [-3.75,3.05]){
   B(x,.28,.08,.74,2.68,.37,ink)
   for(let i=0;i<9;i++)B(x,.55+i*.247,.29,.61,.16,.08,[light,0xb5cdfc,0xe89696][i%3])
  }
  for(let x of [-9.72,-6.53,6.2,9.58]){
   B(x,1.49,-.72,2.82,1.28,.48,0x312b39)
   panel(f,x,1.58,-.46,2.72,1.09,'akShow'+(x<0?4:2))
  }
  for(let i=0;i<26;i++)B(-12.1+i*.93,4.36,.11,.037,.036,2.57,0x786253)
  for(let j=-5;j<=5;j++){B(j*2.1,4.36,.62,.19,.075,.21,light);if(j%2)f.glow(j*2.1,4.3,.78,light,1.47)}
  B(.6,10,.57,17.9,10.89,.57,cream);panel(f,.6,10.21,.89,17.49,10.45,'akShow0')
  for(let j=-3;j<=3;j++){B(.6+j*2.66,21,.9,.09,.09,1.74,ink);B(.6+j*2.66,20.87,1.73,.58,.27,.24,light)}
 }
 // The sightline from the station to Chuo-dori.
 {
  const f=frame(6607.9,-4272,Math.PI),{box:B,sign:S}=f
  shell(f,15.5,26,15,0x9c9c98);retail(f,15.5,light)
  for(let i=0;i<6;i++){
   B(0,3.5+i*3.68,-.81,15.4,3.64,1.85,0xacaeae)
   B(0,4+i*3.68,.16,14.68,2.68,.19,glass)
  }
  for(let j=-3;j<=3;j++)B(j*2.36,4,.26,.12,21.82,.14,cream)
  canopy(f,0,3.27,1.37,15.46,3.44,0x91452a)
  S(-3.12,3.47,.72,8.96,1.65,'模型　秋葉原からくり堂','#ffffff','#73372d')
  S(.05,5.49,.79,2.58,19.74,'秋葉原からくり堂','#ffe8c7','#433154')
  panel(f,-4.48,5.56,.45,6.05,17.93,'akShow3')
  const w=frame(6600.15,-4264.5,-Math.PI/2)
  w.sign(0,4,.48,14.87,2.72,'からくり堂','#8e3931')
  panel(w,0,7,.33,13.98,17.84,'akShow2')
  const a=frame(6609,-4252.5,-Math.PI/2)
  a.reserve(8.5,12,32);a.box(0,-.38,-6,8.47,32.38,12,0x797880)
  a.sign(0,6,.27,7.9,17,'Duty Free','#5c3059')
  const blade=frame(6602.15,-4273.87,Math.PI)
  blade.box(0,3.5,-.43,7.81,29.37,1,0xb9baba)
  blade.sign(0,4.28,.22,7.83,2.72,'宵星百貨','#302854','#ffe4a8')
  for(let j=0;j<4;j++){
   const y=7.21+j*2.42
   blade.box(-1.15,y,.17,5.16,2.34,.14,0x192e52)
   for(let x of [-2.84,-1.15,.54]){
    blade.box(x,y+.16,.25,1.57,1.96,.05,(j+Math.round(x))%3?0x2a4663:0xf2bc80)
    blade.box(x,y+1.99,.29,1.51,.065,.04,0xffedcc)
   }
  }
  blade.sign(2.53,7.35,.27,2.06,9.52,'免税店','#995e2b')
  decal('akEveningStar',384,896,(r,t)=>{
   r(0,0,384,896,'#302854')
   for(let j=0;j<21;j++){
    const x=j%2?332:52
    t('★',x,32+j*41,j%3?22:40,'#ffd797')
   }
   ;[...'宵星百貨'].forEach((s,i)=>t(s,192,147+i*202,192,i<2?'#fff7d6':'#f6c68e'))
  })
  panel(blade,0,17.07,.12,7.78,15.72,'akEveningStar')
  const edge=frame(6606.16,-4273.09,Math.PI/2)
  edge.box(0,4.16,-3.93,1.55,28.72,7.78,0xa6aaba)
  panel(edge,0,17.07,.065,1.55,15.72,'akEveningStar')
  edge.sign(0,5.34,.11,1.53,11.48,'免税店','#995e2b')
 }
 // Two perpendicular faces of the stationery store.
 decal('akGlass',512,512,(r,t)=>{
  r(0,0,512,512,'#142638')
  for(let i=0;i<6;i++){
   r(17+i*84,32,59,7,'#e6fff7')
   for(let j=0;j<4;j++)for(let k=0;k<6;k++){
    const x=i*84+k*13,y=143+j*91
    r(x,y+8*k%13,11,56,['#db8aba','#7ba7de','#75688b','#dad9bf'][(k+i+j)%4])
    r(x,y+31,10,9,'#fdeeda')
   }
  }
  for(let j=0;j<4;j++)r(0,210+j*91,512,10,'#687a83')
  for(let i=0;i<512;i+=4)r(i,0,4,512,'rgba(20,40,72,'+(.22+i/990)+')')
 })
 decal('akTile',512,512,(r,t,g)=>{
  // A fan of paper swatches repeated across the stationery shop windows.
  r(0,0,512,512,'#30294b')
  for(let j=0;j<4;j++)for(let i=0;i<4;i++){
   g.save();g.translate(64+i*128,65+j*128)
   for(let k=0;k<3;k++){
    g.rotate(.21)
    r(-44,-42,78,83,['#ad829f','#d8bc92','#fff2d2'][k])
   }
   g.restore()
  }
 })
 {
  // NW corner of Akihabara Station South. Long frontage east, short return south.
  const o=frame(6694.4,-4229.85,Math.PI/2),w=15
  shell(o,w,25,7.5,0x8997a1)
  const south=frame(6690.65,-4222.35,0)
  const narrow={
   box:(x,b,v,w,...rest)=>south.box(x/2,b,v,w/2,...rest),
   sign:(x,b,v,w,...rest)=>south.sign(x/2,b,v,w/2,...rest),
   quad:(a,b,c,d,...rest)=>south.quad(...[a,b,c,d].map(([x,y,z])=>[x/2,y,z]),...rest)
  }
  for(const [j,f] of [o,narrow].entries()){
   const {box:B,sign:S}=f
   // Recess the perpendicular glazing just outside the shared structural core.
   const v=j?.5:0
   if(!j)retail(f,w,light)
   else {
    B(0,0,.1,15,3.51,.25,0x38345c)
    for(let k of [-1,1]){
     B(k*1.2,0,.36,2.2,2.96,.15,glass)
     B(k*.27,1,.52,.084,.77,.08,brass)
     B(k*2.26,0,.47,.14,3.23,.14,al)
     panel(f,k*4.67,.55,.42,4.03,2.43,'akGlass')
     B(k*4.67,3,.44,4.03,.06,.12,light)
    }
    S(0,2.33,.53,3.81,.56,'雨文堂','#3a2e60')
   }
   for(let i=0;i<6;i++){
    let y=4.15+i*3.46
    B(0,y-.48,v-.12,15,.52,.64,0x8a9598)
    for(let k=-2;k<=2;k++){
     let u=k*2.9
     B(u,y,v-.21,2.87,3.01,.51,glass)
     panel(f,u,y+.03,v+.075,2.76,2.85,(i+k+8)%3&&i!==5?'akGlass':'akTile')
     B(u,y+1.5,v+.13,2.89,.105,.18,ink);B(u,y,v+.13,.1,2.97,.16,ink)
     B(u-1.43,y,v+.14,.13,3.23,.2,al)
    }
   }
   for(let k of [-1,1])B(k*6.99,0,v+.25,.56,25,.47,cream)
   canopy(f,0,3.23,v+1.12,15,2.35,0x4a3d77)
   S(0,3.31,v+.7,14.6,1.1,'雨文堂   PAPER & INK','#423065')
   S(j?4.9:-4.9,5,v+.89,2.25,18.8,'便箋と万年筆','#fff3dc','#4f3c66')
   S(j?1.97:-1.97,5,v+.89,2.32,18.8,'雨文堂','#3a2e60')
   S(0,24,v+.51,10,4.55,'雨文堂','#48316b')
   B(0,25,-.64,9.99,3.5,1.9,0x422b63)
  }
  for(let i=0;i<3;i++){let u=4.3+i*.89;o.box(u,0,1,.8,1.76,.62,cream);panel(o,u,.75,1.32,.72,.9,'akGoods');o.box(u,.22,1.33,.38,.19,.12,ink)}
 }
 // Comic shop and adjacent glass stair tower.
 {
  const o=frame(6623,-4525,-Math.PI/2+.091),{box:B,sign:S}=o
  shell(o,18,35,20,0xb4bfca);retail(o,18,light)
  for(let i=0;i<8;i++){
   let y=5+i*3.64
   B(2.6,y,-.71,12.8,3.66,1.8,0xb0b8c3)
   B(2.6,y+.84,.23,11.42,1.97,.21,glass)
   for(let k=-2;k<=2;k++)B(2.6+k*2.22,y+.9,.36,2.13,1.82,.12,(i+k)%3?0x788584:0xebcc95)
   B(-6.36,y,-.32,5.21,3.62,1.79,0x34526e)
   for(let j of [0,1]){B(-6.36,y+j*1.8,.61,5.34,.13,.36,al);B(-6.36,y+.28+j*1.8,.73,3.76,.065,.18,light)}
   for(let u of [-8.9,-6.38,-3.81,-2.8,8.44])B(u,y,.76,.112,3.64,.13,al)
  }
  B(0,3.16,-.24,17.98,2.81,1.9,ink);S(1,3.29,.8,14.28,2.44,'COMIC SCOPE','#10132a','#ffaf9c')
  canopy(o,0,3.02,1.52,18,3.61,0x833e67)
  for(let i=0;i<4;i++)panel(o,-1.5+2.78*i,5.88,.57,2.68,2.96,'akShow'+i)
  B(1.8,24,.74,10.94,8.6,.86,ink);panel(o,1.8,24.19,1.2,10.55,8.18,'akShow5')
  for(let k=-2;k<=2;k++){B(1.8+2.25*k,32.6,1.39,.12,.11,1.75,ink);B(1.8+k*2.25,32.38,2.26,.47,.29,.36,light)}
  B(3,35,-2.25,11.52,5.8,4.86,0x833e67);S(3,35.6,.28,11.49,4.79,'COMIC SCOPE','#974457')
  S(-6.37,32.47,.94,5.5,2.41,'COMIC SCOPE','#72244f')
 }
 {
  const f=frame(6608,-4290,0),{box:B,sign:S}=f
  shell(f,15,26,15,0x174765)
  const w=frame(6600.5,-4297.5,-Math.PI/2)
  for(const [idx,o] of [f,w].entries()){
   const b=o.box,s=o.sign,v=idx?.4:0
   for(let i=0;i<6;i++){
    let y=3.7+i*3.7
    b(0,y,v-.25,15,3.72,.8,0x104267)
    for(let j=-2;j<=2;j++){
     b(j*2.84,y+.36,v+.22,2.68,2.25,.17,(i+j)%3?glass:0xfac786)
     b(j*2.84,y+.36,v+.36,.1,2.27,.13,al)
    }
   }
   for(let u of [-7,-3.9,3.9,7])b(u,0,v+.4,.59,26,.61,cream)
   s(0,7.5,v+.95,7.68,2.86,'喫茶 夢しずく','#f8e0ff','#77358d')
   s(0,6.13,v+.92,7.65,1.31,'YUME SHIZUKU   3F','#8c3f8a')
   s(0,15.43,v+.74,6.14,2.14,'麻 雀','#4a201a','#ffcd47')
   for(let j=-2;j<=2;j++)b(j*2.7,0,v+.12,2.58,3.22,.4,j===0?ink:0xffc376)
   canopy(o,0,2.67,v+1.1,14.9,2.27,0x895949)
   s(0,2.78,v+.99,14.86,1.38,'手打　宵 月 そ ば','#322030')
   s(-5.37,4.27,v+1,2.2,9.4,'喫茶 夢しずく','#924482')
   o.glow(0,3.6,v+1.44,0xffc49e,3.2)
  }
  for(let i=0;i<3;i++){B(3.8+i*.94,0,1,.91,1.98,.62,cream);panel(f,3.8+i*.94,.66,1.33,.8,1.15,'akGoods')}
  // Food samples behind the brass dividers and a pair of recessed entrance leaves.
  decal('akSoba',640,512,(r,t,g)=>{
   r(0,0,640,512,'#573526')
   for(let i=0;i<3;i++)for(let j=0;j<3;j++){
    g.save();g.translate(108+212*i,68+168*j)
    function oval(x,y,w,h,c){g.beginPath();g.ellipse(x,y,w,h,0,0,7);g.fillStyle=c;g.fill()}
    oval(0,14,82,46,'#1a1820');oval(0,0,87,46,'#fff2ca');oval(0,0,76,38,'#873e20')
    for(let n=0;n<14;n++){g.strokeStyle='#e6b66e';g.lineWidth=3;g.beginPath();g.ellipse(0,0,14+n*4,7+n*1.7,n*.02,0,7);g.stroke()}
    oval(-23,1,29,21,'#fff2bd');oval(-25,2,14,13,'#ff9225')
    for(let n=0;n<9;n++)oval(12+n*4,-16+n%3*9,6,3,'#61a148')
    if(i!==j)oval(22,14,35,11,'#df9323')
    r(-89,64,178,30,'#fff5cf');t(['天ぷらそば','月見そば','きつねうどん'][(i+j)%3],0,80,22,'#2d1814',167)
    g.restore()
   }
  })
  B(-4.39,.08,.72,3.99,2.36,.87,0x573120);panel(f,-4.39,.51,1.18,3.81,1.86,'akSoba')
  for(let j=0;j<4;j++)B(-4.39,.48+j*.63,1.21,3.94,.037,.13,brass)
  B(-4.39,2.39,1.19,3.95,.055,.27,light)
  for(let j of [-1,1]){
   B(j*.686,.01,.39,1.32,2.53,.12,0x4e3a34)
   B(j*.686,.41,.49,1.19,1.94,.08,0x876550)
   B(j*.16,.75,.59,.045,.57,.052,brass)
   B(j*.68,1.49,.61,.58,.22,.038,cream)
   for(let i=0;i<3;i++)B(j*(.24+i*.45),2.04,.73,.424,.54,.061,0x46222b)
  }
  S(0,2.15,.79,2.26,.38,'そ ば ・ う ど ん','#49212d')
  S(2.24,.53,.53,1.46,1.68,'入口','#b7331e')
  for(let i=0;i<8;i++)B(-6+i*1.73,2.49,.94,.19,.06,.17,light)
  for(let i=0;i<2;i++){
   B(2.37+i*1.01,3.99,.54,.96,1.96,.38,0x66253c)
   panel(f,2.37+i*1.01,4.03,.76,.89,1.82,'akShow1')
  }
  // Recessed lift lobby on the Chuo-dori side, beside the soba shop.
  w.box(3.5,0,.97,1.87,2.64,.22,ink)
  for(let k of [-1,1]){
   w.box(3.5+k*.39,.06,1.1,.75,2.06,.04,0x624056)
   w.box(3.5+k*.84,0,1.16,.09,2.28,.1,0xff96c1)
   w.box(3.5+k*.06,.79,1.17,.026,.52,.06,brass)
  }
  w.sign(3.5,2.11,1.32,2.05,.56,'夢しずく','#803884','#fff8ee')
  w.sign(3.5,1.42,1.23,.62,.36,'3F','#97448a')
  S(-2.91,.24,1.98,1.03,1.5,'3F','#a54c92')
  S(-2.91,1.74,1.99,1.05,.28,'YUME SHIZUKU','#742966')
  B(-2.91,0,1.66,1.08,.24,.65,ink)
 }
 // Two adult greeters. Revolved profiles, pleated skirts, white aprons, separate parasol ribs.
 function greeter(x,z,a,side,accent,hair,rest=false){
  const o=frame(x,z,a),white=0xfff6ed,skin=0xf6bd99,black=0x201e33
  // Narrow the costume and limbs together, keeping the canopy round.
  let width=.78,depth=.86
  const point=([x,y,z])=>[x*width,y,z*depth]
  const Q=(a,b,c,d,color)=>o.quad(point(a),point(b),point(c),point(d),color)
  const B=(x,y,z,w,h,d,c)=>o.box(x*width,y,z*depth,w*width,h,d*depth,c)
  function shape(x,z,profile,c,n=10,flat=1,first=0,last=n){
   function p(i,[h,r]){let t=(i/n-.5)*Math.PI*2;return [x+r*Math.sin(t),h,z+r*flat*Math.cos(t)]}
   for(let j=1;j<profile.length;j++)for(let i=first;i<last;i++){
    const l=profile[j-1],u=profile[j]
    Q(p(i,l),p(i+1,l),p(i+1,u),p(i,u),typeof c==='function'?c(i):c)
   }
  }
  for(let k of [-1,1]){
   const u=k*.097,v=k*side*.061
   shape(u,v,[[.06,.04],[.29,.058],[.48,.052],[.74,.076]],black,7)
   shape(u,v+.049,[[.018,.074],[.076,.073],[.119,.042]],ink,8,1.7)
   B(u,.087,v+.106,.11,.019,.046,white)
  }
  shape(0,0,[[.592,.308],[.645,.342],[.71,.285]],white,16,.79)
  shape(0,0,[[.65,.333],[.83,.247],[1.01,.131],[1.24,.198],[1.36,.15],[1.41,.062]],i=>i%2?black:0x34314c,16,.78)
  shape(0,.018,[[.656,.346],[.838,.251],[1,.148],[1.27,.204],[1.348,.164]],white,16,.8,6,10)
  for(let i=-3;i<=3;i++)B(i*.045,.655,.279-i*i*.006,.044,.052,.038,white)
  for(let i of [-1,1])B(i*.06,1.71,.102,.092,.041,.042,accent)
  B(0,.981,.08,.36,.071,.129,white);B(0,1.32,.159,.164,.076,.052,accent)
  for(let k of [-1,1]){
   B(k*.122,1.11,.128,.048,.241,.043,white)
   shape(.206*k,0,[[1.15,.065],[1.24,.089],[1.35,.049],[1.37,.006]],black,8)
   shape(.21*k,0,[[1.13,.071],[1.18,.092]],white,8)
  }
  width=.93;depth=.96
  shape(0,0,[[1.34,.063],[1.51,.062]],skin)
  shape(0,0,[[1.415,.046],[1.49,.113],[1.61,.133],[1.702,.03]],skin,12)
  shape(0,-.033,[[1.597,.151],[1.674,.133],[1.742,.061],[1.749,0]],hair,12,1.16)
  for(let k of [-1,1]){
   shape(k*.124,-.031,[[side>0?1.29:1.43,.024],[1.55,.047],[1.65,.033]],hair,7,2.23)
   B(k*.066,1.492,.099,.031,.014,.017,0xff9189)
  }
  // Happy eye arcs and a curved, open smile follow the face surface.
  function arc(cx,y,r,rise,thickness,color){
   const edge=(t,upper)=>{
    const x=cx+r*t,h=y+rise*t*t+(upper?thickness*(1-.69*t*t):0)
    const radius=h<1.49?.113+(h-1.49)*.893:.113+(h-1.49)/6
    return [x,h,Math.sqrt(Math.max(0,radius*radius-x*x))+.003]
   }
   for(let j=-4;j<4;j++)Q(edge(j/4,0),edge((j+1)/4,0),edge((j+1)/4,1),edge(j/4,1),color)
  }
  for(let k of [-1,1])arc(k*.046,1.538,.024,-.014,.011,ink)
  arc(0,1.463,.039,.021,.021,0x9b3148)
  arc(0,1.476,.029,.007,.008,0xfff9e9)
  for(let i=-4;i<=4;i++)B(i*.031,1.716-.005*i*i,.038,.033,.055,.07,white)
  width=.78;depth=.86
  const u=.267*side
  B(u,1.05,.137,.018,1.084,.018,al);B(u,1.03,.137,.034,.139,.038,ink)
  B(u,1.092,.109,.086,.086,.12,skin);B(u*.9,1.081,.045,.078,.08,.161,skin)
  if(rest){
   shape(-.221,.024,[[.9,.038],[1.04,.05],[1.16,.059]],skin,8)
   shape(-.221,.024,[[.9,.054],[.95,.055]],white,8)
   shape(-.221,.038,[[.795,.018],[.845,.049],[.913,.036]],skin,8)
  }
  width=depth=1
  const h=side>0?1.933:1.868
  for(let i=0;i<12;i++){
   function p(j,r,y){let t=j*Math.PI/6;return [u*.78+Math.sin(t)*r,h+y,Math.cos(t)*r+.137*.86]}
   for(let j of [i,i+.5]){
    const edge=k=>p(k,.686,k%1?-.048:0)
    Q(edge(j),edge(j+.5),p(j+.5,.47,.152),p(j,.47,.152),i%3?accent:white)
    Q(p(j,.47,.152),p(j+.5,.47,.152),p(j+.5,.009,.234),p(j,.009,.234),i%3?accent:white)
    Q(edge(j),edge(j+.5),p(j+.5,.68,(j+.5)%1?-.067:-.019),p(j,.68,j%1?-.067:-.019),white)
   }
   Q(p(i,.68,-.005),p(i+.03,.68,-.005),p(i+.03,.02,.199),p(i,.02,.199),al)
  }
  B(u*.78,h+.228,.137*.86,.034,.063,.036,ink)
 }
 matsui(frame,greeter)
 for(const person of greeters)greeter(...person)
 for(let i=0;i<4;i++)raincoat(frame(6652+i*2.24,-4286.71),0,0,[0x453367,0x536484,0x62494a,0x435267][i])
}
