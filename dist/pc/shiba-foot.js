// Foot Town — close range detail shared by the software and WebGL renderers.
// Axis and scale are fixed by the bearings, not the direction of the camera.
// Dimensions of the infill are estimates from AIJ 20(45), fig. 1 and
// the public floor guide. This is an exterior model, not a surveyed plan.
import {atTower,corner,shiba} from './shiba-steel.js'

function materials(texture){
 let seed=1733
 const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 function paint(id,w,h,draw){
  texture('shiba-'+id,w,h,g=>{
   function box(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
   function shade(y,h,...colors){
    const v=g.createLinearGradient(0,y,0,y+h)
    colors.forEach((c,i)=>v.addColorStop(i/(colors.length-1),c))
    return v
   }
   function light(x,y,w,h,col){
    g.save();g.translate(x,y);g.scale(w,h)
    const v=g.createRadialGradient(0,0,.01,0,0,1)
    v.addColorStop(0,col);v.addColorStop(1,'rgba(233,97,39,0)')
    box(-1,-1,2,2,v);g.restore()
   }
   function label(t,x,y,s,c='#fff6db'){
    g.save();g.fillStyle=c;g.font='bold '+s+'px sans-serif';g.textAlign='center';g.fillText(t,x,y);g.restore()
   }
   function line(x,y,X,Y,c,t=1){
    g.strokeStyle=c;g.lineWidth=t;g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.stroke()
   }
   draw({g,box,shade,light,line,label},w,h)
  })
 }
 // Dark horizontal rain screen, ventilation openings and reflected steel.
 paint('wall',1024,512,({box,line,light,shade},w,h)=>{
  box(0,0,w,h,shade(0,h,'#654537','#352933','#493338','#312332','#594235'))
  light(7,121,398,520,'#fe832553');light(w,23,300,484,'#ff844170')
  for(let i=0;i<256;i++)box(0,i*2,w,1,i%8?'#1c111531':'#2014179e')
  for(let i=0;i<w;i+=64){box(i,0,2,h,'#100d124c');box(i+2,0,1,h,'#fff9df20')}
  for(let j=0;j<3;j++){
   const y=35+j*127
   for(let i=0;i<16;i++){
    const x=i*64+12
    if(j&&i>1&&i<14)continue
    box(x-3,y-3,46,35,'#251e25')
    box(x,y,40,28,random()<.26?shade(y,29,'#ac7253','#efc07f','#74514c'):shade(y,28,'#10131f','#1e2332','#2c3140'))
    box(x,y+28,41,2,'#b98c70');box(x+20,y,2,28,'#423331')
   }
  }
 })
 paint('mirror',512,512,({box,line,light,shade},w,h)=>{
  box(0,0,w,h,shade(0,h,'#44323b','#596287','#363747','#212431','#78584e'))
  for(const dir of [-1,1]){
   for(let j=0;j<5;j++){
    const x=256+dir*(31+j*14),X=256+dir*(298+j*12)
    line(x,0,X,480,'#ea70314d',j%2?2:9)
    if(j<4)line(x,0,X,480,'#ffbb6a55',2)
   }
   for(let j=0;j<7;j++){
    const y=j*73
    line(256+dir*(y*.55+15),y,256+dir*(y*.55+159),y+64,'#e0773b7c',7)
   }
  }
  light(266,423,265,152,'#ef92625a')
  for(let x=0;x<w;x+=52)for(let y=0;y<h;y+=86){
   box(x,y,50,84,'rgba(14,12,30,'+(.05+random()*.31)+')')
   box(x+1,y,1,85,'#cdd7ff44');box(x,y,52,2,'#130f1fc2')
  }
 })
 paint('glass',1024,384,({box,shade,line,light},w,h)=>{
  box(0,0,w,h,shade(0,h,'#17141f','#cf915d','#fff0b4','#754331','#3c3335','#d39668'))
  for(let j=0;j<14;j++){
   const x=j*81,y=80+random()*11
   box(x,y,42,5,'#fff7bc');light(x+14,y+9,72,90,'#ffeeacdb')
   box(x,139,78,99,j%4?'#734536':'#3b3b48')
   for(let k=0;k<7;k++)box(x+7+k*9,159,4,52,'#ffc26b55')
   if(j%3===0){box(x,113,106,38,'#241b30');box(x+6,130,65,4,'#ffe7b3')}
   box(x+6,233,94,33,'#462928');box(x+7,228,98,5,'#fcc582')
   box(x+12,285,36,99,'#ffffa42e')
  }
  for(let j=0;j<8;j++){
   const x=j*128
   box(x,0,126,h,j%3?'#22406536':'#36456666')
   line(x+8,6,x+79,h,'#fffcf318',16)
   box(x,0,6,h,'#252530');box(x,0,2,h,'#c7d5e1')
  }
  box(0,0,w,10,'#262939');box(0,87,w,8,'#30313c');box(0,247,w,4,'#eee3b68f')
 })
 paint('paving',1024,512,({box,shade,light},w,h)=>{
  box(0,0,w,h,shade(0,h,'#37303e','#846045','#674739','#463946','#332e3d'))
  for(const x of [54,272,490,714,970]){
   light(x,70,160,540,'#ffb047ab')
   for(let j=0;j<580;j++)box(x+random()*88-50,random()*512,random()*28,random()*3,'#ffcf792a')
  }
  for(let y=0;y<h;y+=16)for(let x=0;x<w;x+=32){
    box(x,y,32,1,'#17152373');box(x,y,1,16,'#17132165')
    box(x+1,y+1,31,15,'rgba(39,32,50,'+random()*.25+')')
  }
 })
 paint('sidewalk',256,256,({box,light,shade},w,h)=>{
   box(0,0,w,h,shade(0,h,'#343344','#2f3040','#2a2939','#343344'))
   light(156,129,100,122,'#cb835421')
   for(let x=0;x<w;x+=32)for(let y=0;y<h;y+=16){
     box(x,y,32,1,'#17182896');box(x,y,1,16,'#1718286b')
     box(x+1,y+1,31,15,'rgba(20,19,34,'+random()*.27+')')
   }
 })
 paint('deck',512,512,({box,light,shade},w,h)=>{
   box(0,0,w,h,shade(0,h,'#28293b','#544953','#635354','#3b3541'))
   light(222,278,220,228,'#f08b434c')
   for(let x=0;x<w;x+=32)for(let y=0;y<h;y+=32){
     box(x+1,y+1,30,30,'rgba(40,21,28,'+random()*.24+')')
     box(x,y,32,1,'#1c16229c');box(x,y,1,32,'#1c16229c')
   }
 })
 paint('stair',512,128,({box,label,shade})=>{
   box(0,0,512,128,shade(0,128,'#bf4125','#85211d'))
   label('メインデッキ　外階段 ↑',256,62,40)
   label('OPEN-AIR STAIRS',256,103,27)
 })
 paint('soffit',512,128,({box,shade,light})=>{
  box(0,0,512,128,shade(0,128,'#6b5550','#f5c58b','#aa8f79'))
  for(let y=0;y<128;y+=4)box(0,y,512,1,'#351d1f55')
  for(let x=0;x<512;x+=64){
   box(x,0,1,128,'#2d2636')
   for(const y of [22,101]){light(x+32,y,34,34,'#ffecb6');box(x+29,y-3,6,6,'#fffdeb')}
  }
 })
 for(const [id,en,jp] of [['in','IN','入口'],['out','OUT','出口'],['ticket','TICKETS','チケット売場']]){
   paint(id,512,128,({box,label,shade})=>{
     box(0,0,512,128,shade(0,128,'#3e393b','#131423'))
     box(0,122,512,6,'#ff642c')
     label(en,id==='ticket'?256:185,id==='ticket'?68:95,id==='ticket'?66:92)
     label(jp,id==='ticket'?256:369,id==='ticket'?111:90,id==='ticket'?32:51)
   })
 }
 paint('bill',256,512,({box,light,line,label,shade})=>{
   box(0,0,256,512,shade(0,512,'#090d29','#294377','#e77451','#231834'))
   light(126,248,122,231,'#fa8e4866')
   for(let i=0;i<60;i++){
    const x=random()*256,y=331+54*random()
    box(x,y,11,443-y,'#212038');box(x,y+5,3,4,'#ffed94')
   }
   const at=y=>7+.00088*(y-98)**2
   for(let y=98;y<371;y+=14)for(const dir of [-1,1]){
    const x=128+dir*at(y),X=128+dir*at(y+14)
    line(x,y,X,y+14,'#ffb644',4);line(x,y,256-X,y+14,'#fa7d31',2)
   }
   box(125,33,6,85,'#ffc164');box(103,182,50,10,'#ffe7bb');box(112,106,32,8,'#fab76a')
   label('TOKYO',128,435,43);label('TOWER',128,480,43)
 })
}

export function footTown({quad:push,glow:emit,texture,ground,net}){
 materials(texture)
 dropOff(net,push,texture)
 let side=0
 const pt=p=>atTower(corner(side,p))
 const q=(a,b,c,d,col,mat)=>push(pt(a),pt(b),pt(c),pt(d),col,mat?'shiba-'+mat:null)
 const glow=(x,y,z,col,r)=>emit(...pt([x,y,z]),col,r)
 const wall=(x,X,y,Y,z,c,t)=>q([x,y,z],[X,y,z],[X,Y,z],[x,Y,z],c,t)
 const slab=(x,X,z,Z,y,c,t)=>q([x,y,Z],[X,y,Z],[X,y,z],[x,y,z],c,t)
 function block(x,X,y,Y,z,Z,c,edge=c,top=c){
  wall(x,X,y,Y,Z,c);wall(X,x,y,Y,z,edge)
  for(const u of [x,X])q([u,y,Z],[u,y,z],[u,Y,z],[u,Y,Z],edge)
  slab(x,X,z,Z,Y,top)
 }
 const post=(x,z,y,h,w,c,e=c)=>block(x-w,x+w,y,h,z-w,z+w,c,e)
 const white=0xffffff,shadow=0x282434,metal=0x9fa5b2,lamp=0xffe6ac
 // Tie the elevated terrace to the surrounding streets. Set every patch
 // entirely below the road grade wherever a street crosses its bounds.
 const streets=net.near(shiba.x,shiba.z,178).filter(s=>!s.bridge&&!s.tunnel)
 function paving(x,z){
   const [X,,Z]=pt([x,0,z])
   let y=ground(X,Z)-.21
   for(const s of streets){
     const dx=s.X-s.x,dz=s.Z-s.z
     const u=Math.max(0,Math.min(1,((X-s.x)*dx+(Z-s.z)*dz)/(dx*dx+dz*dz)||0))
     const dist=Math.hypot(X-s.x-dx*u,Z-s.z-dz*u)-s.width/2
     if(dist<9)y=Math.min(y,s.y+u*(s.Y-s.y)-.24)
   }
   return [X,y,Z]
 }
 const grid=Array.from({length:27},(_,i)=>Array.from({length:27},(_,j)=>paving(i*8-104,j*8-104)))
 for(let i=0;i<26;i++)for(let j=0;j<26;j++){
   if(i>=8&&i<18&&j>=8&&j<18)continue
   push(grid[i][j+1],grid[i+1][j+1],grid[i+1][j],grid[i][j],white,'shiba-sidewalk')
 }
 // Grade the retaining perimeter to the mapped taxi stands and road.
 const level=(x,z)=>{const [X,,Z]=pt([x,0,z]);return ground(X,Z)-shiba.y-.06}
 for(side=0;side<4;side++){
  for(let j=0;j<23;j++){
   const x=-46+4*j,X=x+4,edge=u=>side===0?47.7+Math.max(0,Math.min(1,(u+4)/18))*3.9:47
   q([x,0,46],[X,0,46],[X,level(X,edge(X)),edge(X)],[x,level(x,edge(x)),edge(x)],0xeec893,'sidewalk')
  }
  slab(-46,46,29.5,46,.01,0x736169)
  slab(-21,21,20.81,29.7,19.55,0xc1b1af,'deck')
  q([21,19.55,29.65],[29.65,19.55,21],[21,19.55,20.81],[21,19.55,20.81],0x57464b)
  // Recessed display cases in the diagonal cutbacks.
  for(let j=0;j<3;j++){
   const a=21.9+2.66*j,b=a+2.28,r=51.23
   q([a,.51,r-a],[b,.51,r-b],[b,3.19,r-b],[a,3.19,r-a],j===1?0xc39780:0x716472,'glass')
  }
  slab(-33,33,30,45.7,.025,side?0x967d78:white,'paving')
  const diag=(y,Y,r,b,c,mat)=>q([b,y,r],[r,y,b],[r,Y,b],[b,Y,r],c,mat)
  wall(-21.3,21.3,.01,4.1,29.79,shadow)
  diag(.01,4.05,29.8,21.3,0x433841)
  wall(-21.3,21.3,4.05,19.7,29.82,white,'wall')
  diag(4.05,19.7,29.82,21.3,0xd3ada0,'wall')
  if(side%2===0){
    wall(-7.8,7.8,4,19.63,29.94,white,'mirror')
    for(let i=-3;i<=3;i++)block(2.55*i-.042,2.55*i+.042,4.1,19.65,29.92,30.02,0x958a91,shadow)
  }
  // Parapet, cap, narrow ventilation joints along the panelled wings.
  for(const [y,Y,c] of [[4.04,4.25,0x867577],[19.52,20.04,0x68555a],[20.04,20.14,0xdeaa80]]){
    wall(-21.35,21.35,y,Y,30.08,c)
    diag(y,Y,30.08,21.35,c)
    slab(-21.35,21.35,29.54,30.08,Y,c)
    q([21.35,Y,30.08],[30.08,Y,21.35],[29.54,Y,21],[21,Y,29.54],c)
  }
  for(const d of [-1,1]){
   const x=d*16
   for(let j=0;j<4;j++)wall(x-3,x+3,6+j*3.68,6.09+j*3.68,29.9,0x34282d)
  }
  // Ground floor is set back beneath the long, thin metal canopy.
  for(let j=-2;j<2;j++){
   const x=j*10.5
   wall(x,x+10.5,.035,3.82,29.91,side?0x9ca0b7:white,'glass')
   for(let k=0;k<5;k++){
    const u=x+2.1*k
    post(u,30,.03,3.86,.064,metal,shadow)
   }
   block(x,x+10.5,2.93,3.03,29.94,30.14,0xbfb5ac,shadow)
  }
  const reach=side?32.1:37.35
  block(-22.25,22.25,3.89,4.42,29.7,reach,0x999599,0x6a6270,0x60525c)
  slab(-22.25,22.25,29.74,reach,3.88,white,'soffit')
  wall(-22.25,22.25,3.89,3.99,reach+.02,0xffce95)
  wall(-22.25,22.25,4.35,4.44,reach+.02,0xd2d3da)
  for(let i=-21;i<=21;i+=7){
   post(i,reach-.54,.03,3.89,.155,0xb3a89d,0x787580)
   post(i,reach-.54,.03,.22,.195,0x645156,0x3d3542)
   if(!side)glow(i,3.79,reach-.56,lamp,1.54)
  }
  // Roof guardrail and utility boxes set back from the public edge.
  for(const h of [20.38,20.79])wall(-20.9,20.9,h,h+.07,29.35,0xc8b799)
  for(let i=-20;i<=20;i+=2)wall(i-.04,i+.04,19.5,20.8,29.35,0xa79582)
  for(let i=0;i<4;i++){
   const x=-18+3*i
   block(x,x+2.72,19.51,21.35,21,24,0x887779,0x5a515c,0xc3aca0)
   for(let j=0;j<4;j++)wall(x+.21,x+2.51,19.92+.26*j,20.04+.26*j,24.03,0x483b42)
  }
  // Luminous floodlamps stand on the bearing caps.
  for(const z of [37.4,40,42.6]){
   post(36.24,z,1.51,2.26,.28,0x37282d)
   slab(35.97,36.51,z-.27,z+.27,2.28,0xffdd86)
   glow(36.3,2.45,z,0xff8427,3.8)
  }
  for(let h=22;h<95;h+=3.82){
   wall(-3.48,3.48,h,h+.24,3.5,0xff8337)
   wall(-.35,.35,h+.42,h+3.48,3.51,0x391e22)
  }
 }
 side=0
 // Edging and tread shadows where the piazza meets the sloping approach.
 for(const [x,X,n,reach] of [[-32,-9,4,47.5],[.1,10.1,5,48],[18,28,9,51.35]]){
   for(let j=0;j<n;j++){
     const h=j*(level(x,reach)+level(X,reach))*.5/n+.05
     const z=45.7+(reach-45.7)*j/n,Z=z+(reach-45.7)/n
     slab(x,X,z,Z,h,0x8c766f)
     wall(x,X,h-.26,h,Z,0x433943)
     wall(x,X,h-.035,h,Z+.015,0xbc9a7a)
   }
 }
 for(let j=0;j<18;j++){
   const x=-32+3.75*j
   if(x>-8&&x<16)continue
   post(x,44.94,.03,.74,.09,0x615361,0x332933)
   post(x,44.94,.74,.88,.09,0xffdea3,0xb89b70)
   glow(x,.89,44.94,lamp,.76)
 }
 for(const [x,name] of [[-10.5,'out'],[10.5,'in'],[0,'ticket']]){
   wall(x-3.04,x+3.04,2.56,3.88,30.31,white,name)
   for(let j=-2;j<=2;j++)post(x+j*1.41,30.24,0,2.56,.06,0xc3bac0,0x4e4d5c)
   block(x-2.86,x+2.86,2.47,2.58,30,30.32,0x9d948d)
   for(const v of [-1,1])wall(x+v*1.37-.97,x+v*1.37+.97,1.08,1.16,30.37,0xff8851)
   glow(x,3.92,30.53,lamp,2.19)
 }
 for(const x of [-18.6,-5.32,5.32,18.6]){
   block(x-1.46,x+1.46,.03,3.91,29.92,30.39,0x232638,0x514856)
   wall(x-.81,x+.81,.28,3.54,30.43,white,'bill')
 }
 // Guide posts and queue belts line the lobby.
 for(const x of [-13.3,-7.47,7.47,13.3,16.3]){
   for(let j=0;j<4;j++){
    const z=31.6+j*2.25
    post(x,z,.03,.99,.039,0xb9b6ad,0x555361);post(x,z,.03,.09,.16,0x514550)
    if(j)q([x,.86,z],[x,.86,z-2.25],[x,.93,z-2.25],[x,.93,z],0xb03828)
   }
 }
 for(const x of [-16.4,3.86,19.4]){
   const z=39
   post(x,z,.025,.28,.19,0x5a5059)
   block(x-.49,x+.49,.26,2.12,z-.17,z+.14,0x211c29,0x58505f)
   wall(x-.41,x+.41,.38,2.01,z+.16,white,'bill')
 }
 // Access to the open-air stairs. Twin switchback flights and landings
 // rise from the roof along the outside of the central lift shaft.
 slab(-21,21,-21,21,19.56,white,'deck')
 // Secure public stair entry and the two landings flanking the lift.
 for(const x of [-6.3,-3.45]){
   post(x,8.5,19.52,22.62,.096,0xab3621,0x6a291f)
   post(x,11.8,19.52,20.62,.06,0xa38e87)
   q([x,20.5,8.5],[x,20.5,11.8],[x,20.6,11.8],[x,20.6,8.5],0xd1c0b6)
 }
 wall(-6.49,-3.26,21.78,22.62,8.61,white,'stair')
 slab(-6.49,-3.26,8.36,8.72,22.62,0xf0764c)
 glow(-4.85,21.76,8.64,lamp,1.7)
 for(const d of [-1,1]){
   for(let i=0;i<=4;i++){
     const x=d*(6.5+i*3)
     post(x,8,19.56,20.72,.045,0xa8aab5)
     if(i)for(const y of [20,20.66])wall(x,x-d*3,y,y+.056,8,0xddbd9f)
   }
 }
 block(-5.6,5.6,19.51,23.35,-6.7,4.13,0x6e4340,0x524049,0xbd8974)
 for(let i=0;i<30;i++){
   const y=19.56+i*3.94,f=i%2?-1:1,z=i%2?5.49:7.07,L=-3.9*f,R=3.9*f
   const slope=(d,h,c)=>q([L,y+h,d],[R,y+3.94+h,d],[R,y+4.08+h,d],[L,y+.14+h,d],c)
   q([L,y,z-.76],[R,y+3.94,z-.76],[R,y+3.94,z+.76],[L,y,z+.76],0xb0552d)
   slope(z+.76,0,0xf88031);slope(z+.76,1.03,0xffc675)
   if(i<8){
    slope(z-.76,1.03,0xdd6d31)
    for(let n=1;n<=3;n++){
     const a=y+.25*n
     q([L,a,z+.76],[R,a+3.94,z+.76],[R,a+3.98,z+.76],[L,a+.04,z+.76],0xd48f64)
    }
    const p=L-1.35*f
    for(const a of [y,y+.5,y+1.03]){
      wall(L,p,a,a+.085,7.9,0xd5622d)
      q([p,a,4.36],[p,a,7.9],[p,a+.085,7.9],[p,a+.085,4.36],0xec935d)
    }
    const x=f*2.5
    wall(x-.7,x+.7,y+.67,y+2.43,4.17,i?0x261e2a:0x432e32)
    wall(x-.7,x+.7,y+2.39,y+2.46,4.18,lamp)
    glow(x,y+2.47,4.29,0xffb161,1.85)
   }
   for(let j=0;j<=4;j++){
    const x=L+(R-L)*j/4,h=y+3.94*j/4
    wall(x-.055,x+.055,h,h+1.08,z+.76,0xf48a43)
    if(i<8)wall(x-.045,x+.045,h,h+1.08,z-.76,0xb5442b)
   }
   slab(Math.min(L,L-f*1.36),Math.max(L,L-f*1.36),4.26,7.87,y,0xe47533)
   if(i<8)for(let j=0;j<20;j++){
    const x=L+(R-L)*j/20,X=x+(R-L)/20
    slab(x,X,z-.77,z+.77,y+.19+j*.197,0xd3a48a)
    wall(x,X,y+.12+j*.197,y+.19+j*.197,z+.78,0xffb375)
   }
 }
 for(const x of [-5.25,-3.92,3.92,5.25])post(x,7.9,19.5,138,.09,0xf86221,0x892618)
}

// Left lay-by before the zebra crossing. The separate TAXI queue is downhill
// of the entrance on a different edge. Dimensions estimated from street views.
function dropOff(net,quad,texture){
 const e=net.edge(8711)
 if(e?.name!=='降車場')return
 const l=Math.hypot(e.X-e.x,e.Z-e.z),a=(e.X-e.x)/l,b=(e.Z-e.z)/l
 const pt=(d,r,h)=>[e.x+a*d+b*r,e.y+(e.Y-e.y)*d/l+h,e.z+b*d-a*r]
 const strip=(d,D,r,R,h,col)=>quad(pt(d,R,h),pt(d,r,h),pt(D,r,h),pt(D,R,h),col)
 const line=0xf4f1dd
 for(let i=0;i<20;i++){
   strip(i,i+1,.33,3,.027,i%2?0x646674:0x686977)
   strip(i,i+1,.22,.35,.048,line)
   strip(i,i+1,3,4.82,.09,i%2?0x664e47:0x70584f)
   strip(i,i+1,3,3.19,.096,0xb6afa3)
   quad(pt(i,3,-.35),pt(i+1,3,-.35),pt(i+1,3,.09),pt(i,3,.09),0xbcb6a9)
 }
 for(const d of [1,7,13,19.8])strip(d,d+.11,.25,2.95,.052,line)
 function pole(d,r,radius,H,color){
   for(let i=0;i<8;i++){
     const p=(j,h)=>pt(d+radius*Math.sin(j*Math.PI/4),r+radius*Math.cos(j*Math.PI/4),h)
     quad(p(i,0),p(i+1,0),p(i+1,H),p(i,H),color)
   }
 }
 for(const d of [1,4,7,10,13,19.8]){
   pole(d,3.36,.073,.88,0x242635)
   pole(d,3.36,.069,.98,0xebe2be)
 }
 texture('taxi-drop',256,256,g=>{
   g.fillStyle='#202638';g.fillRect(0,0,256,256)
   g.textAlign='center';g.fillStyle='#fff8e6';g.font='bold 52px sans-serif';g.fillText('TAXI',128,68)
   g.fillRect(79,99,98,25);g.fillRect(90,84,76,14)
   g.font='bold 37px sans-serif';g.fillText('降車専用',128,173)
   g.font='bold 27px sans-serif';g.fillText('Drop Off',128,208)
 })
 const d=6.6,r=3.43
 pole(d,r,.052,2.28,0xb3b8bd)
 const rim=i=>{const u=Math.cos(i*Math.PI/12),v=Math.sin(i*Math.PI/12)
   return [pt(d-.08,r-.395*u,2.09+.395*v),[.5+.499*u,.5-.499*v]]}
 for(let i=0;i<24;i++){
   const [p,s]=rim(i),[q,t]=rim(i+1),m=pt(d-.08,r,2.09)
   quad(p,q,m,m,0xffffff,'taxi-drop',[s,t,[.5,.5],[.5,.5]])
 }
}
