// GINZA 0: Chuo-dori via the short Kojunsha-dori link and back.
// Work in the receiving lane's frame, independent of the tour's start.
import {taxiPose} from './taxi-lane.js'
const {abs,cos,max,min,hypot,sqrt}=Math
export function ginzaReturn(path){
 const i=path.findIndex((p,k)=>p.seg?.id===741&&path[k-1]?.seg?.id===6003&&path[k+1]?.seg?.id===4009)
 if(i<0||!path[i+2])return
 const link=path[i],out=path[i+2],mid=link.start+link.len/2
 const p=taxiPose(path,i,mid)
 // Project the apex onto the lane we join, then measure the actual
 // arc to that apex. Navigation stations stretch on this tight bend.
 const offset=(p.x-out.x)*out.dx+(p.z-out.z)*out.dz
 const entry=link.start-5.6
 let prev=p,arc=0
 for(let k=1;k<=24;k++){
   const d=mid-(mid-entry)*k/24,q=taxiPose(path,d<link.start?i-1:i,d)
   arc+=hypot(q.x-prev.x,q.z-prev.z)
   prev=q
 }
 return {entry,mid,exit:out.start,arc,limit:link.limit,
   x:out.x+offset*out.dx,z:out.z+offset*out.dz,dx:out.dx,dz:out.dz,a:out.a}
}
// During the sweep, the cab's forward vector can mistake a distant
// car in the receiving lane for an immediate perpendicular crossing.
export function returnTraffic(s,nav,style){
 const r=nav.ginzaReturn
 if(!r||!s.nightRun||nav.pos<r.entry-12||nav.pos>=r.exit)return
 const c=s.car,room=r.entry-nav.pos,pace=r.limit*sqrt(1-.13*style)
 const toApex=r.arc*max(0,min(1,(r.mid-nav.pos)/(r.mid-r.entry)))
 const earliest=toApex/pace+max(0,room)/max(pace,(c.speed+pace)*.5)
 // Bracket the time lost pulling away from rest. Use the earlier
 // arrival when following another car, the later one when going first.
 const start=max(0,1-c.speed/pace)
 const eta=earliest+start*1.4
 const before=max(0,earliest+start*.85-1.05)
 let hold=false,clear,first
 for(const a of s.traffic||[]){
   if(!a.visible||abs(a.y-c.y)>2.5||a.pass||cos(a.a-r.a)<.96)continue
   const x=r.x-a.x,z=r.z-a.z,along=x*r.dx+z*r.dz
   if(abs(x*r.dz-z*r.dx)>2.35||along< -14)continue
   const v=max(0,a.speed)
   // Require an extra 0.2 s when choosing a new opening. Rechecking
   // at the physics rate between traffic frames must not pulse the brake.
   const clearsBy=max(0,before-(s.returnPlan?.first?.has(a)?0:.2))
   // The cab must reach the merge a full car length and a gap ahead.
   // Separately require braking room (0.35 s reaction, 2.7 m/s²).
   // Both clocks start now. Recheck as the approaching driver slows.
   if(along>6.6+v*max(eta,.35+v/5.4)){
     if(room<0)(clear??=new Set()).add(a)
   }else if(v>=1&&along+7<=v*clearsBy&&(!a.signal||a.stop>along+7)){
     // A car that clears the exit before we arrive has priority.
     if(along> -7)(first??=new Set()).add(a)
   }else if(room>=0)hold=true
 }
 // Reserve the turn only when we can actually enter. The first few
 // metres of lane are slightly shorter than their navigation stations.
 return {clear,first,room:hold?room*.90:Infinity,holdAt:hold?r.entry:Infinity}
}
