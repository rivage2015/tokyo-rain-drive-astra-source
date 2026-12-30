// Meiji-dori and Tamagawa-dori, Shibuya approach. Use the existing PLATEAU
// lot numbers and retain their roof spans. At street level a raster-clipped
// edge of the lot is not a sequence of shop windows or solid white walls.
// Entries are [support ring, first and last corner, number of openings].
// Column profiles, actual recess depths and colour are visual estimates.
const portals=new Map([
 [1360,[[0,3,10,2]]],
 [1366,[[0,2,15,3],[0,55,67,2]]],
 [1381,[[0,1,16,3]]],
 [1437,[[0,1,11,2],[1,2,12,2]]],
 [1450,[[1,2,16,3]]]
])

// Feed the same two sector batches as the city walls. No additional
// material, texture, per-frame pass or map changes in either renderer.
export function shibuyaPortals(id,ring,p,floorY,ground,emit){
 const list=portals.get(id)
 if(!list)return false
 const runs=list.filter(a=>a[0]===ring)
 if(!runs.length)return false
 const top=floorY,low=Math.min(...p.map(a=>ground(...a)))-.8
 for(const [,start,end,bays] of runs){
  const A=p[start],B=p[end],dx=B[0]-A[0],dz=B[1]-A[1],L=Math.hypot(dx,dz)
  const x=dx/L,z=dz/L
  const pos=(s,h,d)=>[A[0]+x*s-z*d,h,A[1]+z*s+x*d]
  const base=(s,d)=>{const [u,,v]=pos(s,0,d);return ground(u,v)}
  const depth=id===1437?3.18:3.65
  const box=(l,r,b,t,f,k,front,side,bottom,trim=false,closed=false)=>{
   const q=(...vs)=>emit(...vs,trim)
   const a=pos(l,b,f),c=pos(r,b,f),e=pos(r,t,f),g=pos(l,t,f)
   const A=pos(l,b,k),C=pos(r,b,k),E=pos(r,t,k),G=pos(l,t,k)
   q(a,c,e,g,front);if(closed)q(C,A,G,E,side)
   q(A,a,g,G,side);q(c,C,E,e,side)
   if(t<top-1.07)q(g,e,E,G,side)
   if(b>low)q(A,C,c,a,bottom)
  }
  // Recessed backing and returns close off the remaining footprint.
  const face=(l,r,f,k,col)=>emit(pos(l,low,f),pos(r,low,k),pos(r,top,k),pos(l,top,f),col,false)
  face(0,0,0,-depth,0x303843)
  face(0,L,-depth,-depth,0x1c2431)
  face(L,L,-depth,0,0x303843)
  box(.02,L-.02,top-.99,top,-.48,-2.02,0x42585c,0x303d4d,0x1c2631)
  box(.02,L-.02,top-1.06,top-.94,-.39,-2.1,0x819699,0x485465,0x263144)
  // Slim vertical stiffeners above the bearing pads.
  const at=i=>.94+(L-1.88)*i/bays
  for(let j=0;j<=bays;j++){
   const s=at(j),y=base(s,-1.33)
   for(const off of [-.48,.48]){
    const u=s+off
    emit(pos(u-.055,top-.94,-.415),pos(u+.055,top-.94,-.415),pos(u+.055,top-.05,-.415),pos(u-.055,top-.05,-.415),0x768991,true)
   }
   box(s-.58,s+.58,low,top-1,-.84,-1.98,0x69717d,0x384555,0x273038)
   box(s-.7,s+.7,low,y+.74,-.73,-2.08,0x3a4554,0x222c39,0x171f29)
   box(s-.73,s+.73,top-1.54,top-1.04,-.68,-2.1,0x4b5e67,0x2f3e4a,0x232e3c)
   box(s-.66,s+.66,y+.82,y+.93,-.74,-1.99,0xe1a04b,0xa16f39,0x6c4b2c,true)
   if(!j)continue
   const left=at(j-1)+.56,right=s-.56,mid=(left+right)/2
   const y0=base(mid,-depth)
   // Overhead light trays and rear service bays.
   box(left+.4,right-.4,top-1.23,top-1.05,-1.36,-1.74,0xabb4b8,0x566573,0xffdf9b)
   const panel=(l,r,b,t,d,col,trim=false)=>emit(pos(l,b,d),pos(r,b,d),pos(r,t,d),pos(l,t,d),col,trim)
   panel(left,right,y0+.35,y0+3.82,-depth+.07,0x2d3b47)
   panel(left+.11,right-.11,y0+.51,y0+3.67,-depth+.11,0x172333)
   panel(left+.11,right-.11,y0+3.24,y0+3.59,-depth+.15,0x849296)
   // The DEM rises toward the rear of the bay, particularly on the
   // north side of Route 246. Measure rail levels at the front edge.
   const yRail=base(mid,-.58)
   for(let k=1;k<4;k++){
    const u=left+k*(right-left)/4
    panel(u-.045,u+.045,y0+.51,y0+3.67,-depth+.19,0x505969,true)
    box(u-.047,u+.047,base(u,-.58)-.25,yRail+1.03,-.53,-.63,0x738899,0x3b4f5c,0x36465b,true,true)
   }
   for(const h of [.48,.96])box(left-.16,right+.16,yRail+h,yRail+h+.085,-.52,-.64,0xa2acb6,0x586b78,0x455160,true,true)
  }
 }
 for(let i=0;i<p.length;i++)if(!runs.some(([,start,end])=>i>=start&&i<end)){
  const [x,z]=p[i],[X,Z]=p[(i+1)%p.length]
  emit([x,low,z],[X,low,Z],[X,floorY,Z],[x,floorY,z],0x354353,false)
 }
 return true
}
