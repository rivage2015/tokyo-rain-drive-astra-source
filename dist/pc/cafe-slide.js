// Manual café walking only. Input is a world-space displacement (at most
// 15 ms of travel), never an angle applied to the visitor's camera.
import * as visitor from './cafe-path.js'
import {walkRadius} from './cafe-layout.js'

const {abs,hypot,max,cos,sin,PI}=Math
const arc=PI/12
export function createCafeSlide({canVisit,clearSegment}=visitor){
 let lastSide=0,lastX=0,lastZ=0
 return function step(x,z,dx,dz,door=.81){
  const distance=hypot(dx,dz)
  if(!distance){lastSide=0;return {x,z}}
  const ux=dx/distance,uz=dz/distance
  if(ux*lastX+uz*lastZ<.94)lastSide=0
  lastX=ux;lastZ=uz
  const start={x,z}
  function valid(p){
   // clearSegment assumes a fully open entrance. The moving glass can
   // narrow this gap, so check the actual opening throughout the step.
   if(abs(z)<walkRadius+distance&&door<.81){
    for(let j=1;j<=8;j++)if(!canVisit(x+(p.x-x)*j/8,z+(p.z-z)*j/8,door))return false
   }
   return clearSegment(start,p)
  }
  const direct={x:x+dx,z:z+dz}
  if(valid(direct)){lastSide=0;return direct}

  // Estimate first contact, even when starting several millimetres short.
  // Otherwise a long, flat wall could look like an open diagonal.
  const grazing=canVisit(direct.x,direct.z,door)
  let low=0,high=1
  for(let i=0;i<15;i++){
   const m=(low+high)/2
   if(grazing?valid({x:x+dx*m,z:z+dz*m}):canVisit(x+dx*m,z+dz*m,door))low=m
   else high=m
  }
  const cx=x+dx*low,cz=z+dz*low
  function probe(side,angle){
   const c=cos(angle),s=side*sin(angle)
   const a=ux*c-uz*s,b=uz*c+ux*s
   for(const r of [.001,.012,.035,.06])if(!canVisit(cx+a*r,cz+b*r,door))return null
   return {a,b,c,side}
  }
  function tangent(side){
   // Find the nearest clear direction on this side, then refine it so
   // the stride turns continuously along the jambs and posts.
   let angle,ray
   for(let n=1;n<=6;n++){
    angle=n*arc
    ray=probe(side,angle)
    if(ray)break
   }
   if(!ray)return null
   let lo=angle-arc
   for(let i=0;i<6;i++){
    const mid=(angle+lo)/2,candidate=probe(side,mid)
    if(candidate){angle=mid;ray=candidate}else lo=mid
   }
   let gain=ray.c
   if(gain<.35){
    // A gentle sideways nudge is useful only when it leads around a
    // nearby edge. Do not pull a visitor along an unbroken wall.
    for(let j=1;j<=15;j++){
     const r=j*.03,px=cx+ray.a*r,pz=cz+ray.b*r
     if(!canVisit(px,pz,door))break
     if(canVisit(px+ux*.052,pz+uz*.052,door)&&canVisit(px+ux*.105,pz+uz*.105,door)){
      gain=max(gain,.42-r*.18)
      break
     }
    }
   }
   if(gain<.015)return null
   // Spend only the remainder of the requested stride on the tangent.
   // If the chord grazes a curved edge, move one degree farther out.
   const length=distance*(1-low)*gain
   let p={x:cx+length*ray.a,z:cz+length*ray.b}
   if(!valid(p)){
    if(angle+PI/180>PI/2)return null
    const safer=probe(side,angle+PI/180)
    if(!safer)return null
    p={x:cx+length*safer.a,z:cz+length*safer.b}
    if(!valid(p))return null
   }
   // Keep a stable side in a tie. An intentional change overrides it.
   return {p,side,score:gain+.25*ray.c+(lastSide===side?.08:0)}
  }
  const a=tangent(lastSide||1),b=tangent(-(lastSide||1))
  const best=(!a||(b&&b.score>a.score))?b:a
  if(best){lastSide=best.side;return best.p}
  lastSide=0
  const end={x:cx,z:cz}
  return valid(end)?end:start
 }
}
