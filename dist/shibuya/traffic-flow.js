// Steering and right of way for non-player vehicles. All limits are
// distances along the vehicle's own route. Never push a body sideways.
const {sin,cos,abs,min,max,sqrt,atan,atan2}=Math
const clamp=(v,l,h)=>max(l,min(h,v))
export function followLimit(speed,free){
 return min(sqrt(speed*speed+5.4*free),max(0,speed+(free-speed*1.15)*.68))
}
// Axles in cars.js, measured from each model's origin in metres.
const rear=[1.415,1.27,1.415,1.5],front=[1.43,1.275,1.365,1.49]
export function sightDistance(a){return 1.9+.31*a.speed}
// Track a point ahead with the rear axle. Only a steering demand
// comes from the guide. Integrate the no-slip bicycle over an arc,
// then transform the rear axle back to the rendering pivot.
export function driveArc(a,aim,ds,dt){
 const i=a.kind??0,r=rear[i],wheelbase=front[i]+r
 const ux=sin(a.a),uz=-cos(a.a)
 const x=aim.x-a.x+r*ux,z=aim.z-a.z+r*uz
 const curvature=2*(ux*z-uz*x)/max(.01,x*x+z*z)
 const limit=min(.59,atan(3.35*wheelbase/max(1,a.speed*a.speed)))
 const desired=clamp(atan(curvature*wheelbase),-limit,limit)
 const old=(a.steer||0)*.45
 const wheel=old+clamp(desired-old,-.93*dt,.93*dt)
 const yaw=ds*Math.tan((old+wheel)*.5)/wheelbase
 const mid=a.a+yaw*.5
 const chord=abs(yaw)<1e-6?ds:ds*sin(.5*yaw)/(.5*yaw)
 return {x:a.x+chord*sin(mid)+r*(sin(a.a+yaw)-ux),
         z:a.z-chord*cos(mid)+r*(-cos(a.a+yaw)-uz),
         a:a.a+yaw,steer:wheel/.45}
}
// Project progress onto the route without ever correcting the body's
// position. Curves and lateral manoeuvres change the distance travelled.
export function progress(a,ref,ds){
 const error=(a.x-ref.x)*sin(ref.a)-(a.z-ref.z)*cos(ref.a)
 return ds*clamp(cos(a.a-ref.a)+error*.46,.45,1.55)/(ref.scale||1)
}
// Conservative footprint along both vehicle axes, including mirrors.
export function near(a,b,pad){
 const x=b.x-a.x,z=b.z-a.z
 if(abs(x)>6+pad||abs(z)>6+pad||abs(a.y-b.y)>2.5)return false
 const ax=sin(a.a),az=-cos(a.a),bx=sin(b.a),bz=-cos(b.a)
 const u=abs(ax*bx+az*bz),v=abs(ax*bz-az*bx)
 const len=2.45*(1+u)+1.06*v+pad,w=1.06*(1+u)+2.45*v+pad
 return abs(x*ax+z*az)<len&&abs(x*bx+z*bz)<len&&
   abs(z*ax-x*az)<w&&abs(z*bx-x*bz)<w
}
// Forecast the space occupied by both bumpers if the other driver
// brakes now. On a bend the nose can cross before the centrelines meet.
function reserveObstacle(a,room){
 if(room<=a.room){a.following=null;a.room=room}
}
function brakingRoom(a,b,along){
 if(along<0||along>25)return
 const line=a.preview??=a.look()
 for(const pose of line){
   if(pose.d>20)break
   // Use the reservation margin for a stationary body. A larger
   // braking margin can leave both cars waiting even when the
   // through lane is clear and the turning car has already yielded.
   if(near(pose,b,b.speed<.1?.33:.39)){
     reserveObstacle(a,max(0,pose.d-2.45))
     return
   }
 }
}
// Look for the first shared section of the two paths. Distances, not
// instantaneous headings, identify the leader even during a turn.
function reserve(a,b){
 const x=b.x-a.x,z=b.z-a.z
 if(abs(x)>55||abs(z)>55||abs(a.y-b.y)>5)return
 const dot=cos(a.a-b.a),d=x*sin(a.a)-z*cos(a.a),e=z*cos(b.a)-x*sin(b.a)
 if(d< -6&&e< -6)return
 // Even an unusually tight queue is directional: the trailing driver
 // must wait, but must never reserve the leading driver's way forward.
 // A close pair must not fall into the mutual crossing reservation.
 if(dot>.83&&abs(x*cos(a.a)+z*sin(a.a))<2.15&&abs(x*cos(b.a)+z*sin(b.a))<2.15){
   const aLeads=abs(d-e)<.002?a.id<b.id:d<e;
   const [rear,front]=aLeads?[b,a]:[a,b]
   const free=max(0,max(d,e)-6.6)
   rear.limit=min(rear.limit,followLimit(max(0,front.speed*dot),free))
   // Keep the nearest same-lane driver distinct from a fixed obstruction.
   if(free+1.15<rear.room){rear.room=free+1.15;rear.following=front}
   return
 }
 if(abs(x)<25&&abs(z)<25){
   brakingRoom(a,b,d);brakingRoom(b,a,e)
 }
 const pa=a.preview??=a.look(),pb=b.preview??=b.look()
 let da=Infinity,db=Infinity
 for(const p of pa){
   if(p.d>=da&&db===0)break
   for(const q of pb){
     if(p.d>=da&&q.d>=db)break
     if(abs(p.x-q.x)>6||abs(p.z-q.z)>6||abs(p.y-q.y)>2.5)continue
     if(near(p,q,.33)){da=min(da,p.d);db=min(db,q.d);break}
   }
 }
 // On opposing bends between close crossings the front axle cuts
 // inside the sampled lane. Allow for that sweep before either car enters.
 if(da===Infinity&&dot<0&&!a.nextBar&&!b.nextBar&&
    a.route?.zones?.some(z=>z.end>a.d&&z.start<a.d+24)&&
    b.route?.zones?.some(z=>z.end>b.d&&z.start<b.d+24)){
   for(const p of pa)for(const q of pb){
     if(abs(p.x-q.x)>7||abs(p.z-q.z)>7)continue
     if(cos(p.a-a.a)>.96&&cos(q.a-b.a)>.96)continue
     if(near(p,q,1.05)){da=min(da,p.d);db=min(db,q.d)}
   }
 }
 if(da===Infinity)return
 // A driver held at a signal cannot reserve the far side of the line.
 // The stationary footprint is still protected above by brakingRoom.
 if(a.clearing&&!b.clearing&&db>0&&da<14){reserveObstacle(b,max(0,db-3.1));return}
 if(b.clearing&&!a.clearing&&da>0&&db<14){reserveObstacle(a,max(0,da-3.1));return}
 if(a.signal&&a.speed<.3&&a.stop<da-1||b.signal&&b.speed<.3&&b.stop<db-1)return
 // A car already in the junction has priority. Else compare arrival
 // times, using a stable priority for nearly simultaneous entries.
 const ta=da/max(2,a.speed),tb=db/max(2,b.speed)
 if(da>7&&db>7&&abs(ta-tb)>2.7&&min(ta,tb)<2)return
 // Reserve from the first point of entry on each route, not the
 // nearest pair of centres. An oblique crossing can be 20 m long.
 const insideA=a.d<a.crossUntil||!!a.clearing,insideB=b.d<b.crossUntil||!!b.clearing
 const first=da!==db&&min(da,db)<=4?da<db:
   insideA!==insideB?insideA:
   a.signal!==b.signal?!a.signal:abs(ta-tb)<.38?a.id<b.id:ta<tb
 const yieldTo=first?b:a,other=first?a:b
 const free=max(0,(first?db:da)-3.1)
 // Both vehicles may be clearing successive crossings on oblique roads.
 // Pace the yielding car to reach the conflict after the other rear bumper,
 // retaining the full braking constraint if the other driver slows or stops.
 if(a.clearing&&b.clearing&&other.speed>1&&free<26){
   const untilClear=((first?da:db)+6)/other.speed
   yieldTo.limit=min(yieldTo.limit,free/(untilClear+1))
 }
 reserveObstacle(yieldTo,free)
}
// Final substep guard for crossing paths and simultaneous starts. Reject
// a conflicting advance without translating or rotating a stationary car.
export function protectMoves(list,cab){
 function hold(a){
   if(a.next===a.d)return false
   a.next=a.d;a.speed=a.accel=0;a.brake=true
   a.move={x:a.x,z:a.z,a:a.a,y:a.y,grade:a.grade,p:a.p,t:a.t,steer:a.steer}
   return true
 }
 if(cab)for(const a of list){
   if(near(a.move,cab,.12)&&!near(a,cab,.12))hold(a)
 }
 for(let k=0;k<list.length;k++){
   let changed=false
   for(let i=0;i<list.length;i++)for(let j=i+1;j<list.length;j++){
     const a=list[i],b=list[j]
     if(!near(a.move,b.move,.08))continue
     const first=a.d<a.crossUntil&&!(b.d<b.crossUntil)||a.speed>b.speed
     if(first&&!near(a.move,b,.08))changed=hold(b)||changed
     else if(!near(a,b.move,.08))changed=hold(a)||changed
     else if(!near(a.move,b,.08))changed=hold(b)||changed
     else if(!near(a,b,.08)){changed=hold(a)||changed;changed=hold(b)||changed}
   }
   if(!changed)break
 }
}
export function planFleet(list){
 for(const a of list){
   a.limit=Infinity;a.room=Infinity;a.preview=null;a.following=null
 }
 for(let i=0;i<list.length;i++)for(let j=i+1;j<list.length;j++)reserve(list[i],list[j])
}
export function roll(a,goal,room,dt){
 const v=a.speed
 room=max(0,min(room,a.room))
 goal=min(goal,a.greenPace??Infinity,a.limit,sqrt(4.4*room),1.35*room)
 // Only a stopped queue leaving a signal gets the stronger launch.
 // Blend back to normal throttle above 10 km/h. The leader, curve limit,
 // stop line and intersection reservations still bound the target.
 if(a.greenStart&&v<1.4)a.launchLeft=2.5
 const starting=a.launchLeft>0
 if(starting)a.launchLeft=max(0,a.launchLeft-dt)
 const boost=starting?clamp((5.5-v)/2.7,0,1):0
 const ceiling=1.95+1.1*boost
 const demand=clamp((goal-v)*1.75,-4.6,ceiling)
 // Bound comfort jerk and allow harder braking when the stopping
 // distance is shrinking. Never change speed by teleporting to a stop.
 const needed=v*v/(2*max(.01,room))
 const response=needed>3.5?min(-needed,demand):demand
 const jerk=needed>3.5?42:10+14*boost
 a.accel=clamp(a.accel+clamp(response-a.accel,-jerk*dt,jerk*dt),-7.2,ceiling)
 a.speed=max(0,v+a.accel*dt)
 if(a.speed<1e-5&&goal<.005)a.speed=0
 if(!a.speed)a.accel=0
 a.brake=a.speed<.16||a.accel<-.32
 const travel=(v+a.speed)*.5*dt
 if(travel>=room){a.speed=a.accel=0;a.brake=true;return room}
 return travel
}

// Pick only the first car ahead on the same street. Project the chord
// onto the average heading to tolerate a gentle bend between vehicles.
export function taxiLeader(s,cars){
 const c=s.car
 if(!s.taxi||!c||s.visit||s.streetWalk||c.speed<.5)return null
 let first=null,range=46
 const ux=sin(c.a),uz=-cos(c.a)
 for(const b of cars){
   const x=b.x-c.x,z=b.z-c.z,d=ux*x+uz*z
   if(d<=0||d>=range||abs(b.y-c.y)>2.5||cos(c.a-b.a)<.94)continue
   const side=x*cos(c.a)+z*sin(c.a),back=x*cos(b.a)+z*sin(b.a)
   if(abs(side+back)>3.6||abs(side)>3.8||abs(back)>3.8)continue
   first=b;range=d
 }
 return first
}
// Add up to 10 km/h to the free-road target. Fade it away with
// distance so opening a gap cannot cause an abrupt brake application.
// The actual acceleration, bends, signals and queues are handled downstream.
export function taxiPace(b,base,gap,dt,highway=false){
 const blend=clamp(((highway?76:46)-gap)/(highway?24:14),0,1)
 const target=10/3.6*blend*blend*(3-2*blend)
 const old=b.taxiBoost||0
 b.taxiBoost=old+clamp(target-old,-.75*dt,1.65*dt)
 return base+b.taxiBoost
}

// Only the taxi autopilot uses this brake indication. Ignore small speed
// corrections, light immediately for real braking, bridge short releases.
export function taxiBrake(controller,speed,next,dt,stopped=false){
 const decel=(speed-next)/dt
 if(stopped||decel>=.55||(controller.brakeHold>0&&decel>.2)){
   controller.brakeHold=.36
 }else controller.brakeHold=max(0,(controller.brakeHold||0)-dt)
 return controller.brakeHold>0
}
