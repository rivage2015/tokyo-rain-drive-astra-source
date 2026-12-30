// Rainy Night Café. Inward-opening walnut doors, pleated velvet and two
// recessed lights. Artwork is seeded and shared by the GPU and CPU paths.
import {paint} from './cafe-art.js?v=club2'
function finish(texture,pc){
 const art=(id,w,h,draw)=>paint(texture,id,w,h,draw)
 art('clubBrick',1024,768,({g,w,h,rect,rand,shade,line,light})=>{
  rect(0,0,w,h,'#3c2826')
  for(let i=0;i<33;i++){
   const y=i*24
   for(let x=i%2?-32:0;x<w;x+=64){
    rect(x+1,y+2,62,22,'#190f15')
    rect(x+.6,y+1,62,20.7,['#553029','#653a2a','#62312b','#432527','#47292b','#572f23','#422125'][Math.floor(rand()*7)])
    rect(x+1,y+1,61,1+rand(), '#ffd39938')
    rect(x+1,y+20,62,2,'#250f1275')
    for(let j=0;j<23;j++)rect(x+rand()*60,y+2+rand()*18,rand()*7,rand()*2,rand()<.5?'#160d142f':'#e4a67820')
   }
  }
  rect(0,0,w,h,shade('#090913bb','#06040f45','#06040f2d','#0d09139c'))
  for(const x of [117,899]){
   light(x,326,217,'#f58d3661')
   g.save();g.translate(x,342);g.scale(.56,1)
   light(0,0,194,'#ffb34d91')
   light(0,34,104,'#ffad4377');g.restore()
  }
  for(let i=0;i<300;i++)line(rand()*w,0,rand()*w,rand()*h,'#06091b05',.4)
 })
 art('clubWood',512,768,({g,rect,rand,w,h,shade,light})=>{
  rect(0,0,w,h,shade('#301820','#80432c','#6e3726','#28161a'))
  for(let j=0;j<1350;j++){
   const x=rand()*w,y=rand()*h,dx=rand()*14
   g.beginPath();g.moveTo(x,y-260)
   g.bezierCurveTo(x-dx,y-65,x+dx*.34,y-33,x,y+rand()*380)
   g.lineWidth=rand()*2+.25;g.strokeStyle=rand()>.5?'#f294501e':'#14061742';g.stroke()
  }
  for(let x=0;x<w;x+=64){rect(x,0,2,h,'#1108116f');rect(x+2,0,1,h,'#ffbb6d42')}
  light(251,109,315,'#ffae5034')
 })
 art('clubVelvet',384,512,({rect,shade,rand,line,light})=>{
  rect(0,0,384,512,shade('#2c0a17','#882033','#56121e','#270c1b'))
  for(let k=0;k<6;k++)for(let x=0;x<64;x++){
   const a=(Math.sin((x+6)*Math.PI/32)+1)*.5
   rect(k*64+x,0,1,512,'rgba(12,3,19,'+(.73*a)+')')
   rect(k*64+x,0,1,512,'rgba(255,120,79,'+(.18*(1-a)**3)+')')
  }
  for(let i=0;i<4000;i++){const x=rand()*384,y=rand()*512;line(x,y,x,y+3+rand()*20,'#f8ac7210',.66)}
  light(200,80,223,'#f8906a23')
 })
 // Gilt lettering on a projecting painted awning. The sign is legible even
 // when only the centre of the storefront fits in the portrait frame.
 art('clubName',pc?1536:1024,pc?288:192,({g,w,h,rect,shade,light,line,oval,type})=>{
  rect(0,0,w,h,shade('#0c1016','#263331','#08151b'))
  for(let x=0;x<w;x+=5)rect(x,0,.8,h,'#03091537')
  const k=w/1536
  g.scale(k,k)
  for(const x of [316,768,1220])light(x,-9,295,'#ffc86826')
  for(const y of [12,274]){rect(0,y,1536,3,'#c19155');rect(0,y+7,1536,1,'#ae8a62')}
  for(let s of [-1,1]){
   const x=768+s*575
   line(x-96,135,x+96,135,'#e8b979',2)
   oval(x,135,34,34,'#d3a05b')
   oval(x,135,31,31,'#142125')
   for(let i=0;i<4;i++){g.beginPath();g.arc(x,135,16+i*3.8,0,2*Math.PI);g.strokeStyle='#d3965566';g.lineWidth=1.6;g.stroke()}
   oval(x,135,11,11,'#ffd984');oval(x,135,4,4,'#66311d')
  }
  for(const [offset,tint] of [[4,'#050912'],[0,'#ffe5a5']])
    type('Rainy Night Café',768,117+offset,'italic 126px Georgia,serif',tint)
  type('J A Z Z    •    C O F F E E    •    T O K Y O',768,222,'29px Georgia,serif','#f2c57d')
 })
 art('clubLantern',160,576,({rect,shade,light,type,oval})=>{
  rect(0,0,160,576,shade('#a9522c','#ffcb73','#ffdc97','#eda759','#b95e31'))
  for(let x=6;x<160;x+=5)rect(x,0,1,576,'#712d230f')
  for(const x of [7,151])rect(x,7,2,562,'#632119')
  for(const y of [7,567])rect(7,y,146,2,'#632119')
  oval(80,75,36,36,'#431b20');oval(80,75,12,12,'#ffe4a4')
  oval(80,75,4,4,'#311520')
  ;[...'JAZZ'].forEach((a,i)=>type(a,80,181+i*106,'bold 103px Georgia,serif','#38171b'))
  rect(48,537,64,2,'#743426')
 })
 art('clubBadge',360,176,({g,w,h,rect,shade,type,line,oval,light})=>{
  rect(0,0,w,h,shade('#9e602e','#f3cf83','#b16a36'))
  rect(5,5,w-10,h-10,'#152126')
  for(const x of [18,342])for(const y of [18,158])oval(x,y,4,4,'#cca96b')
  light(150,45,220,'#ffaf4938')
  type('OPEN',180,71,'71px Georgia,serif','#ffe0a1')
  type('J A Z Z   &   C O F F E E',180,132,'18px Georgia,serif','#edc282')
 })
}
// A pair of drawn-back drapes. Each fold is a strip in 3D, gathered into
// the brass tie about one third above the sill. Reads from either side.
function curtains({face,box,turn,pc},x,side){
 const N=pc?24:12,Y=[.66,.695,1.08,1.22,1.29,1.42,1.77,2.05,2.32,2.43]
 const W=[.44,.445,.256,.202,.21,.25,.356,.5,.69,.773]
 const pt=(i,j)=>{
  const u=i/N,a=2*Math.PI*u*6
  return [x+side*(W[j]*u-.055),Y[j]+(j===0?.023*Math.sin(a+.84):0),
    -.285+(.022+.017*W[j])*Math.sin(a)-.085*W[j]*Math.sin(Math.PI*u)]
 }
 for(let i=0;i<N;i++)for(let j=0;j<Y.length-1;j++){
  const t=j===3,uv=(ii,jj)=>[ii/N,(2.43-Y[jj])/1.77]
  face(pt(i,j),pt(i+1,j),pt(i+1,j+1),pt(i,j+1),t?(i%3?0xbb7c40:0xe8b45e):0xffffff,
   t?null:'clubVelvet',[uv(i,j),uv(i+1,j),uv(i+1,j+1),uv(i,j+1)])
 }
 turn(x+.101*side,-.355,[[1.02,0],[1.025,.022,0x895032],[1.129,.012,0xd89e48],[1.152,.019,0xa36135],[1.17,.009,0xffcf75],[1.252,.007,0xb47332]],8)
}
export function listeningFront(api){
 const {texture,face,wall,flat,panel,box,turn,glow,animate,L,R,H,lift,pc}=api
 finish(texture,pc)
 const brass=0xb77b47,bright=0xf4c37a,oak=0x623224,dark=0x241419,metal=0x1a2024,white=0xffffff
 const plank=(x,X,y,Y,z,Z,c=oak)=>{
  box(x,X,y,Y,z,Z,dark,c)
  if(X-x>Y-y){
   for(const d of [Z+.002,z-.002])face([x,y,d],[x,Y,d],[X,Y,d],[X,y,d],0xc9b4a8,'clubWood')
  }else{
   panel(x,X,y,Y,Z+.002,0xe0d0c2,'clubWood')
   panel(x,X,y,Y,z-.002,0xcbb6aa,'clubWood')
  }
 }
 // Running bond with continuous coordinates across each reveal.
 for(const side of [-1,1]){
  const xAxis=(x,X)=>side===1?[x,X]:[-X,-x]
  const solid=(a,b,y,Y,z,Z,c,cap)=>box(...xAxis(a,b),y,Y,z,Z,c,cap)
  function pier(u,v,y,Y){
   const [x,X]=xAxis(u,v)
   const uv=(a,b)=>[(Math.abs(a)-.81)/4.99,1-b/3.68]
   const z=.072
   box(x,X,y,Y,-.114,z-.014,0x412323)
   face([x,y,z],[X,y,z],[X,Y,z],[x,Y,z],white,'clubBrick',[uv(x,y),uv(X,y),uv(X,Y),uv(x,Y)])
   panel(x,X,y,Y,-.119,white,'cafeFlutes')
  }
  pier(.81,2.09,-.12,3.68);pier(4.48,5.8,-.12,3.68)
  pier(2.09,4.48,-.12,.76);pier(2.09,4.48,2.38,3.68)
  solid(.82,5.8,-.17,.18,-.15,.14,metal,brass)
  solid(.85,5.81,.18,.205,-.14,.16,brass)
  // Recessed oak reveal with slender bronze glazing bars.
  for(const u of [2.09,4.48])plank(...xAxis(u-.083,u+.083),.685,2.468,-.16,.144)
  for(const u of [2.125,4.445,2.706,3.864]){
   solid(u-.018,u+.018,.765,2.38,-.083,.081,0x452521)
   solid(u-.006,u+.006,.765,2.38,.081,.086,brass)
  }
  const [a,b]=xAxis(2.09,4.48)
  panel(a,b,.76,2.38,-.031,white,'cafeGlass')
  for(const y of [.745,2.375]){
   plank(...xAxis(1.995,4.574),y-.066,y+.066,-.172,.163)
   solid(1.952,4.61,y+.063,y+.094,-.19,.19,brass,bright)
  }
  solid(2.09,4.48,2.04,2.08,-.075,.081,oak)
  solid(2.09,4.48,2.07,2.08,.081,.093,brass)
  curtains(api,a,1);curtains(api,b,-1)
  solid(1.976,4.602,2.402,2.478,-.365,-.22,brass)
  // Matte pilasters and warm, frosted glass sconces.
  for(const u of [1.39,5.19]){
   const x=side*u
   solid(u-.067,u+.067,1.72,2.32,.093,.19,metal)
   solid(u-.03,u+.03,1.85,1.905,.188,.325,brass)
   turn(x,.313,[[1.705,0],[1.768,.03,brass],[1.79,.081,bright],[1.816,.094,metal],
    [1.848,.081,brass],[1.865,.073,0xffc878],[2.059,.073,0xfff3c9],[2.224,.073,0xffdc8c],
    [2.239,.081,brass],[2.25,.096,bright],[2.277,.096,metal],[2.37,.026,metal],[2.395,0,bright]],pc?14:8)
   glow(x,2.025+lift,.398,0xfda74b,1.03)
  }
  plank(...xAxis(.814,.972),.005,2.649,-.116,.194)
  solid(.854,.882,.095,2.59,.195,.213,brass,bright)
  solid(.785,.998,.005,.15,-.088,.214,metal,brass)
  solid(.765,1.02,2.445,2.554,-.144,.228,oak,bright)
  // Keep the planting low, with broad dark camellia leaves rather than
  // spikes. Volumes and highlights are seeded, stable on camera motion.
  solid(1.88,3.06,.008,.382,.11,.65,0x172428,0x251920)
  solid(1.87,3.07,.326,.35,.101,.658,brass,bright)
  solid(1.949,2.989,.351,.434,.161,.582,0x1c2622,0x161c19)
  let seed=side<0?560:467
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  for(let j=0;j<5;j++){
   const cx=side*(2.027+j*.224),cz=.345+rand()*.102,h=.536+rand()*.12
   turn(cx,cz,[[.296,.041],[.431,.171,0x101d18],[h,.158,0x213024],[h+.098,0,0x33432c]],7)
   const n=pc?72:43
   for(let i=0;i<n;i++){
    const angle=i*2.39996+rand()*.31,dx=Math.cos(angle),dz=Math.sin(angle)
    const v=rand(),r=.113+.04*rand()-.07*v**3,x=cx+r*dx,z=cz+r*dz
    const y=.381+v*(h-.238),t=.061+.064*rand(),d=.024+.021*rand()
    const tip=y+v*.126-.04+rand()*.039
    const m=(y+tip)*.5+.023
    const c=(v>.54&&rand()>.43?[0x434d2a,0x606238,0x515936,0x48582e,0x94834b]:[0x192922,0x253825,0x28341e,0x394326,0x233223])[i%5]
    face([x,y,z],[x+t*.48*dx-d*dz,m,z+t*.48*dz+d*dx],[x+t*dx,tip,z+t*dz],
      [x+t*.48*dx+d*dz,m-.009,z+t*.48*dz-d*dx],c)
   }
  }
  const left=side===-1
  // Solid fielded panels are modelled on both sides of the hinges.
  animate(left?'leftDoor':'rightDoor',()=>{
   const rail=(u,v,y,Y)=>plank(...xAxis(u,v),y,Y,-.087,.003)
   rail(.003,.183,.022,2.52);rail(.649,.811,.022,2.52)
   rail(.183,.649,2.016,2.52);rail(.183,.649,.022,1.324)
   panel(...xAxis(.183,.649),1.324,2.016,-.044,white,'cafeGlass')
   for(const [l,r,y,Y] of [[.17,.662,1.304,2.036],[.138,.68,.24,1.14],[.138,.68,2.185,2.388]]){
    const solidPanel=y<1.3||y>2.1
    if(solidPanel)plank(...xAxis(l+.029,r-.029),y+.028,Y-.028,.006,.019)
    for(const u of [l,r]){
     solid(u-.025,u+.025,y-.025,Y+.025,-.10,.034,oak,brass)
     solid(u-.005,u+.005,y,Y,.034,.038,brass)
    }
    for(const k of [y,Y]){
     solid(l-.025,r+.025,k-.026,k+.026,-.102,.035,0x482120,0xac6740)
     solid(l,r,k-.005,k+.005,.035,.039,brass)
    }
   }
   solid(.012,.045,.05,2.50,.005,.024,dark,brass)
   solid(.207,.623,1.846,1.861,-.06,-.017,brass)
   solid(.028,.78,.048,.168,.006,.016,0x90603b,bright)
   solid(.071,.154,.83,1.27,-.105,-.088,brass)
   for(const y of [.93,1.195])solid(.1,.126,y-.018,y+.018,-.195,-.104,brass)
   turn(side*.114,-.192,[[.902,0],[.927,.022,bright],[.946,.015,brass],[1.184,.015,bright],[1.198,.022,brass],[1.223,0,bright]],8)
   solid(.074,.154,.833,1.274,.007,.019,brass)
   for(const y of [.93,1.195])solid(.102,.126,y-.018,y+.018,.018,.119,brass)
   turn(side*.114,.117,[[.89,0],[.91,.022,bright],[.927,.022,brass],[.96,.015,bright],[1.17,.015,brass],[1.197,.024,bright],[1.22,.024,brass],[1.24,0,bright]],10)
   if(!left){
    box(.274,.564,1.412,1.555,-.008,.004,metal,brass)
    panel(.274,.564,1.412,1.555,.006,white,'clubBadge')
    for(const i of [-1,1]){
     const a=.419+i*.125
     face([a,1.545,.004],[a+.005,1.545,.004],[.422,1.714,.006],[.417,1.714,.006],brass)
    }
   }
  })
 }
 box(-.811,.811,.001,.013,-.128,.127,brass,bright)
 plank(-1,1,2.525,2.72,-.15,.19)
 box(L,R,3.677,4.18,-.184,.176,metal)
 panel(L,R,3.68,4.169,.18,0x8a6e62,'clubWood')
 for(const y of [3.604,3.67,4.137])box(L-.04,R+.04,y,y+.057,-.195,.236,dark,brass)
 box(-.814,.814,2.65,3.68,-.13,.10,oak)
 // A canvas quarter cylinder with seam piping and an illuminated valance.
 const edge=(x,a)=>[x,2.98+.67*Math.cos(a),.14+.96*Math.sin(a)]
 const N=pc?20:12
 for(let j=0;j<N;j++){
  const a=j/N*Math.PI/2,b=(j+1)/N*Math.PI/2
  const c=0x111416+0x010101*Math.floor(Math.cos(a)*19)
  face(edge(-1.88,b),edge(1.88,b),edge(1.88,a),edge(-1.88,a),c)
  for(const t of [-1,1]){
   const q=t*1.88
   face(edge(q,a),edge(q,b),[q,2.98,.14],[q,2.98,.14],0x131b1a)
   for(const u of [q,t*1.75])face(edge(u-.008,b),edge(u+.008,b),edge(u+.008,a),edge(u-.008,a),brass)
  }
 }
 box(-1.885,1.885,2.295,2.993,1.06,1.107,0x132021,brass)
 panel(-1.884,1.884,2.296,2.995,1.111,white,'clubName')
 for(const x of [-.58,.58]){
  turn(x,.473,[[2.89,.086],[2.913,.108,0xffde8f],[2.991,.11,0x25272a]],10)
  glow(x,2.89+lift,.48,0xef9d4a,.64)
 }
 box(-4.403,-3.973,2.21,3.79,.141,.369,metal,brass)
 panel(-4.387,-3.989,2.23,3.764,.373,white,'clubLantern')
 glow(-4.18,3+lift,.401,0xf6b354,.83)
}
