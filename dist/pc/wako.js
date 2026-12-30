import {slicedPaint} from './facade-jobs.js'
// SEIKO HOUSE at Ginza 4-chome. Metres, X east, Z south. The tower is
// square to the compass; the shop wings follow the two diagonals below.
// Dimensions: seiko-stc.co.jp/works/detail/case_1219.html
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
 shade(0,0,5.6,9,['#725850','#a48674','#b5a391','#eab280','#ffefbc'])
 stone(0,0,5.6,9,.42)
 rect(1.38,y,2.84,9-y,'#18151e')
 // Ornamental cast iron panels behind the dial.
 for(let i=0;i<4;i++){
  const X=1.38+i*.71
  shade(X,4,.71,5,['#0c111c','#211722','#513129','#fca955'])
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
 arc(x,y,1.2,grad(g.createRadialGradient(x,y,0,x,y,1.2),['#fffff6','#e3ffff','#c0edec']))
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
 band(0,28.4,['#837682','#c4a88d','#aa9e9b','#b2988d','#edca9d','#a9968c','#826f69'])
 yield
 yield* stone.steps(0,0,55,28.4,.435)
 const cornice=['#dfc5a8','#7e6360','#ffdda4','#f7dbad','#c59c7e','#f4c29f','#64463e']
 for(const [y,d] of [[0,.48],[.58,.22],[4.06,.29],[4.43,.21],[18.4,.24],[18.74,.53],[19.42,.11],[22.45,.36],[23.69,.22]])band(y,d,cornice)
 for(let j=0;j<219;j++)shade(.25*j,.57,.16,.19,['#ffddac','#ab8270','#281d24'],true)
 function window(x,y,b,d,lit){
  shade(x-.095,y-.086,b+.19,d+.16,['#564857','#caba9e','#d6c3b3','#5c5152'],true)
  rect(x,y,b,d,'#100f19')
  for(let j=0;j<2;j++){
   const u=x+j*b/2+.068,v=b*.5-.093
   shade(u,y+.095,v,d-.17,lit?['#4b3940','#ffda96','#ffe2a6','#db9d63','#493337']:['#161625','#292b39','#161a25','#252438','#322932'])
   rect(u,y+d*.28,v,.04,'#302432')
   rect(u,y+d*.64,v,.027,'#2c2434')
   rect(u,y+d*.34,v*(.16+rand()*.54),d*.57,'#bcc1dc14')
   if(lit)rect(u,y+d*.23,v*.83,.034,'#fffff0')
  }
  rect(x,y+d,b,.06,'#f0d2a4')
 }
 for(let k=0;k<groups.length;k++){
  const [lo,hi,num]=groups[k],pitch=(hi-lo)/num
  const middle=k===3
  for(let j=0;j<num;j++){
   yield
   const mid=lo+pitch*(j+.5),wide=1.22
   if(middle){
    const l=mid-.79
    shade(l-.13,1.05,1.84,2.83,['#827878','#f7deb6','#e6c9a2','#8e6d5a'],true)
    arc(mid,2.04,.78,'#594741')
    arc(mid,2.03,.71,'#f8c975')
    arc(mid,2.09,.67,'#815229')
    shade(l+.12,2.07,1.34,1.62,['#815229','#f5ba67','#ffda87','#5e3b29'])
    for(let u=-2;u<=2;u++)rect(mid+u*.24,1.64,.035,1.96,'#7b4b24')
    rail(l+.12,3.05,1.34,.69,4)
    bloom(mid,1.88,.84,1.14,'#ffd37988')
   }else window(mid-.64,1.32,1.28,2.24,false)
   for(let floor=0;floor<4;floor++){
    const y=4.87+3.42*floor
    window(mid-wide/2,y,wide,floor===3?2.98:2.15,rand()<.13||middle&&(floor===3||floor===0)&&j>0&&j<5)
   }
   if(j){
    const u=mid-pitch/2
    shade(u-.25,4.65,.5,13.69,['#685964','#c6b7a6','#ddc9af','#9c8378'],true)
    for(let q=0;q<29;q++)rect(u-.24,4.65+.47*q,.47,.018,'#3c2b373f')
    shade(u-.38,4.54,.76,.32,ledge)
   }
  }
 }
 const piers=[.1,6.96,13.99,21.55,37.37,46.35,54.9]
 for(const x of piers){
  yield
  const d=x===21.55||x===37.37?1.72:.89
  shade(x-d/2,4.58,d,13.83,['#948078','#e0cdb7','#b7a695','#cebfae','#938479'],true)
  stone(x-d/2,4.56,d,13.9,.47)
  for(let u=-1;u<=1;u++)bloom(x+u*.35,18.51,d*1.43,11.7,'#fff1b98a')
  shade(x-d*.55,4.58,d*1.1,1.46,['#746363','#a39991','#c4b19a','#967e67'])
  arc(x,5.28,.41,'#f9d7b79c',.067)
  for(let j=0;j<8;j++)arc(x+.315*sin(j*PI/4),5.28+.315*cos(j*PI/4),.09,'#776566')
  for(let j=-2;j<=2;j++)rect(x+j*.22,18.17,.119,.2,'#543b36')
  bloom(x,18.04,1.09,4,'#ffe4a9dc')
 }
 band(19.57,3.08,['#171825','#725145','#dec494','#513638'])
 band(22.72,1.02,['#897872','#baaa9c','#a0938f','#736467'])
 for(let i=0;i<348;i++)rect(i*.158,22.82,.034,.78,'#29263a40')
 band(23.9,4.5,['#746264','#635353','#6b5653','#43363c'])

 // Lettering sits on the solid fascia above the projecting cornice.
 // Keep the brand together across the two central display bays.
 const center=(bays[3]+bays[5])/2
 const enamel=['#533b30','#241d26','#141624','#302126']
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
   shade(u,19.78,d-.1,2.59,['#805541','#ffdb9a','#ffe1ac','#ae8a74'])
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
   for(let j=0;j<45;j++)arc(x+rand()*l,24.36+rand()*3.13,.014+rand()*.055,rand()<.5?'#ffe097':'#aed0ed')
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
   arc(x,23.2,.405,'#67554e');arc(x,23.2,.33,'#9e8f83')
   for(const j of [-1,1]){rect(x+j*.189-.04,20.13,.085,.88,'#f9d88c');arc(x+j*.19,20.72,.117,'#fffceb')}
   bloom(x,20.73,1.47,1.93,'#fff1b6da')
 }
 // Double-height arched side entrance on Harumi-dori.
 arc(3.36,23.1,2.57,'#a9968e');arc(3.36,23.1,2.29,'#352f37')
 rect(1.07,23.1,4.58,5.3,'#24202a')
 arc(3.36,23.1,1.99,'#e4aa5c',.16,PI,TAU)
 for(let j=0;j<=12;j++){
  g.save();g.translate(3.36,23.1);g.rotate(j*PI/12);rect(-2,-.03,2,.06,'#ddba82');g.restore()
 }
 shade(1.42,23.25,3.88,5.15,['#7a4c39','#fcc38d','#63392e','#3a2120'])
 for(let j=0;j<5;j++)rect(1.42+.95*j,23.24,.088,5.16,'#493534')
 entrance(3.36)
 for(let i=0;i<15000;i++){
  if(i%256===0)yield
  rect(rand()*55,rand()*28.4,.022+rand()*.039,.025,rand()>.5?'#ffeeca19':'#1c0b2416')
 }
}
export function seikoHouse({quad,texture,glow,local}){
 texture('wako',2304,1190,slicedPaint(elevation))
 texture('wako-tower',640,1024,towerArt)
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
 // Keep the outer mouldings and recessed vitrines continuous around the curve.
 const intervals=[0,6,13,18,20.88,21.44,22.15,...total.slice(2,-2).map(d=>d/total.at(-1)*55),37.53,38.64,40.9,47,55].sort((a,b)=>a-b)
 // Physical cornices cast stepped highlights in silhouette.
 for(let i=1;i<intervals.length;i++){
  const a=intervals[i-1],b=intervals[i],mid=a>=21.44&&b<=37.53
  const face=(h,k,d,f,c,t,v)=>quad(edge(a,h,d),edge(b,h,d),edge(b,k,f),edge(a,k,f),c,t,v)
  // The curved display has its own rear wall, stone sill and brass soffit.
  const depth=-2.25
  for(const [lo,hi,r] of [[3.35,7.72,depth],[7.72,31.75,0]]){
   const v=(31.75-lo)/28.4,t=(31.75-hi)/28.4
   face(lo,hi,r,r,white,'wako',[[a/55,v],[b/55,v],[b/55,t],[a/55,t]])
  }
  face(3.41,3.41,depth,.24,0x97775b)
  face(7.72,7.72,depth,0,0x68462e)
  face(7.69,7.69,-1.55,-1.32,0xffedbd)
  face(3.4,7.71,.015,.015,white,'sixPane')
  if(mid){
   face(7.61,7.61,.04,1.16,0x846342)
   face(7.61,7.69,1.16,1.16,0xffdc92)
   face(7.69,7.78,1.16,.02,0x493632)
  }
  for(const [y,r,d]of [[7.94,.21,.16],[12.59,.35,.36],[27.3,.25,.19],[31.43,.4,.32]]){
    face(y,y+.05,-.04,r,0x714e40);face(y+.05,y+d,r,r,0xeac7a6);face(y+d,y+d+.044,r,-.03,0xffebc0)
  }
  if(a>=6){
    face(7.72,7.74,0,.38,0x4c372c);face(7.74,7.82,.38,.38,0xffdb90);
    face(7.82,7.94,.38,.21,0xa27c62)
  }
  if(mid){
    face(31.74,32.91,.008,.008,0xb09c92)
    face(32.91,33.09,.12,.12,0xe4c5a9)
    face(33.09,33.14,.12,-.35,0x927566)
    face(33.14,31.74,-.35,-.35,0x61565b)
  }
  const rear=[6017.7,33.085,-1356.8]
  quad(edge(a,31.75),edge(b,31.75),rear,rear,0x5e5758)
 }
 // Mount the curved shop sign in front of the balcony rail (0.387 m).
 // Sample the same atlas so the fascia needs no new material or texture.
 const left=22.48,right=36.44,lo=8.18,hi=9.42,depth=.46
 const cuts=[left,...intervals.filter(t=>t>left&&t<right),right]
 for(let i=1;i<cuts.length;i++){
   const a=cuts[i-1],b=cuts[i]
   quad(edge(a,lo,depth),edge(b,lo,depth),edge(b,hi,depth),edge(a,hi,depth),white,'wako',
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
   for(const x of [a,b])quad(edge(x,3.35,-2.25),edge(x,3.35,.01),edge(x,7.72,.01),edge(x,7.72,-2.25),0x72543a)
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
   quad(edge(l,3.34,.34),edge(r,3.34,.34),edge(r,7.95,.34),edge(l,7.95,.34),white,'wako',[[l/55,.999],[r/55,.999],[r/55,.84],[l/55,.84]])
 }
 for(const u of [0,55]){
   quad(edge(u,3.31),[6017.7,3.3,-1356.8],[6017.7,33.085,-1356.8],edge(u,31.75),0xb5a899,'granite')
 }
 for(const [a,b,num]of groups)for(let i=1;i<num;i++){
   const u=a+(b-a)*i/num
   for(let s of [-1,1]){
    const d=u+s*.22
    quad(edge(d,13.39),edge(d,13.39,.14),edge(d,27.1,.14),edge(d,27.1),s>0?0x907368:0xbdae9d)
   }
   quad(edge(u-.22,13.39,.14),edge(u+.22,13.39,.14),edge(u+.22,27.1,.14),edge(u-.22,27.1,.14),white,'wako',[[u/55,.646],[(u+.13)/55,.646],[(u+.13)/55,.176],[u/55,.176]])
 }
 // Relief around the upper window groups, with a recessed inner lip.
 for(const [a,b] of groups){
  for(const x of [a,b])for(const s of [-1,1])
   quad(edge(x,13.1),edge(x+s*.16,13.1,.31),edge(x+s*.16,27.2,.31),edge(x,27.2),s<0?0x876c59:0xffd399)
  for(const h of [16.55,20.15,23.72]){
   quad(edge(a,h),edge(b,h),edge(b,h,.28),edge(a,h,.28),0x795846)
   quad(edge(a,h,.28),edge(b,h,.28),edge(b,h+.13,.28),edge(a,h+.13,.28),0xf1c797)
  }
 }
 for(const u of [6.96,13.99,21.55,29.47,37.37,46.35]){
   glow(...edge(u,11.06,.14),0xffbf84,1.91)
   if(u!==29.47)glow(...edge(u,13.62,.17),0xffbd67,2.23)
 }
 // Brass trim and three-dimensional timepieces inside the display bays.
 for(let i=1;i<bays.length;i++){
  const u=(bays[i-1]+bays[i])/2
  if(i===1||i===3||i===6)continue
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
   const c=j===count>>1?0xffe3af:j%2?0xdcb992:0xf1d0a2
   const outer=r+(j===count>>1?.29:.18)
   quad(at(j,r,0),at(j+1,r,0),at(j+1,r,amount),at(j,r,amount),0x67453a)
   quad(at(j,r,amount),at(j+1,r,amount),at(j+1,outer,amount),at(j,outer,amount),c)
   quad(at(j,outer,amount),at(j+1,outer,amount),at(j+1,outer,0),at(j,outer,0),0x9e7f67)
  }
 }
 arch(3.36,8.65,2.13,.36,21)
 for(let j=0;j<6;j++){
  const u=22.42+2.35*(j+.5)
  arch(u,29.69,.71,.35,11)
  for(const sign of [-1,1]){
   const t=u+.8*sign
   for(let k=0;k<5;k++){
    const col=(a,y)=>edge(t+.142*cos(a*PI/5),y,.22+.158*sin(a*PI/5))
    quad(col(k,28),col(k+1,28),col(k+1,29.69),col(k,29.69),[0x7e5d46,0xb18c63,0xffedc3,0xffd397,0xa2764e][k])
   }
  }
  quad(edge(u-.66,28.53,.39),edge(u+.66,28.53,.39),edge(u+.66,28.6,.39),edge(u-.66,28.6,.39),0x533e35)
 }
 // Recessed window returns, stone sills, and a little reflected light on brass.
 for(const [lo,hi,n] of groups)for(let i=0;i<n;i++){
  const t=lo+(hi-lo)*(i+.5)/n
  for(let j=0;j<4;j++){
   const h=26.88-3.42*j,l=h-(j===3?2.98:2.15)
   for(let k of [-1,1]){
    const u=t+.62*k
    quad(edge(u,l),edge(u+.055*k,l,.136),edge(u+.055*k,h,.136),edge(u,h),k<0?0x634e46:0xccac87)
   }
   quad(edge(t-.69,l),edge(t+.69,l),edge(t+.69,l,.23),edge(t-.69,l,.23),0xe6c495)
   quad(edge(t-.69,l-.079,.23),edge(t+.69,l-.079,.23),edge(t+.69,l,.23),edge(t-.69,l,.23),0x9d7757)
  }
 }
 // Scaled stone returns, physical window jambs, cast bronze balustrades
 // and projecting ornament. Natural stone is intentionally not yellow paint.
 function relief(a,b,l,h,r,R,c=0xe2cdb4,side=0x8a7063){
   quad(edge(a,l,R),edge(b,l,R),edge(b,h,R),edge(a,h,R),c);
   for(const x of [a,b])quad(edge(x,l,r),edge(x,l,R),edge(x,h,R),edge(x,h,r),side);
   quad(edge(a,h,r),edge(b,h,r),edge(b,h,R),edge(a,h,R),0xf0d9bd);
   quad(edge(a,l,r),edge(b,l,r),edge(b,l,R),edge(a,l,R),0x766051);
 }
 // Upper windows use the exact mullion grid from the facade atlas, with
 // three-dimensional outer jambs and bronzed inner frames on the glass.
 for(const [a,b,n] of groups)for(let k=0;k<n;k++){
   const u=a+(b-a)*(k+.5)/n;
   for(let j=0;j<4;j++){
     const H=31.75-(4.87+3.42*j),l=H-(j===3?2.98:2.15);
     for(const x of [u-.657,u+.657]){
       relief(x-.058,x+.058,l-.08,H+.09,.012,.19,0xe5d1b9,0xa58b79);
       relief(x-.035,x+.035,l+.09,H-.09,.19,.222,0xc1ac98,0x7e6456)
     }
     relief(u-.73,u+.73,H+.03,H+.16,.015,.21,0xe6d3ba);
     relief(u-.77,u+.77,l-.075,l+.05,.01,.29,0xe4cdb3);
     relief(u-.021,u+.021,l+.07,H-.08,.02,.085,0x54464b,0x42363c);
     for(let y of [l+(H-l)*.37,l+(H-l)*.72])relief(u-.59,u+.59,y-.021,y+.021,.016,.065,0x59494a);
   }
 }
 // Tall piers and their stepped capital, running between the curved bays.
 for(const x of [6.96,13.99,21.55,37.37,46.35]){
   const w=x===21.55||x===37.37?.77:.37;
   const a=x-w,b=x+w;
   relief(a,b,13.12,26.96,.015,.22,0xc7b39e);
   for(let k=0;k<27;k++){
     const y=13.2+k*.495;
     quad(edge(a,y,.225),edge(b,y,.225),edge(b,y+.024,.225),edge(a,y+.024,.225),0x89786e);
   }
   for(const [l,h,r] of [[13.05,13.26,.33],[13.26,13.42,.41],[26.88,27.05,.36],[27.05,27.28,.46]])
      relief(a-.12,b+.12,l,h,.02,r,0xe6cdb1);
   // Scroll brackets at the capital.
   for(const sign of [-1,1]){
     const u=x+sign*w*.55,y=26.80;
     for(let j=0;j<10;j++){const p=(k,r)=>edge(u+r*cos(k*TAU/10),y+r*sin(k*TAU/10),.245);
       quad(p(j,.18),p(j+1,.18),p(j+1,.095),p(j,.095),j<5?0xe7ceb1:0x9e816d)}
   }
 }
 // The second-storey display balcony and arabesque ironwork.
 for(let k=0;k<bays.length-1;k++){
   const a=bays[k]+.88,b=bays[k+1]-.88;
   relief(a,b,8.91,9.03,.015,.36,0xe2c8ab);
   relief(a,b,9.72,9.78,.08,.38,0x9e7a57,0x523e35);
   relief(a,b,9.05,9.10,.08,.37,0x937451,0x503d34);
   const n=Math.ceil((b-a)/.47),step=(b-a)/n;
   for(let j=0;j<n;j++){
     const u=a+step*(j+.5);
     relief(u-.023,u+.023,9.08,9.74,.29,.38,0x997655,0x564134);
     // One continuous interlocking scroll per panel, not a pasted motif.
     for(let i=0;i<9;i++){
       const p=(k,r)=>edge(u+r*cos(k*TAU/9),9.42+r*sin(k*TAU/9),.387);
       quad(p(i,.185),p(i+1,.185),p(i+1,.159),p(i,.159),i%3?0x9b7751:0xc0a078)
     }
   }
 }
 // Small dentils under the crowning cornice. The relief reads obliquely.
 for(let x=.4;x<54.8;x+=.48)relief(x-.11,x+.11,30.96,31.36,.09,.36,0xb7a28f,0x80685c);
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
   panel(-2.8,2.8,0,9,2.8,i===1||i===3?0xeee8ec:white,'wako-tower')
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
       side.quad(p(j,.247),p(j+1,.247),p(j+1,.217),p(j,.217),j%4?0x936c48:0xc6a77b)
     }
   }
   box(-3.36,3.36,-.57,.12,2.75,3.36,0xd1a879,0xa8886c,0xf9d7a1)
   for(const [l,h,d,c]of [[8.35,8.51,2.9,0x82665b],[8.51,8.62,2.94,0xfce9b2],[8.62,8.87,3.05,0xdcb488],[8.87,9,3.08,0xffdea3]]){
     box(-d,d,l,h,2.75,d,c,c,0xb09376)
   }
   for(const sign of [-1,1]){
     const u=sign*2.1
     for(const [l,h]of [[0,2.64],[4.75,5.64]])
       box(u-.69,u+.69,l,h,2.76,2.99,0xe0c8ae,0x805e4b,0xffe0b8)
     for(const y of [2.56,2.74,4.55,4.73,5.55])
       box(u-.75,u+.75,y,y+.096,2.76,3.12,0xf2c999,0xa88761,0xffe7bc)
     for(const X of [u-.30,u+.30])for(let j=0;j<6;j++){
       const pt=(j,h)=>[X-.226*cos(PI*j/6),h,2.9+.243*sin(PI*j/6)]
       side.quad(pt(j,2.81),pt(j+1,2.81),pt(j+1,4.55),pt(j,4.55),[0x746261,0xe2ae74,0xffefba,0xffdb93,0xdb9260,0x6b5144][j])
     }
     glow(...side.point([u,1.22,3.12]),0xffba5c,1.83)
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
 for(const [a,b,r,R] of [[9,9.69,.62,.45],[9.69,10.08,.45,.142],[10.08,16.8,.13,.057],[16.8,17.09,.166,.03]]){
  const p=(i,w,y)=>[x+w*cos(i*TAU/8),base+y,z+w*sin(i*TAU/8)]
  for(let i=0;i<8;i++)quad(p(i,r,a),p(i+1,r,a),p(i+1,R,b),p(i,R,b),[0xffba72,0xffebad,0xebc877,0xbd834d,0x63474a,0x56444a,0x846048,0xd69b65][i])
 }
}
