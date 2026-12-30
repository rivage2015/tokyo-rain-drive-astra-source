import {comfort} from './driving-style.js'
import {followLimit} from './traffic-flow.js'
// Speed and lateral targets for the city autopilot. No collision response.
// All coordinates are in metres. Positive offset is to the driver's right.
const {abs,min,max,cos,sin,sqrt,atan2}=Math
function clearLane(s,nav,leader,forward,offset){
 const c=s.car,road=s.road,w=road?.width||0
 // A pass must fit entirely before the next bend, junction or route end.
 if(!road||road.bridge||road.tunnel||w<(road.oneway?7:11.72))return false
 const ux=sin(c.a),uz=-cos(c.a)
 const margin=forward+25+10*comfort(s)
 if(nav.end-nav.pos<margin)return false
 const end=(road.X-c.x)*ux+(road.Z-c.z)*uz
 const start=(road.x-c.x)*ux+(road.z-c.z)*uz
 if(max(end,start)<margin)return false
 const lane=(c.x-road.x)*(-uz)+(c.z-road.z)*ux+offset
 if(lane>w*.5-1.23||(!road.oneway&&lane> -1.12))return false
 for(let i=nav.i;i<nav.path.length&&nav.path[i].start<nav.pos+margin;i++){
   if(nav.path[i].turnSide||nav.path[i].fixedThrough||cos(nav.path[i].a-c.a)<.989)return false
 }
 for(const other of s.traffic){
   if(other===leader||!other.visible||abs(other.y-c.y)>2.5)continue
   const dx=other.x-c.x,dz=other.z-c.z
   const along=dx*ux+dz*uz,side=dz*ux-dx*uz
   if(side< -2.3||side>offset+2.45)continue
   const closing=other.speed*cos(other.a-c.a)-c.speed
   if(along> -12-max(0,closing)*3&&along<margin+max(0,-closing)*2)return false
 }
 return true
}
// Reserve time to ease into braking before the constant-deceleration
// part of the approach. At 50 km/h allow about 68 m to a stopped queue.
export function approachSpeed(distance,speed=0){
 const a=1.8,lead=a*1.05
 return sqrt(speed*speed+2*a*max(0,distance)+lead*lead)-lead
}
// Preview traffic about to enter the junction. The actual right-of-way
// check still runs at the stop line. Brief gaps between crossing cars
// should not cause the taxi to accelerate and immediately brake again.
export function crossingPace(bar,d,cars,preview=2.2){
 const g=bar.gate
 for(const b of cars){
   if(!b.visible||b.speed<=.5||abs(b.y-g.y)>2.8)continue
   const ux=sin(b.a),uz=-cos(b.a)
   if(abs(g.u*ux+g.v*uz)>=.7)continue
   const x=g.x-b.x,z=g.z-b.z,along=x*ux+z*uz
   if(abs(x*uz-z*ux)>=g.width*.5+3||along<=-3)continue
   const enter=along-(g.setback-2.8)
   if(enter>0&&(enter>b.speed*preview||b.signal&&b.stop<enter))continue
   return approachSpeed(d)
 }
 return Infinity
}
export function planTraffic(s,nav,dt){
 nav.requiredBrake=0
 if(!s.taxi){nav.pass=null;nav.shift=nav.yaw=0;return Infinity}
 const c=s.car,v=max(0,c.speed),ux=sin(c.a),uz=-cos(c.a)
 let limit=Infinity,nearest=Infinity,leader,leadSide=0
 if(nav.path[nav.i]?.turnSide)nav.pass=null
 if(nav.path[nav.i]?.fixedThrough){nav.pass=null;nav.shift=nav.yaw=0}
 const step=nav.path[nav.i]
 // Before moving across a divider, leave a gap for an adjacent car
 // (including one catching up from behind). Keep following the planned
 // curve once committed, with the usual swept-body and lead-car checks.
 if(step?.mergeWidth&&abs(step.mergeWidth)>2.4){
   const distance=step.mergeStart-step.axisStart-(nav.pos-step.start)
   if(distance>=-1)for(const other of s.traffic||[]){
    if(!other.visible||abs(other.y-c.y)>2.5||cos(other.a-c.a)<.88)continue
    const x=other.x-c.x,z=other.z-c.z
    const side=(z*ux-x*uz)*step.turnSide,along=x*ux+z*uz
    if(side<2.05||side>abs(step.mergeWidth)+1.85)continue
    if(along< -6-max(0,other.speed-v)*2.5||along>8+max(0,v-other.speed)*2)continue
    limit=min(limit,approachSpeed(distance))
    nav.requiredBrake=max(nav.requiredBrake,v*v/(2*max(.2,distance)))
   }
 }
 const maneuver=nav.pass
 if(maneuver){
   const a=maneuver.car
   const ahead=(a.x-c.x)*ux+(a.z-c.z)*uz
   if(!a.visible||ahead< -7||cos(a.a-c.a)<.7||nav.end-nav.pos<14)nav.pass=null
   // A stopped driver may pull away while we are changing lanes.
   else if(a.speed>1&&ahead>6&&abs(nav.shift||0)<1.6)nav.pass=null
   else limit=min(limit,7.8)
 }
 for(const a of s.traffic||[]){
   if(!a.visible||abs(a.y-c.y)>2.5||a===nav.pass?.car)continue
   const dx=a.x-c.x,dz=a.z-c.z
   const d=dx*ux+dz*uz,side=dz*ux-dx*uz
   if(d<=0||d>max(46,7+v*1.3+v*v/3.6))continue
   const facing=cos(a.a-c.a)
   if(facing>.75){
     // Allow for the swept front corner when the cab turns across a merge.
     const envelope=2.18+Math.min(1.03,3.8*abs(sin(a.a-c.a)))
     if(d>=nearest||d+dx*sin(a.a)-dz*cos(a.a)<=0)continue
     if(abs(side)>envelope){
       // Brake for a moving car converging from the next lane before the
       // emergency body guard leaves both cars without room to advance.
       const lateral=a.speed*sin(a.a-c.a)
       if(abs(side)>8||d>max(12,v*2))continue
       if(abs(side)>5||side*lateral>=0||abs(side)-abs(lateral)*1.5>envelope){
         const taper=s.road?.width>=11.72&&s.road.name&&a.p?.e?.name===s.road.name&&
           facing>.96&&a.speed>2&&(a.preview||a.look?.())?.some(q=>q.d<=max(v,a.speed)*3.25&&
             q.p?.e?.width<11.72&&q.p.e.name===s.road.name&&cos(q.a-c.a)>.9&&
             abs((q.z-c.z)*ux-(q.x-c.x)*uz)<2.1)
         if(!taper)continue
       }
     }
     nearest=d;leader=a;leadSide=side
   }else if(facing>-.75&&a.speed>1&&!s.returnPlan?.clear?.has(a)){
     // Yield to a crossing vehicle only while its path conflicts with ours.
     const lateral=a.speed*sin(a.a-c.a),eta=-side/lateral
     if(eta<-.25||eta>4.5)continue
     const gap=d+a.speed*facing*eta
     if(gap>2&&gap<max(4,v)*(eta+1.12)+4&&gap>v*(eta-1.3)-3){
       limit=min(limit,approachSpeed(gap-6))
       // During a turn the projected crossing can move several metres
       // in one second. A distant car still gives us time to slow down.
       if(eta>0)nav.requiredBrake=max(nav.requiredBrake,min(v*v/(2*max(.2,gap-5)),v/max(.05,eta-1.45)))
     }
   }
 }
 // Confirm a persistent obstruction before passing. Brief queue
 // pauses and signal stops should not initiate a change of lane.
 if(nav.obstacle!==leader){nav.obstacle=leader;nav.waited=0}
 if(leader){
   nav.waited=leader.speed<.35&&!leader.signal?(nav.waited||0)+dt:0
   const offset=max(2.85,leadSide+2.75)
   if(!nav.pass&&nav.waited>=.42*comfort(s)&&leader.speed<.35&&!leader.signal&&nearest>max(11,v*1.65)&&nearest<32&&
      abs(nav.shift||0)<.08&&clearLane(s,nav,leader,nearest,offset)){
     nav.pass={car:leader,offset}
     limit=min(limit,7.8)
   }else{
     const speed=max(0,leader.speed*cos(leader.a-c.a))
     // Allow the eased brake to settle without creeping into the
     // stopped car's buffer. Release that metre as the queue pulls away.
     const free=max(0,nearest-6.6-max(0,1.15-speed*.35))
     // Leave room for both bumpers and add a time gap at cruising speed.
     const following=min(followLimit(speed,free),approachSpeed(free,speed))
     // When the leader is braking, anticipate where the queue will end.
     if(leader.signal&&isFinite(leader.stop))
       limit=min(limit,approachSpeed(free+leader.stop))
     if(v>speed)nav.requiredBrake=max(nav.requiredBrake,(v-speed)**2/(2*(free+.8)))
     limit=min(limit,following)
     if(free<.14&&speed<.1)limit=0
   }
 }
 const old=nav.shift||0,target=nav.pass?.offset||0
 const rate=min(1.85-.4*comfort(s),v*.29)
 const delta=max(-rate*dt,min(rate*dt,(target-old)*2.65))
 nav.shift=old+delta
 nav.yaw=atan2(delta,max(.001,v*dt))
 return limit
}
