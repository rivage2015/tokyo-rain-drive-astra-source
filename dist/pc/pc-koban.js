// A1 corner, authored in the same local metres as ginza-street's cornerBox.
// Mirror envelope study: ginza.jp/visit-architecture/30546. No photo textures.
import {slicedPaint} from './facade-jobs.js'

const atlas='pcKoban',glass='pcGlass',white=0xffffff
const {PI,sin,cos}=Math
function uv(x,y,w,h){
 const a=(x+2)/768,b=(x+w-2)/768,c=(y+2)/768,d=(y+h-2)/768
 return [[a,d],[b,d],[b,c],[a,c]]
}
const steel=uv(0,0,768,256),name=uv(0,256,512,160),trim=uv(512,256,256,160)
const map=uv(0,416,256,352),notice=uv(256,416,256,352),wall=uv(512,416,128,352)
const clock=uv(640,416,128,128),calendar=uv(640,544,128,224)
function* art(g){
 let seed=197
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)>>>8)/16777216
 const fill=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
 function shade(x,y,w,h,colors,side=false){
  const t=g.createLinearGradient(x,y,side?x+w:x,side?y:y+h)
  colors.forEach((c,i)=>t.addColorStop(i/(colors.length-1),c))
  fill(x,y,w,h,t)
 }
 function label(s,x,y,n,c){
  g.textAlign='center';g.textBaseline='middle'
  g.font='bold '+n+'px "Noto Sans CJK JP",sans-serif';g.fillStyle=c;g.fillText(s,x,y)
 }
 // Soft, vertically compressed shop light in the stainless panels. The
 // rain shader adds the moving specular image in a separate outer skin.
 shade(0,0,768,256,['#111e30','#28354b','#565c66','#202d40','#162235'])
 for(let i=0;i<24;i++){
  const x=i*32,y=22+38*cos(i*.18)
  const color=rand()<.48?'#abd5ef':'#ffce8d'
  shade(x,y,23,167,[color+'00',color+'25',color+'77',color+'0a'])
  for(let j=0;j<4;j++)fill(x+2,j*34+40,20,24,j===3&&i%3===0?'#ffdaa753':'#070f204a')
  fill(x+25,0,1,256,'#e6d5c64b')
 }
 shade(0,0,768,256,['#0711268c','#38475e42','#12182758','#e8be884a','#121a2c6e','#13253955','#9ec6dd5c','#0a1c3640'],true)
 for(let i=0;i<640;i++)fill(rand()*768,rand()*256,rand()*182,.7,i%2?'#d8f6ff23':'#0309102b')
 yield
 shade(0,256,512,160,['#637180','#252932','#151928','#303641','#0e1220'])
 for(let dy of [3,0]){
  label('交　番',256,309+dy,69,dy?'#0a0e19':'#fff2d4')
  label('P O L I C E   B O X',256,374+dy,32,dy?'#0a0e19':'#fce4bc')
 }
 shade(512,256,256,160,['#222d40','#9fb1bf','#f2ddbe','#5e6369','#232a39','#9da1a5','#494e5e','#252e39','#b6c4cd'],true)
 shade(512,256,256,160,['#17263e88','#8aa6bb30','#ffcb896a','#070c18ac'])
 for(let i=0;i<310;i++)fill(512+rand()*178,256+rand()*159,74,.75,'#dae8ff35')
 yield
 // A small illustrated street guide and a bulletin case. Neutral artwork,
 // no logos, phone numbers, photographs or personal information.
 fill(0,416,256,352,'#ded7c3')
 fill(0,416,256,48,'#183e56')
 label('周辺案内',128,439,27,'#f7ecd2')
 g.save();g.beginPath();g.rect(7,472,242,254);g.clip()
 g.translate(124,594);g.rotate(-.46)
 for(let x=-5;x<=5;x++)for(let y=-4;y<=4;y++){
  fill(x*39+4,y*53+3,34,48,['#acb4ad','#c9b69b','#e3bb93','#a4bace'][Math.floor(rand()*4)])
  for(let i=1;i<4;i++)fill(x*39+4,y*53+i*11,34,1,'#ffffff82')
 }
 for(let i=0;i<2;i++){fill(-9,-200,18,400,'#fff8dc');g.rotate(PI/2)}
 g.restore()
 g.beginPath();g.arc(111,613,10,0,PI*2);g.fillStyle='#d4452a';g.fill()
 label('AREA  GUIDE',128,745,17,'#284251')
 fill(256,416,256,352,'#1e2c36')
 label('お知らせ',384,442,24,'#fff0d7')
 for(let k=0;k<4;k++){
  const x=269+119*(k%2),y=464+147*(k>>1),ink=['#c65640','#277590','#4a608c','#518980'][k]
  fill(x,y,110,136,k===1?'#f9cc87':'#e2ddcf');fill(x+4,y+4,102,22,ink)
  label(['防犯','交通安全','ご案内','落とし物'][k],x+55,y+14,14,'#fff3dc')
  for(let i=0;i<8;i++)fill(x+10,y+37+i*11,52+rand()*36,4,'#546777a3')
  fill(x+47,y+1,14,7,'#eab269')
 }
 shade(512,416,256,352,['#595651','#ffecc7','#d2c6ae','#948d7c','#635d55'])
 for(let x=530;x<767;x+=66)fill(x,416,1,352,'#1f253727')
 fill(640,416,128,128,'#dcd1ba')
 g.save();g.translate(704,480)
 for(const r of [60,53]){
  g.beginPath();g.arc(0,0,r,0,2*PI);g.fillStyle=r===60?'#283e53':'#fff8df';g.fill()
 }
 for(let i=0;i<12;i++){
  fill(-2,-49,4,i%3?6:12,'#283746');g.rotate(PI/6)
 }
 g.rotate(.58);fill(-2,-45,4,49,'#111d2e')
 g.rotate(-2.12);fill(-3,-32,6,34,'#182635');g.restore()
 fill(640,544,128,224,'#f2ebd9')
 fill(640,544,128,63,'#54748e')
 label('当番表',704,574,25,'#fff9ea')
 for(let j=0;j<9;j++)for(let k=0;k<4;k++){
  fill(649+k*29,620+j*15,20,7,k===0?'#bd6758':rand()<.3?'#cfcebd':'#8893a2')
 }
}

export function pcKoban(api){
 const x=5997.52,z=-1275.64
 const {quad,texture,glow}=api.local(x,api.ground(x,z),z,.652,-.758)
 texture(atlas,768,768,slicedPaint(art))
 const ink=0x151d2a,edge=0x8995a1,amber=0xffe4af,red=0x87313c
 const paint=(a,b,c,d,col,t)=>quad(a,b,c,d,col,Array.isArray(t)?atlas:t,Array.isArray(t)?t:undefined)
 const flat=(a,b,y,v,V,c)=>quad([a,y,v],[b,y,v],[b,y,V],[a,y,V],c)
 const rect=(a,b,y,Y,v,c,t)=>paint([a,y,v],[b,y,v],[b,Y,v],[a,Y,v],c,t)
 const side=(u,v,V,y,Y,c,t)=>paint([u,y,v],[u,y,V],[u,Y,V],[u,Y,v],c,t)
 function box(a,b,v,V,y,Y,c,top=c,end=c){
  rect(a,b,y,Y,v,c);rect(a,b,y,Y,V,c)
  side(a,v,V,y,Y,end);side(b,v,V,y,Y,end)
  flat(a,b,Y,v,V,top);flat(a,b,y,v,V,ink)
 }
 // Continuous mirror band. The sealed box behind the outer glass makes
 // the reflections visible in both the driving view and the CPU fallback.
 const r=.90,back=2.32,n=16
 const rear=(s,y,d)=>[-s*(r+d),y,-back-d]
 const flank=k=>(s,y,d)=>[k*(r+d),y,s<0?-back-d:1.27]
 const arc=(s,y,d)=>[sin(s*PI/2)*(r+d),y,1.27+cos(s*PI/2)*(r+d)]
 function face(p,a,b){
  return (y,Y,d,c,t,D=d)=>paint(p(a,y,d),p(b,y,d),p(b,Y,D),p(a,Y,D),c,t)
 }
 function strip(p,a,b,curve=false){
  const f=face(p,a,b)
  f(-.12,.23,0,ink)
  f(.23,.30,.01,edge,trim)
  f(.30,.38,0,0x374353)
  f(2.53,2.62,0,0x2a3541,trim)
  f(2.62,2.62,0,0xa3a093,null,.07)
  f(2.62,2.69,.07,ink)
  f(2.69,2.72,.071,amber)
  f(2.72,3.32,.049,0x9c9eab,steel)
  if(curve){
   const u=256+326*a,U=256+326*b
   if(u>=0&&U<=512)f(2.74,3.30,.057,white,uv(u,256,U-u,160))
  }
  f(3.32,3.37,.064,edge)
  f(3.37,3.40,.064,ink,null,.018)
  f(3.40,4.22,.018,white,curve?uv(384+376*a,0,376*(b-a),256):steel)
  f(3.40,4.22,.031,white,glass)
  f(4.22,4.27,.042,0xa2afbb)
  f(4.27,4.31,.042,ink,null,.01)
  quad(p(a,4.31,.01),p(b,4.31,.01),[0,4.31,.6],[0,4.31,.6],0x273140)
 }
 // The approach looks directly at the back, immediately beyond the stairs.
 strip(rear,-1,1)
 rect(.89,-.89,2.745,3.292,-2.378,white,name)
 rect(.89,-.89,.38,.96,-2.32,0xc1c5cf,steel)
 rect(.89,-.89,.38,.96,-2.33,white,glass)
 rect(.89,-.89,.96,2.53,-2.278,white,glass)
 rect(.89,-.89,2.32,2.53,-2.32,0x637384,steel)
 for(const u of [-.87,.15,.87]){
  box(u-.039,u+.039,-2.353,-2.21,.32,2.61,ink,edge,0x526070)
  rect(u+.028,u-.028,.35,2.59,-2.357,white,trim)
  rect(u+.012,u-.012,3.4,4.22,-2.361,0x2c3542)
 }
 for(const y of [.93,1.89,2.30])box(-.90,.90,-2.354,-2.24,y,y+.046,edge,0xd4c2a3,ink)
 rect(.81,.212,1.01,1.83,-2.299,0xd7dce2,map)
 for(let j=0;j<7;j++)rect(.83,-.83,2.02+j*.04,2.04+j*.04,-2.246,0xaeaa95)
 // A three-bay return on each long face, with inset metalwork, ventilation,
 // the notice case, a low wall and a continuous ribbon of clear windows.
 for(const k of [-1,1]){
  strip(flank(k),-1,1)
  const draw=(a,b,y,Y,d,c,t)=>side(k*d,k<0?a:b,k<0?b:a,y,Y,c,t)
  const posts=[-2.32,-1.07,.10,1.27]
  for(let j=0;j<3;j++){
   const a=posts[j],b=posts[j+1]
   draw(a,b,.38,.93,.90,0xb7c1d1,steel)
   draw(a,b,.38,.93,.91,white,glass)
   draw(a,b,.93,2.53,.86,white,glass)
   draw(a,b,2.31,2.53,.90,0x8b9da7,steel)
   draw(a,b,.93,1.01,.912,edge)
   draw(a,b,2.27,2.32,.912,edge)
   if(j===0){
    draw(a,b,.46,.68,.913,ink)
    for(let i=0;i<5;i++)draw(a+.07,b-.07,.49+i*.036,.502+i*.036,.919,0x738495)
    draw(a+.19,b-.18,1.02,2.19,.876,ink)
    draw(a+.24,b-.23,1.07,2.14,.884,white,notice)
   }
  }
  for(const v of posts){
   const a=Math.max(v-.043,-2.32),b=Math.min(v+.043,1.27)
   box(k*.81,k*.925,a,b,.29,2.61,ink,edge,ink)
   draw(a+.006,b-.006,.35,2.59,.931,white,trim)
   draw(a,b,3.39,4.22,.936,ink)
   draw(a,a+.012,3.39,4.22,.94,edge)
  }
  draw(-2.34,1.27,2.75,3.28,.958,white,glass)
 }
 // Curved entrance, two red-edged leaves with a pair of stand-off pulls.
 for(let j=0;j<n;j++){
  const a=j*2/n-1,b=a+2/n,f=face(arc,a,b)
  strip(arc,a,b,true)
  f(.38,2.53,-.021,white,glass)
  f(.38,.46,.004,ink)
  f(2.42,2.53,.004,ink)
  f(1.06,1.078,-.008,0xd8cfc3)
  if(j%2===0){
   face(arc,a,a+.023)(3.4,4.22,.036,ink)
   face(arc,a,a+.008)(3.4,4.22,.038,edge)
   face(arc,a,a+.021)(.38,2.53,.005,ink)
  }
  for(const [h,tone] of [[.17,0x4d4850],[2.54,0xbfb5a4]]){
   quad(arc(a,h,0),arc(b,h,0),[0,h,1.27],[0,h,1.27],tone)
  }
 }
 for(const k of [-1,1]){
  const t=k*.37
  face(arc,t-.02,t+.02)(.39,2.53,.008,red)
  face(arc,t-.013,t-.007)(.40,2.49,.013,0xd0755c)
  box(k*.055,k*.077,2.174,2.221,.95,1.31,0xd7be94,amber,0x907456)
  for(const y of [.96,1.28])box(k*.055,k*.077,2.124,2.194,y,y+.02,ink)
  const from=k<0?-.75:.48
  for(let i=0;i<3;i++){
   const u=from+i*.09
   face(arc,u,u+.09)(1.27,1.85,-.041,white,uv((k<0?0:256)+i*84,416,88,352))
  }
 }
 // The lamp projects forward of the fascia, with a darker metal hood.
 box(-.095,.095,2.207,2.307,3.16,3.83,ink,edge)
 rect(-.066,.066,3.22,3.79,2.315,0xf83327)
 rect(-.032,.032,3.24,3.77,2.318,0xff9a71)
 glow(0,3.52,2.33,0xff3529,1.42)
 // Fit-out. Surfaces are separate, so the view between desk, shelves
 // and rear partition changes naturally as the car passes the windows.
 flat(-.90,.90,.17,-2.32,1.27,0x504952)
 flat(-.90,.90,2.54,-2.32,1.27,0xb8ac98)
 for(const v of [-1.80,-.24,.75]){
  flat(-.52,.52,2.518,v,v+.21,0x736c66)
  flat(-.47,.47,2.507,v+.025,v+.185,0xfff6cd)
  rect(-.47,.47,2.50,2.52,v+.02,0xfffadf)
 }
 rect(-.825,.825,.22,2.54,-.66,white,wall)
 rect(.825,-.825,.22,2.54,-.67,white,wall)
 side(.805,1.22,-.64,.24,2.54,0xfff5dd,wall)
 side(.805,-.70,-2.23,.24,2.54,0xfbeed6,wall)
 rect(-.45,-.01,1.27,1.91,-.655,white,map)
 rect(.07,-.26,1.88,2.21,-.68,white,clock)
 rect(.12,-.16,1.28,1.77,-.68,white,calendar)
 side(.798,-.19,-.51,1.86,2.18,white,clock)
 side(.798,.92,.23,1.14,2.10,white,map)
 box(-.792,-.04,-2.12,-1.07,.93,.995,0x90684a,0xe1c28d)
 box(-.66,-.565,-1.68,-1.56,.99,1.25,ink)
 box(-.74,-.28,-1.57,-1.53,1.13,1.41,ink,edge)
 rect(-.305,-.716,1.15,1.39,-1.578,0x89bed6)
 for(let i=0;i<5;i++){
  const y=1.21+i*.033
  rect(-.36,-.67+i*.028,y,y+.011,-1.582,0xe6fafa)
 }
 box(-.245,-.144,-1.95,-1.84,.993,1.13,0x355e70,0xbbe6ec)
 box(-.27,.28,-1.47,-1.32,.55,1.03,0x273752,0x50667c)
 box(-.74,.66,.45,.87,.20,.99,0x5d6061,0xb49675,0x8e7965)
 box(-.78,.71,.41,.92,.99,1.06,0xaf7a4b,0xf2cd97,0xe4b67c)
 box(.16,.72,-.57,-.27,.24,1.48,0x8b8378,0xd9c6a2,0xb2ab99)
 for(let i=0;i<5;i++){
  const y=.49+i*.207
  rect(.16,.72,y,y+.01,-.262,0x514a4b)
  rect(.38,.5,y-.052,y-.029,-.257,0xeed9b7)
 }
 for(let i=0;i<7;i++){
  const u=.192+.069*i,h=1.78+.052*(i%3)
  box(u,u+.064,-.523,-.317,1.48,h,[0x42647a,0x944436,0x596875,0x975b42][i%4],0xe7d1ad)
  rect(u+.009,u+.052,h-.13,h-.036,-.313,0xe8d5b1)
 }
 for(let i=0;i<3;i++){
  const y=1.065+.022*i
  box(.29+i*.018,.62+i*.018,.52,.79,y,y+.02,0xa69e92,0xffedcd)
 }
}
