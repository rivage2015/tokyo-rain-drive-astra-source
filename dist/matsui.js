// Approximate corner on the supplied map. Local u runs north, v faces the road.
export const mx=6547.05,mz=-4568.55,ma=Math.PI/2-.08
const c=Math.cos(ma),s=Math.sin(ma)
export function corner(x,z){
 const dx=x-mx,dz=z-mz
 if(Math.abs(dx)>8||Math.abs(dz)>7)return
 const u=c*dx-s*dz,v=s*dx+c*dz
 if(v>1.84||v< -6.4||Math.abs(u)>3.94)return
 const dir=Math.abs(u)<.64?1:Math.abs(u-2.05)<.64?-1:0
 const blocked=v<.18&&(!dir||v< -5.24)||Math.abs(u+2.91)<.8&&v<1.05||Math.hypot(u+1.48,v-1.17)<.38
 return {blocked,roof:v<0,height:dir*.17*Math.min(16,Math.max(0,-v/.27))}
}
export function matsui(frame,greeter){
 const o=frame(mx,mz,ma),{box:B,sign:S,quad:Q,glow:G}=o
 const steel=0xa0a4af,dark=0x252436,ivory=0xffeed0
 const place=(u,v)=>{const [x,,z]=o.point([u,0,v]);return [x,z]}
 const block=(u,v,w,d,h)=>frame(...place(u,v),ma).reserve(w,d,h)
 block(-2.41,0,3.02,6,15);block(1.025,0,.24,6,15);block(3.53,0,.78,6,15)
 block(0,-5.61,7.8,.4,15)
 B(0,5.65,-3,7.8,10.27,6,0x625e68)
 B(-2.41,-.28,-3,3.02,6,6,0x484652)
 B(0,15.93,-3,8.1,.26,6.27,0x9e9591)
 for(let h of [6.42,9.66,12.9]){
  B(0,h-.37,.11,7.9,.38,.43,0x9b9391)
  for(let j=-3;j<=3;j++){
   B(j*1.06,h,.075,1.074,2.38,.18,dark)
   B(j*1.06,h+.07,.174,.99,2.21,.024,h===9.66?0x34445e:j%3?0x273346:0x9d745c)
   B(j*1.06,h+1.84,.213,1.05,.048,.06,steel)
  }
  B(0,h-.01,.29,7.7,.082,.34,steel)
 }
 // A personal memory marker, not historical shop signage.
 const wing=(k,pts,col,z)=>{
  const p=([x,y])=>[1.06+k*x,10.64+y,z]
  for(let i=1;i<pts.length-1;i++)Q(p(pts[0]),p(pts[i]),p(pts[i+1]),p(pts[0]),col)
 }
 for(let k of [-1,1]){
  for(let [scale,col,z] of [[1,0x9ae9ff,.259],[.8,0x569de3,.264]]){
   for(const pts of [[[.02,0],[.18,.37],[.5,.59],[.72,.61],[.66,.3],[.51,.077],[.2,-.04]],[[.02,0],[.42,.04],[.55,-.23],[.46,-.45],[.26,-.49],[.13,-.34]]])
    wing(k,pts.map(p=>p.map(v=>v*scale)),col,z)
  }
  wing(k,[[0,.14],[.18,.34],[.2,.33],[.018,.1]],ivory,.28)
  B(1.06+.48*k,10.92,.285,.08,.1,.018,ivory)
 }
 B(1.06,10.35,.29,.061,.5,.024,ivory);G(1.06,10.68,.35,0x67cfff,1.85)
 for(let u of [-.98,1.025,3.08,3.75])B(u,-3,-2.96,.25,9.2,6.04,0x77727c)
 B(3.5,-.2,-3,.8,6,6,0x504d54)
 B(1,-3,-5.79,4,9.2,.29,0x3e3741)
 B(2.05,2.78,-2.9,1.83,3.46,5.8,0x7c655b)
 B(0,3.12,-.32,1.87,3.1,.66,0x534f53)
 B(0,5.51,-3,1.9,.32,6,0x534f53)
 for(let dir of [1,-1]){
  const u=dir===1?0:2.05
  for(let i=0;i<16;i++){
   const h=dir*(i+1)*.17,v=-(i+.5)*.27
   B(u,h-.18,v,1.84,.18,.271,dir>0?0x888794:0x85695d)
   B(u,h,v+.11,1.78,.014,.042,i%4===0?0xffcf70:0xcac7b9)
  }
  B(u,dir*2.72-.17,-5,1.84,.17,1.4,0x5f5966)
  for(let k of [-1,1]){
   const x=u+.77*k
   for(let i of [0,4,8,12,16])B(x,dir*i*.17,-i*.27,.036,.92,.036,steel)
   for(let j=0;j<8;j++){
    const p=(t,l)=>[x+.033*Math.sin(t),.92+dir*l*2.72+.033*Math.cos(t),-4.32*l]
    const a=j*Math.PI/4,b=a+Math.PI/4
    Q(p(a,0),p(a,1),p(b,1),p(b,0),j<4?ivory:steel)
   }
  }
  const h=dir*2.72
  B(u,h,-5.61,1.36,2.23,.09,dir>0?0x455269:0x9c3927)
  S(u,h+1.32,-5.52,1.04,.36,dir>0?'2F':'B1F',dir>0?'#244062':'#ad301c')
  B(u+.51,h+.89,-5.46,.057,.28,.08,ivory)
  for(let i of [1,3,5])B(u,2.5+(dir>0?.48:-.45)*i,-i,1.12,.045,.14,ivory)
 }
 S(0,2.71,.23,1.93,.54,'↑ 2F・3F','#193154')
 S(2.05,2.67,.23,2.02,.65,'↓ B1 麺色堂','#8f3c44','#ffe5b5')
 S(1,3.46,.24,4.13,.69,'星 葉 ビ ル','#31334c')
 B(.98,4.25,.46,4.53,.12,1.14,dark)
 B(.98,4.21,.97,4.34,.045,.075,ivory)
 for(let i=0;i<6;i++)B(-2.35,.12+i*.43,.07,2.8,.036,.14,steel)
 // Drink cabinet, product rows, illuminated selectors, payment and collection.
 const m=frame(...place(-2.91,.05),ma),b=m.box
 b(0,0,.36,1.24,1.87,.72,0xb72c31)
 b(0,.89,.725,1.16,.914,.06,ivory)
 for(let j=0;j<3;j++){
  const y=.93+j*.286
  b(0,y,.772,1.13,.071,.046,0xe2e5ee)
  for(let i=0;i<10;i++){
   const x=(i-4.5)*.109,col=[0x1364ae,0x41a974,0xd84533,0xf6b03f,0x343145,0x52aee1][(i+j*3)%6]
   b(x,y+.081,.78,.078,.158,.052,col)
   b(x,y+.134,.81,.068,.035,.013,0xfaf4db)
   b(x,y+.239,.78,.054,.019,.046,steel)
   b(x,y+.013,.807,.07,.027,.014,j===0?0xff7451:0x238cff)
  }
 }
 b(.33,.48,.73,.39,.38,.076,dark);b(.31,.69,.776,.25,.092,.036,0x44cfdf)
 b(.37,.58,.78,.18,.029,.05,steel);b(0,.14,.73,.91,.24,.054,dark)
 b(0,.26,.763,.8,.079,.026,steel);m.sign(-.239,.56,.76,.65,.19,'COLD','#0c427a')
 m.glow(0,1.24,.97,0xd0eeff,1.76)
 greeter(...place(-1.48,1.17),ma+.17,1,0x83cbe1,0x352836,true)
}
