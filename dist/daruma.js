// Suehirocho, NW chamfer. Dimensions other than the footprint are visual estimates.
export const corner=[6608.65,-4828.15],angle=Math.atan2(7.7,7.1)
// West curb along Chuo-dori, up to the opening at Suehirocho.
export const darumaClear=(x,z)=>z< -4746&&z> -4806&&Math.abs(x-6614.33+(z+4770.49)*.0917)<3.6
const point=(u,h,v)=>[corner[0]+Math.cos(angle)*u+Math.sin(angle)*v,4.489232+h,corner[1]-Math.sin(angle)*u+Math.cos(angle)*v]
export const pastryShot={from:point(.55,1.56,1.1),to:point(.60,1.51,1.07),target:point(.64,1.109,.78),landscapeFov:18,portraitFov:51}
const [x,y,z]=pastryShot.to,[tx,ty,tz]=pastryShot.target
export const pastryView={key:'taiyaki',name:'小夜千鳥　薄皮たい焼き',x,y,z,tx,ty,tz,span:.25,angle:[20,51],road:[6621.68,-4802.07],area:'秋葉原　末広町交差点',detail:true}
export function daruma(frame,texture){
 const f=frame(...corner,angle),{box:B,quad:Q,glow:G}=f
 const cedar=0x492722,dark=0x281d1f,brass=0xb07d45,linen=0xffe0aa
 const face=(x,y,z,w,h,id)=>Q([x-w/2,y+h,z],[x+w/2,y+h,z],[x+w/2,y,z],[x-w/2,y,z],0xffffff,id,[[.001,.001],[.999,.001],[.999,.999],[.001,.999]])
 const art=(id,w,h,paint)=>texture('dr'+id,w,h,g=>{
  const rect=(x,y,W,H,c)=>{g.fillStyle=c;g.fillRect(x,y,W,H)}
  const text=(s,x,y,size,c,width,bold=true)=>{
   g.font=(bold?'900 ':'600 ')+size+'px "Hiragino Mincho ProN","Noto Serif CJK JP",serif'
   g.fillStyle=c;g.textAlign='center';g.textBaseline='middle';g.fillText(s,x,y,width)
  }
  paint(g,rect,text)
 })
 art('Wall',768,896,(g,r,t)=>{
  const wash=g.createLinearGradient(0,0,0,896)
  ;['#1f2c42','#3f526c','#354563','#1b2239'].forEach((c,i)=>wash.addColorStop(i/3,c))
  r(0,0,768,896,wash)
  for(let i=0;i<15;i++)for(let j=0;j<14;j++){
   g.fillStyle='#ffca8a22';g.beginPath();g.ellipse(24+i*52,28+j*69+i%2*29,13,17,0,0,7);g.fill()
  }
  t('夜風に、あつあつ。',384,123,52,'#ffe8b3',602)
  t('自家炊き小豆',384,582,49,'#ffebc6',540)
  t('たい焼き',384,702,151,'#fff5da',680)
 })
 art('Fish',640,412,(g,r)=>{
  const grad=(a,b,c)=>{const k=g.createLinearGradient(100,35,196,382);k.addColorStop(0,a);k.addColorStop(.56,b);k.addColorStop(1,c);return k}
  r(0,0,640,412,grad('#ffcf78','#d8903e','#edaf59'))
  let seed=42
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  for(let i=0;i<14600;i++)r(rand()*640,rand()*412,rand()*4,rand()*3,rand()<.55?'#84341124':'#ffefac35')
  const stroke=(w=6)=>{g.lineWidth=w;g.strokeStyle='#8e421b';g.stroke();g.save();g.translate(0,-4);g.strokeStyle='#f5b75b';g.stroke();g.restore()}
  const arc=(x,y,r,a=0,b=7)=>{g.beginPath();g.arc(x,y,r,a,b);stroke(4)}
  function shape(points,fill){
   g.beginPath();for(const [x,y] of points)g.lineTo(x,y);g.closePath()
   g.fillStyle=fill;g.fill();stroke()
  }
  const crust=grad('#ffdf91','#c9772d','#854012')
  g.lineJoin='round';g.shadowColor='#64260599';g.shadowBlur=13;g.shadowOffsetY=10
  shape([[165,135],[236,44],[257,65],[293,39],[303,61],[342,51],[379,132]],crust)
  shape([[411,200],[555,63],[580,92],[590,164],[572,208],[603,310],[551,320],[422,262]],crust)
  g.shadowBlur=5;g.shadowOffsetY=4
  for(let i=0;i<11;i++){g.beginPath();g.moveTo(443,220+i*2);g.lineTo(556+12*Math.sin(i),95+i*20);stroke(3)}
  shape([[225,284],[230,368],[341,322],[372,287]],crust)
  g.beginPath();g.moveTo(48,216);g.bezierCurveTo(150,55,334,43,464,212);g.lineTo(464,253);g.bezierCurveTo(320,353,142,360,48,249);g.lineTo(68,234);g.closePath()
  g.fillStyle=grad('#ffdd83','#e89539','#984913');g.fill();stroke(9)
  g.shadowBlur=0;g.shadowOffsetY=0;g.save();g.clip()
  for(let i=0;i<7;i++)for(let j=0;j<6;j++)arc(203+i*38,105+j*48+(i%2)*24,28,-1.2,1.2)
  g.restore()
  g.beginPath();g.moveTo(177,117);g.quadraticCurveTo(275,205,175,308);stroke(9)
  g.beginPath();g.moveTo(60,231);g.quadraticCurveTo(138,260,161,226);stroke()
  arc(137,183,29);arc(137,183,17);g.fillStyle='#6e3015';g.fill();r(132,174,9,9,'#fff0b5')
  shape([[222,219],[345,239],[314,293],[234,254]],crust)
  for(let j=0;j<4;j++){g.beginPath();g.moveTo(230,227+j*5);g.lineTo(329-j*5,245+j*11);stroke(3)}
  // Toasted edges and mottling from the hot iron.
  for(let j=0;j<14;j++){
   g.strokeStyle='#77290714';g.lineWidth=1+j*2;g.strokeRect(0,0,640,412)
  }
  for(let j=0;j<120;j++){
   const x=rand()*640,y=rand()*412,k=g.createRadialGradient(x,y,0,x,y,6+rand()*36)
   k.addColorStop(0,j%4?'#78300b3c':'#fff6b741');k.addColorStop(1,'#94400900')
   r(x-43,y-43,86,86,k)
  }
  for(let i=0;i<17500;i++)r(rand()*640,rand()*412,rand()*3,rand()*2,rand()<.52?'#631d003b':'#fff0b145')
  for(let i=0;i<480;i++){
   const x=rand()*640,y=rand()*412
   if(x>55&&x<590&&y>42&&y<365)continue
   g.fillStyle='#71310a61';g.beginPath();g.arc(x,y,.6+rand()*2.5,0,7);g.fill()
  }
 })
 art('Name',320,448,(g,r,t)=>{
  r(0,0,320,448,'#fff2ce');t('た い や き',160,48,42,'#392215',280)
  ;[...'小夜千鳥'].forEach((s,i)=>t(s,53+68*i,133+55*i,64,'#3a354b',72))
  t('末 広 町',160,392,54,'#984222',278)
  for(const [x,y] of [[245,137],[63,288]]){
   // A pair of plovers against the dusk.
   g.fillStyle='#d47d46';g.beginPath();g.arc(x,y,29,0,7);g.fill()
   g.strokeStyle='#fff6cf';g.lineWidth=5;g.beginPath()
   g.moveTo(x-21,y-6);g.quadraticCurveTo(x-6,y-7,x,y+8)
   g.quadraticCurveTo(x+6,y-7,x+21,y-6);g.stroke()
  }
 })
 art('Band',1536,86,(g,r,t)=>{
  r(0,0,1536,86,'#768695')
  for(let x=0;x<1536;x+=26)for(let y=0;y<=86;y+=26){
   g.beginPath();g.arc(x,y,18,0,7);g.strokeStyle='#2a3452aa';g.lineWidth=2;g.stroke()
  }
  for(const [x,s] of [[240,'た い や き'],[768,'小 夜 千 鳥'],[1296,'た い や き']]){
   r(x-175,6,350,74,'#2f3750');r(x-172,9,344,68,'#fff1c7');t(s,x,43,46,'#472012',329)
  }
 })
 art('Awning',1536,72,(g,r,t)=>{r(0,0,1536,72,'#262e4c');t('夜店のたい焼き　小夜千鳥',930,36,47,'#ffe7c1',730)})
 art('Seal',128,176,(g,r,t)=>{
  r(0,0,128,176,'#ffdaa2');g.beginPath();g.ellipse(64,89,43,75,0,0,7);g.strokeStyle='#914e21';g.lineWidth=5;g.stroke()
  t('千',64,65,42,'#64321a',70);t('鳥',64,115,42,'#64321a',70)
 })
 // A tiled ground floor with a recessed timber counter, independent of the upper facade.
 B(0,-.4,.09,10.45,4.98,.18,0x493b35)
 B(-.85,-.09,.43,7.45,.16,.86,0x766960)
 B(-2.96,.08,.26,2.95,3.01,.18,cedar);face(-2.96,.1,.36,2.87,2.94,'drWall')
 B(-2.96,1.3,.43,1.68,1.07,.13,0x8b471e)
 // Emboss the body above the rectangular wing. Shared UVs keep the scales continuous.
 const crust=(i,j)=>{
  const u=i/20,v=j/12
  const dome=Math.max(0,1-((u-.4)/.327)**2-((v-.51)/.289)**2)
  const tail=u>.68&&u<.91?Math.max(0,1-Math.abs(v-.54)/(.056+(u-.68)*1.15)):0
  return [-3.79+u*1.66,2.36-v*1.05,.504+.089*dome+.038*tail]
 }
 for(let j=0;j<12;j++)for(let i=0;i<20;i++){
  const uv=(a,b)=>[.001+.998*a/20,.001+.998*b/12]
  Q(crust(i,j),crust(i+1,j),crust(i+1,j+1),crust(i,j+1),0xffffff,'drFish',[uv(i,j),uv(i+1,j),uv(i+1,j+1),uv(i,j+1)])
 }
 for(const x of [-4.49,-1.46,2.57])B(x,.03,.34,.14,3.22,.29,cedar)
 B(.53,.03,.29,3.92,.99,.26,cedar)
 for(let i=0;i<32;i++)B(-1.31+i*.118,.09,.44,.097,.86,.026,i%3?0x553128:0x644132)
 B(.52,1,.56,4,.09,.78,0x331c15);B(.52,1.07,.58,4,.019,.78,brass)
 // One fresh cake on a paper-lined tray. Keep the thin, uneven skirt visible.
 B(.64,1.09,.78,.27,.008,.184,0x632f19)
 art('Paper',384,256,(g,r)=>{
  const paper=g.createLinearGradient(0,0,110,256)
  paper.addColorStop(0,'#ffefcc');paper.addColorStop(1,'#edcfaa')
  r(0,0,384,256,paper)
  g.shadowColor='#582908bc';g.shadowBlur=12;g.shadowOffsetX=4;g.shadowOffsetY=6
  r(45,33,294,190,'#aa6a38')
 })
 Q([.524,1.1,.703],[.756,1.1,.703],[.756,1.1,.857],[.524,1.1,.857],0xffffff,'drPaper',[[0,0],[1,0],[1,1],[0,1]])
 const cake=(i,j)=>{
  const u=i/24,v=j/14,k=Math.sin(i*31+j*53),edge=i===0||i===24||j===0||j===14
  const body=Math.sqrt(Math.max(0,1-((u-.4)/.327)**2-((v-.51)/.289)**2))
  const tail=u>.67&&u<.92?Math.max(0,1-Math.abs(v-.54)/(.064+(u-.67)*1.15)):0
  return [.55+.18*u+(edge?.0014*k:0),1.102+.021*body+.009*tail+(edge?.0011:.00035)*k,.722+.116*v+(edge?.0017*k:0)]
 }
 const rim=(a,b)=>Q(a,b,[b[0],1.1,b[2]],[a[0],1.1,a[2]],0xa24c13)
 for(let i=0;i<24;i++)for(let j=0;j<14;j++){
  const a=cake(i,j),b=cake(i+1,j),c=cake(i+1,j+1),d=cake(i,j+1)
  Q(a,b,c,d,0xffffff,'drFish',[[i/24,j/14],[(i+1)/24,j/14],[(i+1)/24,(j+1)/14],[i/24,(j+1)/14]])
  if(!i)rim(d,a)
  if(!j)rim(a,b)
  if(i===23)rim(b,c)
  if(j===13)rim(c,d)
 }
 B(-.94,1.1,.52,.86,1.2,.19,dark);face(-.94,1.11,.623,.83,1.17,'drName')
 B(1.04,1.1,.225,2.96,1.51,.06,0x9a5226)
 for(let j=0;j<23;j++)B(-.36+j*.125,1.11,.28,.063,1.46,.044,j<10?0x50392d:0xffbc59)
 for(const x of [-.43,.84,1.71,2.42])B(x,1.09,.43,.085,1.54,.21,cedar)
 for(const y of [1.29,2.3,2.5])B(1,y,.39,2.9,.05,.12,brass)
 for(let j=0;j<5;j++)B(1.33,1.1+j*.104,.62,.44,.097,.32,0x9d3944)
 for(let j=0;j<3;j++)B(1.89,1.1+j*.12,.62,.46,.11,.36,linen)
 for(let j=0;j<3;j++)B(-.23+.19*j,1.1,.71,.14,j?.22:.41,.14,j?0xcbbdad:0xe8dfcd)
 B(.56,2.92,.5,4.02,.1,.12,brass)
 for(let i=0;i<8;i++){
  const x=-1.2+i*.5,h=i===1?.13:i===0?.48:.62+.035*Math.sin(i)
  for(let j=0;j<2;j++)B(x-.16+.32*j,2.87,.59,.065,.16,.033,linen)
  for(let j=0;j<6;j++){
   const u=x-.243+j*.081,v=.61+.024*Math.sin(j*1.4+i)
   B(u+.041,2.9-h+.012*Math.cos(j),v,.082,h,.025,[0xd6ab80,0xeac59b,0xffdfae,0xfed19a,0xeac392,0xdab485][j])
  }
  if(i===5)face(x,2.9-h+.03,.663,.39,h-.06,'drSeal')
 }
 for(let j=0;j<3;j++){
  const x=-4+j*1.18
  B(x,.42,.75,1.16,.075,.35,0x4b3023)
  for(let k of [-1,1])B(x+k*.47,.03,.74,.064,.39,.24,dark)
 }
 B(-.94,3.47,.33,7.49,.47,.45,dark);face(-.94,3.5,.564,7.42,.41,'drBand')
 Q([-4.65,3.47,.41],[2.77,3.47,.41],[2.77,3.09,1.62],[-4.65,3.09,1.62],0x513e3c)
 B(-.94,2.92,1.61,7.42,.18,.06,0x362825);face(-.94,2.925,1.646,7.4,.17,'drAwning')
 for(let x of [-4.57,2.7]){
  Q([x,1.95,.35],[x,2.02,.35],[x,3.13,1.59],[x,3.06,1.59],dark)
  B(x,3.07,1,.047,.055,1.26,dark)
 }
 for(let x of [-4.09,-3,-1.88,-.4,.36,1.12,1.88,2.49]){
  B(x,3.04,1.22,.16,.13,.19,dark);B(x,3.02,1.22,.119,.025,.124,0xffedaf)
  G(x,2.99,1.22,0xffb555,1.14)
 }
 for(let x of [-4.37,-2.18,.05,2.39]){
  B(x,3.94,.65,.046,.059,.79,dark);B(x,3.8,.99,.14,.19,.2,dark)
  B(x,3.78,.99,.12,.022,.12,linen)
 }
 // Tiled piers, recessed entry and upper spandrel.
 art('Tile',192,384,(g,r)=>{
  r(0,0,192,384,'#cea38f')
  for(let i=0;i<14;i++)for(let j=0;j<28;j++)r(i*14,j*14,12,12,(i+j)%2?'#823931':'#9b5042')
 })
 face(-4.89,0,.201,.61,4.47,'drTile');face(2.98,0,.201,.56,4.48,'drTile')
 B(4.23,.02,.22,1.88,4.06,.09,0x18202b)
 for(let i=0;i<9;i++)B(3.35+i*.21,.07,.31,.033,3.83,.04,0x735b4b)
 B(4.21,3.41,.39,1.91,.12,.33,brass)
 for(let j=0;j<16;j++){
  const p=(i,y)=>[4.86+.43*Math.cos(i*Math.PI/16),y,.34+.43*Math.sin(i*Math.PI/16)]
  Q(p(j,0),p(j+1,0),p(j+1,4.6),p(j,4.6),[0x564943,0x73645a,0x938077,0xac9688,0x897970,0x66594f,0x453c36,0x302a28][j>>1])
 }
 B(0,4.41,.19,10.44,.23,.67,0x433837)
 for(let j=-5;j<=5;j++)B(j*.93,3.98,.245,.91,.41,.118,0x75645b)
 // Distinct panes, counter opening, stacked take-away boxes and labels.
 art('Pane',320,320,(g,r,t)=>{
  r(0,0,320,320,'#282830')
  for(let i=0;i<9;i++)r(i*36,0,14,320,'#916342')
  const shine=g.createLinearGradient(0,0,320,170)
  shine.addColorStop(0,'#95b8cd91');shine.addColorStop(.48,'#3248666e');shine.addColorStop(.5,'#b2cad548');shine.addColorStop(.67,'#43597633');shine.addColorStop(1,'#fed68e39')
  r(0,0,320,320,shine);r(9,0,4,320,'#dfedf059');r(302,0,3,320,'#ffedc959')
  r(190,20,95,41,'#e9b648');t('焼きたて',238,40,21,'#9c2412',90)
 })
 face(.204,1.28,.395,1.17,1.02,'drPane')
 face(2.068,1.28,.395,.63,1.02,'drPane')
 for(let j=0;j<5;j++){
  B(1.33,1.119+j*.104,.787,.15,.052,.012,0xffceaf)
  if(j<3)B(1.89,1.104+j*.12,.808,.061,.11,.015,0x923847)
 }
 for(let j=0;j<2;j++)B(-.045+.19*j,1.32,.705,.06,.083,.06,0xffeaca)
 B(.15,1.403,.711,.125,.038,.044,0xf1dccc)
 // Folding pavement signs and collection window.
 art('Menu',288,416,(g,r,t)=>{
  r(0,0,288,416,'#221913');r(6,6,276,404,'#ecc57a');r(11,11,266,394,'#361c16')
  t('薄皮',144,46,37,'#fae1a3',243);t('たい焼き',144,107,59,'#ffdc8d',263)
  r(32,158,224,136,'#da9249')
  g.fillStyle='#ac571e';g.beginPath();g.ellipse(126,226,76,46,0,0,7);g.fill()
  g.beginPath();g.moveTo(177,226);g.lineTo(232,180);g.lineTo(232,272);g.fill()
  r(81,211,10,10,'#431b10');t('粒あん',144,350,46,'#fff0c2',216)
 })
 art('Gift',288,416,(g,r,t)=>{
  r(0,0,288,416,'#832432');r(9,9,270,398,'#ffe6c2')
  t('おみやげに',144,70,44,'#9f2c20',244)
  for(let j=0;j<3;j++){
   r(37+8*j,134+j*45,194,43,j===2?'#922d2e':'#bd6561')
   r(120+8*j,134+j*45,34,42,'#fff0ca')
  }
  t('小 夜 千 鳥',144,343,40,'#54201c',238)
 })
 for(const [x,z] of [[2.07,1.41],[3.22,1.02]]){
  const w=.34
  for(const k of [-1,1]){
   const u=x+k*w
   for(const m of [-1,1])Q([u-.022,.01,z+m*.27],[u+.022,.01,z+m*.27],[u+.022,1.19,z],[u-.022,1.19,z],brass)
  }
  Q([x-w,1.16,z+.02],[x+w,1.16,z+.02],[x+w,.11,z+.258],[x-w,.11,z+.258],0xffffff,x<3?'drGift':'drMenu',[[.001,.001],[.999,.001],[.999,.999],[.001,.999]])
 }
 f.sign(2.22,1.18,1.34,.65,.26,'渡し口','#185e97','#ffffff')
 B(2.22,1.03,1.2,.04,.33,.21,dark)
 // Low step follows the shop width; keep the pavement outside accessible.
 B(-.94,-.22,.43,7.45,.235,.87,0x544a47)
 for(let i=0;i<12;i++)B(-4.34+i*.62,.071,.48,.609,.014,.71,0x796b5d)

 // Jointed sidewalk. The reflected pools stay in the paving texture.
 art('Pavers',768,256,(g,r)=>{
  r(0,0,768,256,'#292635')
  for(let y=0;y<16;y++)for(let x=-1;x<24;x++)
   r(x*32+y%2*16,y*16,31,15,['#4b4750','#383641','#48434b','#3e3b45','#413e44'][(x*3+y*7+x*y+10)%5])
  for(const x of [89,167,392,478,536]){
   const halo=g.createRadialGradient(x,44,3,x,44,129)
   halo.addColorStop(0,'#ffbf6c66');halo.addColorStop(1,'#cc742400')
   r(x-130,0,260,220,halo)
  }
 })
 B(0,-.32,1.68,10.44,.339,3.36,0x463f43)
 Q([-5.22,.022,0],[5.22,.022,0],[5.22,.022,3.36],[-5.22,.022,3.36],0xffffff,'drPavers',[[0,0],[1,0],[1,1],[0,1]])
 B(0,-.13,3.36,10.44,.16,.12,0x81736b)
 for(const x of [-4.12,-3.05,-1.86])G(x,2.88,.84,0xffa23c,1.34)
 G(1.24,1.94,.45,0xffbd5b,1.47)
}
