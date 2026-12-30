import {northShops,northCorners} from './akiba-north.js'
import {kandaApproach} from './kanda-approach.js'
import {junkMarket,arcadeGap} from './junk-street.js'
import {daruma,corner as shopCorner,angle as shopAngle} from './daruma.js'
import {reverseWall,shopWall} from './shop-wall.js'
import {lightbox} from './akiba-sign.js'
import {alba} from "./alba.js"
import {yodobashi} from './akiba-yodo.js'
import {rareShop} from './rare-shop.js'
import {kebabStreet,crossfield} from './akiba-alley.js'
import {diner} from './akiba-customer.js'
import {sobuCrossing,onari} from './onari.js'
import {electricTown} from './akiba-fronts.js'
// 2019 streetscape. Local axes are shopfront right, up, out toward the street.
import {blocks} from './akiba-blocks.js'
export function akiba({quad,glow,local,ground,texture,plantTree},addPoly){
 const {sin,cos,PI,hypot}=Math, ink=0x15192b,steel=0x51596b,gold=0xffda87,red=0xd82132
 let seed=2019
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const signs=new Map(),areas=[]
 function frame(x,z,angle=0,y=ground(x,z)){
  const o=local(x,y,z,sin(angle),cos(angle)),q=o.quad
  function box(u,b,v,w,h,d,c,leaf=0){
   const r=w/2,s=d/2,a=[u-r,b,v-s],B=[u+r,b,v-s],C=[u+r,b,v+s],D=[u-r,b,v+s],lift=p=>[p[0],b+h,p[2]]
   const put=(a,b,c,d,col)=>q(a,b,c,d,col,null,undefined,leaf)
   put(D,C,lift(C),lift(D),c);put(B,a,lift(a),lift(B),c)
   const side=(c>>1)&0x7f7f7f
   put(a,D,lift(D),lift(a),side);put(C,B,lift(B),lift(C),side)
   put(lift(a),lift(D),lift(C),lift(B),c);put(a,B,C,D,side)
  }
  function sign(u,b,v,w,h,text,bg,fg='#fff6db'){
   const large=w*h>19,ratio=w/h,key=[text,bg,fg,ratio.toFixed(3),large].join(':')
   if(!signs.has(key)){
    const id='ak19_'+signs.size;signs.set(key,id)
    lightbox(texture,id,text,bg,fg,ratio,large)
   }
   box(u,b,v-.14,w,h,.24,steel)
   q([u-w/2,b+h,v],[u+w/2,b+h,v],[u+w/2,b,v],[u-w/2,b,v],0xffffff,signs.get(key),[[.001,.001],[.999,.001],[.999,.999],[.001,.999]])
  }
  function reserve(w,d,h){
   const corners=[[-w/2,0],[w/2,0],[w/2,-d],[-w/2,-d]].map(([a,b])=>{let [X,,Z]=o.point([a,0,b]);return [X,Z]})
   addPoly(corners,y+h);areas.push((X,Z)=>Math.abs((X-x)*cos(angle)-(Z-z)*sin(angle))<w/2+1.1&&(X-x)*sin(angle)+(Z-z)*cos(angle)<1&&(X-x)*sin(angle)+(Z-z)*cos(angle)>-d-1)
  }
  return {...o,box,sign,reserve}
 }
 const dress=junkMarket(texture)
 function shop(x,z,a,w,h,d,label,bg,face=0x575b70,style=0,trade=null){
  const o=frame(x,z,a),{box:B,sign:S,glow:G}=o
  o.reserve(w,d,h);B(0,-.65,-d/2-.35,w,h+.65,d-.7,face)
  const n=Math.max(3,Math.round(w/3.2)),p=w/n
  if(trade===null)for(let i=0;i<n;i++){
   const u=-w/2+(i+.5)*p
   B(u,.08,-.48,p-.17,3.36,.18,i===1?0x473d3e:i%2?0xf7b373:0xffdea4)
   B(u-p*.5,0,-.2,.2,h,.56,face)
   B(u,.18,-.09,p-.29,.69,.4,ink)
   for(let j=0;j<4;j++)B(u,1+j*.42,-.27,p*.84,.19,.14,[0xd56637,0x4c708c,0xffeed6,0xd7b673][(i+j)%4])
   B(u,3.31,.1,p-.15,.08,.61,0xfff9cd)
  }
  for(let b=5;b<h-2.6;b+=3.6){
   B(0,b-.18,-.21,w,.35,.83,face)
   for(let i=0;i<n;i++){
    const u=-w/2+(i+.5)*p
    B(u,b+.14,-.56,p-.2,2.82,.15,rand()<.42?(style===1?0xffb050:0xc0cbe8):0x1c3049)
    B(u,b+.16,-.4,.07,2.76,.15,steel)
   }
   if(style===2&&b>6){
    B(0,b,.26,w-.2,.15,.17,0xffc4ae)
    if(b>11&&b<13)S(0,b+.18,.4,w*.66,1.46,'GAME','#241e41','#fff0af')
   }
   if(style===1)B(0,b,.08,w,.16,.4,0xffecaa)
  }
  if(trade!==null){dress(o,w,trade,Number(z< -4550));G(0,3,.72,gold,2.6);return o}
  B(0,3.35,.45,w,.23,1.65,face);S(0,3.58,.52,w,1.54,label,bg)
  B(0,5.12,.44,w,.085,.4,steel)
  B(0,3.51,.55,w-.16,.05,.12,0xffe5bb)
  if(style!==3)S(0,h-4,.35,w,Math.min(w*.42,label==='宵火鉄板亭'?3.76:6),label,bg)
  if(w>10&&style===0){
   const height=Math.min(h-11,14),x=-w*.39
   for(const y of [6.35,5.48+height])B(x,y,.33,1.48,.16,.77,ink)
   S(x,6,.92,2.1,height,label,bg)
  }
  G(0,3.4,.96,style===2?0xec65b6:gold,3.5)
  return o
 }
 const R='#843590',B='#125476',A=PI/2-.091
 const meat=shop(6563,-4104,-PI/2-.305,30,39,23,'宵火鉄板亭','#9c4724',0x543133,1)
 meat.sign(0,39,0,15,4,'宵 火','#392128','#ffd284')
 // A steaming iron griddle outlined in warm lights.
 meat.box(0,43.45,0,9.4,.35,.26,0xffc26d)
 meat.box(0,42.98,0,7.6,.22,.24,0xe6743a)
 for(const x of [-2.4,0,2.4]){
  const steam=[[.37,44],[-.32,45.18],[.32,46.45],[-.16,47.7]]
  for(let i=1;i<steam.length;i++){
   const [u,v]=steam[i-1],[U,V]=steam[i]
   meat.quad([x+u,v,0],[x+u+.34,v,0],[x+U+.34,V,0],[x+U,V,0],0xffe8af)
  }
 }
 shop(6601,-4238,-A-.18,22,34,21,'PIXEL TIDE',R,0x4c2868,2)
 const corner=frame(6609,-4225,.04)
 for(let i of [7,21,29,32])corner.box(0,i,-.24,20,.23,.38,0xffe3ba)
 corner.sign(0,10,0,20,10,'PIXEL TIDE',R);corner.sign(0,3.6,.2,20,3,'秋葉原  南館',B)
 shop(6557,-4261,A,21,31,14,'晴波家電',B,0x395177)
 const wave=shop(6564,-4292,A,27,30,26,'波音電機',R,0x7a798f,3)
 wave.sign(0,28,.77,26.85,4.9,'波音電機',R)
 wave.sign(0,13,.87,19.6,9.7,'電気街通信','#101932')
 wave.sign(0,6,.63,18,4.6,'NAMIOTO   AKIHABARA',B,'#ffeb61')
 const arcade=shop(6606,-4347.5,-A,16,38,14,'ネオン航路','#ae334c',0x572c54,3)
 arcade.sign(0,35,.48,16,4,'NEON PORT','#cf4f31')
 for(let i=0;i<8;i++){
  const y=5.48+3.61*i
  if(i===0||i===4)arcade.sign(0,y,.54,15.58,1.24,i?'カラオケ　ネオン航路':'GAME','#85324b')
  else arcade.box(0,y,.39,15.58,.16,.28,0xffb7b3)
 }
 const south=frame(6612.9,-4338.92,.09)
 south.sign(0,5,.36,13.7,3,'GAME','#85324b')
 south.sign(0,9,.36,6.5,26,'ネオン航路','#85324b')
 shop(6569,-4348,A,21,28,24,'PIXEL TIDE',R,0x692b62,2)
 shop(6572,-4370,A,19,26,19,'月面電脳館',B)
 electricTown(frame,texture,raincoat)
 alba(frame,texture)
 shop(6613,-4417,-A,27,28,10.6,'夕凪通信','#006863')
 shop(6620,-4469,-A,29,34,38,'焦点カメラ','#ad4d29')
 shop(6621,-4507,-A,17,31,19,'STAR DIAL','#67296b',0x888794,2)
 shop(6625,-4544,-A,16,31,19,'まんが風鈴','#c94e42')
 rareShop(frame(6591,-4611,A),texture)
 // Preserve the seeded window pattern of the following buildings.
 for(let i=0;i<9;i++)rand()
 shop(6592,-4623,A,11,17,11,'レトロゲーム','#a57308')
 shop(6590,-4598,A,13,21,14,'リユース彗星','#4c386b')
 daruma(frame,texture)
 // The building outline is loaded below. Add only the projecting shop furniture.
 const shopPoint=frame(...shopCorner,shopAngle).point
 for(const [a,b,z] of [[-4.56,-1.42,.94],[-1.42,2.66,.98],[1.71,2.43,1.69],[2.85,3.59,1.32]]){
  addPoly([[a,.01],[b,.01],[b,z],[a,z]].map(([u,v])=>{const [x,,z]=shopPoint([u,0,v]);return [x,z]}),7)
 }
 // Keep window lights and street props seeded as in v310.
 for(let i=0;i<16;i++)rand()
 arcadeGap(frame,texture,addPoly,ground)
 shop(6501.8,-4477,A,10.2,13,9,null,R,steel,3,0);shop(6512,-4496,-A,11,17,10,null,B,steel,3,1)
 shop(6621,-4272,PI,10,19,15,'ホビー・模型',B)
 shop(6630,-4272,PI,8,22,15,'玉音遊技場',R).sign(2.7,5.36,.88,2.12,12.42,'玉音遊技場','#ffecde','#833258')
 shop(6676,-4271,PI,19,25,14,'PIXEL TIDE',R,0x592557,2)
 shop(6620.5,-4290,0,8.64,23,14,'薬舗みずあさぎ','#14615c',0x43635e,3)
 // Keep the south frontage fixed. The rear at z=-4326.5 leaves 1.3 m
 // beyond the 8 m turning road at the end of the eastbound lane.
 shop(6619,-4323,0,33,7,3.5,'星屑無線街','#a34825',steel,3)
 yodobashi(frame,texture,ground)
 crossfield(frame)
 for(let i=0;i<6;i++){
  const z=-4691+24*i,x=6519-(z+4691)*.065
  shop(x-5.8,z,A+.15,12,14+i%3*3,12,null,B,steel,3,[2,3,0,2,1,3][i])
  for(let j=0;j<40;j++)rand() // preserve the following neighbourhood's seed
 }
 // Standalone station viaducts and the Sobu crossing.
 sobuCrossing(frame,ground)
 const cross=frame(6774,-4290,PI/2+.076,4)
 for(let j=-11;j<=10;j++)cross.box(j*21,5.3,0,21,2.3,49,0x494959)
 for(let j=-8;j<8;j++)if(![-6,-5,4].includes(j))cross.box(j*21,-.45,0,2,6,37,steel)
 const bridge=frame(6556,-4167,-.315,3.85)
 for(let k of [-1,1]){
  bridge.box(k*14,-1,0,3,1.21,66,steel)
  bridge.box(k*15.2,1.06,0,.3,.23,66,0xb8a78b)
  for(let j=-32;j<33;j+=2)bridge.box(k*15.2,.15,j,.25,.91,.24,0x756959)
  for(let j of [-30,30]){bridge.box(k*15,0,j,1.4,2.1,1.4,0x686676);bridge.box(k*15,2.1,j,.92,.85,.92,gold);bridge.glow(k*15,2.5,j,gold,3)}
 }
 const brick=frame(6486,-4159,PI-.42)
 for(let j=-4;j<6;j++){
  const u=j*9
  brick.box(u,-.6,-4,9,7,7.9,0x743c34);brick.box(u,0,0,7,3.3,.3,0x392d33)
  for(let i=0;i<12;i++){let p=(t,r)=>[u+r*cos(t*PI/12),3.2+r*.75*sin(t*PI/12),.21]
   brick.quad(p(i,3.5),p(i+1,3.5),p(i+1,3.9),p(i,3.9),0xb67050)}
  brick.box(u,2,.2,5,.21,.17,gold)
 }
 const stall=frame(6619.8,-4358.7,A)
 kebabStreet(stall,frame,texture,rand)
 // Static queue and a seated customer under the canopy.
 function raincoat(o,u,v,c,detailed=false){
  const B=o.box
  if(detailed===true){
   const band=(x,z,y,h,r,t,color,X=x,Z=z)=>{
    const P=(i,x,y,z,r)=>[x+r*cos(i*PI/5),y,z+.82*r*sin(i*PI/5)]
    for(let i=0;i<10;i++)o.quad(P(i,x,y,z,r),P(i+1,x,y,z,r),P(i+1,X,h,Z,t),P(i,X,h,Z,t),i%3?color:((color>>1)&0x7f7f7f))
   }
   for(let j of [-1,1]){
    const x=u+j*.107
    B(x,.05,v-.04,.147,.1,.26,0x211e25)
    band(x,v,.13,.85,.076,.104,0x292535)
    band(u+j*.248,v-.1,.87,1.35,.072,.099,c,u+j*.181,v)
   }
   band(u,v,.65,1.33,.29,.234,c)
   band(u,v,1.33,1.46,.234,.102,c)
   band(u,v,1.42,1.65,.095,.133,0xcc987d)
   band(u,v+.014,1.49,1.69,.127,.143,ink)
   band(u,v+.014,1.69,1.78,.143,.023,ink)
   // Coat hood, storm flap, double seams, soles and satchel strap.
   band(u,v+.073,1.228,1.365,.164,.216,c)
   band(u,v+.073,1.365,1.453,.216,.129,c)
   const dark=(c>>1)&0x7f7f7f
   for(let side of [-1,1]){
    B(u+.107*side,.041,v-.04,.154,.029,.277,0x54505a)
    B(u+.246*side,.848,v-.101,.146,.039,.162,dark)
    band(u+.245*side,v-.117,.793,.856,.053,.061,0xc58968)
    band(u+.114*side,v,.152,.188,.083,.082,0x1b1926)
   }
   const strap=(a,h,b,H,w,z,col)=>o.quad([u+a,h,v+z],[u+a+w,h,v+z],[u+b+w,H,v+z],[u+b,H,v+z],col)
   strap(-.19,.745,.156,1.329,.04,.243,0x252334)
   B(u-.125,.789,v+.205,.276,.183,.094,0x302939)
   B(u-.125,.909,v+.261,.264,.015,.014,0xab916d)
   B(u-.194,.873,v+.269,.016,.044,.01,0xccbda5)
   // Eight alternating convex panels and narrow radial ribs.
   const X=u+.205,Z=v-.18
   B(X,.94,Z,.017,1.241,.017,0xa7a6ac)
   B(X,.911,Z,.042,.156,.037,ink)
   const tip=(i,h,r)=>[X+r*cos(i*PI/8),h,Z+r*sin(i*PI/8)]
   for(let i=0;i<16;i++){
    const e=j=>tip(j,1.83+(j%2)*.054,.643-.047*(j%2))
    const m=j=>tip(j,2.062+.02*(j%2),.402)
    const t=j=>tip(j,2.181,.017)
    const col=i%2?c:((c&0xfefefe)>>1)+((c&0xfcfcfc)>>2)
    o.quad(e(i),e(i+1),m(i+1),m(i),col)
    o.quad(m(i),m(i+1),t(i+1),t(i),col)
    if(!(i%2)){
     B(e(i)[0],1.817,e(i)[2],.019,.036,.019,0xb8bbc0)
     const inner=tip(i,1.982,.292)
     o.quad(e(i),m(i),m(i+.048),e(i+.048),0xa4abb5)
     o.quad([X,1.917,Z],inner,[inner[0],inner[1]-.012,inner[2]],[X,1.905,Z],steel)
    }
   }
   B(X,2.172,Z,.042,.064,.042,ink)
   return
  }
  for(let j of [-1,1])B(u+j*.11,0,v,.17,.77,.23,ink)
  B(u,.66,v,.49,.8,.36,c);B(u,1.48,v,.25,.29,.25,0xcb967b);B(u,1.66,v,.27,.16,.28,ink)
  B(u+.33,1.15,v,.026,.85,.026,steel)
  for(let k=0;k<10;k++){
   const p=(i,r,h)=>[u+.19+r*cos(i*PI/5),h,v+r*sin(i*PI/5)]
   o.quad(p(k,.69,1.86),p(k+1,.69,1.86),p(k+1,.06,2.17),p(k,.06,2.17),k%2?c:((c>>1)&0x7f7f7f))
  }
 }
 for(let i=0;i<5;i++)raincoat(stall,.39+i*1.33,1.25+i*.172,[0x456c98,0xaa364a,0x796759,0x484274,0x426856][i],true)
 const [cx,,cz]=stall.point([-1.66,0,1.63])
 diner(frame(cx,cz,A-.31,ground(cx,cz)+.055),texture)
 for(const [x,z,a] of [[6669,-4286,0],[6570,-4292,A],[6866,-4354,-A],[6615,-4525,-A],[6603,-4817,0]]){
  const f=frame(x,z,a)
  for(let i=-3;i<=3;i++)raincoat(f,i*1.57,rand(),[0x354267,0x385768,0x9a4056,0x7b6a66][i+3&3])
 }
 // Approach to Kanda Myojin, no vehicle entry beyond the torii.
 kandaApproach({frame,ground,texture,plantTree})
 const hall=frame(6246,-4658,-.54)
 hall.reserve(20,12,17)
 for(let j=-3;j<=3;j++)if(j)hall.box(j*2.7,0,0,.82,10,.82,red)
 for(let k of [5,12]){
  hall.box(0,k,0,20,.85,10,red)
  for(let i=0;i<8;i++)hall.box(0,k+1+i*.39,0,24-i*1.35,.4,14-i*1.42,i?0x334447:0x788677)
  for(let j=-4;j<=4;j++){hall.box(j*2,k-.92,.58,.61,.92,.74,gold);hall.glow(j*2,k-.5,1,gold,2)}
 }
 // Remaining blocks follow the street outlines. Unrecorded heights are illustrative.
 const north=northShops(frame,texture)
 for(const [h,outline] of blocks){
  let p=outline
  const x=p.reduce((v,a)=>v+a[0],0)/p.length,z=p.reduce((v,a)=>v+a[1],0)/p.length
  if((z< -4349&&z> -4374&&x<6627&&x>6611)||areas.some(f=>f(x,z)||p.some(a=>f(...a)))||x>6178&&x<6257&&z< -4593&&z> -4665)continue
  // The unlabelled footprints below this viaduct are occupied lower floors.
  const nominal=h||11+Math.floor(rand()*7)*3.3
  const offset=(x-onari.x)*sin(onari.yaw)+(z-onari.z)*cos(onari.yaw)
  const below=Math.abs(offset)<4.2&&Math.abs(x-onari.x)<205
  const H=below?Math.min(nominal,10.15):nominal
  if(below&&Math.abs(x-onari.x)<50){
   const k=Math.sign(x-onari.x)
   p=outline.map(([a,b])=>{
    const u=(a-onari.x)*cos(onari.yaw)-(b-onari.z)*sin(onari.yaw)
    const inset=k*Math.max(0,21.2-k*u)
    return [a+inset*cos(onari.yaw),b-inset*sin(onari.yaw)]
   })
  }
  const top=ground(x,z)+H,tex='street'+Math.floor(rand()*8)
  // Keep a walking strip next to the widened one-way street.
  if(Math.abs(x-6610)<72&&z< -4300&&z> -4465){
   p=p.map(([a,b])=>{
    const approach=-4331.8+(a-6625.2)*.086
    if(a>=6581&&a<=6625.2&&Math.abs(b-approach)<4.35)
     b=approach+(z<approach?-4.35:4.35)
    const centre=6625.2+(-4331.8-b)*.079
    // Ease the inner corners away from the rear wheel path.
    const corner=Math.max(0,1.5-.45*Math.min(Math.abs(b+4337),Math.abs(b+4433)))
    const setback=5.6+corner
    if(b> -4331.8||b< -4439.3||Math.abs(a-centre)>setback)return [a,b]
    return [centre+(x<centre?-setback:setback),b]
   })
  }
  if(x>6550&&x<6680&&z< -4600&&z> -4770)p=northCorners(p)
  addPoly(p,top)
  const reverse=reverseWall(p)
  for(let i=0;i<p.length;i++){
   const [u,v]=p[i],[U,V]=p[(i+1)%p.length]
   const a=[u,ground(u,v)-.72,v],b=[U,ground(U,V)-.72,V]
   // Follow the surveyed street edges without replacing their polygons or upper floors.
   const trade=u===6510.8&&v===-4477.4?2:u===6503.9&&v===-4507.6?3:null
   if(trade!==null){
    const left=reverse?b:a,right=reverse?a:b,dx=right[0]-left[0],dz=right[2]-left[2]
    const yaw=Math.atan2(-dz,dx),o=frame((u+U)/2,(v+V)/2,yaw)
    dress(o,hypot(dx,dz)-.12,trade,1)
   }
   if(!north(reverse?b:a,reverse?a:b,top))shopWall(quad,reverse?b:a,reverse?a:b,top,H,i%2?0xd4d7ef:0xa9b4c4,tex)
   quad([u,top,v],[U,top,V],[x,top,z],[x,top,z],0x30364a)
  }
 }
}
