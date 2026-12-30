// Game-scale carriage porch in the south wing of the rectilinear station.
export function hotel({texture,local,ground}){
 const wing=local(6109,ground(6109,-2415),-2415,.966,.258)
 const pos=([u,h,d])=>[-u,h,d]
 const quad=(a,b,c,d,...args)=>wing.quad(pos(a),pos(b),pos(c),pos(d),...args)
 const glow=(u,y,d,...args)=>wing.glow(-u,y,d,...args)
 const face=(l,r,b,t,d,col,id)=>quad([l,b,d],[r,b,d],[r,t,d],[l,t,d],col,id)
 const soffit=(l,r,y,d,e,col)=>quad([l,y,d],[r,y,d],[r,y,e],[l,y,e],col)
 texture('hotelSign',1024,112,g=>{
  g.fillStyle='#193b3c';g.fillRect(0,0,1024,112)
  g.fillStyle='#ffdc91'
  for(const x of [36,914]){
   g.fillRect(x,54,74,4);g.fillRect(x+14,41,46,3);g.fillRect(x+14,68,46,3)
  }
  g.font='bold 57px Georgia,serif';g.textAlign='center';g.textBaseline='middle'
  g.fillText('TIDEGLASS HOTEL',512,58,760)
 })
 face(39,57,-1,6.4,-10,0x76422e)
 // Continue the plaza's granite to the threshold with the same height
 // and texture coordinates. The plaza mesh ends 19 m out from the station.
 for(const l of [40,48]){
  const r=l+8
  quad([l,.045,-10],[r,.045,-10],[r,.045,-19],[l,.045,-19],
    0xbfbfbf,'maruGranite',[[l/8,10/8],[r/8,10/8],[r/8,19/8],[l/8,19/8]])
 }
 for(let i=0;i<8;i++){
  if(i===3||i===4)continue
  const a=40+i*2
  face(a,a+1.88,.08,4,-10.2,0xffcf82)
  face(a+.09,a+1.79,.16,3.86,-10.24,0x4f372f)
  for(let j=0;j<2;j++)face(a+.15+j*.83,a+.89+j*.83,.32,3.6,-10.28,0xffe4ab)
  face(a,a+1.88,2.8,2.87,-10.31,0x633c27)
 }
 // Two central glazed doors, sidelights and a transom under the porch.
 face(46,50,0,4,-10.2,0x352525)
 face(46.04,49.96,2.81,3.46,-10.25,0xc0985a)
 face(46.08,49.92,2.85,3.42,-10.28,0x171923)
 face(46.16,49.84,2.91,3.36,-10.31,0xffffff,'hotelSign')
 for(const side of [-1,1]){
  const pane=(l,r,b,t,d,col)=>face(48+(side>0?l:-r),48+(side>0?r:-l),b,t,d,col)
  pane(.012,1.21,.05,2.8,-10.24,0xb68650)
  pane(.065,1.165,.1,2.75,-10.26,0x563729)
  pane(.115,1.12,.18,2.69,-10.28,0xffdda2)
  pane(.115,1.12,.18,.61,-10.30,0xe1b27b)
  pane(1.31,1.91,.19,2.73,-10.26,0xfad298)
  pane(.085,1.91,3.56,3.92,-10.26,0xffdf9c)
  pane(.18,.245,.85,1.51,-10.32,0x493124)
  pane(.185,.216,.88,1.49,-10.35,0xd6a760)
 }
 soffit(40,56,4.2,-20,-9,0x74482e)
 for(let j=0;j<=8;j++)soffit(40+j*1.95,40.12+j*1.95,4.16,-20,-10,0xffe1a0)
 for(const u of [40.5,55.5]){
  for(const d of [-19,-13]){
   face(u-.22,u+.22,-.5,4.2,d,0x513931)
   face(u-.13,u+.13,.3,4,d-.08,0xf5bc64)
   glow(u,3.6,d-.2,0xffbf64,1.3)
  }
 }
 face(40,56,4.2,5.94,-20,0x171923)
 face(41,53,4.38,5.76,-20.06,0xffffff,'hotelSign')
 face(40,56,4.09,4.2,-20,0xffedb9)
}
