// Game tuning in m/s². Reserve some of the tyre budget for braking in a bend.
const wet={grip:7.2,lateral:5.6,brake:5.9,pull:4.85}
const dry={grip:9.6,lateral:7.2,brake:8.1,pull:6.1}
export const tyres=s=>s.rain===false?dry:wet
const {min,max,hypot,sqrt,abs}=Math
export function traction(t,v,k){
 const side=min(t.lateral,v*v*abs(k))
 return sqrt(t.grip*t.grip-side*side)
}
export function pull(t,v,k,force){
 return max(0,min(traction(t,v,k),t.pull,force))
}

// Reuse the actual driving line (including taxi lane offsets) without
// writing into the shared path. Sample across several points at tiny joins.
const plans=new WeakMap()
function build(path,t,through){
 const n=path.length,k=new Float64Array(n),v2=new Float64Array(n)
 for(let i=1;i<n-1;i++){
   let l=i-1,r=i+1
   const b=path[i]
   while(l>0&&b.d-path[l].d<2.5)l--
   while(r<n-1&&path[r].d-b.d<2.5)r++
   const a=path[l],c=path[r],x=b.x-a.x,z=b.z-a.z,u=c.x-b.x,w=c.z-b.z
   k[i]=2*abs(x*w-z*u)/max(.001,hypot(x,z)*hypot(u,w)*hypot(x+u,z+w))
   // Catch very short bends where a wide chord hides the peak curvature.
   if(b.nx!==undefined){
     const prev=path[i-1],ds=hypot(b.x-prev.x,b.z-prev.z)
     const turn=abs(Math.atan2(b.nz*prev.nx-b.nx*prev.nz,b.nx*prev.nx+b.nz*prev.nz))
     k[i]=max(k[i],turn/max(.15,ds))
   }
 }
 // Work backwards from the finish and every apex. Integrate available
 // braking over actual metres, leaving margin for the controller response.
 v2[n-1]=through?1e5:0
 for(let i=n-2;i>=0;i--){
   const a=path[i],b=path[i+1],ds=hypot(b.x-a.x,b.z-a.z)
   const curve=max(k[i],k[i+1])
   const brake=min(t.brake,traction(t,sqrt(v2[i+1]),curve))
   v2[i]=a.stop?0:min(t.lateral/max(curve,.00001),v2[i+1]+1.55*brake*ds)
 }
 // Include brake response time in the approach, without moving the
 // stop point or allowing the pilot to accelerate before the apex.
 const approach=v2.slice()
 for(let i=0;i<n-1;i++){
   const d=path[i].d+.28*sqrt(v2[i])
   for(let j=i+1;j<n&&path[j-1].d<d;j++){
     const span=path[j].d-path[j-1].d
     const u=min(1,(d-path[j-1].d)/max(.0001,span))
     approach[i]=min(approach[i],max(1,v2[j-1]+u*(v2[j]-v2[j-1])))
   }
 }
 return {t,through,k,v2:approach}
}
export function pace(path,i,d,t,through=false){
 let plan=plans.get(path)
 if(!plan||plan.t!==t||plan.through!==through){
   plan=build(path,t,through);plans.set(path,plan)
 }
 const j=min(i+1,path.length-1),u=max(0,min(1,(d-path[i].d)/max(.0001,path[j].d-path[i].d)))
 return {speed:sqrt(plan.v2[i]*(1-u)+plan.v2[j]*u),curve:max(plan.k[i],plan.k[j])}
}
