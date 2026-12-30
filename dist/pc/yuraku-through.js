import {ground} from './altitude.js'
import {lowRoad} from './hibiya-cut.js'
// The single-height street mesh stays on the surface. Separate faces
// carry the tunnel below it, with an aperture for each inclined ramp.
export function surface(net,roads){
 for(let i=0;i<roads.length;i++){
  const e=roads[i]
  if(e.id===4137||e.id===961||lowRoad(e.id)){
   roads[i]={...e,y:ground(e.x,e.z),Y:ground(e.X,e.Z),through:true,apron:0,exit:0}
  }
 }
 const middle=roads.find(e=>e.id===4137&&e.name==='日比谷地下道')
 if(!middle)return
 const exit=net.edge(5738)
 if(exit.name!=='晴海通り')return
 // Both routing edges end at one junction node. Render the right
 // strip up to the cross street at its own lateral offset, otherwise
 // the converging edges leave a triangular pavement across the turn.
 const index=roads.findIndex(e=>e.id===exit.id)
 if(index>=0){
  const cross=net.edge(8430),dx=exit.X-middle.x,dz=exit.Z-middle.z
  const ux=cross.x-exit.X,uz=cross.z-exit.Z
  const t=((exit.x-exit.X)*dz-(exit.z-exit.Z)*dx)/(ux*dz-uz*dx)
  if(t>0&&t<1)roads[index]={...exit,X:exit.X+t*ux,Z:exit.Z+t*uz,Y:exit.Y+t*(cross.y-exit.Y)}
 }
 // Keep the paving over the covered section up to the right turn.
 roads.unshift({...middle,x:middle.X,y:middle.Y,z:middle.Z,i:middle.j,
   X:exit.X,Y:exit.Y,Z:exit.Z,j:exit.j,name:exit.name,exit:undefined})
}

// Override only a full Ginza -> viaduct -> Forum approach. Preserve
// original navigation stations, signal references and the turn itself.
export function fixThrough(path,line,length){
 for(let i=1;i<path.length;i++){
  if(path[i].seg?.id!==5735||path[i-1].seg?.id!==5742)continue
  let end=i
  for(const id of [5735,5736,5737,5738]){
   if(path[end]?.seg?.id!==id)break
   while(path[end]?.seg?.id===id)end++
  }
  if(path[end]?.seg?.id!==8430||path[end-1].seg.id!==5738)continue
  const a=path[i].seg,b=path[end-1].seg
  const len=Math.hypot(b.X-a.x,b.Z-a.z)
  if(len<120||len>129)continue
  const dx=(b.X-a.x)/len,dz=(b.Z-a.z)/len
  let start=i
  while(start>0&&path[i].axisStart-path[start].axisStart<48&&path[start-1].seg?.name==='晴海通り')start--
  const station=p=>(p.x-a.x)*dx+(p.z-a.z)*dz
  // The tunnel runs along the origin line. The ground-level outbound
  // carriageway lies to its right, still left of the opposing carriageway.
  const right=5.65
  const first=path[start],before=path[start-1]||first
  const span=-station(first),side=(first.z-a.z)*dx-(first.x-a.x)*dz
  const slope=(before.dz*dx-before.dx*dz)/Math.max(.8,before.dx*dx+before.dz*dz)
  // Intersect the right surface lane with the outgoing lane, rather than
  // steering back to the shared centre node immediately before turning.
  const turn=path[end],ux=turn.X-b.X,uz=turn.Z-b.Z
  const t=right/(uz*dx-ux*dz)
  if(!(t>0&&t<1&&span>0))continue
  const corner=len+t*(ux*dx+uz*dz)
  // Two cubic Hermite spans share a tangent at the fork. Keep the
  // lead-in inside 5742 and follow 5735 past the first wall at 18 m.
  const mouth=1.6,rate=.24,finish=23
  const mergeStart=path[i].axisStart-22
  function lateral(d){
   if(d<0){
    const u=Math.min(1,-d/span)
    return mouth+u*u*(3-2*u)*(side-mouth)-u*(1-u)*span*((1-u)*rate-u*slope)
   }
   if(d>=finish)return right
   const u=d/finish
   return mouth+u*u*(3-2*u)*(right-mouth)+u*(1-u)*(1-u)*finish*rate
  }
  let prev={x:first.x,y:first.y,z:first.z}
  for(let k=start;k<end;k++){
   const e=path[k],next=path[k+1]
   const d=k===end-1?corner:k===i-1?0:station(next)
   const w=lateral(d)
   const p={x:a.x+dx*d-dz*w,z:a.z+dz*d+dx*w,y:next.y}
   Object.assign(e,line(prev,p,e.start,e.seg,e.index),{fixedThrough:true})
   // Before committing, reuse the adjacent traffic check. The right
   // indicator is off as we pass underneath the railway.
   if(k<i&&e.axisStart<=mergeStart){
    e.mergeWidth=right
    e.mergeStart=mergeStart
    e.turnSide=1
   }
   if(e.seg?.id!==5736)e.mergeRight=true
   prev=p
  }
  Object.assign(turn,line(prev,{x:turn.X,y:turn.Y,z:turn.Z},turn.start,turn.seg,turn.index),{mergeRight:true})
  length=path[start].start
  for(let k=start;k<path.length;k++){
   const e=path[k];e.start=length;length+=e.len;e.end=length
  }
  i=end
 }
 return length
}
