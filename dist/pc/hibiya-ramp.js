import {slicedPaint} from './facade-jobs.js';
// Harumi-dori. Surveyed road axes, estimated vertical profile and
// finishes. Height-warning frame based on Tokyo First Construction
// Office's Hibiya underpass notice (000064347). No photo textures.
export function hibiyaRamp({net,texture,quad,glow}){
 const entry=net.edge(4137)
 if(entry?.name!=='日比谷地下道'||entry.j!==1069)return
 sideStreets(entry,quad)
 texture('hibGuard',768,104,g=>{
  g.fillStyle='#212227';g.fillRect(0,0,768,104)
  for(let i=-70;i<768;i+=78){
   g.fillStyle='#ffbd2d';g.beginPath();g.moveTo(i,0);g.lineTo(i+40,0);g.lineTo(i+98,104);g.lineTo(i+58,104);g.fill()
  }
  g.fillStyle='#fff9df';g.fillRect(183,6,402,92)
  g.fillStyle='#b3251a';g.font='bold 49px sans-serif';g.textAlign='center';g.fillText('高さ制限  3.5m',384,71,390)
 })
 texture('hibTile',512,128,g=>{
  const grad=g.createLinearGradient(0,0,0,128)
  for(const [v,c] of [[0,'#927028'],[.1,'#f7d262'],[.54,'#efb833'],[1,'#91611b']])grad.addColorStop(v,c)
  g.fillStyle=grad;g.fillRect(0,0,384,128)
  g.fillStyle='#452e1a35'
  for(let i=0;i<384;i+=32)g.fillRect(i,0,1,128)
  for(let i=0;i<128;i+=16)g.fillRect(0,i,384,1)
  for(const i of [1,380])g.fillRect(i,0,3,128)
  g.fillStyle='#fff2bd';g.fillRect(0,11,384,5)
  g.fillStyle='#6c501c';g.fillRect(0,16,384,2)
  // Separate finishes for the inside and the exposed concrete parapet.
  const stone=g.createLinearGradient(0,0,0,128)
  for(const [v,c] of [[0,'#8a959f'],[.08,'#58626b'],[.13,'#39404a'],[.23,'#636971'],[.56,'#484f5a'],[1,'#232835']])stone.addColorStop(v,c)
  g.fillStyle=stone;g.fillRect(384,0,128,128)
  for(let x=384;x<512;x+=43){
   g.fillStyle='#28324088';g.fillRect(x,0,1,128)
   g.fillStyle='#b3bec933';g.fillRect(x+1,0,1,128)
   for(const y of [21,69])for(const a of [6,35]){
    g.fillStyle='#22273999';g.fillRect(x+a,y,1.2,2)
   }
  }
 })
 texture('hibWet',256,320,slicedPaint(function*(g){
  const fill=g.createLinearGradient(0,0,256,0)
  for(const [v,c] of [[0,'#61482b'],[.1,'#29282a'],[.23,'#343539'],[.37,'#1e2026'],[.54,'#242631'],[.8,'#29292e'],[.91,'#353439'],[1,'#6a502c']])fill.addColorStop(v,c)
  g.fillStyle=fill;g.fillRect(0,0,256,320)
  for(let k=0;k<1900;k++){
   if(k%200===0)yield;
   g.fillStyle=k%2?'#b2b2c318':'#000b211e'
   g.fillRect((k*79)%256,(k*37+Math.floor(k/19))%320,1+k%6,1)
  }
  g.fillStyle='#c9c6ae';g.fillRect(14,0,4,320);g.fillRect(238,0,4,320);g.fillRect(126,41,4,115)
 }))
 const inner=[[.001,.996],[.749,.996],[.749,.004],[.001,.004]]
 const outer=[[.753,.996],[.997,.996],[.997,.004],[.753,.004]]
 const sections=[4137,987,988,989,990,991,961].map(id=>net.edge(id))
 const normal=e=>{const n=Math.hypot(e.X-e.x,e.Z-e.z);return [(e.z-e.Z)/n,(e.X-e.x)/n]}
 const basis=sections.map(normal)
 function join(i){
  const a=basis[Math.max(0,i-1)],b=basis[Math.min(i,basis.length-1)]
  const k=1+a[0]*b[0]+a[1]*b[1]
  return [(a[0]+b[0])/k,(a[1]+b[1])/k]
 }
 for(const [j,e] of sections.entries()){
  const L=Math.hypot(e.X-e.x,e.Z-e.z),a=join(j),b=join(j+1)
  const point=(t,u,h=0)=>{
   const v=t/L
   return [e.x+(e.X-e.x)*v+u*(a[0]+(b[0]-a[0])*v),e.y+(e.Y-e.y)*v+h,e.z+(e.Z-e.z)*v+u*(a[1]+(b[1]-a[1])*v)]
  }
  const face=(p,q,r,s,c,tex,uv)=>quad(point(...p),point(...q),point(...r),point(...s),c,tex,uv)
  const wall=(t,T,u,h,H,c,tex)=>face([t,u,h],[T,u,h],[T,u,H],[t,u,H],c,tex)
  const front=(t,u,U,h,H,c,tex)=>face([t,u,h],[t,U,h],[t,U,H],[t,u,H],c,tex)
  const flat=(t,T,u,U,h,c)=>face([t,u,h],[t,U,h],[T,U,h],[T,u,h],c)
  const n=Math.ceil(L/10)
  for(let k=0;k<n;k++){
   const l=L*k/n,r=L*(k+1)/n
   face([l,-3.48,.01],[l,3.48,.01],[r,3.48,.01],[r,-3.48,.01],0xffffff,'hibWet')
  }
  if(e.tunnel){
   // The two portal ramps meet a continuous lower deck. Miter each
   // bend once so the side panels and roof share their vertices.
   const H=4.22
   flat(0,L,-3.4,3.4,H,0x373539)
   for(const side of [-1,1]){
    const u=side*3.3
    wall(0,L,u,-.08,H,0x817761)
    wall(0,L,u*.99,.43,.56,0xf3c650)
    flat(0,L,side*3.04,side*3.31,.16,0x4a4742)
    for(let i=0;i<n;i++){
     const m=(i+.5)*L/n
     flat(m-1.6,m+1.6,u*.74,u*.86,H-.045,0xffe2a8)
     wall(m-1.6,m+1.6,u*.985,3.84,4.01,0xeed9ac)
    }
   }
   continue
  }
  const east=j===0
  const top=t=>(east?t/L:1-t/L)*5.5
  const start=east?18:0,end=east?L:L-9
  const count=Math.ceil((end-start)/6)
  for(const side of [-1,1]){
   const u=side<0?-3.28:3.16
   if(east){
    const v=side<0?u:0
    face([0,v,-.1],[18,u,-.1],[18,u,top(18)+.06],[0,v,.04],0x886934)
    face([0,v,.04],[18,u,top(18)+.06],[18,u+side*.19,top(18)+.06],[0,v+side*.19,.04],0xc4bd99)
   }else face([end,u,-.08],[L,u,-.08],[L,u,.04],[end,u,top(end)+.08],0x886934)
   const v=u+side*.25
   for(let i=0;i<count;i++){
    const l=start+(end-start)*i/count,r=start+(end-start)*(i+1)/count
    const h=top(l)+.79,H=top(r)+.79
    face([l,u,-.06],[r,u,-.06],[r,u,H],[l,u,h],east?0x8d9cb3:0xffffff,'hibTile',inner)
    face([l,v,top(l)-.49],[r,v,top(r)-.49],[r,v,H],[l,v,h],0xffffff,'hibTile',east?outer:inner)
    face([l,u,h],[r,u,H],[r,v,H],[l,v,h],east?0x919ba4:0xd6cbb0)
    for(const y of [.04,.31])face([l,u+side*.12,h+y],[r,u+side*.12,H+y],[r,u+side*.12,H+y+.058],[l,u+side*.12,h+y+.058],east?0x687886:0xa6a493)
    for(const t of [l,(l+r)/2]){
     const m=top(t)+.78
     wall(t,t+.09,u+side*.13,m,m+.4,0x626775)
     wall(t,t+(east?.18:.39),v+side*.01,m-.4,m-(east?.32:.26),east?0xd8d1b2:0xffecd1)
    }
   }
   front(east?start:end,u,v,top(east?start:end)-.16,top(east?start:end)+.81,0xffc442)
   if(east){
    for(let i=0;i<3;i++)front(17.99,u,v,top(18)+i*.24,top(18)+i*.24+.11,0x313137)
    const t=35,h=top(t)
    wall(t,t+.23,u+side*.1,h+.71,4.96,0x859097)
    front(t,u,v,h+.71,4.96,0xc0bfaf)
    glow(...point(t-.04,u,4.82),0xffbb40,.75)
   }
  }
  if(east){
   front(35,-3.44,3.4,4.06,4.96,0xe8e5dc,'hibGuard')
   flat(35,35.28,-3.44,3.4,4.06,0x433f36)
   for(let k=0;k<12;k++){
    const u=-2.94+k*.49
    front(35.05,u,u+.42,3.59,4.06,k%2?0xfff1ce:0xbc3621)
   }
  }
  const t=east?L:0
  front(t,-3.37,3.3,4.22,5.55,0x575a61)
  const lip=t+(east?-.055:.055)
  front(lip,-3.37,3.3,4.22,4.38,0x292b2c)
  front(lip,-3.37,3.3,5.26,5.48,0xa7a698)
  for(let i=0;i<20;i++){
   const u=-3.3+i*.33
   front(lip,u,u+.33,4.46,4.74,i%2?0xe5b839:0x272324)
  }
 }
}

// The view down the street is oblique to the two side-road crossings.
// Positions follow the kerb on each side of the surface fork, measured
// along (u) and across (v) the east portal. No markings on the ramp.
function sideStreets(e,quad){
 const len=Math.hypot(e.X-e.x,e.Z-e.z),dx=(e.X-e.x)/len,dz=(e.Z-e.z)/len
 const p=([u,v,h])=>[e.x+dx*u-dz*v,(v<0?3.25:3.125)+h,e.z+dz*u+dx*v]
 const panel=(a,b,c,d,color)=>quad(p(a),p(b),p(c),p(d),color,null,undefined,0,true)
 const strip=(a,b,v,w,h,color)=>panel([a,v,h],[b,v,h],[b,w,h],[a,w,h],color)
 const upright=(u,v,h,r=.065,color=0x313844)=>{
  panel([u-r,v,0],[u+r,v,0],[u+r,v,h],[u-r,v,h],color)
  panel([u,v-r,0],[u,v+r,0],[u,v+r,h],[u,v-r,h],0x626976)
  strip(u-r,u+r,v-r,v+r,h,0x98a2a7)
 }
 const rail=(a,b,v,c)=>{
  for(const u of [a,(a+b)*.5,b])upright(u,v,.89,.038,c)
  for(const h of [.42,.82])panel([a,v,h],[b,v,h],[b,v,h+.045],[a,v,h+.045],c)
 }
 // Kerb returns with a chamfer at each corner. A strip of raised paving
 // follows the crossing line. Paint stops at each return.
 for(const [a,b,v,dir] of [[5.04,8.99,-9.85,-1],[34.1,39.95,19.36,1]]){
  const f=v+dir*4.6
  for(const [x,s] of [[a,-1],[b,1]]){
   const x0=x+s*1.15,x1=x+s*4.8,z=v+dir*1.1
   const A=[x0,v,.135],B=[x,v+dir*.95,.135],C=[x,f,.135],D=[x1,f,.135],E=[x1,v,.135]
   panel(A,B,C,D,0x4b5261);panel(A,D,E,E,0x484f5e)
   for(const [P,Q] of [[E,A],[A,B],[B,C]]){
    const U=[P[0]+s*.09,P[1]+dir*.1,.138],V=[Q[0]+s*.09,Q[1]+dir*.1,.138]
    panel([P[0],P[1],-.02],[Q[0],Q[1],-.02],Q,P,0x727681)
    panel(P,Q,V,U,0x9c9c9a)
   }
   strip(x+s*.2,x1,z+dir*1.35,z+dir*1.67,.145,0x9e783c)
   strip(x+s*.22,x+s*.77,z+dir*.29,z+dir*2.67,.147,0xb68f4a)
   for(let i=0;i<3;i++)upright(x+s*.89,z+dir*(.32+1.17*i),.92)
   rail(x+s*1.61,x1,v+dir*.3,s>0?0xb0b9bc:0x495261)
  }
  const n=v<0?4:6
  for(let i=0;i<n;i++){
   const x=a+(i+.5)*(b-a)/n
   strip(x-.23,x+.23,v+dir*1.21,v+dir*3.97,.038,0xabb3bd)
  }
 }
 rail(-11,-1,-7.45,0x697080)
 rail(14,25,-10.43,0x515965)
 rail(46,55,19.61,0x8c959b)
 // Low planted bed beside the right-hand crossing, leaving the slip
 // lane open. Keep the top slightly irregular under the existing tree.
 for(const [u,v,length] of [[20,20.1,8],[46,20.4,9]]){
  const a=u,b=u+length
  panel([a,v,0],[b,v,0],[b,v,.28],[a,v,.28],0x60646c)
  strip(a,b,v,v+1.1,.28,0x828585)
  for(let i=0;i<3;i++){
   const x=a+i*length/3,y=x+length/3,h=[.78,.87,.8][i],z=v+.13
   panel([x,z,.28],[y,z,.28],[y,z,h],[x,z,h],i===1?0x25372e:0x24332a)
   strip(x,y,z,z+.86,h,i===1?0x526644:0x485c3b)
   if(i===0)panel([x,z+.86,.28],[x,z,.28],[x,z,h],[x,z+.86,h],0x24332a)
  }
 }
}
