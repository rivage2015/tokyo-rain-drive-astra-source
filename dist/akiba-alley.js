// Street-facing surfaces are original illustrations. Locations use the local road datum.
function panel(o,u,y,z,w,h,id){
 const x=u-w/2,X=u+w/2
 o.quad([x,y+h,z],[X,y+h,z],[X,y,z],[x,y,z],0xffffff,id,[[0,0],[1,0],[1,1],[0,1]])
}
function boards(texture){
 texture('akKebabMenu',1280,512,(g,W,H)=>{
  const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
  const disk=(x,y,r,s,c)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,r,s,0,0,Math.PI*2);g.fill()}
  const label=(t,x,y,sz,c,w)=>{g.font='900 '+sz+'px "Noto Sans CJK JP",sans-serif';g.textAlign='center';g.fillStyle=c;g.fillText(t,x,y,w)}
  rect(0,0,W,H,'#371914')
  const names=['ドネルケバブ','シャワルマ','ロングポテト','ケバブライス','ケバブカップ','ローストチキン']
  for(let j=0;j<6;j++){
   g.save();g.translate(3+j%3*426,3+Math.floor(j/3)*255)
   const grad=g.createLinearGradient(0,0,70,250);grad.addColorStop(0,'#fff6a4');grad.addColorStop(.6,'#ffb638');grad.addColorStop(1,'#b22916')
   rect(2,2,418,246,grad);label(names[j],205,49,40,'#351408',389)
   disk(138,162,123,75,'#611f10');disk(137,153,119,74,'#fff4d8');disk(137,149,111,67,j===3?'#fff1bf':'#e09436')
   for(let i=0;i<92;i++){
    const a=i*2.4+j,r=Math.sqrt(i/93)
    const x=137+98*r*Math.cos(a),y=149+54*r*Math.sin(a)
    if(j===2){rect(x,y-37,8,67,i%2?'#e48816':'#ffe375');continue}
    disk(x+1,y+3,16,9,'#733411')
    disk(x,y,15,8,['#87361c','#b56026','#ebaf56','#83982a','#e34722','#f9df9b'][(i+j)% (j===5?3:6)])
   }
   for(let i=0;i<3;i++){
    rect(265,77+i*51,145,43,'#301c19');label(['MILD','MIX','HOT'][i],338,109+i*51,30,['#fff5c3','#ffc446','#ff7256'][i],135)
   }
   g.restore()
  }
 })
 texture('akOffices',1024,1536,(g,w,h)=>{
  g.fillStyle='#172735';g.fillRect(0,0,w,h)
  for(let i=0;i<20;i++)for(let j=0;j<24;j++){
   const x=i*w/20,y=j*h/24,v=Math.sin(35*i+47*j+Math.floor(i/4)*j)
   const grad=g.createLinearGradient(x,y,x+20,y+52)
   grad.addColorStop(0,v>.73?'#ffdeb1':v<-.52?'#60798b':'#314658')
   grad.addColorStop(1,v>.73?'#ad8358':v<-.52?'#263542':'#192b3a')
   g.fillStyle=grad;g.fillRect(x+1,y+2,49,56)
   g.fillStyle=v>.73?'#fff6cd':'#81949e';g.fillRect(x+4,y+5,41,3)
   g.fillStyle='#b3b9ba';g.fillRect(x,y,1.5,64)
   if(v>.3){g.fillStyle='#19233499';g.fillRect(x+4,y+46,28,12)}
  }
 })
}
export function kebabStreet(o,frame,texture,rand){
 boards(texture)
 const {box:b,sign:s,glow:g,quad:q}=o
 const sun=0xedaa29,steel=0x9fa39f,ink=0x151c27,white=0xfff7d9
 o.reserve(6,9,15)
 b(0,-.3,-5.2,6,16,7.8,0x413637)
 b(0,2.32,-.55,6,2.01,1.41,sun)
 for(const [u,w] of [[-2.66,.68],[-.82,.23],[2.43,1.14]])b(u,0,-.56,w,2.4,1.42,sun)
 b(.57,0,-.42,2.6,.96,1.16,sun)
 b(.57,.96,.13,2.72,.082,.68,steel)
 for(const x of [-.71,1.87])b(x,1.01,.17,.045,1.33,.08,steel)
 b(.57,2.31,.18,2.66,.07,.15,steel)
 // Dark left entry and the menu boxes above the serving window.
 b(-1.62,0,-1.19,1.48,2.38,.19,0x392422)
 for(let j=0;j<4;j++)b(-1.62,0,-.11-j*.28,1.39,.09+j*.135,.29,0x8d3429)
 for(let j of [-1,1])b(-1.62+j*.68,0,.18,.081,2.4,.09,ink)
 b(-1.62,2.31,.21,1.45,.09,.11,ink)
 for(const [x,y,v,w,h] of [[-.2,3.08,.31,4.97,1.16],[.52,.055,.2,2.46,.86]]){
  b(x,y-.043,v-.06,w+.105,h+.086,.11,ink);panel(o,x,y,v,w,h,'akKebabMenu')
 }
 s(-1.25,2.46,.29,2.8,.53,'ドリンク　•　DRINKS','#302124','#ffedab')
 s(.78,2.46,.27,1.14,.53,'HOT','#ae291a')
 details(o,texture)
 // Two spits in front of the hot elements, with distinct layers of roasted meat.
 for(let t=0;t<2;t++){
  const x=t?1.42:-.25
  b(x,1.1,-.92,.82,1.16,.2,0x7b2b18)
  for(let i=-2;i<=2;i++)b(x+i*.125,1.14,-.78,.048,1.03,.05,0xff792f)
  b(x,1.04,-.18,.031,1.31,.035,steel);b(x,1.05,-.18,.63,.03,.57,steel)
  for(let i=0;i<28;i++){
   const r=.118+.105*Math.sin(i*.062)+rand()*.018
   const P=(j,y,R)=>[x+Math.sin(j*Math.PI/6)*(R+.013*Math.sin(j*3.84+i*1.5)),y,-.18+Math.cos(j*Math.PI/6)*R]
   for(let j=0;j<12;j++){
    const y=1.14+i*.037
    q(P(j,y,r),P(j+1,y,r),P(j+1,y+.043,r+.009),P(j,y+.043,r+.009),
     [0x87341a,0xca6332,0x9f4622,0xec9852,0xb24a20,0xf3b674][Math.floor(3+2.85*Math.sin(j*2.71+i*13.42+t*3))],null,undefined,86+t)
   }
  }
  g(x,1.76,.1,0xff8a3a,.86)
 }
 // Counter attendant, metal splashback, squeeze bottles, paper sleeves and register.
 b(.61,1,-.7,.44,.64,.32,0xb2431c)
 cook(o)
 for(const k of [-1,1]){
  b(.61+k*.216,1.17,-.47,.129,.35,.23,0xd66a31)

 }
 for(let j=0;j<3;j++){
  const x=-.57+j*.119
  b(x,1.04,.29,.101,.199,.103,[0xdd321b,0xffebc4,0xe9ac25][j])
  b(x,1.23,.29,.04,.069,.04,white)
 }
 b(1.58,1.05,.237,.38,.17,.26,0x324052);b(1.58,1.13,.373,.26,.068,.01,0x8fe2d4)
 for(let j=0;j<6;j++)b(.6,1.05+j*.013,.31,.36,.012,.23,j%2?white:0xe7912c)
 b(0,4.31,1.21,6.2,.22,3.53,0x302828)
 s(0,4.3,3.04,6.24,.94,'月舟屋台のケバブ','#734063','#ffedaa')
 for(let i=-3;i<=3;i++){
  const x=i*.84
  b(x,4.198,1.41,.25,.105,2.81,0x625657)
  for(let k of [-1,1])b(x+k*.055,4.15,1.41,.064,.066,2.56,0xfffdec)
  for(let v of [.089,2.73])b(x,4.139,v,.241,.077,.079,0x918e82)
  if(i%2===0)g(i*.66,4.06,1.95,0xffc275,1.26)
 }
 for(let i=0;i<5;i++){
  b(-.39+i*.5,2.258,-.11,.119,.073,.14,white)
  g(-.39+i*.5,2.21,.05,0xffedc8,.68)
 }
 for(let j=0;j<3;j++){
  b(0,4.55+j*3.68,-.85,6,3.64,1.25,0x646578)
  for(let i=-2;i<=2;i++)b(i*1.13,5.31+j*3.68,-.18,1.026,2.32,.16,i===j?0xeec589:0x223244)
 }
 const left=frame(...xz(o,-2.79,1.32),Math.PI-.091)
 left.sign(0,2.98,.06,1.95,.88,'月舟屋台のケバブ','#562758','#ffe69c')
 b(-2.74,0,1.22,.111,1.59,1.01,ink)
 panel(left,0,.12,.081,.95,1.37,'akKebabMenu')
 // Adjacent white-tile karaoke frontage, recessed door, red awning and pavement signs.
 b(9.05,-.21,-4.94,12,30,9.83,0xada9a1)
 b(9,0,.028,11.8,3.47,.13,0x172430)
 for(let i=0;i<7;i++){
  const u=3.47+i*1.79
  b(u,.06,.124,1.67,3.26,.06,i%3?0x263546:0x4b3738)
  b(u+.83,0,.179,.046,3.36,.081,steel)
 }
 for(const u of [3.42,6.9,11,14.6])b(u,0,.15,.47,4.86,.362,0xc0bcad)
 b(9,3.47,.13,12,1.49,.45,0xe2dfce)
 s(8.95,3.66,.54,10.5,1.03,'CHORD   TERRACE','#3e2744','#fff1ce')
 b(9,4.94,1.04,12.1,.21,2.4,0x9e2530);b(9,4.77,2.22,12.1,.23,.13,0xc5373c)
 s(5.15,3,.48,2.96,.45,'カラオケ＆パーティー','#735583','#fff6cc')
 for(let i=0;i<6;i++){
  b(9,5.42+3.85*i,.03,11.93,3.46,.15,i%3?0x31405b:0x846958)
  for(let j=-2;j<=2;j++)b(9+j*2.37,5.36+3.85*i,.15,.094,3.64,.15,steel)
 }
 s(8.7,6,.32,6.5,6.5,'DARTS','#902d3a')
 for(let i=0;i<2;i++){
  const u=6.92+i*.82
  b(u,0,1.11,.08,1.25,.11,steel);b(u,.04,1.11,.7,.05,.54,steel)
  s(u,.32,1.2,.75,1.03,i?'PARTY':'2F','#90314b')
 }
 for(let i=-10;i<=15;i++){
  b(i,.012,1.43,.994,.041,2.84,i%3?0x6a6568:0x605f65)
  b(i,.01,2.82,.99,.074,.134,0x89888a)
 }
 for(let j=0;j<28;j++)b(-3.14-j*.18,0,.13,.088,8,.24,0x787f89)
 b(-5.56,0,-1.5,5.1,9.2,3.01,0x454752)
}
function xz(o,u,v){const [x,,z]=o.point([u,0,v]);return [x,z]}
export function crossfield(frame){
 // South-west corner of UDX and the west elevation of the Daibiru, from the block outlines.
 const a=-.094,w=a-Math.PI/2
 function tower(o,width,height,start,depth){
  o.reserve(width,depth,height)
  o.box(0,start,-depth/2-.18,width,height-start,depth-.36,0x233647)
  o.box(0,height-.6,0,width+.6,.86,1.61,0x938374)
 }
 function glass(o,width,height,start,count){
  for(let i=0;i<count;i++)panel(o,((i+.5)/count-.5)*width,start,.025,width/count,height-start-.6,'akOffices')
  for(let i=0;i<=count*5;i++)o.box(width*(i/(count*5)-.5),start,.081,.108,height-start,.31,0x7b909d)
  for(let i=0;i<=24;i++)o.box(0,start+(height-start-.75)*i/24,.081,width,.112,.21,0x647985)
 }
 const udx=frame(6700.4,-4454.55,a),west=frame(6684,-4525.12,w)
 tower(udx,46,107,16.5,137.5)
 glass(udx,46,107,16.5,1);glass(west,137.5,107,16.5,3)
 for(const [o,width] of [[udx,46],[west,137.5]]){
  o.box(0,0,-4.08,width,16.51,4.51,0x17212b)
  for(let j=0;j<Math.round(width/9);j++){
   const x=-width/2+4.6+9*j
   o.box(x,0,-1.8,8.7,6.6,.12,j%3?0x5b5747:0xa89568)
   o.box(x-4.09,0,-.51,.92,16.7,1.17,0x46505c)
   o.box(x,15.94,-.44,6,.11,.16,0xffdfa9)
  }
  o.box(0,6.8,-.46,width,.66,2.69,0x4b5766)
  o.box(0,12.16,-.53,width,1.54,1.28,0x637381)
 }
 udx.sign(-11,12.33,.28,20,1.29,'AURORA   DECK','#222f46','#bee1fa')
 west.sign(58,12.33,.28,19,1.29,'AURORA   DECK','#222f46','#bee1fa')
 udx.sign(7,7.6,-1.49,12,2.84,'秋葉原 極光テラス','#172334')
 const dai=frame(6657.05,-4364.4,a),wall=frame(6641.5,-4394.27,w)
 tower(dai,36.5,147.5,13.5,56.6)
 glass(dai,36.5,147.5,13.5,1);glass(wall,56.6,147.5,13.5,2)
 wall.box(0,0,-2.76,56.6,13.5,3.62,0x212d33)
 wall.box(0,4.96,-.56,56.6,8.56,1.37,0x676975)
 for(let i=-14;i<=14;i++)wall.box(2*i,5,.135,.025,8.51,.045,0x404252)
 for(let j=0;j<8;j++)wall.box(0,5+j*1.13,.135,56.6,.023,.043,0x464853)
 for(let i=-13;i<=13;i++){
  wall.box(i*2,0,-.82,1.93,4.93,.24,i%4?0x304854:0xab9b74)
  wall.box(i*2,3,-.66,1.91,.053,.07,0xf2dba3)
 }
 for(let i of [-23,-9,6,20])wall.box(i,0,-.34,.79,5,.82,0x989491)
 wall.box(12,8.5,.26,12,.42,.16,0xd5d0b8)
 wall.sign(18,1.12,-.27,4.51,.83,'P    空    空','#1b252c','#67fb9a')
 for(let i=-6;i<=6;i++){
  wall.box(i*4,.01,2.4,.135,.79,.135,0x9ca4a2)
  wall.box(i*4,.72,2.4,.147,.038,.147,0xffebbf)
 }
 for(const x of [-20,-7,7,20]){
  wall.box(x,0,4.1,4.7,.43,1.21,0x575555)
  wall.box(x,.4,4.1,4.58,.45,1.13,0x254033)
  wall.box(x,.43,4.1,.215,3.88,.203,0x43342e)
  for(let j=0;j<9;j++){
   const y=2.9+j*.32,r=1.52*Math.sin((j+1)*Math.PI/10),t=1.52*Math.sin((j+2)*Math.PI/10)
   const p=(i,y,r)=>[x+r*Math.cos(.62832*i),y,4.1+.92*r*Math.sin(.62832*i)]
   for(let i=0;i<10;i++)wall.quad(p(i,y,r),p(i+1,y,r),p(i+1,y+.32,t),p(i,y+.32,t),[0x223d31,0x19332f,0x314936][(i+2*j)%3])
  }
  wall.box(x+3.3,0,4,.13,5.43,.13,0x616774)
  wall.box(x+3.3,5.36,4.41,.4,.15,1.2,0x727581)
  wall.box(x+3.3,5.31,4.68,.36,.065,.59,0xffedba)
  wall.glow(x+3.3,5.23,4.68,0xffeebc,2.7)
 }
 // White rear wall directly ahead of the lane, with red fascia.
 const rear=frame(6635,-4449,a)
 rear.reserve(30,12,25)
 rear.box(0,-.38,-6,30,25.3,12,0xbcbab4)
 rear.sign(0,22,.2,29.98,2.94,'焦点カメラ','#ad4d29')
 for(let i=0;i<5;i++){
  rear.box(0,3.6+i*3.62,.017,30,.05,.05,0x848589)
  rear.sign(6,4.22+i*3.62,.2,4.94,1.65,(i+1)+' F','#f1ece1','#a8141f')
 }
 rear.box(0,0,.05,29,3.58,.13,0x1a232b)
 for(const x of [-11,-6,-1,4,9])rear.box(x,0,.18,.53,3.61,.44,0xa5a19c)
}

// Reconstruct the street-side equipment from the supplied oblique night view.
function rod(o,a,b,r,c,n=6){
 const [x,y,z]=b.map((v,i)=>v-a[i]),len=Math.hypot(x,y,z),h=Math.hypot(x,z)
 const u=h?[-z/h,0,x/h]:[1,0,0],v=[y*u[2]/len,(z*u[0]-x*u[2])/len,-y*u[0]/len]
 const p=(pt,i)=>pt.map((s,k)=>s+r*(u[k]*Math.cos(i*6.283185/n)+v[k]*Math.sin(i*6.283185/n)))
 for(let i=0;i<n;i++)o.quad(p(a,i),p(a,i+1),p(b,i+1),p(b,i),i<n/2?c:(c>>1)&0x7f7f7f)
}
function cook(o){
 const B=o.box
 function contour(rows,color){
  const ring=([y,w,z])=>Array.from({length:14},(_,j)=>[.61+w*Math.sin(j*Math.PI/7),y,z+w*.94*Math.cos(j*Math.PI/7)])
  for(let i=1;i<rows.length;i++){
   let a=ring(rows[i-1]),b=ring(rows[i])
   for(let j=0;j<14;j++){let k=(j+1)%14;o.quad(a[j],a[k],b[k],b[j],j>4&&j<10?(color>>1)&0x7f7f7f:color)}
  }
 }
 contour([[1.56,.064,-.634],[1.614,.085,-.625],[1.652,.118,-.655],[1.744,.136,-.66],[1.86,.122,-.67]],0xd59567)
 contour([[1.79,.143,-.66],[1.867,.141,-.68],[1.912,.078,-.686],[1.92,.001,-.684]],0x942a1a)
 B(.61,1.79,-.502,.257,.018,.151,0xe54021)
 B(.61,1.69,-.524,.034,.05,.045,0xbe744c)
 B(.61,1.648,-.531,.082,.009,.018,0x873d24)
 B(.61,1.093,-.531,.31,.434,.03,0x3e2b27)
 for(let j of [-1,1]){
  B(.61+j*.056,1.736,-.535,.048,.012,.02,0x271b18)
  B(.61+j*.056,1.76,-.54,.057,.009,.017,0x4a3024)
  rod(o,[.61+j*.204,1.275,-.449],[.61+j*.125,1.12,-.11],.056,0xca835e,10)
  rod(o,[.61+j*.124,1.12,-.11],[.61+j*.084,1.099,.002],.043,0xece6d5)
 }
}
function details(o,texture){
 const {box:B,quad:Q,glow:G}=o,ink=0x191823,chrome=0xb9b5ad
 const txt=(g,s,x,y,w,f,col)=>{g.font='900 '+f+'px "Noto Sans CJK JP",sans-serif';g.fillStyle=col;g.textAlign='center';g.textBaseline='middle';g.fillText(s,x,y,w)}
 // Reflective counter edging, jambs, tiled sill and the recessed entrance.
 for(const x of [-2.284,-.96]){
  B(x,.018,.238,.04,2.274,.063,0x615757)
  for(let y of [.19,1.14,2.12])B(x,y,.275,.025,.03,.016,chrome)
 }
 for(let n=0;n<4;n++)B(-1.62,.08+n*.135,.044-n*.28,1.304,.021,.041,0xca9776)
 for(let u of [-.69,1.8]){
  B(u,1.03,.228,.023,1.248,.039,0xf9ce7d)
  for(let j=0;j<4;j++)B(u,1.098+j*.346,.26,.03,.022,.025,0xa66a32)
 }
 for(let i=0;i<11;i++){
  const x=-.626+i*.231
  B(x,.978,.475,.221,.031,.048,[0xb77841,0xe5ae61,0xbfa171,0xffcc78][i%4])
  B(x,2.304,.264,.223,.021,.025,i%2?chrome:0xcb874a)
 }
 for(let j=0;j<5;j++){
  B(.583,1.08+j*.016,.308,.34-j*.008,.012,.124,j%2?0xc3a184:0xf5eee2)
  B(.186+j*.11,1.06,.203,.08,.149,.061,j%2?0xd3a462:0xebe0c6)
 }
 texture('akPavers',768,384,(g,w,h)=>{
  const col=g.createLinearGradient(0,0,0,h)
  col.addColorStop(0,'#493531');col.addColorStop(.58,'#65554d');col.addColorStop(1,'#383742')
  g.fillStyle=col;g.fillRect(0,0,w,h)
  for(let i=0;i<16;i++)for(let j=0;j<8;j++){
   g.strokeStyle='#231c274f';g.lineWidth=1.4;g.strokeRect(i*48,j*48,48,48)
   g.fillStyle=(i+7*j)%3?'#ffd69408':'#12082214';g.fillRect(i*48,j*48,48,48)
  }
  for(let i=0;i<570;i++){
   let x=(i*113.9)%768,y=(i*67.15)%384
   g.fillStyle=i%3?'#ffc06917':'#fcf9ed1c';g.fillRect(x,y,1+(i*7)%17,.7+i%3)
  }
  for(let [x,y,w,h] of [[199,203,61,48],[427,167,54,32],[597,188,44,24],[700,105,39,46],[50,226,55,18]]){
   g.fillStyle='#180f19a1';g.beginPath();g.ellipse(x,y,w,h,0,0,7);g.fill()
  }
 })
 Q([-3.19,.029,.17],[3.19,.029,.17],[3.19,.029,2.97],[-3.19,.029,2.97],0xffffff,'akPavers',[[0,0],[1,0],[1,1],[0,1]])
 // Cast aluminium service box, flexible duct, junctions and clipped cables.
 B(2.557,.02,.201,.15,3.85,.12,0x342c27)
 B(2.25,1.42,.32,.566,.743,.32,0x787971)
 B(2.25,1.46,.497,.493,.644,.059,0xa8ada5)
 B(2.25,1.64,.536,.374,.235,.021,0x637369)
 for(let j=0;j<8;j++)B(2.25,1.488+j*.014,.535,.29,.006,.016,ink)
 for(let k of [-1,1])for(let h of [1.48,2.05])B(2.25+k*.213,h,.538,.018,.017,.012,0x393637)
 texture('akMeter',192,128,(g,w,h)=>{
  g.fillStyle='#d7ddc5';g.fillRect(0,0,w,h)
  for(let i=0;i<3;i++){g.strokeStyle=['#4189b9','#3f996d','#e4aa4a'][i];g.lineWidth=9;g.beginPath();g.arc(96,77,64-i*11,3.25,6.17);g.stroke()}
  txt(g,'POWER  100V',96,101,158,19,'#343e42')
 })
 panel(o,2.25,1.68,.549,.34,.193,'akMeter')
 const cable=(pts,w,c)=>pts.slice(1).forEach((p,i)=>rod(o,pts[i],p,w,c))
 for(let i=0;i<4;i++){
  let x=2.03+i*.115,y=.46+i*.092
  cable([[x,1.43,.375],[x,1.23,.365],[x+.025,y+.081,.27],[x-.024,y,.27],[1.82,y,.24]],i===1?.034:.018,i===1?0x434345:ink)
  B(x,1.38,.375,.073,.095,.067,0x565450)
  B(x,1.04,.342,.061,.027,.066,chrome)
 }
 cable([[2.39,2.13,.371],[2.39,2.41,.34],[2.69,2.52,.34],[2.69,3.6,.34],[2.6,3.79,.35]],.021,ink)
 for(let j=0;j<21;j++){
  const p=t=>[2.123-.225*t*t,2.151+.4*t,.33]
  rod(o,p(j/21),p((j+1)/21),.066,j%2?chrome:0x716963)
 }
 B(1.93,2.5,.43,.36,.34,.394,0x332e2a)
 B(1.93,2.472,.48,.321,.023,.314,0xffde79)
 G(1.93,2.46,.54,0xffbd48,.83)
 // Deep canopy, seam plates, sloping braces, suspended sockets.
 for(let z of [.22,1.36,2.75])B(0,4.11,z,6.03,.068,.039,0x81776c)
 for(let k of [-1,1]){
  const x=k*2.96
  B(x,4.025,1.48,.07,.212,3,0x413f40)
  rod(o,[x,3.32,.21],[x,4.028,1.64],.037,0x746b5d)
  for(let j=0;j<5;j++)B(x,4.12,.41+j*.46,.084,.18,.035,chrome)
 }
 for(let i=0;i<4;i++){
  const x=-.51+i*.715
  rod(o,[x,2.418,.29],[x,2.33,.59],.02,ink)
  rod(o,[x,2.33,.59],[x,2.241,.525],.072,0x53463f,9)
  rod(o,[x,2.24,.525],[x,2.216,.509],.066,0xffefb3,9)
  G(x,2.19,.514,0xffba49,.72)
 }
 // Woven mat in the queue, with a scuffed border and counter footprint.
 texture('akRug',768,384,(g,w,h)=>{
  g.fillStyle='#542d45';g.fillRect(0,0,w,h)
  g.strokeStyle='#392723';g.lineWidth=12;g.strokeRect(5,5,w-10,h-10)
  txt(g,'月舟屋台の',384,111,640,91,'#dfa742')
  txt(g,'ケ バ ブ',384,252,547,163,'#ecb747')
  for(let i=0;i<h;i+=3){g.fillStyle='#21080830';g.fillRect(0,i,w,1)}
  for(let i=0;i<w;i+=5){g.fillStyle='#fbd38718';g.fillRect(i,0,1,h)}
 })
 Q([-.93,.055,.42],[1.9,.055,.42],[1.9,.055,1.95],[-.93,.055,1.95],0xffffff,'akRug',[[0,0],[1,0],[1,1],[0,1]])
 B(.545,.019,1.18,2.85,.033,1.56,0x3c2824)
 for(let x of [-.762,1.85])B(x,.022,.235,.048,.945,.048,chrome)
 for(let h of [.026,.926,1.026])B(.54,h,.41,2.67,.024,.077,chrome)
 for(let j=0;j<5;j++){
  let x=.06+j*.191
  B(x,1.061,-.049,.18,.08,.256,0x988f85)
  B(x,1.139,-.049,.15,.01,.234,[0x7d923a,0xb44921,0xefe0bd,0xf3a33a,0x865339][j])
 }
 // Freestanding, double-sided pavement menu and lidded rubbish bin.
 texture('akStreetMenu',640,960,(g,w,h)=>{
  g.fillStyle='#151617';g.fillRect(0,0,w,h)
  const names=['ドネルケバブ','シャワルマ','ケバブライス','ロングポテト','ケバブ丼','ミックス']
  for(let i=0;i<6;i++){
   g.save();g.translate(5+i%2*317,6+Math.floor(i/2)*316)
   g.fillStyle='#f4be29';g.fillRect(0,0,308,307)
   g.fillStyle='#211e1b';g.fillRect(0,0,308,54)
   txt(g,names[i],154,28,297,36,'#ffd830')
   g.fillStyle='#fff1cd';g.beginPath();g.ellipse(94,164,89,94,0,0,7);g.fill()
   for(let j=0;j<68;j++){
    const x=94+Math.cos(j*2.4)*Math.sqrt(j)*8,y=160+Math.sin(j*2.4)*Math.sqrt(j)*8
    g.fillStyle=['#783713','#b26114','#663618','#89a338','#e8c35f','#c8431b'][(i+j)%6]
    g.fillRect(x,y-8,i===3?6:19,i===3?61:22)
   }
   for(let k=0;k<3;k++){
    g.fillStyle='#39261b';g.fillRect(191,70+k*70,110,64)
    txt(g,['Chicken','Beef','Mix'][k],246,86+k*70,101,24,'#ffde52')
    txt(g,'¥'+(600+50*i+100*k),246,115+k*70,105,28,'#fff7cf')
   }
   txt(g,'TAKE OUT',95,282,165,23,'#a3280e')
   g.restore()
  }
 })
 const board=(x,z,w,h,a)=>{
  const pt=(u,y,d)=>[x+u*Math.cos(a)+d*Math.sin(a),y,z-u*Math.sin(a)+d*Math.cos(a)]
  const v=(u,t)=>pt(u*w,.115+h*t,-t*.158)
  Q(v(-.5,1),v(.5,1),v(.5,0),v(-.5,0),0xffffff,'akStreetMenu',[[0,0],[1,0],[1,1],[0,1]])
  for(let k of [-.5,.5]){
   rod(o,v(k,1),pt(k*w,.04,.01),.021,ink)
   rod(o,v(k,1),pt(k*w,.04,-.51),.021,ink)
  }
  for(let t of [0,1])rod(o,v(-.5,t),v(.5,t),.022,ink)
 }
 board(2.834,.994,.796,1.253,-.602)
 board(-2.629,1.962,.698,1.099,.56)
 B(2.225,.043,.779,.398,.562,.387,0x989494)
 B(2.225,.512,.779,.424,.094,.406,0xebe6db)
 B(2.225,.601,.779,.437,.089,.431,0x343137)
 B(2.225,.69,.779,.265,.014,.182,ink)
 B(2.896,.016,.22,.114,3.993,.14,ink)
}
