import {exitDistance} from './queue.js?v=194'
// Store the intervals of a driver's curved path which overlap painted crossings.
// Stop targets live on that path too, even when the stop line is on a prior link.
import {stopLines} from './lights.js?v=gridlock98'
import {stripes} from './crosswalks.js'
import {tourPaint} from './tour-paint.js'
import {near} from './traffic-flow.js?v=122'
const {abs,min,max,hypot,sin,cos}=Math
function clipZone(zones,a,b,x,z,u,v,width,depth){
 const dx=b.x-a.x,dz=b.z-a.z,l=hypot(dx,dz)
 if(l<.001)return
 const side=abs(dx*v-dz*u)/l,along=abs(dx*u+dz*v)/l
 let lo=0,hi=1
 for(const [from,delta,r] of [
   [(a.x-x)*u+(a.z-z)*v,dx*u+dz*v,depth+1.1*side],
   [(a.x-x)*v-(a.z-z)*u,dx*v-dz*u,width+1.1*along]
 ]){
   if(abs(delta)<1e-6){if(abs(from)>r)return;continue}
   const i=(-r-from)/delta,j=(r-from)/delta
   lo=max(lo,min(i,j));hi=min(hi,max(i,j))
   if(lo>hi)return
 }
 const start=a.d+lo*(b.d-a.d),end=a.d+hi*(b.d-a.d)
 const last=zones.at(-1)
 if(last&&last.end+.25>=start){last.start=min(last.start,start);last.end=max(end,last.end)}
 else zones.push({start,end})
}
const cached=new WeakMap()
export function westZones(path){
 if(cached.has(path))return cached.get(path)
 const zones=[]
 for(let i=1;i<path.length;i++)for(const [x,z,X,Z,w] of stripes){
   const a=path[i-1],b=path[i]
   if(min(a.x,b.x)>225||max(a.x,b.x)<48||min(a.z,b.z)>50||max(a.z,b.z)<-30)continue
   const l=hypot(X-x,Z-z)
   clipZone(zones,a,b,(x+X)/2,(z+Z)/2,(X-x)/l,(Z-z)/l,w/2,l/2)
 }
 for(const bar of stopLines(path)){
   if(bar.id>6)continue
   const entry=bar.d+2.6
   for(const z of zones)if(z.start>=bar.d-4&&z.start<bar.d+21){
     z.start=min(z.start,entry)
     if(bar.id>=4)z.end=max(z.end,bar.d+34)
   }
 }
 cached.set(path,zones);return zones
}
export function roadZones(net,zones){
 let X=Infinity,Z=Infinity,nearby=[]
 return (a,b)=>{
   if(!net)return
   if(abs(X-a.x)>18||abs(Z-a.z)>18){
     X=a.x;Z=a.z;nearby=[]
     for(const e of net.near(X,Z,23)){
       if(e.rank<2||e.bridge||e.tunnel)continue
       const l=hypot(e.X-e.x,e.Z-e.z),layout=tourPaint(e.id)
       if(l<.1)continue
       const u=(e.X-e.x)/l,v=(e.Z-e.z)/l
       for(const i of [0,1]){
         const links=net.links(i?e.j:e.i)
         const r=layout?.[i]??(links.length<3?0:max(e.width/2,...links.map(k=>net.edge(k.id)).filter(q=>q.rank>0&&!q.tunnel).map(q=>q.width/2)))
         if(!r)continue
         const left=max(0,r+(layout ? .15 : .52)),right=min(l,r+(layout?3.08:3.6))
         if(right<=left)continue
         const t=i?l-(left+right)/2:(left+right)/2
         nearby.push({x:e.x+u*t,z:e.z+v*t,y:e.y+(e.Y-e.y)*t/l,u,v,w:e.width/2,h:(right-left)/2})
       }
     }
   }
   for(const q of nearby){
     if(abs(a.y-q.y)>2.5||abs(a.x-q.x)>q.w+4||abs(a.z-q.z)>q.w+4)continue
     clipZone(zones,a,b,q.x,q.z,q.u,q.v,q.w,q.h)
   }
 }
}
// A queue on the far side must leave room for our rear bumper. Work back
// through adjacent crossings instead of stopping in a gap shorter than a car.
// The stopping distance is a centre position. Expand every crossing for
// both bumpers, then move an unsafe target back to the last usable gap.
// Once inside, a courtesy buffer must never pull the target back under
// the vehicle. The actual obstacle and the signal remain hard limits.
function cityStop(a,zones,space,time,flowRoom){
 const hard=min(space,a.room)
 // Only waive the second timer for a newly green, fully clear exit.
 if(a.greenStart&&hard>=exitDistance(a,a.greenStart)&&a.holdZone?.start<=a.greenStart.d+2*a.greenStart.gate.setback){
   a.holdZone=a.freeSince=null
 }
 // A moving lead car governs following speed, not a second stop at
 // the paint. Only screening the crossing uses its verified clear exit.
 let target=min(space,max(hard,flowRoom))
 for(let i=a.route.bars.length-1;i>=0;i--){
   const b=a.route.bars[i]
   if(b.commit)continue
   const entry=b.d-a.d-4.8
   if(entry< -1.4||entry>36)continue
   if(target<exitDistance(a,b))target=min(target,max(0,entry))
 }
 for(let i=zones.length-1;i>=0;i--){
   const z=zones[i],before=z.start-a.d-3.65
   if(before<-.9||before>target||target>z.end-a.d+3.15)continue
   target=max(0,before)
   if(before<10&&a.holdZone!==z){a.holdZone=z;a.freeSince=null}
 }
 if(a.holdZone){
   const gap=a.holdZone.start-a.d-3.65
   if(gap<-.9||!zones.includes(a.holdZone))a.holdZone=null
   else if(target<=gap+.05)a.freeSince=null
   else {
     a.freeSince??=time
     if(time-a.freeSince<.55)target=min(target,max(0,gap))
     else a.holdZone=null
   }
 }
 let clear=0
 for(const z of zones){
   if(z.start-a.d>clear+2.95)break
   clear=max(clear,z.end-a.d+2.95)
 }
 for(const b of a.route.bars)if(b.commit&&b.d-a.d> -6)clear=max(clear,b.d-a.d+7)
 return min(hard,max(target,clear))
}
export function safeStop(a,zones,space,time,flowRoom=0){
 if(a.route)return cityStop(a,zones,space,time,flowRoom)
 let room=min(space,a.room)
 // Do not treat the back of a departing queue as a parked car in
 // the crossing. Keep the actual headway, signal and conflict limits.
 const lead=a.following
 if(lead&&!a.signal&&!lead.signal&&!lead.away&&lead.speed>1.5&&lead.accel> -2.4&&space>a.room){
   const clear=min(space,a.room+5.45+min(lead.room,lead.stop??Infinity))
   if(!zones.some(z=>z.start-a.d-4.6<=room&&z.end-a.d+3.75>clear)){
     a.holdZone=a.freeSince=null
     return room
   }
 }
 // Wait for a stable opening. A fleeting gap between braking vehicles
 // must not cause a driver to start and then stop on the crossing.
 if(a.holdZone&&a.d<=a.holdZone.start-2.8&&zones.includes(a.holdZone)){
   if(room<=a.holdZone.end-a.d+3.35)a.freeSince=null
   else {
     a.freeSince??=time
     if(time-a.freeSince<.45)room=min(room,max(0,a.holdZone.start-a.d-4.6))
     else a.holdZone=null
   }
 }else a.holdZone=null
 if(!Number.isFinite(room))return space
 for(let i=zones.length-1;i>=0;i--){
   const z=zones[i],before=z.start-a.d-4.6
   if(before>room||z.end-a.d+3.75<room||before< -1.8)continue
   if(before<11&&a.holdZone!==z){a.holdZone=z;a.freeSince=null}
   room=max(0,before)
 }
 return room
}
// Predict the full body, including stationary taxis and oblique intersections.
// Reserve only the near part of the cab's actual lane, not its entire itinerary.
export function protectCab(a,s){
 const c=s.car
 if(!c||abs(c.y-a.y)>2.5||abs(c.x-a.x)>55||abs(c.z-a.z)>55)return
 const look=a.preview??=a.look()
 const path=s.autoDrive&&s.laneRoute
 const forward=sin(a.a)*(c.x-a.x)-cos(a.a)*(c.z-a.z)
 const dot=cos(c.a-a.a)
 // When already in the swept lane the cab must let this driver finish.
 // Braking in front of the cab would block both vehicles indefinitely.
 let first=Infinity
 for(const q of look){
   if(q.d>a.room+3)break
   if(forward>0&&near(q,c,.25)){
     a.room=min(a.room,max(0,q.d-2.35));break
   }
   if(!path||dot>.9||a.clearing)continue
   for(let j=s.laneIndex;j<path.length;j++){
     const p=path[j],d=p.d-s.laneD
     if(d>min(35,10+c.speed*3))break
     if(d<0||abs(q.x-p.x)>6||abs(q.z-p.z)>6)continue
     if(near(q,{x:p.x,y:p.y,z:p.z,a:Math.atan2(p.nz,p.nx)},.5)){
       if(!q.d)return
       if(d<=7||d/max(2,c.speed)<q.d/max(2,a.speed)+2){
         first=q.d;break
       }
     }
   }
   if(isFinite(first)){a.room=min(a.room,max(0,first-2.5));break}
 }
}

// Use the same swept corners for an approaching taxi. A cab cannot drive
// through an NPC already stopped across its lane, even if its speed is zero.
export function cabRoom(s){
 const c=s.car
 if(!s.taxi||!s.autoDrive||!s.laneRoute)return Infinity
 const ahead=min(23,6+c.speed*1.6)
 let room=Infinity
 for(const a of s.traffic){
   if(!a.visible||abs(a.y-c.y)>2.5)continue
   const x=a.x-c.x,z=a.z-c.z,forward=x*sin(c.a)-z*cos(c.a)
   if(forward<.5||forward>ahead+5||abs(x*cos(c.a)+z*sin(c.a))>9)continue
   const dot=cos(a.a-c.a)
   if(dot>.96&&a.speed>=c.speed&&forward>6)continue
   if(dot>.87&&abs(x*cos(c.a)+z*sin(c.a))<1.9&&forward>6.8)continue
   for(let d=.3;d<=min(room,ahead);d+=.85){
     const pose={x:c.x+d*sin(c.a),z:c.z-d*cos(c.a),a:c.a,y:c.y}
     if(!near(pose,a,.12))continue
     if(dot>.8&&a.speed>.5&&d>1.2&&d>1+(c.speed-a.speed)*.8)break
     if(d<=.31&&near(c,a,.12)&&!near(pose,a,0))break
     room=min(room,max(0,d-.95));break
   }
 }
 return room
}
