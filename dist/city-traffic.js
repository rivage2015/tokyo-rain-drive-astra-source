import {entryTime,reviewQueue,exitDistance} from './queue.js'
import {safeStop,protectCab,roadZones} from './npc-safety.js'
import {greenPace,queueGreen,junctions,stopBar,waitAt,localPhase,green} from './junctions.js'
import {leftLane} from './taxi-lane.js'
import {setSignal,streetSignals} from './turn-signals.js'
import {protectMoves,driveArc,sightDistance,progress,followLimit,planFleet,roll,taxiLeader,taxiPace} from './traffic-flow.js'
const {min,max,cos,sin,hypot,atan2,abs,sqrt}=Math
const clamp=(t,l,h)=>min(h,max(t,l))
const turn=(a,b)=>atan2(sin(b-a),cos(b-a))
const smooth=t=>t*t*t*(10+t*(-15+6*t))
const node=p=>p.rev?p.e.i:p.e.j
// Form one continuous lane across short graph links. Smooth both the
// centreline bends and changes in the distance to the kerb. Bake the
// lane at metre intervals, then drive by actual distance along that line.
function route(p,start,advance,net){
 let axis=start-19,edge=p,base=0
 const points=[],bars=[],signals=streetSignals(),zones=[]
 const mark=roadZones(net,zones)
 let end=Infinity
 function raw(t){
   while(t>=base+edge.length&&end===Infinity){
     const q=advance({p:edge})
     const finish=base+edge.length
     if(!q){end=finish;break}
     // Do not weave across a straight road at every width measurement.
     // Keep the current lane while its centre still fits on the new link.
     const along=(q.x-edge.x)*edge.u+(q.z-edge.z)*edge.v
     const side=(q.z-edge.z)*edge.u-(q.x-edge.x)*edge.v
     const left=leftLane(q.e)+side
     if(cos(q.a-edge.a)>.9997&&abs(side)<1.4&&left<=q.e.width*.5-1.25&&
        (q.e.oneway||left>=1.22)&&abs(along-edge.length)<.25){
       q.x=edge.x+edge.u*edge.length;q.z=edge.z+edge.v*edge.length
     }
     base=finish;edge=q
   }
   const d=t-base
   return {x:edge.x+d*edge.u,z:edge.z+d*edge.v,y:edge.y+d*edge.grade,p:edge,t:d}
 }
 const window=[],arc=[]
 let length=0
 function extend(){
   while(window.length<25)window.push(raw(++axis))
   const m=window[12]
   let x=0,z=0,y=0,sum=0
   for(let i=0;i<25;i++){
     const q=window[i],w=(1-((i-12)/13)**2)**2
     x+=q.x*w;z+=q.z*w;y+=q.y*w;sum+=w
   }
   window.shift()
   x/=sum;z/=sum;y/=sum
   // A left turn shortens the inside lane. Round it again in physical
   // metres so a long offset on a wide road cannot create a hairpin.
   const last=arc.at(-1)
   const distance=last?last.distance+hypot(x-last.x,z-last.z):0
   arc.push({x,z,y,distance,p:m.p,t:m.t})
   if(arc.length===1)return
   while(arc.length>1&&arc[1].distance<distance-14)arc.shift()
   for(const point of arc){
     if(point.done||distance-point.distance<6)continue
     point.done=true
     let x=0,z=0,sum=0
     for(let i=0;i<arc.length;i++){
       const q=arc[i],delta=(q.distance-point.distance)/6
       if(abs(delta)>=1)continue
       const w=(1-delta*delta)**2*((arc[i+1]||q).distance-(arc[i-1]||q).distance)
       x+=w*(q.x-point.x);z+=w*(q.z-point.z);sum+=w
     }
     if(point.distance<6)continue
     append(point.x+x/sum,point.z+z/sum,point.y,point)
   }
 }
 function append(x,z,y,m){
   const prev=points.at(-1)
   if(prev){
     const span=hypot(x-prev.x,z-prev.z)
     if(span<.05)return
     length+=span
     prev.a=atan2(x-prev.x,prev.z-z)
     prev.grade=(y-prev.y)/span
   }
   const pt={x,z,y,d:length,p:m.p,t:m.t}
   points.push(pt)
   if(prev)mark(prev,pt)
   if(prev&&prev.p!==m.p){
     const id=node(prev.p),links=net.links(id)
     signals.add(length-m.t,turn(prev.p.a,m.p.a),links.length>2,prev.p.e.name,m.p.e.name)
     const gate=junctions(net).entrance(id,prev.p.e.id)
     if(gate){
       const bar=stopBar(gate,length-m.t,m.p.a,leftLane(m.p.e))
       bar.npc=true
       bars.push(bar)
     }
   }
   if(m.t>=m.p.length&&finish===Infinity)finish=length
 }
 let finish=Infinity
 function prepare(d){
   while(length<d+76&&length<finish+3)extend()
   while(points.length>4&&points[2].d<d-2)points.shift()
   while(zones.length&&zones[0].end<d-6)zones.shift()
   while(bars.length&&bars[0].d<d-10)bars.shift()
 }
 function pose(d){
   let l=0,h=points.length-2
   while(h-l>1){const mid=(h+l)>>1;if(points[mid].d<=d)l=mid;else h=mid}
   const a=points[l],b=points[l+1],len=b.d-a.d,u=clamp((d-a.d)/len,0,1)
   const before=points[l-1]||a
   const da=turn(a.a,before.a)*.5,db=turn(a.a,b.a)*.5
   // Cubic Hermite spline, with the body tangent taken from its derivative.
   const y0=sin(da),y1=sin(db)
   const offset=len*u*(1-u)*((1-u)*y0-u*y1)
   const slope=(1-u)*(1-3*u)*y0+u*(3*u-2)*y1
   const bend=((6*u-4)*y0+(6*u-2)*y1)/len
   return {x:a.x+(b.x-a.x)*u+offset*cos(a.a),z:a.z+(b.z-a.z)*u+offset*sin(a.a),
     y:a.y+(b.y-a.y)*u,a:a.a+Math.atan(slope),grade:a.grade,bend,p:a.p,t:a.t+u}
 }
 return {prepare,pose,bars,signals,zones,get finish(){return finish}}
}
function position(a,d){
 const p=a.route.pose(d),pass=a.pass
 if(pass){
   const t=clamp(min(d-pass.start,pass.end-d)/pass.run,0,1)
   const side=pass.width*smooth(t)
   const dy=pass.width*30*t*t*(1-t)*(1-t)/pass.run
   p.x+=side*cos(p.a);p.z+=side*sin(p.a)
   p.a+=Math.atan(dy)*(d>pass.end-pass.run?-1:1)
   p.bend+=pass.width*60*t*(1-t)*(1-2*t)/(pass.run**2)
   p.scale=hypot(1,dy)
 }
 return p
}
function overtake(a,b,along,side,list,c){
 const p=a.p,e=p.e
 if(a.nextBar&&a.nextBar.d-a.d<along+34||a.signal||a.pass||b.signal||b.pass||b.speed>.3||abs(side)>1.05||along<max(17,a.speed*1.8)||along>28||
    e.tunnel||e.bridge||e.width<(e.oneway?7:11.72)||p.length-a.t<along+29||
    abs(turn(a.a,p.a))>.025||cos(a.a-b.a)<.98)return
 const width=max(2.85,side+2.75),lane=width-leftLane(e)
 if(lane>e.width*.5-1.23||!e.oneway&&lane> -1.12)return
 const ux=sin(p.a),uz=-cos(p.a)
 for(const o of [...list,c]){
   if(o===a||o===b||abs(o.y-a.y)>2.5)continue
   const x=o.x-a.x,z=o.z-a.z,l=z*ux-x*uz,d=x*ux+z*uz
   if(l< -2.3||l>width+2.45)continue
   const closing=o.speed*cos(o.a-p.a)-a.speed
   if(d> -13-max(0,closing)*4&&d<along+27+max(0,-closing)*2)return
 }
 a.pass={start:a.d,end:a.d+along+24,run:16,width}
}
function approachSpeed(a){
       let limit=Infinity
       for(let d=0;d<=26&&a.d+d<a.route.finish;d+=1){
         const k=abs(position(a,a.d+d).bend)
         if(k>.006)limit=min(limit,sqrt(min(2.1/k,(.66/k)**2)+4.2*max(0,d-2.5)))
       }
       return limit
}
// Project the front corners against the actual painted line. The smoothed
// lane odometer is only an index: it drifts on turns and across short links.
export function bumperGap(a,g){
 const along=g.u*sin(a.a)-g.v*cos(a.a),side=g.u*cos(a.a)+g.v*sin(a.a)
 return (g.x-a.x)*g.u+(g.z-a.z)*g.v-g.setback-2.56*abs(along)-1.06*abs(side)
}
function distanceToBar(a,b){
 const d=b.d-a.d
 if(d>16)return d-3.55
 const g=b.gate,dx=g.x-a.x,dz=g.z-a.z
 if(g.barPose){
   const p=g.barPose
   return (p.x-a.x)*p.u+(p.z-a.z)*p.v-2.56*abs(p.u*sin(a.a)-p.v*cos(a.a))-1.06*abs(p.u*cos(a.a)+p.v*sin(a.a))-.94
 }
 // Short links can end before their stop line. Do not project the line
 // infinitely across unrelated lanes or commit just because the road bends.
 if(abs(dx*g.v-dz*g.u)>g.width*.5+1.1||g.u*sin(a.a)-g.v*cos(a.a)<.55){
   // Keep an extra approach margin on the preceding bend without
   // mistaking an infinite extension of the line for a green entry.
   return d-3.55-min(2,abs(g.u*cos(a.a)+g.v*sin(a.a))*3)
 }
 return bumperGap(a,g)-.94
}
// A moving queue can clear together. Require the same straight lane,
// a moving leader and enough downstream room for every car already
// ahead. This never increases the physical travel or headway limit.
function rollingQueue(a,heading,need){
 if(a.pass||cos(a.a-heading)<.95)return false
 let rear=a
 for(let i=0;i<8;i++){
   const front=rear.following
   if(!front||front.visible===false||front.pass||front.speed<1||front.accel<-.5||
      cos(front.a-heading)<.95)return false
   // Each gap beyond the normal 6.6 m spacing already contributes
   // to clearance. A second red light beyond a long gap need not
   // block a car that can fit behind the remaining queue.
   need-=max(0,rear.room-1.15)
   if(front.stop<need)return false
   if(front.room>=need)return true
   rear=front
 }
 return false
}
export function cityFleet(net,advance){
 let refresh=0
 function spawn(a,p,t,i,time){
   a.launchLeft=0;a.terminalWait=0;a.holdZone=a.freeSince=null;a.id=i;a.d=0;a.crossing=null;a.crossUntil=0;a.flowEnd=0;a.taxiBoost=0;a.route=route(p,t,advance,net);a.route.prepare(0)
   const p0=a.route.pose(0),rear=[]
   roadZones(net,rear)({...p0,d:-3,x:p0.x-3*sin(p0.a),z:p0.z+3*cos(p0.a)},p0)
   if(rear.length||a.route.zones.some(z=>z.start<=3.6&&z.end>=-3)){a.visible=false;return}
   setSignal(a,0,0)
   a.pass=null;a.accel=a.steer=0;a.speed=a.pace;a.visible=true;a.signal=a.brake=false
   Object.assign(a,position(a,0));a.scale=1;a.speed=min(a.pace,approachSpeed(a))
   // A newly visible vehicle must already be braking for a nearby light.
   for(const b of a.route.bars){
     const room=distanceToBar(a,b)
     if(room<0){a.visible=false;return}
     if(waitAt(b,room,time,a,[])){
       a.signal=true;a.speed=min(a.speed,sqrt(3.6*room),room)
       if(a.speed<a.pace)a.brake=true
       break
     }
   }
   a.look=()=>{
     const out=[]
     for(let d=0;d<=30&&a.d+d<=a.route.finish;d+=2){
       const q=position(a,a.d+d);q.d=d;out.push(q)
     }
     return out
   }
   refresh=0
 }
 function step(list,s,time,dt){
   const c=s.car,leader=taxiLeader(s,list)
   const vehicles=[c,...list]
   refresh-=dt
   for(const a of list){
     a.route.prepare(a.d)
     if(a.pass&&a.d>=a.pass.end)a.pass=null
     a.stop=max(0,a.route.finish-a.d-3);a.signal=false;a.nextBar=null;a.greenStart=null;a.greenPace=Infinity
     for(const bar of a.route.bars){
       if(bar.commit)continue
       const gap=distanceToBar(a,bar)
       if(gap<-.94){
         bar.commit=true
         a.crossing=bar.gate.group;a.crossTurn=bar.right
         a.crossUntil=bar.d+2*bar.gate.setback+5
         // Follow through the far zebra after nextBar advances to the next light.
         a.flowEnd=a.d+exitDistance(a,bar);a.flowHeading=bar.exit
         continue
       }
       a.nextBar??=bar
       // A queue can request a green extension, never a premature stop.
       const phase=localPhase(bar.gate,time)
       if(gap<32&&reviewQueue(bar,a,phase,green))refresh=0
       if(a.nextBar===bar&&a.speed<.6&&bar.missed>=2&&gap<20&&a.room>=exitDistance(a,bar))
         queueGreen(bar.gate,time,entryTime(a,gap,bar,time))
       const left=green-localPhase(bar.gate,time)
       // If cross traffic delayed a green start, replan at actual release.
       // safeStop will waive the duplicate delay only for a clear exit.
       const opening=bar===a.nextBar&&(bar.redWait||bar.queued)&&left>0&&gap<24
       bar.open=!waitAt(bar,Math.max(0,gap),time,a,vehicles)
       if(bar.open){
         if(bar===a.nextBar)a.greenPace=greenPace(left,gap,a.speed)
         if(opening){a.greenStart=bar;refresh=0}
         continue
       }
       a.signal=true;a.stop=min(a.stop,max(0,gap-1.05));break
     }
   }
   if(refresh<=0){
     for(const a of list){
       for(const b of list)if(a!==b&&b.speed<.3&&abs(a.y-b.y)<2.5){
         const x=b.x-a.x,z=b.z-a.z
         overtake(a,b,x*sin(a.a)-z*cos(a.a),x*cos(a.a)+z*sin(a.a),list,c)
       }
       a.curveLimit=approachSpeed(a)
     }
     for(const a of list)a.clearing=a.d<a.crossUntil||a.route.zones.some(z=>z.start<a.d+2.8&&z.end>a.d-2.8)
     planFleet(list)
     for(const a of list){
       const room=a.room
       protectCab(a,s)
       if(a.room<room)a.following=null
     }
     refresh=.1
   }
   for(const a of list){
     const gap=a===leader&&!a.signal&&!a.pass?hypot(c.x-a.x,c.z-a.z):Infinity
     const pace=taxiPace(a,a.pace,gap,dt)
     let goal=min(pace,a.curveLimit,a.pass?7.2:Infinity)
     const x=c.x-a.x,z=c.z-a.z,along=x*sin(a.a)-z*cos(a.a)
     const dot=cos(c.a-a.a),side=x*cos(a.a)+z*sin(a.a)
     if(abs(a.y-c.y)<2.5&&along>0&&along<34&&abs(side)<2.15&&dot>-.6&&
        along+x*sin(c.a)-z*cos(c.a)>0&&(dot>.6||along>=6||abs(side)<1.35))
       goal=min(goal,followLimit(max(0,c.speed*dot),max(0,along-6.6)))
     // Anticipate the player joining our lane before the two bodies
     // are side by side. This adjusts only the ambient driver's throttle.
     let space=a.stop
     if(along>0&&along<38&&abs(side)<15&&abs(a.y-c.y)<2.5){
       const lateral=c.speed*sin(c.a-a.a),closing=a.speed-c.speed*dot
       if(dot>.64&&closing>.2&&abs(side+lateral*min(2.6,along/closing))<2.45){
         goal=min(goal,followLimit(max(0,c.speed*dot),max(0,along-6.6)))
         if(abs(side)<2.4)space=min(space,max(0,along-5.45))
       }else if(dot<=.64&&dot>-.7&&abs(lateral)>.8){
         const eta=-side/lateral,cross=along+c.speed*dot*eta
         if(eta>0&&eta<3.1&&cross>5&&cross<a.speed*(eta+1.1)+5&&cross>max(0,a.speed*(eta-.65)))
           space=min(space,cross-5.5)
       }
     }
     // Meter the approach while the lead car clears the far crossing.
     // Never credit predicted motion as available stopping distance.
     const bar=a.nextBar
     const approachOpen=bar?.open&&bar.d-a.d<36
     const need=approachOpen?exitDistance(a,bar):a.flowEnd-a.d
     const flowing=a.room<need&&space>=need&&rollingQueue(a,approachOpen?bar.exit:a.flowHeading,need)
     if(approachOpen&&!flowing&&a.room<space&&a.room<need){
       const approach=bar.d-a.d-4.8
       if(approach>0&&approach<18)goal=min(goal,max(.24,approach*.43))
     }
     space=safeStop(a,a.route.zones,space,time,flowing?need:0)
     const step=roll(a,goal,space,dt)
     const ref=position(a,a.d)
     a.next=a.d+progress(a,ref,step)
     const aim=position(a,a.d+sightDistance(a))
     const guide=position(a,a.next)
     a.move=driveArc(a,aim,step,dt)
     a.move.y=guide.y;a.move.grade=guide.grade;a.move.p=guide.p;a.move.t=guide.t
   }
   protectMoves(list,c)
   for(const a of list){
     a.room=max(0,a.room-(a.next-a.d));a.d=a.next
     Object.assign(a,a.move)
     a.move=null
     // a.signal is the stop-light flag, independent of the turn lamps.
     const pass=a.pass
     const side=pass?(a.d<pass.start+pass.run?1:a.d>=pass.end-pass.run-6?-1:0):
       a.route.signals.side(a.d,true)
     setSignal(a,side,time)
   }
 }
 function tick(s,fleet,cap,dt){
   const list=[],c=s.car
   for(const a of fleet)if(a.visible){
     const dist=hypot(c.x-a.x,c.z-a.z)
     // A clipped one-way street can end inside the final crosswalk.
     // Its last legal waiting point then lies outside the 5 m recycle band.
     const remaining=a.route.finish-a.d
     a.terminalWait=remaining<14&&a.speed<.1&&!a.signal&&a.holdZone?(a.terminalWait||0)+dt:0
     if(dist>151||a.id>=cap||dist>48&&remaining<5||dist>24&&a.terminalWait>25)a.visible=false
     else list.push(a)
   }
   const n=max(1,Math.ceil(dt/.05))
   for(let i=0;i<n;i++)step(list,s,s.clock-(n-i-1)*dt/n,dt/n)
 }
 return {spawn,tick}
}
