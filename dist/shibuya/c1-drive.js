import {TRAFFIC_GHOST_SECONDS,ghostEase} from './traffic-ghost.js?v=fade83';
import {tyres,traction} from './elise-pilot.js';
import {takeWheel,steeringEnabled} from './manual-steering.js?v=362';
import {comfort} from './driving-style.js?v=165'
import {driveArc,sightDistance,progress,taxiPace,taxiBrake} from './traffic-flow.js?v=122'
import {setSignal} from './turn-signals.js';
import {slide} from './arcade-slide.js?v=sport65';
// Expressway traffic works in metres measured along the same centreline as
// the road mesh. Distances remain unwrapped at the loop seam.
import {taxiLimitKmh} from './taxi-speed.js';
import {active as nitroActive,tickNitro,returnToLeft,finishReturn,settling,motionCeiling,finishSettling} from './taxi-nitro.js';
import {at,cycle,entryLength,loopLength,branchStart,branchEnd,tourRoad,shibaTour} from './c1-path.js?v=ramp78';
import {OPPOSITE,hasOpposite,opposingAt,section} from './c1-opposite.js?v=ramp78';
import {beginMT,mtForce,finishMT} from './elise-mt.js';
import {sportAT,selectGear,driveForce} from './c1-at.js';

const {abs,min,max,sqrt,sin,cos,atan2,exp,sign}=Math;
const LANE=1.78, EDGE=3.34, LENGTH=6.6, WIDTH=2.75;
const SIGNAL_LEAD=3;
const NPC_LIMIT=70/3.6;
const clamp=(v,lo,hi)=>max(lo,min(hi,v));
const damp=(v,t,hz,dt)=>v+(t-v)*(1-exp(-hz*dt));
const wrap=a=>atan2(sin(a),cos(a));
const tint=[0xf1efec,0x637690,0x153053,0x893632,0xa4aebb,0x323e54,0xb2c3d2,0xdcdbcf];

function locate(c,yaw=0){
  const p=(c.oncoming?opposingAt:at)(c.d,c.side);
  c.x=p.x;c.y=p.y;c.z=p.z;c.a=p.a+yaw;c.grade=p.grade;
  c.curve=p.curve;c.tunnel=p.tunnel;
  return p;
}
function position(s){
  const h=s.highway,c=s.car;
  c.d=h.d;c.side=h.side;
  const p=locate(c,h.yaw);
  h.name=p.name;h.tunnel=p.tunnel;h.grade=p.grade;h.curve=p.curve;
  h.lap=h.d<entryLength?0:1+Math.floor((h.d-entryLength)/loopLength);
}
function vehicle(i){
  const kind=[3,0,1,2,0,1,3,1,2,0,1,0][i%12];
  return {auto:true,visible:false,kind,color:kind===2?(i<12?0x154942:0xe5a933):tint[(i*5+(i>>3))%8],
    d:0,side:0,x:0,y:0,z:0,speed:0,a:0,grade:0,steer:0,slip:0,door:0,stopped:false,brake:false};
}
function rnd(h){
  h.seed=(Math.imul(h.seed,1664525)+1013904223)>>>0;
  return h.seed/4294967296;
}
// Speed envelope along each lane. The inner radius can be much
// tighter than the centreline, particularly on the opposite deck.
function bendSpeed(b){
  if(b.sampleD!=null&&abs(b.d-b.sampleD)<2.5)return b.bendSpeed
  const dir=b.oncoming?-1:1,point=b.oncoming?opposingAt:at
  let speed=NPC_LIMIT,dist=0,prev=point(b.d-dir*4,b.side)
  for(let j=0;j<=84;j+=4){
    const q=point(b.d+dir*j,b.side)
    const span=Math.hypot(q.x-prev.x,q.z-prev.z)
    const k=abs(wrap(q.a-prev.a))/max(.1,span)
    if(k>.004)speed=min(speed,sqrt(2.08/k+4.4*max(0,dist-14)))
    prev=q;dist+=span
  }
  b.sampleD=b.d;b.bendSpeed=speed
  return speed
}
function spawn(h,lane,d){
  const b=h.traffic.find(v=>!v.visible);
  if(!b)return;
  const quick=lane.side>0;
  b.visible=true;b.d=d;b.side=lane.side;b.steer=0;b.npcMerge=null;b.npcLaneTime=0;
  b.cruise=((quick?64:54)+rnd(h)*(quick?6:9)-(b.kind===3?4:0))/3.6;
  b.taxiBoost=0;b.sampleD=null;b.speed=min(b.cruise,bendSpeed(b));b.accel=0;b.brake=b.stopped=false;
  // Keep each lane sorted from tail to head. The models themselves are
  // permanent slots so their geometry, wheels and colours can be reused.
  if(lane.cars.length&&d<lane.cars[0].d)lane.cars.unshift(b);
  else lane.cars.push(b);
  locate(b);
}
function stream(h,lane,v,dt=0){
  if(h.emptyRoad)return;
  const a=lane.cars;
  while(a.length&&a[0].d<h.d-90)a.shift().visible=false;
  while(a.length&&a[a.length-1].d>h.d+430)a.pop().visible=false;
  // Only admit traffic from a boundary when it can approach the driver.
  // Otherwise a slower car can be respawned every few frames behind us.
  const flow=(lane.side>0?66:58)/3.6;
  // Do not spawn into the destination lane of an in-flight NPC merge.
  const spawnClear=d=>lane.side>0||!h.lanes[1].cars.some(b=>b.visible&&b.npcMerge&&abs(b.d-d)<42);
  if(h.midnight){
    // Track empty road beyond the 520 m actor window. At low speeds the
    // occupied lane queues behind us, so the open lane needs a longer gap.
    if(a.length)lane.clearance=0;
    else lane.clearance+=Math.max(0,flow-v)*dt;
    if(v<flow&&(a.length||lane.clearance<lane.back-520))return;
  }
  if(v>=flow&&spawnClear(h.d+428)&&(!a.length||a[a.length-1].d<h.d+430-lane.front)){
    spawn(h,lane,h.d+428);lane.front=h.midnight?422+rnd(h)*90:65+rnd(h)*54;
  }
  if(v<flow&&spawnClear(h.d-89)&&(!a.length||a[0].d>h.d-90+lane.back)){
    spawn(h,lane,h.d-89);lane.back=h.midnight?680+rnd(h)*100:68+rnd(h)*46;
  }
}
// Matching the leader's speed and easing the time gap produce predictable
// braking. The distance fence is also applied after integration to handle
// a sudden cut-in at a large relative speed.
function follow(wanted,v,gap,leader,headway){
  const free=gap-9;
  const match=leader+.49*(free-headway*v);
  const braking=sqrt(max(0,leader*leader+7.8*free));
  return clamp(min(braking,match),0,wanted);
}
function driveLane(h,lane,c,dt){
  let front=Infinity,lead=0;
  const leader=c.speed>.5&&nearestLane(h.side)===lane.side?nearestAhead(h,lane.side):null;
  const occupied=abs(h.side-lane.side)<WIDTH||
    (h.automatic&&lane.side===h.target);
  for(let i=lane.cars.length-1;i>=0;i--){
    const b=lane.cars[i];
    if(occupied&&b.d<h.d&&h.d<front){front=h.d;lead=c.speed}
    // A changing NPC reserves both lanes until its physical body has
    // cleared the passing lane. The destination's front car (including the
    // player's car) must constrain its speed throughout the merge.
    let other=Infinity,otherSpeed=0;
    if(lane.side<0||b.npcMerge){
      const list=lane.side<0?h.lanes[1].cars:h.lanes[0].cars;
      for(const x of list){
        if(!x.visible||(lane.side<0&&!x.npcMerge)||x.d<b.d||x.d>=other)continue;
        other=x.d;otherSpeed=x.speed;
      }
      if(b.npcMerge&&playerUses(h,-LANE)&&h.d>=b.d&&h.d<other){other=h.d;otherSpeed=c.speed}
    }
    const gap=min(front,other)-b.d;
    const pace=taxiPace(b,b.cruise,b===leader?b.d-h.d:Infinity,dt,true);
    const effectiveLead=other<front?otherSpeed:lead;
    const wanted=follow(min(pace,bendSpeed(b)),b.speed,gap,effectiveLead,.9);
    const target=clamp((wanted-b.speed)*1.1,-5.5,1.95);
    b.accel=damp(b.accel,target,5,dt);
    const old=b.speed;
    b.speed=max(0,min(NPC_LIMIT,old+dt*b.accel,(gap-LENGTH)/dt));
    b.brake=b.stopped=b.speed<old-.35*dt||b.speed<.3;
    motorwayArc(b,dt,(old+b.speed)*dt*.5);
    front=b.d;lead=b.speed;
  }
}
function startLane(side){
  return {side,cars:[],front:92,back:81};
}
// Left-hand traffic: a right-lane NPC has no entitlement to cruise
// indefinitely there. Keep a necessary pass, signal first, reserve front
// and rear space in the travel lane (including the player), then follow a
// smooth moving lane target with the existing bicycle steering model.
const NPC_SIGNAL=.65,NPC_MERGE=2.8;
function playerUses(h,side){
  return abs(h.side-side)<WIDTH||h.automatic&&(h.target===side||h.change?.lane===side);
}
function usefulNPCPass(h,b,c){
  // A faster player approaching in the right lane has priority. A slow
  // traffic car should not cling to that lane merely to overtake a distant
  // vehicle in the left lane; take the next usable opening instead.
  const urged=c&&playerUses(h,LANE)&&h.d<=b.d&&b.d-h.d<max(112,6.2*max(0,c.speed-b.speed))&&c.speed>b.speed+1.1;
  if(urged)return false;
  const reach=60;
  for(const a of h.lanes[0].cars){
    const gap=a.d-b.d,gain=b.cruise-a.speed;
    if(a.visible&&gap>=0&&gap<reach&&gain>1.7)return true;
  }
  return !!c&&playerUses(h,-LANE)&&h.d>=b.d&&h.d-b.d<reach&&b.cruise-c.speed>1.7;
}
function npcMergeRoom(h,b,c,wait){
  const horizon=NPC_MERGE+wait;
  function clear(d,v,player=false){
    const delta=d-b.d,closing=b.speed-v;
    // NPCs in the destination lane already follow the reserved vehicle
    // and yield from the signal phase. Preserve a harder buffer for the
    // player's car and for substantially faster rear vehicles.
    const rearHorizon=player||-closing>4.5?horizon:min(horizon,1.7+wait);
    return delta>=0
      ?delta>=LENGTH+(player?5:3.2)+b.speed*(player?.42:.20)+max(0,closing)*horizon
      :-delta>=LENGTH+(player?5:3.0)+v*(player?.42:.21)+max(0,-closing)*rearHorizon;
  }
  if(playerUses(h,-LANE)&&!clear(h.d,c.speed,true))return false;
  if(h.lanes[0].cars.some(a=>a.visible&&!clear(a.d,a.speed)))return false;
  // A second NPC cannot reserve the same slot simultaneously.
  return !h.lanes[1].cars.some(a=>a!==b&&a.visible&&a.npcMerge&&(abs(a.d-b.d)<25||!clear(a.d,a.speed)));
}
function npcMergePlan(h,c,dt){
  if(h.emptyRoad)return;
  for(const b of h.lanes[1].cars){
    b.npcLaneTime=(b.npcLaneTime||0)+dt;
    const m=b.npcMerge;
    if(m){
      if(m.age<NPC_SIGNAL){
        m.age=min(NPC_SIGNAL,m.age+dt);
        if(m.age>=NPC_SIGNAL&&!npcMergeRoom(h,b,c,0)){b.npcMerge=null;b.npcLaneTime=0;continue}
      }
      if(m.age>=NPC_SIGNAL){
        // Do not change lanes while stopped. Equal-slope quintic target;
        // motorwayArc supplies the real continuous body motion.
        m.progress=min(1,m.progress+dt*min(1,b.speed/8)/NPC_MERGE);
        const t=m.progress,e=t*t*t*(10+t*(6*t-15));
        b.side=LANE-2*LANE*e;
      }
      continue;
    }
    if(b.npcLaneTime<.6||b.speed<3||b.d<340||tourRoad&&b.d>branchEnd-210)continue;
    if(abs(at(b.d).curve)>.018||abs(at(b.d+25).curve)>.018)continue;
    // A genuinely useful pass is allowed to finish even below 65km/h.
    // After it, or on an open road, return left instead of blocking it.
    if(usefulNPCPass(h,b,c)||!npcMergeRoom(h,b,c,NPC_SIGNAL))continue;
    b.npcMerge={age:0,progress:0};
  }
}
function finishNPCMerges(h){
  const right=h.lanes[1].cars,left=h.lanes[0].cars;
  for(let i=right.length-1;i>=0;i--){
    const b=right[i];
    if(!b.visible||!b.npcMerge||b.npcMerge.progress<1)continue;
    const p=at(b.d),actual=(b.x-p.x)*cos(p.a)+(b.z-p.z)*sin(p.a);
    // Reserve the old lane until the real render pivot, not just the
    // steering target, is outside its collision envelope.
    if(actual>LANE-WIDTH-.06)continue;
    right.splice(i,1);left.push(b);
    b.side=-LANE;b.npcMerge=null;b.npcLaneTime=0;
  }
  left.sort((a,b)=>a.d-b.d);right.sort((a,b)=>a.d-b.d);
}

// The other carriageway has its own random sequence and queues. It never
// participates in lane choices, overtakes, collision checks or recovery.
function oppositeLane(index,start,midnight){
  const offset=midnight?(index?318:122):(index?-18:-55);
  return {side:OPPOSITE+(index?LANE:-LANE),cars:[],slot:index,seed:13847+index*57299,
    next:start+offset,flow:(index?56:65)/3.6};
}
function motorwayArc(b,dt,ds){
  const dir=b.oncoming?-1:1,point=b.oncoming?opposingAt:at
  const ref=point(b.d,b.side),aim=point(b.d+dir*sightDistance(b),b.side)
  if(b.oncoming)ref.a+=Math.PI
  ref.scale=clamp(Math.hypot(aim.x-ref.x,aim.z-ref.z)/sightDistance(b),.42,1.58)
  b.d+=dir*progress(b,ref,ds)
  Object.assign(b,driveArc(b,aim,ds,dt))
  const p=point(b.d,b.side)
  b.y=p.y;b.tunnel=p.tunnel;b.scale=ref.scale
  b.curve=p.curve*dir/b.scale;b.grade=p.grade*dir/b.scale
}
function placeOpposite(b,dt){
  if(dt>0)motorwayArc(b,dt,b.speed*dt)
  else if(!b.initialized){
    locate(b,Math.PI);b.grade=-b.grade;b.steer=0;b.initialized=true
  }
  b.deckLight=section(cycle(b.d)).light;
}
function opposingTraffic(h,dt){
  if(h.emptyRoad)return;
  for(const lane of h.oppositeLanes){
    const a=lane.cars;
    let front=null;
    for(const b of a){
      let wanted=min(b.cruise,bendSpeed(b))
      if(front)wanted=follow(wanted,b.speed,(b.d-front.d)*b.scale,front.speed,1.1)
      b.accel=damp(b.accel,clamp((wanted-b.speed)*1.5,-5.5,1.95),5,dt)
      b.speed=max(0,min(NPC_LIMIT,b.speed+dt*b.accel));b.brake=b.accel<-.32
      placeOpposite(b,dt);
      front=b;
    }
    while(a.length&&a[0].d<h.d-105)a.shift().visible=false;
    // Advance the next arrival even through a gap in midnight traffic.
    // At Ginza the cars emerge from their own portal, never from the exit.
    lane.next-=lane.flow*dt;
    if(a.length)lane.next=max(lane.next,a[a.length-1].d+60);
    while(lane.next<h.d+405&&hasOpposite(lane.next)){
      const d=lane.next;
      lane.next+=(68+50*rnd(lane))*(h.midnight?5:1);
      if(d<h.d-105)continue;
      const b=h.oncoming[lane.slot];
      lane.slot=(lane.slot+2)%h.oncoming.length;
      b.visible=true;b.d=d;b.side=lane.side;b.scale=1;
      b.speed=b.cruise=min(NPC_LIMIT,lane.flow+(rnd(lane)-.5)*1.6);
      b.accel=0;b.sampleD=null;b.speed=min(b.speed,bendSpeed(b));b.initialized=false;placeOpposite(b,0);a.push(b);
    }
  }
}
// Keep the same object slots for the mirrors, headlight reflections and
// renderer caches. Empty the lane queues as well as the visible models.
export function syncExpressTraffic(s){
  const h=s.highway
  const empty=!!s.fokus||!s.taxi;
  if(!h||h.emptyRoad===empty)return
  h.emptyRoad=empty
  h.following=false;h.autoTime=0;h.change=null;
  setSignal(s.car,0,s.clock);
  // Remove every NPC from physics immediately; keep its final moving pose
  // only as a translucent render ghost for a smooth vehicle transition.
  h.ghostRemaining=empty?TRAFFIC_GHOST_SECONDS:0;
  for(const b of [...h.traffic,...h.oncoming]){
    b.ghostAlpha=empty&&b.visible?1:0;
    b.visible=false;
  }
  for(const lane of h.lanes)lane.cars.length=0
  h.oppositeLanes=[0,1].map(i=>oppositeLane(i,h.d,false))
  if(!h.emptyRoad){
    for(const offset of [72,180,308])spawn(h,h.lanes[0],h.d+offset)
    for(const offset of [112,231,386])spawn(h,h.lanes[1],h.d+offset)
    opposingTraffic(h,0)
  }
}
export function startExpress(s,auto=false,start=0){
  const h=s.highway={emptyRoad:!!s.fokus||!s.taxi,midnight:!!s.midnight&&!s.taxi&&s.cars[0].kind===4,elapsed:0,d:start,side:-LANE,lap:0,yaw:0,lateral:0,target:-LANE,seed:77412,
    at:sportAT(),passed:0,autoTime:0,cool:0,wall:false,accel:0,automatic:auto,
    traffic:Array.from({length:24},(_,i)=>vehicle(i)),lanes:[startLane(-LANE),startLane(LANE)],
    oncoming:Array.from({length:20},(_,i)=>({...vehicle(i),oncoming:true}))};
  h.oppositeLanes=[0,1].map(i=>oppositeLane(i,start,h.midnight));
  opposingTraffic(h,0);
  s.car=s.cars[0];s.mt=null;
  setSignal(s.car,0,s.clock);
  Object.assign(s.car,{speed:0,steer:0,door:0,slip:0});
  s.nav=s.destination=s.mission=s.anim=null;
  s.autoDrive=auto;s.autoReady=false;s.autoStatus=auto?'自動運転中':'';
  s.orbit=s.orbitLeft=s.pitch=s.hit=s.shake=s.finish=s.view=0;
  s.gas=s.drift=s.brake=false;
  if(h.emptyRoad){position(s);s.camA=s.car.a;return}
  if(h.midnight){
    // A 520 m simulation window holds about one car per lane at 20% density.
    for(const lane of h.lanes)Object.assign(lane,{front:470,back:730,clearance:0});
    spawn(h,h.lanes[0],start+(auto?160:338));
    spawn(h,h.lanes[1],start+(auto?365:107));
  }else{
    // Leave the launch lane clear up the first slope on a manual start.
    // Normal lane traffic resumes after the initial merge.
    for(const offset of (auto?[-82,35,155,244,338,410]:[-82,338,410]))spawn(h,h.lanes[0],start+offset);
    for(const offset of [-48,107,213,312,399])spawn(h,h.lanes[1],start+offset);
    if(auto)h.lanes[0].cars[1].speed=h.lanes[0].cars[1].cruise=58/3.6;
  }
  position(s);s.camA=s.car.a;
}
function* laneCandidates(h,side){
  yield* h.lanes[side>0?1:0].cars;
  if(side<0)for(const b of h.lanes[1].cars)if(b.npcMerge)yield b;
}
function nearestAhead(h,side){
  let a;
  for(const b of laneCandidates(h,side))if(b.visible&&b.d>=h.d&&(!a||b.d<a.d))a=b;
  return a;
}
function room(h,v,side,wait=0){
  for(const b of laneCandidates(h,side)){
    const delta=b.d-h.d,closing=v-b.speed;
    // Reserve both the current gap and the projected gap at the end of
    // a lane change. A faster car approaching from behind has priority.
    if(delta>=0?delta<14+v*.69+max(0,closing)*(3.2+wait):
      -delta<12+b.speed*.38+max(0,-closing)*(3.2+wait))return false;
  }
  return true;
}
// Keep following the current lane while indicating. Only reserve the
// destination lane once the driver has checked the gap again.
function requestLane(h,v,lane,lead=SIGNAL_LEAD){
  if(room(h,v,lane,lead))h.change={lane,side:sign(lane-h.side),since:h.elapsed,lead};
}
function rampSignal(c){
  if(!tourRoad)return 0;
  // Use this vehicle's progress along the exit, including the NPCs ahead.
  const lead=max(30,(SIGNAL_LEAD+.1)*c.speed/(c.scale||1));
  if(c.d>=branchStart-lead&&c.d<branchStart+170)return -1;
  // The final bend into Sakurada-dori begins 108 m before the handoff.
  if(shibaTour&&c.d>=branchEnd-108-lead&&c.d<branchEnd-20)return 1;
  return 0;
}
function cruise(h,v,dt,taxi,soft,sport,tyre,cabLimit,nitro,returnLeft,settle){
  // Sample bends far enough ahead to shed speed before the apex. Refresh
  // this envelope every 0.13 s, independent of the physics substep rate.
  h.autoTime-=dt;
  if(h.autoTime<=0){
    h.autoTime=.13;
    // Brake for the selected exit, keeping through traffic at cruise speed.
    let goal=taxi?cabLimit:Infinity;
    if(taxi&&tourRoad){
      // The long straight off-ramp allows a two-stage slowdown. Reach
      // city speed at the split and ease down again for Akabanebashi.
      const rampSpeed=shibaTour?50/3.6:9;
      goal=min(goal,rampSpeed+max(0,branchStart-h.d)*.036,
        9+max(0,branchEnd-135-h.d)*.045);
    }
    const lookAhead=taxi&&!nitro&&!settle?180:max(180,v*v/5.5+36);
    if(sport&&tourRoad)goal=sqrt(1.55*tyre.brake*max(0,branchEnd-h.d)+100);
    h.bend=0;
    for(let d=0;d<=lookAhead;d+=12){
      const radius=1/max(.0001,abs(at(h.d+d).curve));
      const approach=sport?sqrt(tyre.lateral*radius+1.55*tyre.brake*max(0,d-9)):
        sqrt((4.45-.72*soft)*radius+5.5*max(0,d-10));
      if(approach<goal){goal=approach;h.bend=d}
    }
    h.cruise=goal;
    if(h.change||v<=15||abs(h.target-h.side)>=.075||h.cool>0)h.slowSince=null;
    if(!h.change&&abs(h.target-h.side)<.075){
      if(tourRoad&&h.d>branchStart-420){
        // Leave ample time to signal and settle before the exit taper.
        if(h.target>0&&h.d<branchEnd-250)requestLane(h,v,-LANE);
      }else if(nitro&&h.target<0&&v>4){
        // Boost always requests the passing lane; the gap check remains mandatory.
        requestLane(h,v,LANE,1.2);
      }else if(nitro&&h.target>0){
        // Keep the passing lane until boost expires, except at the exit.
      }else if(returnLeft){
        // After boost, request the left travel lane as soon as there is room.
        if(h.target>0&&v>1)requestLane(h,v,-LANE,1.2);
      }else if(h.cool<=0&&v>15){
        const left=nearestAhead(h,-LANE),right=nearestAhead(h,LANE);
        const pass=left&&left.d-h.d<53+max(0,v-left.speed)*5&&left.speed<goal-1-2.4*soft;
        // Give the lead car time to settle at its boosted speed. Only pass
        // for a sustained gain and with space to complete the manoeuvre.
        const scenic=taxi&&shibaTour&&soft>0;
        const useful=pass&&(!scenic||(left.speed<goal-7*soft&&
          (!right||right.d-h.d>190||right.speed>left.speed+3*soft)));
        if(!useful||h.target>0||h.slowLeader!==left)h.slowSince=null;
        h.slowLeader=left;
        if(useful&&h.target<0)h.slowSince??=h.elapsed;
        const sustained=!scenic||h.elapsed-h.slowSince>=5*soft;
        const clear=!right||right.speed>left.speed+1||right.d-h.d>115;
        if(h.target<0&&useful&&sustained&&clear){
          requestLane(h,v,LANE);
        }else if(h.target>0&&!pass&&(!left||left.d-h.d>80+65*soft)){
          requestLane(h,v,-LANE);
        }
      }
    }
  }
  const change=h.change;
  if(change&&change.lane!==h.target&&h.elapsed-change.since>=(change.lead??SIGNAL_LEAD)){
    if(room(h,v,change.lane)&&v>1){
      h.target=change.lane;h.cool=(h.target>0?4:3.4)+soft*7;
    }else{
      h.change=null;h.cool=1;
    }
  }
  let target=h.cruise;
  for(const lane of h.lanes){
    if(lane.side!==h.target&&abs(lane.side-h.side)>=WIDTH)continue;
    const ahead=nearestAhead(h,lane.side);
    if(ahead)target=min(target,follow(target,v,ahead.d-h.d,ahead.speed,1.07));
  }
  const grip=sport?traction(tyre,v,h.curve||0):0;
  h.accel=sport?damp(h.accel,clamp((target-v)*3,-min(grip,tyre.brake),min(grip,tyre.pull)),11,dt):
    damp(h.accel,clamp((target-v)*1.21,-4.3,(nitro?4.2:2.48)-.42*soft),4.6-soft,dt);
  return max(0,v+dt*h.accel);
}
function nearestLane(side){return side>0?LANE:-LANE}
export function recoverExpress(s){
  const h=s.highway;
  if(!h)return;
  // Seek the nearest open slot. In a stopped traffic queue there may be
  // no room alongside the current position on either lane.
  const side=nearestLane(h.side);
  for(let step=0;step<=460;step+=2)for(const lane of [side,-side]){
    const d=h.d+step;
    if(h.traffic.some(b=>b.visible&&(abs(b.side-lane)<WIDTH||b.npcMerge)&&b.d>d-13&&b.d<d+10))continue;
    h.d=d;h.side=h.target=lane;h.yaw=h.lateral=h.accel=h.autoTime=h.cool=0;h.wall=false;
    h.change=null;setSignal(s.car,0,s.clock);
    h.at=sportAT();s.mt=null;s.car.steer=s.car.slip=s.car.speed=0;s.gas=s.drift=s.brake=false;
    for(const line of h.lanes)stream(h,line,0);
    opposingTraffic(h,0);
    position(s);s.camA=s.car.a;s.orbit=s.orbitLeft=s.pitch=s.shake=0;
    return;
  }
}
export function updateExpress(s,dt,u){
  const h=s.highway,c=s.car;
  if(!h||!c||!(dt>0))return;
  syncExpressTraffic(s);
  h.elapsed+=dt;tickNitro(s,dt);
  if(h.ghostRemaining>0){
    h.ghostRemaining=max(0,h.ghostRemaining-dt)
    const alpha=ghostEase(h.ghostRemaining/TRAFFIC_GHOST_SECONDS)
    for(const b of [...h.traffic,...h.oncoming]){
      if(!b.ghostAlpha)continue
      b.ghostAlpha=alpha
      if(alpha>0){if(b.oncoming)placeOpposite(b,dt);else motorwayArc(b,dt,b.speed*dt)}
    }
  }
  const steer=clamp(u.right||0,-1,1),pedal=clamp(u.up||0,-1,1);
  if(abs(steer)>.04||abs(pedal)>.04||u.drift)s.autoDrive=false;
  if(h.automatic!==s.autoDrive){
    if(!s.autoDrive){setSignal(c,0,s.clock);takeWheel(s)}
    h.slowSince=null;h.automatic=s.autoDrive;h.brakeHold=0;h.change=null;h.accel=h.autoTime=0;h.target=nearestLane(h.side);h.cool=.9;
  }
  h.cool=max(0,h.cool-dt);
  const v=c.speed,auto=s.autoDrive;
  const mt=s.fokus?s.fokusTransmission:beginMT(s,dt,pedal),transmission=mt||h.at,grade=h.grade;
  // Read the same upcoming bend that sets the pilot's braking target.
  const taxi=s.taxi&&!s.fokus,boosted=taxi&&nitroActive(s),soft=taxi&&!boosted?comfort(s):0,sport=!!s.fokus||!s.taxi&&c.kind===4&&h.emptyRoad;
  if(auto&&s.virtualC1){h.target=-LANE;h.change=null;}
  const cabLimit=taxiLimitKmh(s)/3.6,nitro=boosted;
  const settle=taxi&&settling(s),ceiling=taxi?motionCeiling(s,cabLimit,v,dt):Infinity;
  const returning=taxi&&returnToLeft(s);
  if(returning&&(!auto||h.target<0&&abs(h.side+LANE)<.09))finishReturn(s);
  const planned=auto?cruise(h,v,dt,taxi,soft,sport,tyres(s),cabLimit,nitro,returning,settle):v;
  const approaching=auto&&h.bend>10&&h.cruise<v-.45&&h.accel<-.65;
  selectGear(h.at,v,grade,dt,taxi,approaching||(!taxi&&!auto&&pedal<0),auto?clamp((h.cruise-v)*.75+grade*3,0,1):max(0,pedal));
  const thrust=(mt?mtForce(mt,v):driveForce(transmission,v,grade,taxi))+(nitro?3.2:0);
  let rate,next;
  if(auto){
    next=min(ceiling,planned,v+dt*max(0,thrust-grade*9.81));
    // Keep the same car-following envelope. The driver opens the throttle
    // on a climb even when cruising at a constant speed.
    transmission.throttle=clamp(((next-v)/dt+grade*9.81+.5)/max(1,thrust+.5),0,1);
    if(s.virtualC1){
      // Dedicated free drive: stay in the left lane, not a racing apex line.
      // A manual takeover can still steer across the whole simulated road.
      rate=clamp((-LANE-h.side)*1.7,-1.82,1.82);
    }else if(sport&&!tourRoad){
      // Offset the apex toward the inside, opening the entry before
      // the next bend. Smooth the target even at short curve joins.
      const curvature=d=>at(h.d+d).curve
      const apex=clamp((curvature(0)+curvature(v*.25))*112,-1.95,1.95)
      const entry=clamp(curvature(v*1.27)*135,-1.3,1.3)
      const line=clamp(apex-entry,-2.12,2.12)
      rate=clamp((line-h.side)*1.7,-2.85,2.85)
    }else{
      const cap=nitro||returning?2.25:1.82-(shibaTour&&s.taxi ? .96 : .53)*soft
      rate=clamp((h.target-h.side)*1.6,-cap,cap)
    }
    s.autoStatus=sport?'自動走行中':abs(h.target-h.side)>.12?(h.target>0?'追い越し中':'走行車線へ'):
      next<v-.16*dt?'減速中':h.target>0?'追越車線':'自動走行中';
  }else{
    s.autoStatus='';
    const gas=max(pedal,0),brake=max(-pedal,0);
    if(!mt)transmission.throttle=gas;
    const resistance=(1-gas)**2*min(2.36+.055*v,.46*v);
    next=max(0,v+dt*(gas*thrust-brake*18.8-resistance-(u.drift?(taxi||v<=3?8:3.6):0)-h.grade*9.81));
    if(!gas&&v<.08)next=0;
    // Continuous analog control in a road-relative frame. Assist gently
    // settles into a lane when released, without steering against a turn.
    // The road-relative frame follows the bend already. On a sports
    // takeover, do not add a lane change from the taxi's line or curvature.
    const takeover=h.sportTakeover&&!taxi;
    const center=steeringEnabled(s)&&(!takeover||s.clock>=s.manualUntil)&&abs(steer)<.04?clamp((nearestLane(h.side)-h.side)*1.8,-1.65,1.65):0;
    const drift=s.assist||takeover||s.freeSteering?0:-.38*h.curve*v;
    rate=steer*min(4.45,v*.215)*(u.drift?1.24:1)+center+drift;
  }
  h.lateral=damp(h.lateral,clamp(rate,-v*.174,v*.174),auto?5.2:sport?7:8.3,dt);
  let side=h.side+h.lateral*dt;
  if(abs(side)>EDGE){
    if(!h.wall){next*=.76;s.shake=max(s.shake||0,.085)}
    side=sign(side)*EDGE;h.wall=true;h.lateral=0;
  }else if(abs(side)<EDGE-.19)h.wall=false;
  // Keep the current lane during an unsafe merge. Test the speed
  // difference, too, so a near cut-in cannot cause an instant speed drop.
  for(const b of h.traffic){
    if(!b.visible||abs(b.side-h.side)<WIDTH||abs(b.side-side)>=WIDTH)continue;
    const gap=b.d-h.d;
    const margin=gap>=0?max(0,next*next-b.speed*b.speed)/21:max(0,b.speed-next)*1.5;
    if(abs(gap)<LENGTH+1+margin){side=h.side;h.lateral=0;break}
  }
  h.side=side;
  if(taxi)next=min(ceiling,next);
  const oldD=h.d,unobstructed=next;
  for(const lane of h.lanes){
    if(abs(lane.side-side)>=WIDTH)continue;
    const ahead=nearestAhead(h,lane.side);
    if(ahead){
      const gap=ahead.d-h.d-LENGTH;
      next=min(next,max(0,gap/dt),sqrt(max(0,ahead.speed**2+21*max(0,gap-1))));
    }
  }
  h.following=!auto&&unobstructed-next>.05*dt;
  if(h.following)transmission.throttle=next<v-.12*dt?0:Math.min(.19,transmission.throttle);
  if(mt)next=finishMT(mt,next);
  if(taxi)finishSettling(s,next,cabLimit);
  c.speed=next;h.d=tourRoad?min(branchEnd,h.d+next*dt):h.d+next*dt;
  s.drift=slide(s,dt,u.drift,steer)||(!auto&&taxi&&!!u.drift&&next>5);
  s.gas=auto?next>v+.04*dt:pedal>0;
  s.brake=auto&&taxi?taxiBrake(h,v,next,dt,next<.1&&v<.1):next<v-(auto?.28:5)*dt||(!auto&&(pedal<0||!!u.drift));
  const yaw=atan2(h.lateral,max(next,5));
  h.yaw=damp(h.yaw,clamp(yaw,-.17,.17),sport?7.6:9,dt);
  c.steer=damp(c.steer,clamp(h.curve*6+(auto?rate*.22:steer)*.86,-1,1),8,dt);
  c.slip=damp(c.slip,s.drift?h.yaw*.66:0,9,dt);
  // The exit becomes a single continuation lane. Narrow gradually,
  // rather than snapping the vehicle from the passing lane at handoff.
  if(tourRoad&&shibaTour&&h.d>branchEnd-100){
    const u=clamp((h.d-(branchEnd-100))/100,0,1),f=u*u*(3-2*u);
    const lo=-EDGE+(-LANE+EDGE)*f,hi=EDGE+(-LANE-EDGE)*f;
    h.side=clamp(h.side,lo,hi);
    if(auto)h.target=-LANE;
    h.yaw*=1-f;
  }
  position(s);
  if(h.change&&abs(h.change.lane-h.side)<.075&&abs(h.lateral)<.16)h.change=null;
  if(auto)setSignal(c,h.change?.side||rampSignal(c),s.clock);
  npcMergePlan(h,c,dt);
  for(const lane of h.lanes){
    for(const b of lane.cars)b.wasBehind=b.d<oldD;
    driveLane(h,lane,c,dt);
    for(const b of lane.cars)if(!b.wasBehind&&b.d<h.d)h.passed++;
    stream(h,lane,c.speed,dt);
    for(const b of lane.cars)setSignal(b,b.npcMerge?-1:rampSignal(b),s.clock);
  }
  finishNPCMerges(h);
  opposingTraffic(h,dt);
  s.camA+=wrap(c.a-s.camA)*(1-exp(-dt*(s.view>1?27:sport&&!s.reduce?7.5:8.5)));
  s.orbitLeft-=dt;
  if(s.orbitLeft<=0&&next>1){s.orbit*=exp(-dt*5);s.pitch*=exp(-dt*4)}
}
