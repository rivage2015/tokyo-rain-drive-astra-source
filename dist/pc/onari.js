// 御成街道架道橋. JSCE G3-005 lists the length, bearing span and twin tracks.
// The vertical profile, colour and detailing are estimates for the June 2019 scene.
export const onari={x:6585.8,z:-4316.4,yaw:-.092,length:38.12,span:37.60,clearance:10.95}
export function sobuCrossing(frame,ground){
 const {x,z,yaw,length,span,clearance}=onari
 const rail=frame(x,z,yaw,ground(x,z)+clearance)
 const b=rail.box,q=rail.quad,H=3.26,step=span/24
 const web=0x79885b,rib=0x526546,edge=0x596c49,under=0x29382e,walk=0x637451,steel=0x4c5452
 // Reinforced concrete approaches meet the end bearings outside the carriageways.
 for(const k of [-1,1]){
  b(k*20.16,-11.55,0,2.1,14.97,8.9,0x787572)
  b(k*19.55,-.59,0,2.73,.44,8.6,0x676560)
  for(const v of [-3.26,-.82,.82,3.26])b(k*span/2,-.15,v,.51,.17,.64,steel)
  b(k*19.91,2.79,0,1.65,.75,9.24,0xa19c89)
  for(let j=0;j<14;j++){
   const u=k*(21.2+6.5+j*13)
   b(u,1.95,0,13,1.54,8.78,0x747775)
   b(u,3.47,0,13,.26,9.25,0x969787)
   if(j<4||j===6)for(const v of [-3,3]){
    b(u,-11.65,v,1.31,13.62,1.19,0x777571)
    b(u,.92,v,2.48,1.05,1.42,0x777571)
   }
  }
 }
 // The two shopfronts sit below the concrete ends, clear of the running lanes.
 for(const k of [-1,1]){
  const o=frame(x+k*18.99*Math.cos(yaw),z-k*18.99*Math.sin(yaw),yaw-k*Math.PI/2,ground(x,z))
  const pharmacy=k<0,trim=0x16564f
  o.box(0,-.38,-1.25,8.68,10.46,2.45,pharmacy?0x89b69a:0x686165)
  for(let j=-2;j<=2;j++){
   o.box(j*1.64,.04,.04,1.57,3.08,.19,j%2?0x463f36:0xe6ae71)
   o.box(j*1.64,3.01,.47,1.59,.079,.12,0xffecc8)
  }
  o.box(0,3.12,.41,8.77,.22,.98,pharmacy?trim:0x823822)
  o.sign(0,3.39,.26,8.58,.97,pharmacy?'薬舗みずあさぎ':'星屑無線街',pharmacy?'#14615c':'#a34825','#fff5d4')
  if(pharmacy){
   o.sign(.86,5.05,.17,6.37,3.65,'化粧品','#c3e7c7','#164c55')
   o.sign(-3.31,5.82,.65,1.71,2.23,'薬','#f9fed7','#12645f')
   o.box(0,9,.06,8.65,.32,.15,trim)
  }else{
   o.box(0,4.52,.04,8.45,4.94,.2,0x453f38)
   for(let j=-3;j<=3;j++)o.box(j*1.22,4.58,.19,.045,4.77,.08,steel)
   o.sign(2.73,5.4,.34,2.15,3.4,'無線','#dc7921')
  }
 }
 // Four deep plate girders. The outer pair carry the inspection walks.
 b(0,H-.23,0,length,.48,7.47,under)
 for(const k of [-1,1]){
  for(const v of [.82,3.26]){
   b(0,0,k*v,length,H,.16,v>1?web:under)
   b(0,0,k*v,length,.13,.59,edge)
   b(0,H-.33,k*v,length,.15,.58,rib)
  }
  b(0,H-.19,k*4.02,length,.21,1.51,walk)
  b(0,H,k*4.61,length,.41,.11,edge)
  for(const h of [.52,.99])b(0,H+h,k*4.59,length,.046,.047,steel)
  for(let j=0;j<=24;j++){
   const u=-span/2+j*step
   b(u,.1,k*3.44,.085,H-.29,.27,rib)
   b(u,1.93,k*3.77,.105,1.11,.68,edge)
   for(const dx of [-.051,.051])q([u+dx,1.2,k*3.49],[u+dx,2.99,k*4.53],[u+dx,3.06,k*4.53],[u+dx,3.06,k*3.49],rib)
   if(j%2===0)b(u,H+.37,k*4.59,.048,.67,.047,steel)
   if(j%4===0){
    b(u,.13,k*3.36,.24,2.77,.046,edge)
    b(u,.015,k*3.26,.42,.15,.66,rib)
   }
  }
  // Paired diagonal ties under each track, open in the middle.
  for(let j=0;j<12;j++){
   const u=-span/2+2*j*step
   for(const side of [-1,1]){
    const a=u+step+side*.21,c=u+step+side*1.49
    q([a-.08,.12,k*.98],[a+.08,.12,k*.98],[c+.08,.12,k*3.19],[c-.08,.12,k*3.19],0x516045)
   }
   b(u,.15,k*2.03,.12,2.82,2.36,0x394a39)
  }
  // Subtle faded paint and fastener rows, batched with the same unlit steel.
  for(let j=0;j<24;j++){
   const u=-span/2+(j+.5)*step
   for(const h of [.21,2.71])for(let i=-2;i<=2;i++){
    const a=u+i*.284,v=k*3.352
    q([a-.029,h,v],[a+.029,h,v],[a+.029,h+.053,v],[a-.029,h+.053,v],rib)
   }
   for(let i=-2;i<=2;i++){
    const a=u+i*.28,v=k*3.41
    q([a-.035,-.004,v-.035],[a+.035,-.004,v-.035],[a+.035,-.004,v+.035],[a-.035,-.004,v+.035],under)
   }
   if(j%5===1||j===9)for(let i=0;i<7;i++){
    const a=u+.49*Math.sin(j*4+i*31),h=.74+.42*Math.cos(j+i*13),v=k*3.35
    q([a-.054,h,v],[a+.046,h+.045,v],[a+.068,h+.19,v],[a-.033,h+.135,v],i%3?0x626743:0x654a37)
   }
  }
 }
 // Ballast, rails and overhead equipment continue through both approaches.
 b(0,H+.01,0,length,.5,7.42,0x615f55)
 for(const k of [-1,1]){
  for(const track of [-.5335,.5335])b(0,H+.5,k*2+track,400,.15,.085,steel)
  for(const h of [8.66,9.83])b(0,h,k*2,400,.032,.032,0x333938)
  for(let i=-5;i<=5;i++){
   const u=i*36+18.8
   b(u,H+.41,k*4.04,.14,6.98,.15,steel)
   b(u,9.96,k*2.96,.12,.11,2.76,steel)
   b(u,8.65,k*2.96,.094,.081,2.39,steel)
   for(let j=0;j<4;j++)b(u+j*9,8.66,k*2,.026,1.19,.026,steel)
  }
 }
 // Moving train uses the same bridge datum. Keep the original longitudinal motion.
 const base=H+.65
 for(let j=0;j<8;j++){
  const u=-j*19.7
  b(u,base+.41,2,19.42,3.22,2.9,0xb1b3b1,88)
  b(u,base+.49,2,19.47,.55,3.02,0x376171,88)
  b(u,base+3.27,2,19.47,.23,3.02,0xe6b268,88)
  b(u,base+3.64,2,13,.4,2.2,0x575969,88)
  for(const t of [-6.85,6.85])b(u+t,base,2,2.78,.43,1.76,0x25292b,88)
  for(const side of [-1,1])for(let k=-5;k<=5;k++){
   b(u+k*1.67,base+1.37,2+side*1.48,1.45,1.44,.12,0x15192b,88)
   b(u+k*1.67,base+1.55,2+side*1.57,1.33,1.18,.1,k%3?0xffedb7:0x8395a1,88)
  }
 }
}
