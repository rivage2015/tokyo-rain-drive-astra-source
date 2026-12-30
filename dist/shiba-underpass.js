// The short covered road through Shiba Park. The path is edge 1503
// (30.82 m), with a service junction 24.75 m west of the portal.
// All dimensions apart from the mapped centreline are estimates.
const len=Math.hypot(30.5,4.4),dx=30.5/len,dz=4.4/len
const along=(x,z)=>(x-4396.3)*dx+(z-327.4)*dz
const across=(x,z)=>(z-327.4)*dx-(x-4396.3)*dz
const near=(x,z)=>x>4321&&x<4552&&z>303&&z<365
const clamp=t=>Math.max(0,Math.min(1,t))
function level(t){
 if(t< -24.75)return 6.125+(7.7825-6.125)*clamp((-24.75-t)/48.96)
 if(t<0)return 5.25-.875*t/24.75
 return t<len?5.25-.25*t/len:5+1.0281*clamp((t-len)/124.34)
}
export function shibaClear(x,z){
 if(!near(x,z))return false
 const t=along(x,z)
 return t> -68&&t<len+86&&Math.abs(across(x,z))<7.4
}
// Cut the DEM mesh back to the inner face of the retaining walls.
// Leave the south service-road turnout open on the western ramp.
export function shibaBed(x,z,y){
 if(!near(x,z))return y
 const t=along(x,z),u=across(x,z)
 if(t< -72||t>len+106||Math.abs(u)>6.8)return y
 if(u>2.4&&Math.abs(t+24.75)<4.2)return y
 const f=clamp((6.8-Math.abs(u))/1.25)*clamp((t+72)/10)*clamp((len+106-t)/18)
 return y+(level(t)-y)*f
}
// The chase eye crosses the portals later than the bonnet. Lower the
// boom progressively on either approach, even in the wide camera.
export function shibaLens(c){
 if(!near(c.x,c.z))return 0
 const t=along(c.x,c.z)
 if(t< -33||t>len+33||Math.abs(across(c.x,c.z))>4)return 0
 const f=clamp((Math.min(t,len-t)+33)/17)
 return f*f*(3-2*f)
}
export function shibaWall(x,z,y){
 if(!near(x,z))return false
 const t=along(x,z),u=across(x,z)
 if(t< -63||t>len+89||Math.abs(u)>5||Math.abs(u)<=3.52)return false
 if(u>0&&t> -29&&t< -20.5)return false
 const height=t<0?5.08+4.44*t/63:t>len?5.08-4.41*(t-len)/89:4.86
 return y<level(t)+height+.16
}
export function shibaUnderpass({net,quad,glow,texture}){
 const edge=net.edge(1503)
 if(!edge?.tunnel||edge.i!==1606||edge.j!==1607)return
 const point=(t,u,h)=>[edge.x+t*dx-u*dz,level(t)+h,edge.z+t*dz+u*dx]
 const face=(a,b,c,d,col,tex)=>quad(point(...a),point(...b),point(...c),point(...d),col,tex)
 const flat=(a,b,u,v,h,col)=>face([a,u,h],[b,u,h],[b,v,h],[a,v,h],col)
 const wall=(a,b,u,lo,hi,col,tex)=>face([a,u,lo],[b,u,lo],[b,u,hi],[a,u,hi],col,tex)
 const front=(t,l,r,b,h,col)=>face([t,l,b],[t,r,b],[t,r,h],[t,l,h],col)
 // Horizontal joints, damp lower panels, and the pool of light under each fitting.
 texture('shibaLining',256,192,g=>{
   const base=g.createLinearGradient(0,0,0,192)
   for(const [v,c] of [[0,'#615d56'],[.17,'#b2a994'],[.53,'#969182'],[.87,'#817c72'],[1,'#484846']])base.addColorStop(v,c)
   g.fillStyle=base;g.fillRect(0,0,256,192)
   const light=g.createRadialGradient(128,12,5,128,12,124)
   light.addColorStop(0,'#ffe5afaa');light.addColorStop(1,'#ffd48a00')
   g.fillStyle=light;g.fillRect(0,0,256,192)
   for(let i=0;i<192;i+=12){
     g.fillStyle='#2b2c3235';g.fillRect(0,i,256,1)
     for(let j=0;j<256;j+=32)g.fillRect(j,i,1,12)
   }
   g.fillStyle='#655f54';g.fillRect(0,116,256,6)
   g.fillStyle='#f1e0b8';g.fillRect(0,115,256,1)
 })
 const n=6,step=len/n,H=4.86,W=3.68
 flat(0,len,-W,W,H,0x464541)
 flat(0,len,-7,7,H+1,0x314031)
 for(const side of [-1,1]){
   const s=u=>side*u
   const curb=(a,b)=>{
     wall(a,b,s(1.98),-.18,.17,0x736e67)
     flat(a,b,s(1.98),s(W+.13),.17,0x918a7e)
     flat(a,b,s(1.98),s(2.1),.179,0xc1b9a3)
     flat(a,b,s(2.42),s(2.59),.181,0xc19b4d)
   }
   curb(0,len)
   flat(0,len,s(W),s(W+.45),H+.01,0x59544a)
   wall(0,len,s(W),-.6,.44,0x484940)
   wall(0,len,s(W-.015),.44,.5,0xb9ad92)
   wall(0,len,s(W-.38),H-.2,H-.11,0x867d6a)
   face([0,s(W),4.38],[len,s(W),4.38],[len,s(W-.47),H],[0,s(W-.47),H],0x726b5b)
   for(let i=0;i<n;i++){
     const a=i*step,b=a+step,t=a+step*.5
     wall(a,b,s(W),.435,4.4,0xffffff,'shibaLining')
     wall(a,a+.043,s(W-.01),.5,4.4,0x514d44)
     flat(t-1,t+1,s(2.58),s(2.97),H-.072,0x252831)
     flat(t-.86,t+.86,s(2.65),s(2.90),H-.096,0xffedbe)
     wall(t-.86,t+.86,s(2.65),H-.1,H-.07,0xffdc97)
     glow(...point(t,s(2.75),H-.124),0xffce85,1.18)
   }
   // Taper at the ends of the cut. The level path on the north
   // and the park above the roof must not project into the carriageway.
   for(const [a,b,lo,hi] of [[-63,-29,.64,3.22],[-29,-24.75,3.22,3.38],[-24.75,-20.5,3.38,3.62],[-20.5,0,3.62,5.08],[len,len+44,5.08,3.58],[len+44,len+89,3.58,.67]]){
     if(side===1&&a>=-29&&b<=-20.5)continue
     curb(a,b)
     const count=Math.ceil((b-a)/5.5)
     for(let i=0;i<count;i++){
       const l=a+(b-a)*i/count,r=a+(b-a)*(i+1)/count
       const h=lo+(hi-lo)*i/count,k=lo+(hi-lo)*(i+1)/count
       face([l,s(W),h],[r,s(W),k],[r,s(W),-.25],[l,s(W),-.25],0xbfc3c8,'moatStone')
       face([l,s(W),h],[r,s(W),k],[r,s(W+2.68),k-.22],[l,s(W+2.68),h-.22],0x3e5035)
       face([l,s(W-.065),h],[r,s(W-.065),k],[r,s(W-.065),k+.16],[l,s(W-.065),h+.16],0x99968a)
       face([l,s(W-.065),h+.16],[r,s(W-.065),k+.16],[r,s(W+.4),k+.16],[l,s(W+.4),h+.16],0xc1bbaa)
       face([l,s(W+.48),h+.15],[r,s(W+.48),k+.15],[r,s(W+.48),k+.47],[l,s(W+.48),h+.47],i%2?0x33513a:0x2d4833)
     }
   }
 }
 for(let i=0;i<=n;i++)flat(i*step-.04,i*step+.04,-3.25,3.25,H-.012,0x2f3132)
 for(const [t,dir] of [[0,-1],[len,1]]){
   front(t,-7,7,H,H+1,0x878578)
   front(t+dir*.035,-7,7,H,H+.17,0x414543)
   front(t+dir*.06,-7,7,H+.91,H+1.08,0xb8b19f)
   front(t,-7,7,H+1,H+1.49,0x2f472d)
   for(const side of [-1,1]){
     front(t,side*W,side*7,-.45,H,0x8a897e)
     front(t+dir*.015,side*W,side*(W+.42),0,H,0xa9a595)
     front(t+dir*.02,side*(W+.08),side*(W+.31),.33,1.44,0x353739)
     for(let i=0;i<3;i++)front(t+dir*.024,side*(W+.08),side*(W+.31),.46+i*.32,.6+i*.32,0xf3b747)
   }
 }
}
