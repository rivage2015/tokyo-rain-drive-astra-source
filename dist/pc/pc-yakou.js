import {apron} from './pc-apron.js'
import {slicedPaint} from './facade-jobs.js'
// GINZA YAKOU • PC. World metres, X east, Z south. The tower is
// square to the compass; the shop wings follow the two diagonals below.
// Dimensions: seiko-stc.co.jp/works/detail/case_1219.html
// Facade study: commons.wikimedia.org/wiki/File:Ginza_4-Chome_Crossing_2021-04-28.jpg
// and nihontori.com/tokyo/chuo. Uplighting and grille studies: supplied
// IMG_9031 and 676D919A. West return: IMG_3213 and IMG_3190. All geometry and artwork authored here.
const {PI,sin,cos,hypot,min,max}=Math,TAU=2*PI
const white=0xffffff
function studio(g,w,h,W,H){
 g.scale(w/W,h/H)
 let seed=317
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)>>>8)/16777216
 const rect=(x,y,u,v,c)=>{g.fillStyle=c;g.fillRect(x,y,u,v)}
 function grad(k,colors){
   colors.forEach((c,i)=>k.addColorStop(i/(colors.length-1),c));return k
 }
 const shade=(x,y,u,v,c,across=false)=>rect(x,y,u,v,grad(g.createLinearGradient(x,y,x+(across?u:0),y+(across?0:v)),c))
 function bloom(x,y,u,v,c){
   g.save();g.translate(x,y);g.scale(u,v)
   rect(-1,-1,2,2,grad(g.createRadialGradient(0,0,0,0,0,1),[c,c.slice(0,7)+'4c',c.slice(0,7)+'00']))
   g.restore()
 }
 function arc(x,y,r,c,thick=0,a=0,b=TAU){
  g.beginPath();g.arc(x,y,r,a,b)
  if(thick){g.strokeStyle=c;g.lineWidth=thick;g.stroke()}
  else{g.fillStyle=c;g.fill()}
 }
 function word(str,x,y,b,d,col,face='serif'){
  g.save();g.fillStyle=col;g.font='bold 100px '+face;g.textAlign='center';g.textBaseline='middle'
  g.translate(x,y);g.scale(b/max(.01,g.measureText(str).width),d/76);g.fillText(str,0,0);g.restore()
 }
 function* courses(x,y,b,d,pitch){
  for(let i=0;i<d/pitch;i++){
   if(i%4===3)yield
   const Y=y+i*pitch
   rect(x,Y,b,.015,'#25182758');rect(x,Y+.016,b,.011,'#ffead742')
   for(let j=x+(i%2?.85:.14)*pitch;j<x+b;j+=2.36*pitch){
    rect(j,Y,.012,min(pitch,y+d-Y),'#3613234a')
    rect(j+.01,Y+.012,min(x+b-j,2.36*pitch),min(pitch,y+d-Y),rand()>.5?'#bcbad50b':'#301e290a')
   }
  }
 }
 function rail(x,y,b,d,n){
  shade(x,y,b,d,['#997e62','#15151f','#543f36'])
  const step=b/n
  for(let i=0;i<n;i++){
   const u=x+step*(i+.5)
   rect(u-step*.5,y,.046,d,'#16131b')
   for(let sign of [-1,1]){
     arc(u+sign*step*.205,y+.28*d,step*.17,'#cbb38a',.028)
     arc(u-sign*step*.182,y+.68*d,step*.19,'#ac854d',.037)
   }
   rect(u-.017,y,.034,d,'#302028')
  }
  rect(x,y,b,.055,'#251820');rect(x,y,b,.018,'#f6d896')
 }
 return {rect,shade,bloom,arc,word,stone:slicedPaint(courses),rand,rail,grad}
}
const ledge=['#ffedcd','#ba9981','#756573','#40303a','#998277']
const shaft=['#61556a','#ead7b2','#fff5dc','#e7c09b','#a28069','#534350']
function towerArt(g,w,h){
 const {rect,shade,bloom,arc,word,stone,grad}=studio(g,w,h,5.6,9)
 const x=2.8,y=3.43
 shade(0,0,5.6,9,['#594947','#332f37','#413b3d','#a7734b','#f6d895'])
 stone(0,0,5.6,9,.42)
 rect(1.38,y,2.84,9-y,'#18151e')
 // Ornamental cast iron panels behind the dial.
 for(let i=0;i<4;i++){
  const X=1.38+i*.71
  shade(X,4,.71,5,['#090b14','#0f1017','#1b1418','#372720'])
  for(let j=0;j<6;j++){
   const Y=4.38+j*.82
   for(const side of [1,-1]){
    g.save();g.translate(X+.355,Y);g.scale(side,1)
    g.beginPath();g.moveTo(0,.4);g.bezierCurveTo(.19,.02,.42,.22,.25,-.21)
    g.bezierCurveTo(.14,-.49,-.07,-.18,.12,-.11);g.lineWidth=.036;g.strokeStyle='#160e13';g.stroke()
    g.translate(.008,-.019);g.strokeStyle='#b08a5d';g.lineWidth=.016;g.stroke()
    arc(.12,-.11,.035,'#eacc8d');g.restore()
   }
  }
  shade(X,4,.065,5,['#15131b','#99704c','#120f17'],true)
 }
 for(const [r,l,c] of [[1.83,.3,'#54413e'],[1.78,.24,'#f8b271'],[1.63,.09,'#ffe9ba'],[1.555,.09,'#997553'],[1.49,.08,'#ffdda1'],[1.39,.15,'#382830']])arc(x,y,r,c,l,PI,TAU)
 for(let i=-9;i<=9;i++){
  g.save();g.translate(x,y);g.rotate(i*.15708)
  arc(0,-1.99,i%2?.063:.105,'#755140')
  arc(0,-1.994,i%2?.051:.075,'#fbd593')
  arc(0,-1.98,.035,'#694c4c')
  if(i%3===0)rect(-.009,-1.93,.021,.42,'#39201e8c')
  g.restore()
 }
 for(const [u,d] of [[0,.27],[.27,.24],[.64,.13],[.82,.09]])shade(0,u,5.6,d,ledge)
 for(let i=0;i<28;i++)shade(i*.2,.5,.154,.15,['#fff4dc','#dea86c','#332630'],true)
 for(const X of [0,4.2]){
   shade(X,3.4,1.4,5.6,['#8d6955','#ad927a','#edc393','#fff0b5'])
   stone(X,3.4,1.4,5.6,.42)
   shade(X,4.34,1.4,1.86,['#331f28','#664451','#493236'])
   for(const u of [X+.13,X+.78]){
     shade(u,4.38,.49,1.83,shaft,true)
     for(const t of [4.31,6.08])shade(u-.048,t,.58,.13,ledge)
   }
   for(const t of [3.36,3.54,4.07,4.23,6.21,6.36])shade(X,t,1.4,.154,ledge)
   bloom(X+.76,8.73,1.12,3.35,'#ffdc86ed')
   for(let j=0;j<3;j++)rect(X+.17+j*.46,8.78,.16,.24,'#67584a')
 }
 word('YAKOU',x+.03,5.29,2.39,.45,'#171931')
 word('YAKOU',x,5.25,2.39,.45,'#ffebba')
 // A translucent white glass face with internal light, 2.4 m diameter.
 for(const [r,c] of [[1.42,'#4c3941'],[1.38,'#ba926c'],[1.345,'#221d25'],[1.285,'#48424a'],[1.245,'#111420']])arc(x,y,r,c)
 arc(x,y,1.2,grad(g.createRadialGradient(x,y,0,x,y,1.2),['#ffffee','#ecfff1','#bfe2cf']))
 for(let i=0;i<60;i++){
  g.save();g.translate(x,y);g.rotate(i*PI/30)
  const r=i%5?.013:.022
  rect(-r,-1.154,r*2,i%5?.048:.069,'#132132')
  g.restore()
 }
 for(let i=1;i<=12;i++)
  word(''+i,x+.88*sin(i*PI/6),y-.88*cos(i*PI/6),i>=10?.44:.248,.368,'#101526','sans-serif')
 word('YAKOU',x,y-.55,.67,.125,'#244362')
 // Hands are separate solid meshes, above the glass plane.
}
// Centre group: six top-floor arcades above four aligned rows of windows.
// A single continuous atlas wraps across the corner without visible seams.
const bays=[.04,6.96,13.99,21.55,29.47,37.37,46.35,54.97]
const groups=[[.18,6.56,3],[7.38,13.55,3],[14.42,20.69,3],[22.42,36.52,6],[38.24,45.91,4],[46.76,54.85,4]]
function* elevation(g,w,h){
 const {rect,shade,bloom,arc,word,stone,rand,rail}=studio(g,w,h,55,28.4)
 const band=(y,d,c)=>shade(0,y,55,d,c)
 band(0,28.4,['#483f44','#736967','#7e7271','#827571','#ba9b80','#73695f','#4a4341'])
 yield
 yield* stone.steps(0,0,55,28.4,.435)
 const cornice=['#cec1a4','#594d4a','#c2ac8c','#ebd5a7','#a78c78','#ac8f73','#413635']
 for(const [y,d] of [[0,.48],[.58,.22],[4.06,.29],[4.43,.21],[18.4,.24],[18.74,.53],[19.42,.11],[22.45,.36],[23.69,.22]])band(y,d,cornice)
 for(let j=0;j<219;j++)shade(.25*j,.57,.16,.19,['#ffddac','#ab8270','#281d24'],true)
 function window(x,y,b,d,lit){
  // Separate blind position, interior ceiling and reflected skyline per room.
  const warm=rand()>.48,blinds=rand()<.41?d*(.22+.65*rand()):0
  rect(x-.032,y-.04,b+.064,d+.08,'#100f19')
  shade(x,y,b,d,lit?(warm?['#241b1d','#e9b465','#efc793','#7a5536','#352728']:['#292832','#d2c3a2','#b8a587','#594b43','#2b2324']):
      ['#131320','#212334','#242b3b','#141c27','#342f2f'])
  if(lit){
   const lamp=y+.21+rand()*.33
   rect(x+.12,lamp,b*.65,.042,'#fffcdc')
   shade(x+.09,y+d*.61,b*.82,d*.34,['#82604488','#2c2126bb'])
   for(let j=0;j<5;j++){
    const h=.06+rand()*.6
    rect(x+.12+j*.18,y+d-.24-h,.15,h,'#281b1d82')
   }
  }
  for(let j=0;j<7;j++){
    const s=rand()>.5?'#bcd6ff14':'#08071627'
    rect(x+rand()*.76*b,y+.076,.045+rand()*.18,d-.14,s)
  }
  if(blinds)for(let dy=.02;dy<blinds;dy+=.071)
    rect(x+.04,y+dy,b-.08,.052,lit?'#59423278':'#91877a58')
  shade(x,y,b,.3,['#060814b2','#08091300'])
  shade(x,y,b,d,['#060715d0','#0f0b1605','#668faf0a','#15152200','#120f1870'],true)
  rect(x,y+d*.31,b,.04,'#211b1d')
  rect(x,y+d*.31,b,.011,'#d6b784')
  rect(x,y+d,b,.06,'#e0cba3')
 }
 for(let k=0;k<groups.length;k++){
  const [lo,hi,num]=groups[k],pitch=(hi-lo)/num
  const middle=k===3
  for(let j=0;j<num;j++){
   yield
   const mid=lo+pitch*(j+.5),wide=1.22
   if(middle){
    const l=mid-.79
    shade(l-.13,1.05,1.84,2.83,['#463f41','#7c7064','#847464','#544842'],true)
    arc(mid,2.04,.78,'#52463f')
    arc(mid,2.03,.71,'#baa783')
    arc(mid,2.09,.67,'#433634')
    shade(l+.08,2.05,1.42,1.72,['#332b2a','#49392f','#f4bf67','#ffe3a1','#7a502f'])
    for(let u=-2;u<=2;u++)rect(mid+u*.24,1.89,.031,1.67,'#271e1a50')
    rect(l+.08,2.55,1.42,.038,'#171516')
    bloom(mid,3.47,.7,.56,'#ffdd9cad')
   }else window(mid-.64,1.32,1.28,2.24,false)
   for(let floor=0;floor<4;floor++){
    const y=4.87+3.42*floor
    window(mid-wide/2,y,wide,floor===3?2.98:2.15,rand()<(floor<2?.018:.12)||middle&&floor===3&&j===1)
   }
   if(j){
    const u=mid-pitch/2
    shade(u-.25,4.65,.5,13.69,['#554f53','#9f9181','#b2a389','#776e66'],true)
    for(let q=0;q<29;q++)rect(u-.24,4.65+.47*q,.47,.018,'#3c2b373f')
    shade(u-.38,4.54,.76,.32,ledge)
   }
  }
 }
 const piers=[.1,6.96,13.99,21.55,37.37,46.35,54.9]
 for(const x of piers){
  yield
  const d=x===21.55||x===37.37?1.72:.89
  shade(x-d/2,4.58,d,13.83,['#726765','#b1a186','#a19488','#bdb099','#6e6259'],true)
  stone(x-d/2,4.56,d,13.9,.47)
  bloom(x,18.4,d*1.53,8.4,'#ffbc7096')
  shade(x-d*.55,4.58,d*1.1,1.46,['#746363','#a39991','#c4b19a','#967e67'])
  arc(x,5.28,.41,'#f9d7b79c',.067)
  for(let j=0;j<8;j++)arc(x+.315*sin(j*PI/4),5.28+.315*cos(j*PI/4),.09,'#776566')
  for(let j=-2;j<=2;j++)rect(x+j*.22,18.17,.119,.2,'#543b36')
  bloom(x,18.05,.77,3.55,'#ffd98ce5')
 }
 band(19.57,3.08,['#171825','#725145','#dec494','#513638'])
 band(22.72,1.02,['#897872','#baaa9c','#a0938f','#736467'])
 for(let i=0;i<348;i++)rect(i*.158,22.82,.034,.78,'#29263a40')
 band(23.9,4.5,['#746264','#635353','#6b5653','#43363c'])

 // Lettering sits on the solid fascia above the projecting cornice.
 // Keep the brand together across the two central display bays.
 const center=(bays[3]+bays[5])/2
 const enamel=['#352e2c','#2c292a','#211f21','#2b2523']
 shade(center-6.98,22.48,13.96,1.08,enamel)
 for(const y of [22.495,23.505])rect(center-6.98,y,13.96,.032,'#ecc888')
 word('GINZA YAKOU',center,22.84,6.12,.475,'#fff2cb')
 word('WATCHES & JEWELRY',center,23.29,5.13,.277,'#ffdc99','sans-serif')
 for(const side of [-1,1]){
  const a=center+side*5.76
  rect(a-1.16,23.005,2.32,.025,'#c59963')
  arc(a-side*1.25,23.02,.052,'#ffe2a2')
 }
 function entrance(c){
  shade(c-1.92,22.78,3.84,.75,enamel)
  word('銀座 夜光',c,23.19,2.31,.385,'#ffebba')
 }
 for(let k=0;k<bays.length-1;k++){
  yield
  const a=bays[k],b=bays[k+1],c=(a+b)/2
  for(let j=0;j<3;j++){
   const u=a+.56+j*(b-a-1.12)/3,d=(b-a-1.12)/3
   shade(u,19.78,d-.1,2.59,['#36292b','#b48a60','#ccb189','#776359','#272126'])
   rect(u+d*.63,19.82,.09,2.2,'#70492f')
   rect(u+d*.67,19.98,d*.18,1.88,'#28153855')
   rect(u+.15,19.86,.112,2.55,'#ffecc5')
   rail(u-.02,21.55,d,.92,5)
  }
  const door=k===2||k===5
  const x=a+.79,l=b-a-1.58
  rect(x-.14,23.81,l+.28,4.55,'#130e14')
  shade(x,23.94,l,4.35,door?['#2e2127','#efbc74','#ffe7af','#845234','#221e2d']:
    k===3||k===4?['#100e23','#1c162e','#321c39','#275377','#9d755c']:['#1a1421','#51302b','#86593d','#292136'])
  for(let j=0;j<13;j++){
   const u=x+l*rand()
   rect(u,24.2,.035,3.95,'#edf8ff37')
   arc(u,24.18,.044,'#ffdeb6')
  }
  if(door){
   for(let j=0;j<5;j++){const u=x+l*j/4;shade(u-.066,24.47,.132,3.88,shaft,true);rect(u+.11,26.17,.045,.9,'#251828')}
   shade(x,24.4,l,.23,ledge)
   entrance(c)
  }else{
   for(let j=0;j<16;j++)arc(x+rand()*l,24.36+rand()*3.13,.012+rand()*.027,rand()<.5?'#ffe097':'#aed0ed')
   for(let j=0;j<5;j++){
    const u=x+l*(j+.5)/5,d=.29+rand()*.86
    shade(u-.34,27.97-d,.68,d,['#5c3940','#f7c8a0','#d8b27b','#795644'],true)
    arc(u,27.74-d,.222,'#17121e')
    arc(u,27.74-d,.20,'#f6ce86',.028)
    arc(u,27.74-d,.13,'#afbcbb',.018)
    bloom(u,27.48-d,.6,.82,'#ffe0bb83')
   }
   rect(x,27.99,l,.12,'#ffce86')
   rect(x+.06,24.63,l-.12,.032,'#b85c4c')
   if(k===3||k===4)word(k===3?'銀座 夜光':'YAKOU',c,25.21,1.85,.35,'#fff6cb')
  }
  for(let j=0;j<3;j++)rect(x+l*j/3,23.97,.045,4.26,'#292635')
  shade(x,28.11,l,.29,['#8a725e','#261e23','#4b454b'])
 }
 for(const x of bays){
   yield
   shade(x-.64,19.61,1.28,2.91,['#9a806d','#ffedba','#b79473'],true)
   shade(x-.73,23.78,1.46,4.69,['#63565d','#a69993','#85786e','#463e3f'],true)
   stone(x-.74,23.86,1.45,4.5,.46)
   if(x!==bays[4]){arc(x,23.2,.405,'#67554e');arc(x,23.2,.33,'#9e8f83')}
   // Lantern baffles throw paired petals onto the stone.
   shade(x-.64,19.61,1.28,2.91,['#433d38','#746258','#544844'])
   for(const j of [-1,1]){
     g.save();g.translate(x,20.72);g.scale(j,1)
     g.beginPath();g.moveTo(.05,-.18);g.lineTo(.65,-1.1)
     g.lineTo(.65,1.05);g.lineTo(.05,.18);g.closePath();g.clip()
     bloom(.10,0,.89,1.24,'#ffbb62fd')
     bloom(.12,0,.52,.75,'#fff1bcff')
     g.restore()
   }
   bloom(x,20.72,.62,.91,'#ffeec6d0')
 }
 // Double-height arched side entrance on Harumi-dori.
 arc(3.36,23.1,2.57,'#a9968e');arc(3.36,23.1,2.29,'#352f37')
 rect(1.07,23.1,4.58,5.3,'#24202a')
 arc(3.36,23.1,1.99,'#74573a',.16,PI,TAU)
 for(let j=0;j<=12;j++){
  g.save();g.translate(3.36,23.1);g.rotate(j*PI/12);rect(-2,-.03,2,.06,'#796044');g.restore()
 }
 shade(1.42,23.25,3.88,5.15,['#7a4c39','#fcc38d','#63392e','#3a2120'])
 for(let j=0;j<5;j++)rect(1.42+.95*j,23.24,.088,5.16,'#493534')
 // Bronze arched portal with a dark fan and lit doorway at its foot.
 arc(3.36,23.1,2.1,'#151519')
 arc(3.36,23.1,1.92,'#483c2b')
 shade(1.26,23.1,4.2,1.68,['#493d2d','#151214','#100f15'])
 shade(1.36,24.78,4.01,.53,['#211f22','#100e12','#3d3428'])
 shade(1.25,25.29,4.22,3.1,['#38291a','#efd796','#bd9f6e','#463526'])
 rect(1.28,25.24,1.87,3.15,'#13131899')
 // Indirect cool sky and the warm, grazing light from the cornices.
 // Paint the penumbra once so the lighting follows every sampled return.
 for(const [y,d,alpha] of [[.61,.95,'a1'],[4.49,.77,'89'],[18.77,1.91,'ac'],[23.7,1.18,'cc']])
   band(y,d,['#130e18'+alpha,'#2416233b','#231c2000'])
 band(0,18.47,['#1f1e2885','#302d3a63','#312c342f','#ffb1660b'])
 band(18.47,1.08,['#211d1f88','#17151bd9','#110f15e3'])
 band(19.55,.21,['#ffd987b8','#ffcb7078','#ffbd6400'])
 // Lintels catch the uplight along their undersides, while the glass
 // remains dark. Each beam widens and loses intensity towards the eaves.
 function beam(x,r,h,c){
   g.save();g.translate(x,18.28)
   g.beginPath();g.moveTo(-r*.32,.01);g.lineTo(-r,-h)
   g.lineTo(r,-h);g.lineTo(r*.32,.01);g.closePath();g.clip()
   shade(-r,-h,2*r,h,[c+'00',c+'17',c+'66',c+'f5'])
   g.restore()
 }
 for(const [lo,hi,n] of groups){
   yield
   for(let j=1;j<n;j++){
     const u=lo+(hi-lo)*j/n
     shade(u-.57,4.82,1.14,13.5,['#29253800','#100e1870','#20192608','#16101b96','#26203a00'],true)
     beam(u,.58,5.42,'#ffc278')
     bloom(u,18.31,.51,4.42,'#ffd28ac2')
   }
   shade(lo,4.56,hi-lo,.083,['#fff4cd','#ffd57c','#ba906a'])
 }
 for(const x of piers){
   const w=x===21.55||x===37.37?1.72:.89
   beam(x,w*.86,6.7,'#ffb65e')
   bloom(x,18.24,w*.64,3.61,'#ffcc75d4')
   bloom(x,18.22,w*.48,1.86,'#fff6d5fe')
   bloom(x,18.18,w*.34,.82,'#fffdf4ff')
   for(let j=0;j<13;j++){
     const a=x+w*(rand()-.5)
     shade(a,5.95,.02+rand()*.044,1+rand()*4,['#28182c24','#24162000'])
   }
 }
 for(let x=.14;x<55;x+=.24){
   const len=.09+rand()*.65
   shade(x,.7,.032+rand()*.09,len,['#2219253e','#24162000'])
 }
 for(let i=0;i<19200;i++){
  if(i%256===0)yield
  rect(rand()*55,rand()*28.4,.022+rand()*.039,.025,rand()>.5?'#ffeeca19':'#1c0b2416')
 }
}
export function pcYakou(api){
 const {quad,texture,local,glow,ground}=api
 texture('pcYakou',3072,1586,slicedPaint(elevation))
 texture('pcYakouTower',768,1234,towerArt)
 const front=[[5998.8,-1335.7],[6014.4,-1321.8],[6018.5,-1320.2],[6023,-1319.8],[6027.2,-1320.7],[6029.3,-1321.7],[6031.1,-1322.9],[6042.1,-1335.1]]
 const line=[front[0]]
 // One round, continuous front. Soften the OSM outline with two bevels.
 let arc=front.slice(1,-1)
 for(let j=0;j<2;j++){
  const a=[arc[0]]
  for(let i=1;i<arc.length;i++)for(let t of [.25,.75])a.push(arc[i-1].map((x,k)=>x+(arc[i][k]-x)*t))
  arc=[...a,arc.at(-1)]
 }
 line.push(...arc,front.at(-1))
 const total=[0]
 for(let i=1;i<line.length;i++)total.push(total.at(-1)+hypot(line[i][0]-line[i-1][0],line[i][1]-line[i-1][1]))
 function edge(u,h,r=0){
   const d=u/55*total.at(-1)
   let i=1;while(i<line.length-1&&total[i]<d)i++
   const [x,z]=line[i-1],[X,Z]=line[i],l=total[i]-total[i-1],t=(d-total[i-1])/l
   const normal=j=>{
     const [a,b]=line[j-1],[A,B]=line[j],length=total[j]-total[j-1]
     return [(b-B)/length,(A-a)/length]
   }
   const miter=(j,k)=>{
     const [u,v]=normal(max(1,min(j,line.length-1))),[U,V]=normal(max(1,min(k,line.length-1)))
     const scale=1/(1+u*U+v*V)
     return [(u+U)*scale,(v+V)*scale]
   }
   const [a,b]=miter(i-1,i),[c,f]=miter(i,i+1)
   return [x+(X-x)*t+r*(a+(c-a)*t),3.35+(h-3.35)*1.047,z+(Z-z)*t+r*(b+(f-b)*t)]
 }
 apron(api,edge)
 // Keep the outer mouldings and recessed vitrines continuous around the curve.
 const intervals=[0,6,13,18,20.88,21.44,22.15,...total.slice(1,-1).map(d=>d/total.at(-1)*55),37.53,38.64,40.9,47,55].sort((a,b)=>a-b)
 // All openings are cut from the shell. Split both masonry and recess
 // at the same arc knots to avoid a chord showing through the curved street.
 const knots=total.slice(1,-1).map(d=>d*55/total.at(-1))
 const split=(a,b,draw)=>{
   for(const v of knots)if(v>a+1e-7&&v<b-1e-7){draw(a,v);a=v}
   if(b-a>1e-7)draw(a,b)
 }
 function skin(a,b,l,h,r=0,id='pcYakou',color=white){
   const v=(31.75-l)/28.4,t=(31.75-h)/28.4
   split(a,b,(u,w)=>quad(edge(u,l,r),edge(w,l,r),edge(w,h,r),edge(u,h,r),color,id,
     id==='pcYakou'?[[u/55,v],[w/55,v],[w/55,t],[u/55,t]]:undefined))
 }
 function inset(a,b,l,h,r,open=false){
   skin(a,b,l,h,r)
   skin(a,b,l,h,r+.092,'pcGlass')
   for(const s of [a,b])quad(edge(s,l),edge(s,l,r),edge(s,h,r),edge(s,h),s===a?0x453c3b:0x77614d)
   split(a,b,(u,w)=>{
     if(!open)quad(edge(u,h),edge(w,h),edge(w,h,r),edge(u,h,r),0x2f2929)
     quad(edge(u,l),edge(w,l),edge(w,l,r),edge(u,l,r),0xb49e7e)
   })
 }
 // Deeply set second floor shopfronts, with the side portal left intact.
 let last=0
 for(let i=1;i<bays.length-1;i++){
   const a=bays[i]+.56,b=bays[i+1]-.56
   skin(last,a,9.34,11.99)
   inset(a,b,9.34,11.99,-.78)
   for(let k=1;k<3;k++){
     const u=a+(b-a)*k/3
     relief(u-.054,u+.054,9.34,11.99,-.66,-.125,0x6c503c,0x392a22)
     skin(u-.049,u-.028,9.34,11.99,-.117,null,0xdfbf84)
   }
   last=b
 }
 skin(last,55,9.34,11.99)
 skin(0,55,7.72,9.34)
 skin(0,55,11.99,13.64)
 for(let j=3;j>=-1;j--){
   const top=j<0?30.43:26.88-3.42*j,low=top-(j<0?2.44:j===3?2.98:2.15)
   const up=j===-1?31.75:j===0?27.99:26.88-3.42*(j-1)-2.15
   skin(0,55,top,up)
   let prev=0
   for(const [lo,hi,n] of groups)for(let i=0;i<n;i++){
     const u=lo+(hi-lo)*(i+.5)/n,arched=j===-1&&n===6
     const half=arched?.71:j===-1?.64:.61,a=u-half,b=u+half
     skin(prev,a,low,top)
     const d=arched?-.51:-.36
     if(arched){
       // Real half-round soffit. Above each chord the lintel rejoins the wall.
       const center=29.69
       inset(a,b,low,center,d,true)
       for(let k=0;k<11;k++){
         const at=(i,r)=>edge(u+half*cos(i*PI/11),center+half*sin(i*PI/11),r)
         const A=u+half*cos(k*PI/11),B=u+half*cos((k+1)*PI/11)
         const y0=center+half*sin(k*PI/11),y1=center+half*sin((k+1)*PI/11)
         const uv=(x,y)=>[x/55,(31.75-y)/28.4]
         quad(at(k,0),at(k+1,0),edge(B,top),edge(A,top),white,'pcYakou',[uv(A,y0),uv(B,y1),uv(B,top),uv(A,top)])
         quad(at(k,0),at(k+1,0),at(k+1,d),at(k,d),0x513b2e)
         quad(at(k,d),at(k+1,d),edge(B,center,d),edge(A,center,d),white,'pcYakou',[uv(A,y0),uv(B,y1),uv(B,center),uv(A,center)])
       }
     }else{
       inset(a,b,low,top,d)
       const h=top-(top-low)*.31
       relief(a,b,h-.026,h+.024,-.24,-.17,0x392f2d,0x201d20)
       skin(a+.022,a+.049,low,top,-.21,null,0xae8b64)
     }
     prev=b
   }
   skin(prev,55,low,top)
 }
 // Physical cornices cast stepped highlights in silhouette.
 for(let i=1;i<intervals.length;i++){
  const a=intervals[i-1],b=intervals[i],mid=a>=21.44&&b<=37.53
  const face=(h,k,d,f,c,t,v)=>quad(edge(a,h,d),edge(b,h,d),edge(b,k,f),edge(a,k,f),c,t,v)
  // The curved display has its own rear wall, stone sill and brass soffit.
  const depth=-2.25
  for(const [lo,hi,r] of [[3.35,7.72,depth]]){
   const v=(31.75-lo)/28.4,t=(31.75-hi)/28.4
   face(lo,hi,r,r,white,'pcYakou',[[a/55,v],[b/55,v],[b/55,t],[a/55,t]])
  }
  face(3.41,3.41,depth,.24,0x97775b)
  face(7.72,7.72,depth,0,0x68462e)
  face(7.69,7.69,-1.55,-1.32,0xffedbd)
  face(3.4,7.71,.015,.015,white,'pcGlass')
  if(mid){
   face(7.61,7.61,.04,1.16,0x846342)
   face(7.61,7.69,1.16,1.16,0xffdc92)
   face(7.69,7.78,1.16,.02,0x493632)
  }
  for(const [y,r,d]of [[7.94,.21,.16],[12.59,.35,.36],[27.3,.25,.19],[31.43,.4,.32]]){
    const dark=y===12.59||mid&&y===31.43
    face(y,y+.05,-.04,r,dark?0x231f22:0x896644)
    face(y+.05,y+d,r,r,dark?0x504843:0xad8f70)
    face(y+d,y+d+.044,r,-.03,dark?0x706157:0xd7b991)
    if(y===27.3)face(y-.016,y+.029,.255,.255,0xeeb876)
  }
  if(a>=6){
    face(12,12.09,-.06,.34,0xffe1a2)
    face(12.09,12.135,.34,.34,0xffdfa3)
    face(12.135,12.56,.34,.36,0x211f23)
    face(12.56,12.63,.36,.35,0x3b3635)
    face(7.72,7.74,0,.38,0x4c372c);face(7.74,7.82,.38,.38,0xffdb90);
    face(7.82,7.94,.38,.21,0xa27c62)
  }
  if(mid){
    face(31.74,32.91,.008,.008,0x574e4c)
    face(31.78,31.86,.018,.111,0x776859)
    face(32.69,32.78,.008,.155,0x584c45)
    face(32.78,32.91,.155,.12,0x88705b)
    face(32.91,33.09,.12,.12,0xa38b72)
    face(33.09,33.14,.12,-.35,0x927566)
    face(33.14,31.74,-.35,-.35,0x61565b)
  }
  const rear=[6017.7,33.085,-1356.8]
  quad(edge(a,31.75),edge(b,31.75),rear,rear,0x5e5758)
 }
 // Square blocks and the shadow line on the raised central parapet.
 for(let i=0;i<10;i++){
   const t=21.77+i*1.708
   relief(t-.127,t+.127,31.83,32.83,.01,.105,0xaf9980,0x554840)
   relief(t-.172,t+.172,32.57,32.746,.105,.169,0xb2987a,0x58483a)
 }
 // Mount the curved shop sign in front of the balcony rail (0.387 m).
 // Sample the same atlas so the fascia needs no new material or texture.
 const left=22.48,right=36.44,lo=8.18,hi=9.42,depth=.46
 const cuts=[left,...intervals.filter(t=>t>left&&t<right),right]
 for(let i=1;i<cuts.length;i++){
   const a=cuts[i-1],b=cuts[i]
   quad(edge(a,lo,depth),edge(b,lo,depth),edge(b,hi,depth),edge(a,hi,depth),white,'pcYakou',
     [[a/55,23.56/28.4],[b/55,23.56/28.4],[b/55,22.48/28.4],[a/55,22.48/28.4]])
   quad(edge(a,lo),edge(b,lo),edge(b,lo,depth),edge(a,lo,depth),0x493632)
   quad(edge(a,hi,depth),edge(b,hi,depth),edge(b,hi),edge(a,hi),0xb48a56)
 }
 for(const t of [left,right])
   quad(edge(t,lo),edge(t,lo,depth),edge(t,hi,depth),edge(t,hi),0x745336)
 // Project the stone piers from the glass. The original stone coursing
 // wraps the outer face, leaving the window artwork in the reveal.
 for(let i=1;i<bays.length;i++){
   const a=bays[i-1],b=bays[i],mid=(a+b)/2
   for(const x of (i===1?[a,b]:[b]))quad(edge(x,3.35,-2.25),edge(x,3.35,.01),edge(x,7.72,.01),edge(x,7.72,-2.25),0x72543a)
   if(i===1||i===3||i===6){
    // The recessed double doors and transom are clear of the watch displays.
    for(let k=-2;k<=2;k++){
     const t=mid+k*.86
     quad(edge(t-.054,3.41,-1.18),edge(t+.054,3.41,-1.18),edge(t+.054,6.86,-1.18),edge(t-.054,6.86,-1.18),0x50372d)
     quad(edge(t,3.41,-1.16),edge(t+.032,3.41,-1.16),edge(t+.032,6.86,-1.16),edge(t,6.86,-1.16),0xffda91)
    }
    for(const x of [mid-.17,mid+.17])quad(edge(x,4.39,-1.04),edge(x+.047,4.39,-1.04),edge(x+.047,5.63,-1.04),edge(x,5.63,-1.04),0xf8ce7d)
    quad(edge(mid-1.89,6.74,-1.19),edge(mid+1.89,6.74,-1.19),edge(mid+1.89,6.86,-1.19),edge(mid-1.89,6.86,-1.19),0xcca576)
    continue
   }
   // Inset bronze vitrine, pin spots and watch stand, seen in parallax.
   for(let j=-1;j<=1;j++){
     const t=mid+j*1.42
     relief(t-.125,t+.125,7.48,7.66,-1.22,-.92,0x46302a,0x2f2124)
     quad(edge(t-.1,7.474,-1.15),edge(t+.1,7.474,-1.15),edge(t+.1,7.474,-.961),edge(t-.1,7.474,-.961),0xffefc8)
   }
   relief(mid-.29,mid+.29,4.23,5.08,-1.26,-.972,0x352721,0x251e20)
   for(const k of [-1,1]){
     const t=mid+k*.218
     skin(t-.017,t+.017,4.23,5.02,-.961,null,0xdbb379)
   }
   for(const x of [mid-1.14,mid+1.14]){
    quad(edge(x,3.4,-.8),edge(x+.082,3.4,-.8),edge(x+.082,7.7,-.8),edge(x,7.7,-.8),0xffda93)
   }
   for(const h of [3.61,4.23]){
    quad(edge(mid-1.16,h,-1.73),edge(mid+1.16,h,-1.73),edge(mid+1.16,h,-.75),edge(mid-1.16,h,-.75),0xffdfaa)
   }
   quad(edge(mid-1.16,3.61,-.75),edge(mid+1.16,3.61,-.75),edge(mid+1.16,4.23,-.75),edge(mid-1.16,4.23,-.75),0x533935)
 }
 for(const u of bays.slice(1,-1)){
   const l=u-.69,r=u+.69;
   for(const x of [l,r]){
     quad(edge(x,3.34,-.08),edge(x,3.34,.34),edge(x,7.95,.34),edge(x,7.95,-.08),x===l?0x645047:0x8a6c52)
     const a=x+(x===l?.015:-.075);
     quad(edge(a,3.34,.35),edge(a+.06,3.34,.35),edge(a+.06,7.95,.35),edge(a,7.95,.35),0xe7c991)
   }
   quad(edge(l,3.34,.34),edge(r,3.34,.34),edge(r,7.95,.34),edge(l,7.95,.34),white,'pcYakou',[[l/55,.999],[r/55,.999],[r/55,.84],[l/55,.84]])
 }
 // The west wall is visible from Harumi-dori. Retain its original
 // footprint and pick up the same setbacks, courses and warm grazing light.
 {
   const [x,,z]=edge(0,3.35),dx=6017.7-x,dz=-1356.8-z,L=hypot(dx,dz)
   const p=(u,h,r=0)=>[x+u*dx/21.55+dz*r/L,edge(0,h)[1],z+u*dz/21.55-dx*r/L]
   function wall(a,b,l,h,r,c,t){
     const uv=(u,y)=>[u/55,(31.75-y)/28.4]
     quad(p(a,l,r),p(b,l,r),p(b,h,r),p(a,h,r),c,t,[uv(a,l),uv(b,l),uv(b,h),uv(a,h)])
   }
   wall(0,21.55,12.45,31.75,0,0xcfcad0,'pcYakou')
   wall(0,21.55,3.31,12.45,0,0x675e5a,'granite')
   for(const [a,b,n] of groups.slice(0,3)){
     for(let i=0;i<n;i++){
       const u=a+(b-a)*(i+.5)/n
       for(const [l,h] of [[5.1,6.68],[9.57,11.92]])wall(u-.43,u+.43,l,h,.034,0x201e25)
       for(let j=-1;j<4;j++){
         const h=j===-1?30.43:26.88-3.42*j,l=h-(j===3?2.98:2.15)
         wall(u-.59,u+.59,l,h,.03,white,'pcGlass')
         for(const s of [-1,1]){
           const t=u+s*.61
           quad(p(t,l,.038),p(t+s*.124,l,.17),p(t+s*.124,h,.17),p(t,h,.038),s>0?0x473d38:0x837461)
         }
       }
     }
     const t=b+.4
     wall(t-.39,t+.39,13.26,26.94,.17,0xeae3dd,'pcYakou')
     for(const v of [t-.39,t+.39])quad(p(v,13.26),p(v,13.26,.17),p(v,26.94,.17),p(v,26.94),0x5f5147)
   }
   for(const [h,d,c] of [[12.45,.62,0x3b3635],[27.29,.18,0x957861],[31.43,.32,0xa48764]]){
     wall(0,21.55,h,h+d,.28,c)
     quad(p(0,h),p(21.55,h),p(21.55,h,.28),p(0,h,.28),0x413939)
   }
 }
 quad(edge(55,3.31),[6017.7,3.3,-1356.8],[6017.7,33.085,-1356.8],edge(55,31.75),0xb5a899,'granite')
 // Continuous stone ribs in front of the four rows, lit at the foot.
 for(const [a,b,num]of groups)for(let i=1;i<num;i++){
   const u=a+(b-a)*i/num
   for(let s of [-1,1]){
    const d=u+s*.22
    quad(edge(d,13.39),edge(d,13.39,.14),edge(d,27.1,.14),edge(d,27.1),s>0?0x62554a:0x948574)
   }
   skin(u-.22,u+.22,13.39,27.1,.14)
   relief(u-.245,u+.245,26.84,27.05,.14,.23,0x8e7662)
   relief(u-.11,u+.11,13.33,13.54,0,.345,0x2d2929,0x1d191a)
   skin(u-.09,u+.09,13.51,13.54,.35,null,0xd9b783)
 }
 for(const u of [6.96,13.99,21.55,29.47,37.37,46.35]){
   // Bronze lantern with opal panels and hooded feet.
   for(const [l,h,w,W,c] of [[10.34,10.66,.023,.154,0x241f21],[10.66,10.73,.154,.201,0x72523b],
      [10.73,11.21,.174,.174,0xffedb5],[11.21,11.31,.218,.176,0x523c2b],[11.31,11.52,.176,.025,0x221b1b]]){
     const q=(i,r,y)=>edge(u+r*cos(i*PI/4),y,.2+r*sin(i*PI/4))
     for(let i=0;i<4;i++)quad(q(i,w,l),q(i+1,w,l),q(i+1,W,h),q(i,W,h),c)
   }
   skin(u-.02,u+.02,10.73,11.21,.38,null,0x533926)
   glow(...edge(u,11.06,.42),0xffbf84,1.91)
   if(u!==29.47)glow(...edge(u,13.62,.17),0xffbd67,2.23)
 }
 // Brass trim and three-dimensional timepieces inside the display bays.
 for(let i=1;i<bays.length;i++){
  const u=(bays[i-1]+bays[i])/2
  if(i===1||i===3||i===6)continue
  if(i!==4){
   // Offset small jewellery plinths so the large dial reads as a single focal point.
   for(let k=-1;k<=1;k++){
    const x=u+.77*k,h=4.88+.26*Math.sin(i+k*2.3),w=k===0?.245:.17
    relief(x-w,x+w,4.24,h,-1.28,-.85,k===0?0x422536:0x2c2a38,0x312026)
    relief(x-w-.012,x+w+.012,h,h+.06,-1.31,-.82,0xf3cca3,0x895134)
    for(let j=0;j<8;j++){
     const p=(j,r)=>edge(x+Math.cos(j*PI/4)*r,h+.155+Math.sin(j*PI/4)*r,-.84)
     quad(p(j,.129),p(j+1,.129),p(j+1,.091),p(j,.091),j%3?0xc09055:0xffebc6)
    }
    relief(x-.053,x+.053,h+.249,h+.34,-1.02,-.83,0xfff8da,0x9f948a)
   }
   continue
  }
  const circle=(j,r,d)=>edge(u+r*cos(j*PI/16),5.66+r*sin(j*PI/16),d)
  for(let j=0;j<32;j++){
   quad(circle(j,.72,-1.27),circle(j+1,.72,-1.27),circle(j+1,.72,-.85),circle(j,.72,-.85),0x826238)
   quad(circle(j,.72,-.85),circle(j+1,.72,-.85),circle(j+1,.646,-.85),circle(j,.646,-.85),j%6<3?0xffdfa2:0xb58756)
   quad(circle(j,.646,-.86),circle(j+1,.646,-.86),circle(0,0,-.86),circle(0,0,-.86),0x162739)
  }
  for(let j=0;j<12;j++){
   const k=j*32/12
   quad(circle(k-.15,.61,-.84),circle(k+.15,.61,-.84),circle(k+.15,.52,-.84),circle(k-.15,.52,-.84),0xffdf9c)
  }
  for(const [j,r] of [[3,.51],[13,.38]])quad(circle(j-8,.032,-.83),circle(j,r,-.83),circle(j+8,.032,-.83),circle(j+16,.09,-.83),0xffe5a4)
 }
 // Six voussoir arches and recessed, shadowed fanlights over the curved bays.
 function arch(u,y,r,amount,count){
  const at=(k,R,d)=>edge(u+R*cos(k*PI/count),y+R*sin(k*PI/count),d)
  for(let j=0;j<count;j++){
   const c=j===count>>1?0x877567:j%2?0x6a5b52:0x75655b
   const outer=r+(j===count>>1?.29:.18)
   if(r>1)quad(at(j,r,0),at(j+1,r,0),at(j+1,r,amount),at(j,r,amount),0x67453a)
   quad(at(j,r,amount),at(j+1,r,amount),at(j+1,outer,amount),at(j,outer,amount),c)
   quad(at(j,outer,amount),at(j+1,outer,amount),at(j+1,outer,0),at(j,outer,0),0x9e7f67)
  }
 }
 arch(3.36,8.65,2.13,.36,21)
 for(const s of [-1,1]){
   const x=3.36+s*2.22
   relief(x-.09,x+.09,3.4,8.65,.018,.36,0x6f6154,0x403631)
   relief(x-.2,x+.2,8.5,8.68,.015,.41,0x786451)
 }
 for(const r of [1.24,1.89,2.08]){
   const p=(i,r)=>edge(3.36+r*cos(i*PI/24),8.65+r*sin(i*PI/24),.145)
   for(let i=0;i<24;i++)quad(p(i,r),p(i+1,r),p(i+1,r-.087),p(i,r-.087),0x221d1a)
 }
 for(let k=1;k<10;k++){
   const t=PI*k/10,p=(r,d)=>edge(3.36+r*cos(t)+d*sin(t),8.65+r*sin(t)-d*cos(t),.151)
   quad(p(.08,-.032),p(2.05,-.032),p(2.05,.032),p(.08,.032),0x211a18)
 }
 for(let i=-3;i<=3;i++)skin(3.31+i*.615,3.408+i*.615,7.42,8.69,.152,null,0x1b1919)
 relief(1.24,5.48,7.19,7.51,.033,.272,0x211e20,0x151313)
 for(let j=0;j<6;j++){
  const u=22.42+2.35*(j+.5)
  arch(u,29.69,.71,.35,11)
  // Three thin illuminated steps follow the underside of each arch.
  for(const [r,R,d,D,c] of [[.71,.71,.34,.18,0xe7ae62],[.71,.668,.18,.126,0xffedb5],[.668,.668,.126,.016,0xae7746],[.668,.623,.016,-.041,0xffda83]]){
    const p=(i,r,d)=>edge(u+r*cos(i*PI/11),29.69+r*sin(i*PI/11),d)
    for(let i=0;i<11;i++)quad(p(i,r,d),p(i+1,r,d),p(i+1,R,D),p(i,R,D),c)
  }
  for(const sign of [-1,1]){
   const t=u+.8*sign
   for(let k=0;k<5;k++){
    const col=(a,y)=>edge(t+.142*cos(a*PI/5),y,.22+.158*sin(a*PI/5))
    quad(col(k,28),col(k+1,28),col(k+1,29.69),col(k,29.69),[0x383334,0x6f5944,0x8f785f,0x645046,0x342e2d][k])
   }
  }
  // Wrought-iron openwork. Silhouettes shift against the inset lamps.
  for(const h of [28.02,28.57])skin(u-.694,u+.694,h,h+.067,.362,null,0x161419)
  for(let i=-1;i<=1;i++){
    const t=u+i*.435
    skin(t-.018,t+.018,28.083,28.583,.353,null,0x17161a)
    for(const s of [-1,1])for(const v of [-1,1]){
      const p=(k,w)=>{
        const a=2*PI*k/8
        return edge(t+s*(.113+(.11+w)*cos(a)),28.331+v*(.105+(.136+w)*sin(a)),.365)
      }
      for(let k=0;k<8;k++)quad(p(k,.012),p(k+1,.012),p(k+1,-.023),p(k,-.023),k===1?0x584634:0x19171b)
    }
  }
 }
 // Stone returns, cast bronze railings and projecting ornament.
 function relief(a,b,l,h,r,R,c=0xe2cdb4,side=0x8a7063){
   quad(edge(a,l,R),edge(b,l,R),edge(b,h,R),edge(a,h,R),c);
   for(const x of [a,b])quad(edge(x,l,r),edge(x,l,R),edge(x,h,R),edge(x,h,r),side);
   quad(edge(a,h,r),edge(b,h,r),edge(b,h,R),edge(a,h,R),0xf0d9bd);
   quad(edge(a,l,r),edge(b,l,r),edge(b,l,R),edge(a,l,R),0x766051);
 }
 // Broad bevel catches the light along just one edge of each return.
 for(const [a,b,n] of groups)for(let k=0;k<n;k++){
   const u=a+(b-a)*(k+.5)/n
   for(let j=0;j<4;j++){
     const H=26.88-3.42*j,l=H-(j===3?2.98:2.15)
     const c=[0x756456,0x887565,0x9f8972,0xc1a282][j]
     for(const s of [-1,1]){
       const x=u+s*.61
       quad(edge(x,l),edge(x+s*.067,l,.066),edge(x+s*.067,H,.066),edge(x,H),s===1?c:0x655448)
       quad(edge(x+s*.067,l,.066),edge(x+s*.09,l),edge(x+s*.09,H),edge(x+s*.067,H,.066),s===-1?c:0x5a4842)
     }
     relief(u-.66,u+.66,l-.056,l,.001,.089,c,0x77654f)
     quad(edge(u-.607,H-.011,-.25),edge(u+.607,H-.011,-.25),edge(u+.607,H-.011,.011),edge(u-.607,H-.011,.011),[0xb1916b,0xc49b72,0xeeb974,0xffd393][j])
   }
 }
 // Tall piers and their stepped capital, running between the curved bays.
 for(const x of [6.96,13.99,21.55,37.37,46.35]){
   const w=x===21.55||x===37.37?.77:.37;
   const a=x-w,b=x+w;
   skin(a,b,13.12,26.96,.245)
   for(const t of [a,b]){
     quad(edge(t,13.12),edge(t,13.12,.245),edge(t,26.96,.245),edge(t,26.96),t===a?0xb19f86:0x685b53)
   }
   for(const sign of w>.5?[-1.5,-.5,.5,1.5]:[-.5,.5]){
     const t=x+sign*.293
     relief(t-.082,t+.082,13.425,13.612,.215,.423,0x211e21,0x2e2828)
     skin(t-.069,t+.069,13.59,13.617,.431,null,0xffcc77)
   }
   for(const [l,h,r] of [[13.05,13.26,.33],[13.26,13.42,.41],[26.88,27.05,.36],[27.05,27.28,.46]])
      relief(a-.12,b+.12,l,h,.02,r,l<14?0x50443b:0x876d55);
   // The shield flares at the shoulders. Its scrolls catch the light
   // on the bottom edge, leaving the brow and central carving in shade.
   const shield=(k,R,d)=>{
     const a=k*TAU/16,s=sin(a),c=cos(a)
     return edge(x+w*.78*R*c*(1+.21*s),26.22+.57*R*s,d)
   }
   for(let i=0;i<16;i++){
     quad(shield(i,1,.277),shield(i+1,1,.277),shield(i+1,.8,.436),shield(i,.8,.436),
       i>8&&i<15?0xd7a669:0x806955)
     quad(shield(i,.8,.436),shield(i+1,.8,.436),shield(i+1,.44,.326),shield(i,.44,.326),
       i<8?0x8a735e:0x53463e)
   }
   for(const sign of [-1,1]){
     for(const [t,y,r] of [[.4,26.704,.177],[.76,26.42,.118],[.62,25.805,.12]]){
       const u=x+sign*w*t
       const p=(k,d)=>edge(u+sign*r*d*cos(k*TAU/9),y+r*d*sin(k*TAU/9),.468)
       for(let j=0;j<9;j++)quad(p(j,1),p(j+1,1),p(j+1,.53),p(j,.53),j<5?0x715b4b:0xc79d6d)
     }
   }
 }
 // The second-storey display balcony and arabesque ironwork.
 for(let k=0;k<bays.length-1;k++){
   const a=bays[k]+.88,b=bays[k+1]-.88;
   if(k===0)continue
   for(const [l,h,d,r,c,t] of [[8.91,9.03,.015,.36,0xcab69d,0x826a57],[9.72,9.78,.08,.38,0x292426,0x151216],[9.05,9.10,.08,.37,0x241f22,0x1a1716]]){
     split(a,b,(s,e)=>{
       quad(edge(s,l,r),edge(e,l,r),edge(e,h,r),edge(s,h,r),c)
       quad(edge(s,h,d),edge(e,h,d),edge(e,h,r),edge(s,h,r),0xc0a785)
       quad(edge(s,l,d),edge(e,l,d),edge(e,l,r),edge(s,l,r),t)
     })
     for(const u of [a,b])quad(edge(u,l,d),edge(u,l,r),edge(u,h,r),edge(u,h,d),t)
   }
   const n=Math.ceil((b-a)/.47),step=(b-a)/n;
   for(let j=0;j<n;j++){
     const u=a+step*(j+.5);
     relief(u-.023,u+.023,9.08,9.74,.29,.38,0x2c2624,0x19171b);
     // One continuous interlocking scroll per panel, not a pasted motif.
     for(let i=0;i<9;i++){
       const p=(k,r)=>edge(u+r*cos(k*TAU/9),9.42+r*sin(k*TAU/9),.387);
       quad(p(i,.185),p(i+1,.185),p(i+1,.159),p(i,.159),i%3?0x211f21:0x564337)
     }
   }
 }
 // Small dentils under the crowning cornice. The relief reads obliquely.
 for(let x=.4;x<54.8;x+=.39){
   const mid=x>21.44&&x<37.53
   relief(x-.107,x+.107,31.12,31.43,0,.296,mid?0x605247:0xd9b881,mid?0x483c36:0x775735)
 }
 for(let j=1;j<intervals.length;j++){
   const a=intervals[j-1],b=intervals[j]
   if(a>=21.44&&b<=37.53)continue
   quad(edge(a,31.4,.296),edge(b,31.4,.296),edge(b,31.4,.398),edge(a,31.4,.398),0xffebae)
   skin(a,b,31.39,31.444,.398,null,0xffebae)
 }
 // Chamfered stone tower. The dial is set in the arched recess on each
 // of the four flat walls. No cylindrical backing or floating clock cards.
 const x=6022.49,z=-1324.56,base=33.65
 for(let i=0;i<4;i++){
   const a=i*PI/2,nx=sin(a),nz=cos(a),side=local(x,base,z,nx,nz)
   const panel=(u,v,l,h,d,c=white,t,uv)=>side.quad([u,l,d],[v,l,d],[v,h,d],[u,h,d],c,t,uv)
   const box=(u,v,l,h,d,f,c,c2,c3)=>{
    panel(u,v,l,h,f,c)
    for(const t of [u,v])side.quad([t,l,d],[t,l,f],[t,h,f],[t,h,d],c2)
    side.quad([u,h,d],[v,h,d],[v,h,f],[u,h,f],c3)
    side.quad([u,l,d],[v,l,d],[v,l,f],[u,l,f],0x765a4b)
   }
   panel(-2.8,2.8,0,9,2.8,i===1||i===3?0xeee8ec:white,'pcYakouTower')
   // Raised bronze bezel around the 2.4 m opal dial and two slender hands.
   const polar=(k,r,d)=>[r*sin(k*TAU/48),5.57+r*cos(k*TAU/48),d]
   for(const [r,R,d,D,col] of [[1.20,1.20,2.801,2.89,0x38282a],[1.2,1.27,2.89,2.94,0x171624],[1.27,1.3,2.94,2.95,0xf7d79b],[1.30,1.39,2.95,2.805,0x72523a]]){
    for(let j=0;j<48;j++)side.quad(polar(j,r,d),polar(j+1,r,d),polar(j+1,R,D),polar(j,R,D),col)
   }
   // Clock frozen at 23:17, like the rest of the city.
   for(const [v,len,b,d] of [[55+17/12,.75,.084,2.837],[17,1.17,.048,2.87]]){
    const a=v*PI/30,at=(u,r,z)=>[r*sin(a)+u*cos(a),5.57+r*cos(a)-u*sin(a),z]
    for(const [z,col] of [[d-.017,0x696050],[d,0x111220]]){
     side.quad(at(-b*.65,-.055,z),at(b*.65,-.055,z),at(b,len*.65,z),at(-b,len*.65,z),col)
     side.quad(at(-b,len*.65,z),at(b,len*.65,z),at(0,len,z),at(0,len,z),col)
    }
   }
   for(let j=0;j<48;j+=4)side.quad(polar(j,.091,2.89),polar(j+4,.091,2.89),polar(0,0,2.9),polar(0,0,2.9),0x211b21)
   for(const u of [-1.29,-.65,.65,1.29])box(u-.037,u+.037,.14,4.13,2.8,2.89,0x78543c,0x342527,0xe0b173)
   for(let k=-2;k<=2;k++){
     const X=k*.52;
     for(let j=0;j<12;j++)for(const sign of [-1,1]){
       const p=(i,r)=>[X+r*cos(i*TAU/12),1.48+sign*.38+r*sin(i*TAU/12),2.94];
       side.quad(p(j,.247),p(j+1,.247),p(j+1,.217),p(j,.217),j%4?0x302626:0x5d4935)
     }
   }
   box(-3.36,3.36,-.57,.12,2.75,3.36,0xd1a879,0xa8886c,0xf9d7a1)
   for(const [l,h,d,c]of [[8.35,8.51,2.9,0x82665b],[8.51,8.62,2.94,0xfce9b2],[8.62,8.87,3.05,0xdcb488],[8.87,9,3.08,0xffdea3]]){
     box(-d,d,l,h,2.75,d,c,c,0xb09376)
   }
   for(const sign of [-1,1]){
     const u=sign*2.1
     for(const [l,h]of [[0,2.64],[4.75,5.64]]){
       // Return the atlas onto the offset ashlar faces. The original foot
       // lighting and the narrow stone joints continue across each shaft.
       const U=u-.69,V=u+.69,t=(9-h)/9,b=(9-l)/9
       panel(U,V,l,h,2.99,i%2?0xe2d7cf:white,'pcYakouTower',
          [[(U+2.8)/5.6,b],[(V+2.8)/5.6,b],[(V+2.8)/5.6,t],[(U+2.8)/5.6,t]])
       for(const k of [U,V])side.quad([k,l,2.8],[k,l,2.99],[k,h,2.99],[k,h,2.8],0x75604b)
     }
     for(let k=0;k<3;k++){
       const t=u+(k-1)*.403
       box(t-.091,t+.091,.115,.232,2.98,3.09,0x634936,0x422b25,0xffefbb)
     }
     for(const y of [2.56,2.74,4.55,4.73,5.55])
       box(u-.75,u+.75,y,y+.096,2.76,3.12,0xf2c999,0xa88761,0xffe7bc)
     for(const X of [u-.30,u+.30])for(let j=0;j<6;j++){
       const pt=(j,h)=>[X-.226*cos(PI*j/6),h,2.9+.243*sin(PI*j/6)]
       side.quad(pt(j,2.81),pt(j+1,2.81),pt(j+1,4.55),pt(j,4.55),[0x746261,0xe2ae74,0xffefba,0xffdb93,0xdb9260,0x6b5144][j])
     }
     glow(...side.point([u,1.22,3.12]),0xffba5c,1.83)
   }
   // Keystones, a segmented shadowed arch and the gilded crown.
   for(let j=0;j<14;j++){
     const a=(j+.5)*PI/14
     const p=(r,s,d)=>[r*cos(a)-s*sin(a),5.57+r*sin(a)+s*cos(a),d]
     const k=j===6||j===7
     side.quad(p(1.86,-.078,3.008),p(1.86,.078,3.008),p(k?2.14:2.05,.111,2.83),p(k?2.14:2.05,-.111,2.83),k?0xf1cb89:0xb39265)
   }
   for(let j=-10;j<=10;j++){
     const u=j*.258
     box(u-.072,u+.072,8.18,8.35,2.8,2.97,0xeac384,0x6c4f3b,0xfde1a5)
   }
   for(let j=0;j<22;j++){
    const p=(k,r,d)=>{const t=k*PI/22;return [r*cos(t),5.57+r*sin(t),d]}
    for(const [lo,hi,r,d,c]of [[1.86,1.94,2.98,2.8,0xe1af87],[1.7,1.86,3,2.98,0xffce89],[1.54,1.7,2.8,3,0xac7452]]){
     side.quad(p(j,lo,r),p(j+1,lo,r),p(j+1,hi,d),p(j,hi,d),j%4===0&&lo===1.7?0xf2b976:c)
    }
   }
   side.quad([-3.08,9,3.08],[3.08,9,3.08],[0,9.16,0],[0,9.16,0],0x77605a)
 }
 // The slender finial and the roof cap are visible from across the junction.
 for(const [a,b,r,R] of [[9,9.13,.71,.71],[9.13,9.23,.71,.51],[9.23,9.69,.51,.48],[9.69,9.78,.54,.54],[9.78,10.08,.54,.13],[10.08,14.56,.092,.04],[14.56,14.68,.076,.016]]){
  const p=(i,w,y)=>[x+w*cos(i*TAU/8),base+y,z+w*sin(i*TAU/8)]
  for(let i=0;i<8;i++)quad(p(i,r,a),p(i+1,r,a),p(i+1,R,b),p(i,R,b),a>10?0x2b2730:[0xffba72,0xffebad,0xebc877,0xbd834d,0x63474a,0x56444a,0x846048,0xd69b65][i])
 }
}
