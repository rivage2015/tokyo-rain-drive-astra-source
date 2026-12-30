// Kanda approach. Reference only: 2019-03-14 entrance and plaque photos
// https://ameblo.jp/08780873/entry-12451678115.html ; Chiyoda landscape asset 38.
// Dimensions beyond the existing road survey are estimates. Original geometry and art.
const copper=0x66968b, edge=0x355952, cap=0x22383c, stone=0x98948c,
      ash=0x575865, gold=0xf2be68, timber=0x412b28, tile=0x2b3240
const {sin,cos,PI}=Math
function shopArt(texture){
 texture('myojinLane',512,512,(g,w,h)=>{
  const rect=(x,y,a,b,c)=>{g.fillStyle=c;g.fillRect(x,y,a,b)}
  // Two hand-drawn shop bays and one upper lattice panel share the atlas.
  for(let i=0;i<3;i++){
   const y=160*i
   rect(0,y,512,160,'#392325')
   for(let j=0;j<6;j++){
    const x=5+84*j, light=g.createLinearGradient(x,y,x+14,y+157)
    light.addColorStop(0,'#5c3f35');light.addColorStop(.45,i===2?'#825a3c':i?'#efbc74':'#ffde98')
    light.addColorStop(1,'#352b2e')
    rect(x,y+6,80,132,light)
    for(let n=0;n<3;n++)rect(x+4,y+15+n*41,72,2,'#663f31')
    for(let n=0;n<5;n++)rect(x+4+n*15,y+5,2,134,'#412731')
    if(i<2&&j!==2&&j!==3){
     for(let k=0;k<6;k++){
      rect(x+4+k*12,y+105-(k%3)*6,8,25+(k%3)*6,k%2?'#603c28':'#382032')
      rect(x+4+k*12,y+113,8,9,k%2?'#e1c88d':'#dfbe95')
     }
     rect(x,y+130,80,7,'#493328')
    }
   }
   if(i<2){
    for(let j=0;j<6;j++)rect(4+j*84,y+4,82,49+j%2*4,i?'#74262b':'#252d4b')
    g.fillStyle='#ffefd2';g.font='bold 36px "Noto Serif CJK JP",serif';g.textAlign='center'
    ;[...(i?'糀甘酒':'あま酒')].forEach((ch,j)=>g.fillText(ch,130+j*84,y+42,60))
   }
  }
  rect(0,480,512,32,'#b6ada1')
  g.fillStyle='#27262c';g.font='bold 30px "Noto Serif CJK JP",serif'
  ;[...'神田神社'].forEach((ch,j)=>g.fillText(ch,64+128*j,507,110))
 })
}
export function kandaApproach({frame,texture,ground,plantTree}){
 const o=frame(6204,-4598,-.54),B=o.box,Q=o.quad
 const height=(x,z)=>{const [u,y,v]=o.point([x,0,z]);return ground(u,v)-y}
 shopArt(texture)
 function sleeve(x,z,y,a,Y,b,color,n=8){
  const pt=(i,r,h)=>[x+cos(i*2*PI/n)*r,h,z+sin(i*2*PI/n)*r]
  for(let i=0;i<n;i++){
   const shade=.73+.27*cos(2*PI*i/n-.85)
   const col=((color>>16)*shade<<16)|(((color>>8)&255)*shade<<8)|((color&255)*shade|0)
   Q(pt(i,a,y),pt(i+1,a,y),pt(i+1,b,Y),pt(i,b,Y),col)
  }
 }
 // Keep the original camera target. Fit the feet between the two paved lanes.
 const mid=2.25
 for(let side of [-1,1]){
  const x=mid+side*5.78,b=height(x,0)
  B(x,b-.55,0,1.5,.77,1.5,ash);B(x,b+.22,0,1.65,.17,1.65,stone)
  sleeve(x,0,b+.39,.78,b+.59,.63,0xada59a,12)
  sleeve(x,0,b+.59,.63,b+1.48,.59,cap,12)
  sleeve(x,0,b+1.48,.61,b+1.61,.56,edge,12)
  sleeve(x,0,b+1.61,.56,9.84,.5,copper,16)
  B(x,9.56,0,1.32,.29,1.32,edge)
  B(x,9.85,0,1.52,.16,1.47,copper)
  B(x-side*.84,7.83,0,.6,.17,.79,cap)
 }
 B(mid,7.21,0,15.38,.62,.65,edge)
 B(mid,7.76,0,15.42,.08,.68,copper)
 // Curved kasagi, including the return and underside seen on approach.
 const rising=x=>Math.pow(Math.abs(x)/9,3)*.73
 for(const [span,y,h,r,col] of [[8.64,9.8,.42,.57,edge],[9,10.22,.48,.72,copper],[9.1,10.7,.12,.76,cap]]){
  const pt=(i,top,side)=>{let x=span*i/5;return [mid+x,y+rising(x)+h*top,side*r]}
  for(let i=-5;i<5;i++){
   for(const t of [-1,1])Q(pt(i,0,t),pt(i+1,0,t),pt(i+1,1,t),pt(i,1,t),col)
   for(const t of [0,1])Q(pt(i,t,-1),pt(i+1,t,-1),pt(i+1,t,1),pt(i,t,1),t?col:cap)
  }
  for(const i of [-5,5])Q(pt(i,0,-1),pt(i,0,1),pt(i,1,1),pt(i,1,-1),edge)
 }
 B(mid,7.42,.3,1.47,2.75,.6,0x8e7748)
 B(mid,7.44,.58,1.43,2.71,.061,gold)
 o.sign(mid,7.54,.87,1.25,2.51,'神田神社','#16171a','#f8d57e')
 // Approach lanterns follow the uphill street instead of a single level.
 function lamp(x,z,large){
  const y=height(x,z),r=large?.58:.36,b=y+(large?2.16:1.93),h=large?1.01:.74
  B(x,y-.92,z,r*2,1.12,r*2,ash)
  B(x,y+.2,z,r*2.25,.15,r*2.25,stone)
  B(x,y+.35,z,r*.93,b-y-.35,r*.93,large?stone:0x71352a)
  B(x,b-.19,z,r*2.56,.19,r*2.56,large?stone:0xa8482b)
  B(x,b,z,r*2,h,r*2,large?0xffdf9d:0xffcd7a)
  if(large){
   // Layered granite coping, a shaded lower sill and a brass grille.
   B(x,y+.35,z,1,.15,1,0xc1bbaa)
   B(x,y+.5,z,.8,.09,.8,0x74726e)
   B(x,b-.37,z,.92,.18,.92,0x968e81)
   B(x,b-.065,z,1.58,.085,1.58,0xb6af9c)
   B(x,b+.06,z,1.25,.095,1.25,cap)
   for(const f of [-1,1]){
    B(x+f*.23,b+.14,z,.04,h-.14,1.2,edge)
    B(x,b+.14,z+f*.23,1.2,h-.14,.04,edge)
   }
   B(x,b+h*.72,z,1.21,.045,1.21,edge)
   B(x,b+h-.135,z,1.32,.1,1.32,cap)
  }
  const p=(a,c,w,H)=>[x+a*w,H,z+c*w]
  for(const j of [-1,1]){
   for(const k of [-1,1])Q(p(j,k,r+.03,b),p(j*.77,k,r+.03,b),p(j*.77,k,r+.03,b+h),p(j,k,r+.03,b+h),cap)
   for(const k of [-1,1])Q(p(j,k,r+.03,b),p(j,k*.77,r+.03,b),p(j,k*.77,r+.03,b+h),p(j,k,r+.03,b+h),cap)
   Q(p(-1,j,1.55*r,b+h),p(1,j,1.55*r,b+h),p(1,j,.21*r,b+h+r),p(-1,j,.21*r,b+h+r),edge)
   Q(p(j,-1,1.55*r,b+h),p(j,1,1.55*r,b+h),p(j,1,.21*r,b+h+r),p(j,-1,.21*r,b+h+r),cap)
  }
  B(x,b+h-.04,z,r*3.1,.09,r*3.1,cap)
  B(x,b+h+r,z,.25,.19,.25,edge)
  if(large)sleeve(x,z,b+h+r+.19,.17,b+h+r+.44,.016,copper,8)
  o.glow(x,b+h*.5,z,0xffc16b,large?2.85:2.15)
 }
 lamp(-2.25,1.27,true);lamp(9.77,.31,true)
 for(const z of [-8,-16.4,-24.8,-33.2,-41.6,-50]){
  const center=3.7-.076*z
  lamp(center-5.04,z,false);lamp(center+5.04,z,false)
 }
 // Engraved stone stele at the right side of the approach.
 const base=height(8.02,2.6)
 B(8.02,base-.6,2.6,1.33,.89,1.28,ash)
 B(8.02,base+.29,2.6,1.12,.38,1.06,stone)
 B(8.02,base+.67,2.6,.82,3.35,.82,0xb6ada1)
 for(let j=0;j<4;j++){
  const y=base+3.77-j*.71,u=j*.25
  Q([7.7,y,3.03],[8.34,y,3.03],[8.34,y-.69,3.03],[7.7,y-.69,3.03],
    0xffffff,'myojinLane',[[u+.07,.94],[u+.18,.94],[u+.18,.998],[u+.07,.998]])
 }
 // Two-sided shop fronts: the corner shops open both to the main road
 // and to the sloping lane. Ground-floor curtains sit below deep tiled eaves.
 function shop(x,z,w,d,h,i){
  const [X,Y,Z]=o.point([x,height(x,z),z+d/2])
  const shell=frame(X,Z,-.54,Y)
  shell.reserve(w,d,h)
  shell.box(0,-1,-d/2,w,h+1,d,i%2?0x554039:0x725446)
  const y=height(x,z)
  function bay(cx,cz,side,L){
   const point=(p,a,b)=>side?[cx+side*b,y+a,cz-side*p]:[cx+p,y+a,cz+b]
   const l=L/2,r=l-.25
   function rect(a,b,A,H,v,c,k){
    const top=k*160/512+.004,btm=top+.304
    Q(point(a,H,v),point(A,H,v),point(A,b,v),point(a,b,v),c,k===undefined?null:'myojinLane',
      k===undefined?undefined:[[.003,top],[.997,top],[.997,btm],[.003,btm]])
   }
   rect(-r,.05,r,2.58,.035,0xffffff,i%2)
   if(z>-6){
    rect(-r,-.44,r,.24,.1,0x31262a)
    for(const j of [-1,1]){
     rect(j*r/3-.034,.2,j*r/3+.034,2.46,.113,0xa06f43)
     rect(j*.06-.014,.68,j*.06+.014,1.24,.151,gold)
    }
   }
   rect(-r,3.43,r,h-.51,.035,0xffffff,2)
   for(let j=-3;j<=3;j++)rect(j*r/3-.058,-.47,j*r/3+.058,h-.21,.105,timber)
   for(const [level,reach] of [[2.62,1.05],[h-.26,.72]]){
    const a=l+.15
    Q(point(-a,level,reach),point(a,level,reach),point(a,level+.46,0),point(-a,level+.46,0),tile)
    rect(-a,level-.16,a,level,reach,0x212330)
    rect(-a,level-.18,a,level-.15,reach-.04,0xc68d51)
    rect(-r,level-.12,r,level-.04,.18,0xfac16f)
    for(const p of [-a,a])Q(point(p,level,reach),point(p,level+.46,0),point(p,level,0),point(p,level-.16,reach),timber)
   }
  }
  // The flank faces the taxi when looking diagonally uphill.
  if(z<=-6){
   const L=w*.5,Z=z+d/2+.027
   for(const j of [0,1]){
    const b=y+(j?3.19:.26),e=y+(j?h-.38:2.62)
    const t=(j?2:i%2)*160/512+.004
    Q([x-L+.27,e,Z],[x+L-.27,e,Z],[x+L-.27,b,Z],[x-L+.27,b,Z],
     0xffffff,'myojinLane',[[.003,t],[.997,t],[.997,t+.304],[.003,t+.304]])
   }
   B(x,y+2.67,Z,w+.26,.19,.83,tile)
  }
  if(z>-6)bay(x,z+d/2,0,w)
  bay(x-Math.sign(x)*w/2,z,-Math.sign(x),d)
  B(x,y+h,z,w+.46,.2,d+.46,tile)
  for(const j of [-1,1])Q([x-w*.53,y+h+.2,z+j*(d/2+.22)],[x+w*.53,y+h+.2,z+j*(d/2+.22)],
    [x+w*.46,y+h+1.24,z],[x-w*.46,y+h+1.24,z],j>0?0x454653:tile)
  for(const j of [-1,1]){
   const p=[x+j*w*.46,y+h+1.24,z]
   Q([x+j*w*.53,y+h+.2,z+d/2+.22],[x+j*w*.53,y+h+.2,z-d/2-.22],p,p,timber)
  }
  B(x,y+h+1.21,z,w*.96,.18,.27,cap)
 }
 shop(-19.8,-1,7.7,7.4,6.12,0)
 shop(17.8,-2.45,12,8.9,6.6,1)
 shop(-5.1,-13,7,7.5,5.8,1)
 shop(18.2,-16,11.4,10,5.44,0)
 shop(19.2,-27.8,11.2,10,6.15,1)
 shop(-5.8,-26.8,10.3,10,6.8,0)
 // Leave the sight line under the torii open. Use the same street-tree
 // renderer as the rest of town, behind the shop line near the entrance.
 for(const [x,z,h] of [[-14.55,-3,4.3],[-4.5,-19.2,5.65],[15.6,-8.95,3.35],[15.8,-38,5.35]]){
  const [X,,Z]=o.point([x,0,z])
  plantTree?.(X,Z,h)
 }
 // A red paper parasol in front of the sweet sake shop.
 const x=-13.98,z=1.92,y=height(x,z)
 B(x,y-.51,z,.075,2.72,.075,timber)
 sleeve(x,z,y+1.95,1.37,y+2.3,.05,0xe03325,16)
 sleeve(x,z,y+1.91,1.37,y+1.95,1.37,0x7c2424,16)
 B(x,y+2.28,z,.09,.14,.09,timber)
 // A low red bench beneath the umbrella, and one tucked under the opposite eaves.
 for(const [u,v] of [[x,1.48],[21.4,2.57]]){
  const t=height(u,v)
  for(const j of [-1,1])B(u+j*.88,t-.31,v,.11,.74,.48,timber)
  B(u,t+.41,v,2.24,.12,.54,timber)
  B(u,t+.53,v,2.28,.068,.56,0xb8272a)
 }
}
