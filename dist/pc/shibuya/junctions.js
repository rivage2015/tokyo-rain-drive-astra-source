import {sharesPath} from './queue.js?v=194'
import {cityPositions} from './signal-positions.js?v=gridlock98';
// Game seconds. Local clocks never start or reset at the edge of the view.
// Green, amber, all red, crossing green, amber, all red.
export const green=10,amber=2,clearance=.5;
export const halfCycle=green+amber+clearance,cycle=2*halfCycle;
export function phase(clock,offset,major){
 const elapsed=clock-offset-(major?0:halfCycle);
 return (elapsed%cycle+cycle)%cycle
}
export function aspect(clock,offset,major){
 const t=phase(clock,offset,major);
 return t<green?2:t<green+amber?1:0
}
// A junction has one clock, including all arms of a divided intersection.
// Hold green for an approaching player, or bring forward the next green.
// Only green time can be borrowed. Amber and all-red always run in full.
// Allow three seconds for the first car to move and four per vehicle
// to clear the crossing. The existing ten-second extension is shared.
const queueTime=count=>3+4*count;
export function priority(g,now,gap,speed,queue=0){
 if(!g?.control||gap<0||gap>150||gap>Math.max(34,speed*9))return;
 const ctl=g.control;
 if(ctl.last>now+.2){ctl.shift=0;ctl.greenBudget=0;ctl.holdTo=-Infinity;ctl.last=-Infinity;ctl.lock=-Infinity}
 if(now<ctl.last+.1)return;
 if(now<ctl.lock){
  // A queue can form after an early extension. Spend only the unused
  // part of the same green allowance while the same direction is green.
  if(!queue||ctl.side!==g.major||now<ctl.holdTo||!(ctl.greenBudget>0))return;
  const t=localPhase(g,now);
  if(t<4||t>=green)return;
  const extra=Math.min(ctl.greenBudget,queueTime(queue)-(green-t));
  if(extra<=0)return;
  ctl.shift+=extra;ctl.greenBudget-=extra;ctl.lock+=extra;ctl.last=now;
  ctl.holdFrom=now;ctl.holdTo=now-t+extra;
  return
 }
 ctl.last=now;
 const t=phase(now,g.offset+ctl.shift,g.major);
 const eta=gap/Math.max(4,speed);
 if(t<green){
  // Extend only when the vehicle would miss the green, with a tail for
  // following traffic. Limit total extra time, even if the car is parked.
  const arrival=queue>0?Math.max(eta,queueTime(queue)):eta;
  if(t+arrival<green-2||(!queue&&speed<.6&&gap>10))return;
  const extra=Math.min(10,Math.max(3,arrival+t-green+4));
  ctl.shift+=extra;
  ctl.holdFrom=now;ctl.holdTo=now-t+extra;
  ctl.greenBudget=10-extra;ctl.side=g.major;ctl.lock=now-t+green+extra+halfCycle;
 }else if(t>=halfCycle+4&&t<halfCycle+green-1&&eta<cycle-t+2){
  // Give cross traffic a minimum green before scheduling its amber.
  const cut=Math.min(halfCycle+green-t-.6,cycle-t-eta+1.6);
  if(cut<=0)return;
  ctl.greenBudget=0;ctl.shift-=cut;
  ctl.lock=now+cycle-t-cut
 }
}
// A blocked approach may request extra time only on its own green.
// Use the shared clock and lock so neither amber nor all-red is shortened.
export function queueGreen(g,now,eta){
 const ctl=g.control
 if(!ctl||now<ctl.lock||now<ctl.last+.1)return
 const t=localPhase(g,now),left=green-t
 if(left<=0||left>eta||t<4||eta>8)return
 const extra=Math.min(7,eta-left+2.5)
 ctl.greenBudget=0;ctl.shift+=extra
 ctl.holdFrom=now;ctl.holdTo=now-t+extra
 ctl.side=g.major;ctl.lock=now+left+extra+halfCycle
 ctl.last=now
}
export function localPhase(g,t){
 const c=g.control;
 // Absorb roundoff when the hold ends at phase zero. Otherwise a
 // single tick can wrap to the previous red before the green resumes.
 if(c&&t>=c.holdFrom&&t<c.holdTo+1e-9)return c.side===g.major?0:halfCycle;
 return phase(t,g.offset+(c?.shift||0),g.major)
}
export function manualRequest(g,c,now,x,z,u,v,width){
 if(c.speed<.6||u*sin(c.a)-v*cos(c.a)<.91)return;
 const dx=x-c.x,dz=z-c.z;
 if(abs(dx*v-dz*u)>width)return;
 priority(g,now,dx*u+dz*v,c.speed)
}
// Ease off before amber if cruising would reach the line after red.
// The decision uses stopping distance, never a position correction.
export function approach(t,speed,gap){
 // Only count the part of amber in which continuing is preferable to
 // braking. A slow car still has plenty of distance to stop at yellow.
 const allowance=min(amber,.48+speed/6.8);
 return t<green&&speed>1&&gap>speed*(green+allowance-t-.1)&&gap<=speed*.6+speed*speed/4.2
}
// Game rule for the player's taxi: amber is usable up to the instant
// red begins. Re-evaluate the arrival time as traffic and speed change.
export function cabApproach(t,c,g,gap,waiting=false){
 const left=green+amber-t;
 if(left<=0)return true;
 const speed=max(0,c.speed);
 if(t>=green){
  // The 40 m decision window is measured to the visible signal head.
  // Arrival, by contrast, is measured from the front to the stop line.
  const at=cityPositions[g.id+':'+g.road]?.[0]??g.setback;
  const toSignal=(g.x-c.x)*g.u+(g.z-c.z)*g.v-at;
  // Do not pull away on amber or accelerate to beat a change. For an
  // approach outside the last 10 m, stop when normal braking suffices.
  if(toSignal>40||speed<.45)return true;
  if(toSignal>10&&gap>1+.65*speed+speed*speed/4.6)return true;
 }
 // Leaving a queue costs steering/launch time plus the reaction timer.
 if(speed<=1&&gap<6){
  const start=(Math.sqrt(speed*speed+2.4*gap)-speed)/1.2;
  return left<start+(waiting&&speed<.45?.95:.32)
 }
 return gap>speed*(left-.08)&&(t>=green||gap<=speed*.85+speed*speed/3.6+1)
}
// Ease off only when cruising would put the bumper at the line
// after green ends. This is a rolling speed target, never a stop or
// a latched decision. A car able to enter on green keeps its pace.
export function greenPace(left,gap,speed){
 if(left<=0||left>speed/3+.45||gap+.94<=speed*left)return Infinity
 return max(1.5,Math.sqrt(4.4*max(0,gap-1.05))-1.4)
}
export function cannotStop(speed,gap){
 return speed>1 && gap<speed*.48+speed*speed/6.8
}
// A late first look (for example after leaving a queue) must not grant
// entry using the entire amber interval. Already committed cars clear it.
export function continueOnAmber(t,speed,gap){
 if(t<green||t>=green+amber||!cannotStop(speed,gap))return false;
 // If even emergency braking cannot stop short, avoid freezing on the line.
 return gap<=speed*(green+amber-t-.1)||gap<speed*speed/(2*6.5)
}
// A soft cruise target for a red approach. The speed envelope at the
// stop line and the traffic gap still take precedence. Never force a start.
export function redApproach(t,gap){
 return t>=green+amber&&gap>0?max(3,gap/max(.1,cycle-t)):Infinity
}

const maps=new WeakMap();
const {abs,max,min,hypot,cos,sin}=Math;
export function junctions(net){
 if(maps.has(net))return maps.get(net);
 const cache=new Map();
 function candidate(id){
  if(cache.has(id))return cache.get(id);
  const arms=net.links(id).map(l=>net.edge(l.id)).filter(r=>!r.tunnel&&r.width>=4.3)
    .sort((a,b)=>b.rank-a.rank||b.width-a.width||a.id-b.id);
  let result=null;
  if(arms.length>=3&&arms[0].rank>=2&&arms[2].rank>=2){
   const x=net.x(id),z=net.z(id),y=net.y(id),main=arms[0];
   const heading=r=>Math.atan2(r.X-r.x,r.z-r.Z);
   const a=heading(main);
   const cross=arms.filter(r=>abs(cos(heading(r)-a))<.72);
   if(cross.length){
    // Follow a common direction on near-parallel avenues. Project the
    // stop coordinate onto its corridor at approx 40 km/h.
    const steps=12,axis=Math.round(a*steps/Math.PI+steps*2)%steps*Math.PI/steps;
    const offset=Math.round((x*sin(axis)-z*cos(axis))/11.1*4)/4;
    const gates=[];
    for(const road of arms){
     if(road.oneway&&road.i===id)continue;
     const other=road.i===id?road.j:road.i;
     const dx=x-net.x(other),dz=z-net.z(other),len=hypot(dx,dz);
     const major=abs(cos(heading(road)-a))>=.72;
     const span=(major?cross[0]:main).width*.5;
     // Same 0.52 m apron + 4.01 m as the painted crosswalk in tokyo-roads.
     // These two slip lanes bend inside a divided crossing. Measure back
     // along both links so a waiting car clears the through carriageway.
     const slip=road.id===10690?net.edge(10689):road.id===10684?net.edge(10683):null
     // The station-facing crosswalk is on a skewed, wider arm. Keep the
     // westbound queue behind its own bar, clear of the pedestrian band.
     const setback=id===1298&&road.id===1205?21.38:slip?len+hypot(slip.X-slip.x,slip.Z-slip.z):max(6,span+4,...arms.map(r=>r.width*.5+4.53));
     // Skip the internal link of a divided junction, never put a pole in its centre.
     if(len<6&&net.links(other).length>2)continue;
     if(len<.2)continue;
     const u=dx/len,v=dz/len;
     const gate={id,road:road.id,major,offset,x,z,y,u,v,width:road.width,oneway:road.oneway,setback,
       floor:y+(net.y(other)-y)*min(1,setback/len)};
     if(slip){
      const L=setback-len
      gate.barPose={x:slip.x,z:slip.z,u:(slip.X-slip.x)/L,v:(slip.Z-slip.z)/L}
      gate.floor=slip.y
     }
     gates.push(gate);
    }
    result={id,x,z,gates,arms,a,offset};
   }
  }
  cache.set(id,result);return result
 }
 // OSM often encodes each corner of a divided boulevard as a separate
 // junction. Merge connected corners before assigning right of way.
 const resolved=new Map();
 function plan(id){
  if(resolved.has(id))return resolved.get(id);
  const seed=candidate(id);
  if(!seed)return null;
  const members=new Map([[id,seed]]),inside=new Set();
  for(const j of members.values()){
   for(const road of j.arms){
    let last=j.id,r=road,distance=0;
    const chain=[];
    while(distance<30){
     const to=r.i===last?r.j:r.i;
     distance+=hypot(r.X-r.x,r.Z-r.z);
     if(distance>=30||chain.includes(r.id))break;
     chain.push(r.id);
     const other=candidate(to);
     if(other){
      members.set(to,other);
      for(const part of chain)inside.add(part);
      break
     }
     const links=net.links(to);
     if(links.length!==2)break;
     last=to;r=net.edge(links.find(e=>e.id!==r.id).id);
     if(r.tunnel)break
    }
   }
  }
  const main=[...members.values()].sort((a,b)=>b.arms[0].rank-a.arms[0].rank||
    b.arms[0].width-a.arms[0].width||a.id-b.id)[0];
  const control={last:-Infinity,lock:-Infinity,shift:0};
  for(const j of members.values()){
   const gates=j.gates.filter(g=>!inside.has(g.road));
   for(const g of gates){
    g.control=control;g.group=main.id;g.offset=main.offset;
    g.major=abs(g.u*sin(main.a)-g.v*cos(main.a))>=.72
   }
   resolved.set(j.id,{x:j.x,z:j.z,gates})
  }
  return resolved.get(id)
 }
 function entrance(id,edge){
  return plan(id)?.gates.find(g=>g.road===edge)
 }
 function nearby(){
  let px=Infinity,pz=Infinity,heads=[];
  return c=>{
   if(hypot(c.x-px,c.z-pz)>12){
    px=c.x;pz=c.z;heads=[];
    const seen=new Set();
    net.scan(px,pz,182,edge=>{
     for(const id of [net.e[3*edge],net.e[3*edge+1]]){
      if(seen.has(id))continue;
      seen.add(id);
      if(hypot(net.x(id)-px,net.z(id)-pz)>182)continue;
      const junction=plan(id);
      if(junction)heads.push(...junction.gates)
     }
    })
   }
   return heads
  }
 }
 const api={entrance,nearby,plan};maps.set(net,api);return api
}
export function light(gate,t){
 const value=localPhase(gate,t);
 return value<green?2:value<green+amber?1:0
}

// Shared decision for an approach. Once committed, clear the intersection.
// A stopped queue on the exit side must leave space for our car.
export function waitAt(bar,gap,t,c,cars,taxi=false){
 if(bar.commit||gap<-.08||gap>85)return false;
 const g=bar.gate,state=light(g,t),speed=max(0,c.speed);
 const t0=localPhase(g,t);
 let stop;
 if(bar.npc){
  // No advance stop on green, even for the tail of a departing queue.
  // Exit clearance and crossing conflicts are still checked below.
  stop=state!==2;
 }else if(taxi){
  // Re-evaluate the time left to enter and the queue on every step.
  bar.slow=state!==0&&t0>=green-5&&cabApproach(t0,c,g,gap,bar.waiting);
  stop=state===0||bar.slow===true;
 }else{
  if(!bar.waiting&&continueOnAmber(t0,speed,gap)){bar.commit=true;return false}
  if(state===2&&approach(t0,speed,gap))bar.slow=true;
  if(t0<green-5||state===0)bar.slow=false;
  stop=state!==2||bar.slow===true;
 }
 if(!stop&&gap<46){
  const u=sin(bar.exit),v=-cos(bar.exit);
  for(const b of cars){
   if(b===c||b.visible===false||abs(b.y-g.y)>2.8)continue;
   const dx=b.x-g.x,dz=b.z-g.z;
   if(abs(dx)>27||abs(dz)>27)continue;
   const ahead=dx*u+dz*v,side=dx*v-dz*u;
   const dot=g.u*sin(b.a)-g.v*cos(b.a);
   if(b.speed<(bar.npc?2:taxi?1.25:.65)&&ahead>0&&ahead<g.setback+(bar.npc?10:taxi?9:5)&&abs(side-bar.lane)<2.25&&cos(b.a-bar.exit)>.65){
    stop=true;break
   }
   // Traffic already clearing the crossing, or an opposing through car
   // with priority over our right turn. Exclude cars waiting behind a bar.
   const along=-(dx*sin(b.a)-dz*cos(b.a));
   if(bar.npc&&b.crossing===g.group&&b.crossUntil>b.d&&
       (abs(dot)<.78||bar.right||b.crossTurn)){
    // Check the shared junction before leaving the last safe waiting
    // point, even when multiple crossings precede the stop line.
    if((gap<max(16,speed*2.5)||gap<32&&c.route?.zones?.some(z=>
       z.start>=c.d+2.8&&z.start<bar.d&&z.end>bar.d-8))&&sharesPath(c,b,bar)){stop=true;break}
   }
   if(abs(dot)<.7&&along> -3&&along<g.setback-2.8&&b.speed>.5&&
      abs(dx*cos(b.a)+dz*sin(b.a))<g.width*.5+3&&gap<max(9,speed*1.8)){stop=true;break}
   if(bar.right&&dot<-.75&&b.speed>1&&along>0&&along<b.speed*3.3+3&&
      abs(dx*g.v-dz*g.u)<g.width*.5+1&&gap<max(12,speed*2.4)){stop=true;break}
  }
 }
 if(!taxi&&!bar.npc&&!stop&&gap<.3&&speed>.5)bar.commit=true;
 // Only a signal change cancels the reaction timer. If traffic still
 // conflicts on green, retain the normal stable-gap check when it clears.
 const opening=bar.npc&&bar.redWait&&state===2;
 if(bar.npc){
  bar.redWait=state===0;
  if(state===0&&gap<24&&speed<.6)bar.queued=true;
  if(state===1)bar.queued=false;
 }
 if(!opening&&!stop&&bar.waiting&&speed<.45){
  bar.release??=t+(bar.queued ? .18 : .36+(g.id%5)*.055);
  if(t<bar.release)return true
 }
 if(stop)bar.release=null;
 else if(bar.npc)bar.queued=false;
 bar.waiting=stop;
 return stop
}
export function stopBar(gate,d,exit,lane){
 return {gate,d:d-gate.setback,exit,lane,right:gate.u*(-cos(exit))-gate.v*sin(exit)>.44}
}

// Local x points to the driver's right, local z back toward the driver.
// Shared fixture placement for WebGL and the lightweight renderer.
export {tint as colors} from './led-head.js';
export function fixtures(net){
 const nearby=junctions(net).nearby();
 return (s,draw)=>{
  const c=s.car;
  if(s.road?.tunnel)return;
  for(const g of nearby(c)){
   if((g.x-c.x)**2+(g.z-c.z)**2>166**2)continue;
   const placement=cityPositions[g.id+':'+g.road];
   if(!placement)continue; // Do not invent a mast for unvalidated map geometry.
   const [along,pole,center,floor]=placement;
   const originX=g.x-g.u*along,originZ=g.z-g.v*along;
   draw(g,originX,originZ,pole,center,light(g,s.clock),floor,along)
  }
 }
}
