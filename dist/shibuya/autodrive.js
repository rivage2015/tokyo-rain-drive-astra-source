import {briskApproach,briskApproachKmh} from './taxi-speed.js?v=brisk76';
import {mtForce,finishMT} from './elise-mt.js';
import {roadForce} from './c1-at.js';
import {tyres,pull,traction,pace as pilotPace} from './elise-pilot.js';
import {comfort} from './driving-style.js?v=165'
import {taxiBrake} from './traffic-flow.js?v=122';
import {green,greenPace,continueOnAmber,redApproach,approach} from './junctions.js?v=132';
// Hands-free driving along the selected in-game route.
import {clip,wrap,drivingPath,separation} from './drive-path.js?v=56';
import {taxiGap,taxiWait,stopLines,signalState,signalPhase,prioritiseRoute} from './lights.js?v=gridlock98';
import {setSignal} from './turn-signals.js';
import {sample} from './routes.js';
import {isBuilding,ground} from './geo.js';
const {min,max,abs,sqrt,sin,cos}=Math;
const signalCache=new WeakMap();

// The actual driven line includes lane corrections and unsignalled junctions.
// Measure heading change over a short arc once per path. A gentle curve or
// steering around a parked car should not trigger a turn indication.
function pathSignals(path){
  let info=signalCache.get(path);
  if(info)return info;
  const turns=[];
  let bend;
  for(const p of path){
    const delta=wrap(sample(path,p.d+11).a-sample(path,p.d-11).a);
    if(abs(delta)<.45)continue;
    const side=Math.sign(delta);
    if(!bend||side!==bend.side||p.d>bend.end+5){
      bend={side,start:p.d,end:p.d,peak:0};
      turns.push(bend);
    }
    bend.end=p.d;
    bend.peak=max(bend.peak,abs(delta));
  }
  info={bars:stopLines(path),turns:turns.filter(t=>t.peak>=.8)};
  signalCache.set(path,info);
  return info;
}
function indicate(car,turns,d,time){
  // Distance keeps the lamp blinking throughout a red light or traffic queue.
  for(const turn of turns){
    if(d<turn.start-30)break;
    if(d<=turn.end+2)return setSignal(car,turn.side,time);
  }
  setSignal(car,0,time);
}

function taxiSignalGap(s,trip){
  trip.taxiBar=null;trip.redPace=Infinity;
  for(const stop of trip.bars){
    const d=stop.d-s.destination.d;
    if(d < -9)continue;
    if(d>85)break;
    const gap=d>16?d+.45:taxiGap(stop,s.car);
    if(gap<0||!taxiWait(stop,s.car,s.clock,gap,s.traffic))continue;
    trip.taxiBar=stop;
    const room=max(0,gap-1);
    trip.redPace=redApproach(signalPhase(stop.id,s.clock),room);
    return room
  }
  return Infinity;
}
function signalGap(lines,d,time,car,speed){
  car.redPace=Infinity;
  for(const stop of lines){
    const gap=stop.d-d;
    if(gap<-.03||car.commit===stop)continue;
    if(gap>85)return Infinity;
    const state=signalState(stop.id,time);
    const t=signalPhase(stop.id,time);
    if(approach(t,speed,gap))car.coast=stop;
    if(car.coast===stop&&(state===0||t<5))car.coast=null;
    if(state!==2||car.coast===stop){
      // Do not slam the brakes when amber appears under the front bumper.
      if(car.coast!==stop&&car.heldAt!==stop&&continueOnAmber(t,speed,gap)){car.commit=stop;continue}
      car.redPace=redApproach(t,gap);
      if(speed<.4&&gap<3){car.heldAt=stop;car.releaseAt=null}
      return max(0,gap);
    }else if(car.heldAt===stop){
      car.releaseAt??=time+.45;
      if(time<car.releaseAt)return 0;
      car.heldAt=null
    }
  }
  return Infinity;
}
// Spawn only before the stop bar or beyond the far side. Otherwise an
// NPC appears inside the intersection without ever earning right of way.
const crossingLength=stop=>stop.group===6?56:32;
export function clearTrafficSpawn(b){
  return !pathSignals(b.path).bars.some(stop=>b.d>=stop.d-6&&b.d<=stop.d+crossingLength(stop));
}
// Intersection admission must not reserve empty asphalt merely because a
// car *used* the crossing. Check its actual body against the entering lane;
// moving perpendicular traffic also reserves its immediately swept path.
function occupiesExit(b,other,stop,length,getPoses){
  const x=other.x-stop.px,z=other.z-stop.pz;
  const along=x*stop.fx+z*stop.fz;
  if(along< -4||along>length+4)return false;
  const movingAcross=abs(cos(b.a-other.a))<.72&&other.crossing===stop.group&&other.d<other.crossUntil&&other.speed>.4;
  if(!movingAcross&&other.speed>=1.5)return false;
  // Cache the entering vehicle's path samples only within this update;
  // no extra persistent buffers, no stale reservation. The other vehicle's
  // predicted pose is evaluated once, not once per sampled point.
  const next=movingAcross&&other.path?sample(other.path,min(other.total,other.d+min(7,other.speed*1.1))):null;
  const route=getPoses();
  if(!route.poses.length)return false;
  const inBounds=p=>p.x>=route.x0-8&&p.x<=route.x1+8&&p.z>=route.z0-8&&p.z<=route.z1+8;
  const live=inBounds(other),future=next&&inBounds(next);
  if(!live&&!future)return false;
  for(const pose of route.poses){
    if(live&&abs(pose.x-other.x)<=8&&abs(pose.z-other.z)<=8&&separation(pose,other)<.4)return true;
    if(future&&abs(pose.x-next.x)<=8&&abs(pose.z-next.z)<=8&&separation(pose,next)<.4)return true;
  }
  return false;
}
// Match the actual opposing arm of the taxi's current junction. Use
// the incoming route heading even while the cab is beginning its right turn.
export function opposingApproach(s){
  if(!s.car||!s.taxi||s.fokus)return null;
  const n=s.destination;
  if(s.autoDrive&&n?.path){
    const {bars}=pathSignals(n.path);
    let nearest=null,best=Infinity;
    for(const b of bars){
      const d=b.d-n.d;if(d>100)break;if(d< -62)continue;
      if(abs(d)<best){nearest=b;best=abs(d)}
    }
    if(nearest)return {group:nearest.group,fx:nearest.fx,fz:nearest.fz};
  }
  return {group:null,fx:sin(s.car.a),fz:-cos(s.car.a),x:s.car.x,z:s.car.z};
}
export function strictOpposingStop(approach,stop){
  if(!approach||approach.fx*stop.fx+approach.fz*stop.fz>-.72)return false;
  return approach.group==null?abs(stop.px-approach.x)<100&&abs(stop.pz-approach.z)<100:approach.group===stop.group;
}
export function trafficSignal(b,time,vehicles=[],opposing=null){
  const {bars,turns}=pathSignals(b.path);
  indicate(b,turns,b.d,time);
  b.signal=false;b.greenStart=null;b.greenPace=Infinity;
  if(b.d>=b.crossUntil){b.crossUntil=0;b.crossing=null;b.commit=null;}
  // A path's bars are shared by many cars. Latches belong to the driver.
  for(const stop of bars){
    const d=stop.d-b.d;
    if(d< -6||stop===b.commit)continue;
    if(d>80)break;
    const {px,pz,fx,fz}=stop;
    const heading=fx*sin(b.a)-fz*cos(b.a);
    const nose=2.56*abs(heading)+1.06*abs(fx*cos(b.a)+fz*sin(b.a));
    const front=d<14&&heading>.62?(px-b.x)*fx+(pz-b.z)*fz-nose:d+3.1-nose;
    if(front<0){
      b.commit=stop;b.crossUntil=b.d+crossingLength(stop);b.crossing=stop.group;
      continue
    }
    const gap=max(0,front-.94);
    const state=signalState(stop.id,time);
    // A clear green admits each following car; only an actual signal change
    // or traffic conflict should hold it at this stop bar.
    let wait=state!==2;
    const left=green-signalPhase(stop.id,time);
    if(!wait){
      b.greenPace=min(b.greenPace,greenPace(left,front-.94,b.speed));
      // Opposing through traffic does not rush the end of green, because
      // it must leave the conflict point before the yellow interval.
      // Only the approaching opposing arm receives this policy. The
      // preceding vehicles and already committed vehicles are unchanged.
      if(strictOpposingStop(opposing,stop)){
        const clear=stop.group===6?32:12;
        const speed=max(3.5,b.speed);
        const possible=(gap+clear)/speed+.55;
        const braking=max(28,b.speed*b.speed/4.4+9);
        if(left<min(stop.group===6?5.0:2.8,possible)&&gap<braking)wait=true;
      }
    }
    if(!wait&&gap<32){
      const length=stop.group===6?48:32,ahead=max(0,gap),distance=min(b.total-b.d,ahead+length);
      let route;
      const getPoses=()=>{
        if(route)return route;
        const poses=[];let x0=Infinity,z0=Infinity,x1=-Infinity,z1=-Infinity;
        for(let d=ahead;d<=distance;d+=1.5){
          const p=sample(b.path,b.d+d);poses.push(p);
          x0=min(x0,p.x);x1=max(x1,p.x);z0=min(z0,p.z);z1=max(z1,p.z)
        }
        return route={poses,x0,z0,x1,z1}
      };
      for(const other of vehicles){
        if(other===b||other.away)continue;
        // A route sample cannot be farther from b than its distance
        // plus the small steering error and a predicted seven-metre advance.
        if(abs(other.x-b.x)>distance+22||abs(other.z-b.z)>distance+22)continue;
        if(occupiesExit(b,other,stop,length,getPoses)){wait=true;break}
      }
    }
    if(wait){
      b.heldAt=stop;b.releaseAt=null;b.redAt=state===0?stop:null
      if(state===0&&gap<24&&b.speed<.6)b.queuedAt=stop
      if(state===1&&b.queuedAt===stop)b.queuedAt=null
    }else if(b.heldAt===stop){
      const queued=b.queuedAt===stop,opening=b.redAt===stop
      // Leave immediately on a clear green. If the exit was blocked,
      // check the opening once and ask the fleet to replan this frame.
      b.releaseAt??=time+(opening ? 0 : queued ? .18 : .45)
      if(time<b.releaseAt)wait=true
      else{
        if(opening||queued)b.greenStart=stop
        b.redAt=b.heldAt=b.queuedAt=b.releaseAt=null
      }
    }
    if(wait){b.signal=true;return gap}
  }
  return Infinity;
}

// Compare two swept paths before entering a junction. Reserve a crossing
// for one direction at a time. Follow traffic in the same lane at a gap.
function inspect(s,trip){
  const n=s.destination,c=s.car,look=[],here=n.d,path=n.path;
  const reach=min(path.at(-1).d-here,39);
  for(let d=0;d<reach;d+=1.35)look.push({...sample(path,here+d),d});
  look.push({...sample(path,here+reach),d:reach});
  let limit=Infinity,blocker=null,kind='';
  const wait=(v,b,label)=>{
    if(v<limit){limit=v;blocker=b;kind=label}
  };
  for(const b of s.traffic){
    b.autoYield=Infinity;
    if(b.away||abs(c.x-b.x)>55||abs(c.z-b.z)>55)continue;
    const dx=b.x-c.x,dz=b.z-c.z,along=dx*sin(c.a)-dz*cos(c.a),parallel=cos(b.a-c.a);
    const same=parallel>.72;
    if(same&&along<-.2){
      // A faster car alongside us must clear the merge; a car several
      // lengths behind can simply follow our brake lights.
      if(along< -1.5&&parallel>.95){
        // A rear vehicle may be converging from a different lane. Let
        // it see our tail around the bend instead of braking at contact.
        for(let j=0;j<min(36,b.total-b.d);j+=1){
          const t=sample(b.path,b.d+j);
          if(separation(c,t)<.65){
            b.autoYield=b.d+max(0,j-2.3+c.speed*.34);
            break;
          }
        }
        continue;
      }
      if(b.speed<c.speed+.4)continue;
      if(along< -1.5&&abs(dx*cos(c.a)+dz*sin(c.a))>3.1){
        // Where two lanes converge, coast early until the faster car clears.
        const sight=min(22,b.total-b.d);
        for(let j=1;j<sight;j+=1.25){
          const t=sample(b.path,b.d+j);
          const conflict=look.find(p=>p.d<14&&separation(p,t)<.75);
          if(conflict){
            if(j/max(1,b.speed)<conflict.d/max(1,c.speed)+1.15)
              wait(sqrt(4.3*max(0,conflict.d-3)),b,"合流待ち");
            break;
          }
        }
        continue;
      }
    }
    let first=Infinity,other=Infinity,axis=0;
    const range=min(37,b.total-b.d,max(3.2,b.speed*3.5+2.2));
    for(let j=0;j<range;j+=1.6){
      const t=j?sample(b.path,b.d+j):b;
      for(const p of look){
        if(abs(t.x-p.x)>6||abs(t.z-p.z)>6||separation(p,t)>.35)continue;
        if(p.d<first){first=p.d;axis=cos(p.a-t.a)}
        other=min(other,j);break;
      }
      if(first===0)break;
    }
    if(!Number.isFinite(first))continue;
    if((same||axis>.78)&&along>0&&other<2){
      const lead=max(0,b.speed*max(0,parallel));
      // On a straight follow the continuous gap, not the 1.35 m
      // spacing of the collision forecast samples.
      const aligned=s.taxi&&parallel>.98&&abs(dx*cos(c.a)+dz*sin(c.a))<1.9;
      const available=aligned?max(0,along-7.65):max(0,first-2.35);
      const follow=max(0,lead+(available-1.24*lead)*.59);
      wait(min(follow,sqrt(lead*lead+4.3*available)),b,'車間調整');
      continue;
    }
    if(same&&other<2&&along<0&&first<7){
      // The taxi is already alongside/ahead. A queued rear car yields
      // to the taxi's actual rear bumper, not the taxi to its future pose.
      if(parallel>.90&&separation(c,b)>.12){
        b.autoYield=b.d;
        continue;
      }
      wait(max(0,b.speed-2.5),b,'合流待ち');continue;
    }
    if(other>0&&first>0&&axis>.78&&same&&along>6)continue;
    if(b.speed<.4&&other>3.5&&b.stopped)continue;
    const egoETA=first/max(2.2,c.speed),carETA=other/max(2.2,b.speed);
    const committed=first<.7||other>0&&first+2<other&&egoETA<carETA-.45;
    if(other>0&&committed){
      b.autoYield=b.d+max(0,other-2.1);
    }else if(first>0){
      const available=max(0,first-2.45);
      wait(sqrt(4.65*available),b,'通過待ち');
    }
  }
  trip.checkAt=s.clock+.091;trip.trafficLimit=limit;
  trip.blocker=blocker;trip.label=kind;
}
export function createAuto(s,planRoute,notice,board,arrived){
  let trip=null;
  function cancel(){
    s.autoReady=false;
    if(trip)setSignal(s.car,0,s.clock);
    if(!s.autoDrive)return;
    trip=null;s.autoDrive=false;s.autoStatus='';s.gas=s.drift=s.brake=false;
    if(s.car)s.car.steer=0;
    if(s.destination)s.destination.engaged=false;
    for(const b of s.traffic)b.autoYield=Infinity;
  }
  function setPath(car,route,extra=[]){
    const n=s.destination,parked=s.cars.filter(a=>a!==car&&!a.away).concat(extra);
    const path=drivingPath(car,route,parked,s.taxi&&!s.fokus,n.toExpress,s.fokus?0:comfort(s));
    if(path.length<2||path.some(p=>isBuilding(p.x,p.z)))return false;
    for(const b of extra){
      const clearance=min(.13,separation(car,b)-.002);
      if(path.some(p=>separation(p,b)<clearance))return false;
    }
    const end=path.at(-1).d;
    Object.assign(n,{path,remaining:end,roadStart:0,start:0,d:0,off:false,turnAround:false,engaged:true,disconnected:false});
    n.next.d=end;
    trip={end,through:!!route.through,...pathSignals(path),checkAt:-1,hold:0,still:0,commit:null};
    return true;
  }
  function begin(planned){
    const c=s.car||s.anim?.c,n=s.destination;
    if(!c||!n||s.mission)return false;
    if(n.fixedApproach){
      // Keep the original station when resuming after a manual takeover.
      const path=n.path,end=path.at(-1).d,p=sample(path,n.d);
      const dx=c.x-p.x,dz=c.z-p.z,da=wrap(c.a-p.a);
      if(Math.hypot(dx,dz)>2.4||abs(da)>.72||n.d>=end){
        cancel();notice('案内線の近くに戻ってからお試しください',2.6);return false;
      }
      trip={end,through:true,...pathSignals(path),checkAt:-1,hold:0,still:0,commit:null,
        join:{at:n.d,dx,dz,da}};
      n.engaged=true;n.remaining=end-n.d;
    }else{
      const route=planned?.through?planned:planRoute?planRoute(c,n):n;
      if(!route||route.disconnected||!setPath(c,route)){
        cancel();notice('車道に戻ってから自動運転をお試しください',2.6);return false;
      }
    }
    s.autoReady=false;c.slip=0;s.manualUntil=0;s.drift=false;s.autoDrive=true;
    s.autoStatus=s.anim?'乗車中':'出発準備';
    return true;
  }
  function toggle(){
    if(s.autoDrive||s.autoReady){cancel();notice('オートドライブ OFF　手動運転に戻りました',1.6);return}
    if(!s.destination||s.mission){notice('先に地図で目的地を選んでください');return}
    if(s.anim&&!s.anim.enter)return;
    if(!s.car&&!s.anim)board();
    if(begin())notice('オートドライブ ON　'+s.destination.next.name+'へ',1.8);
  }
  function update(dt){
    const n=s.destination,c=s.car;
    if(!trip||!n||!c){cancel();return}
    indicate(c,trip.turns,n.d,s.clock);
    if(s.clock<trip.hold){s.autoStatus='切り返し';s.brake=true;s.gas=false;return}
    if(s.fokus){trip.trafficLimit=Infinity;trip.taxiBar=null;trip.redPace=Infinity}else if(s.clock>=trip.checkAt)inspect(s,trip);
    const path=n.path,idx=n.start,p=path[idx],q=path[min(idx+1,path.length-1)];
    const progress=clip((n.d-p.d)/max(.0001,q.d-p.d),0,1),sign=q.gear||1;
    const speed=abs(c.speed),remaining=trip.end-n.d;
    const sport=(!!s.fokus||!s.taxi&&c.kind===4)&&!q.gear,soft=s.taxi&&!sport?comfort(s):0;
    const tyre=tyres(s),plan=sport?pilotPace(path,idx,n.d,tyre,trip.through):null;
    const brisk=briskApproach(s),a=brisk?(p.fastLimit??p.limit):p.limit,b=brisk?(q.fastLimit??q.limit):q.limit;
    const curve=sport?plan.speed:sqrt(a*a*(1-progress)+b*b*progress);
    let target=min(p.stop?max(curve,.95):curve,sport&&trip.through?Infinity:sqrt((sport?10:4.24)*remaining+(trip.through?9:0))),status=q.gear?'方向転換':target<6.7?'ゆっくり走行':'走行中';
    if(s.taxi&&!s.fokus)target=min(target,(brisk?briskApproachKmh:50)/3.6);
    if(remaining<12)status='到着間近';
    // The taxi can share the Elise car object. Check the active ride too.
    const ignoreLights=!!s.fokus||!s.taxi&&c.kind===4;
    let red=Infinity;
    if(!ignoreLights){
      prioritiseRoute(trip.bars,n.d,s.clock,speed);
      red=s.taxi?taxiSignalGap(s,trip):signalGap(trip.bars,n.d,s.clock,trip,speed);
      if(s.taxi)target=min(target,trip.redPace);
    }
    if(red<Infinity&&sqrt(4.68*red)<target){target=sqrt(4.68*red);status='信号待ち'}
    if(trip.trafficLimit<target){target=trip.trafficLimit;status=trip.label}
    // Only the actual stop bar, gear change and destination are hard
    // boundaries. A projected vehicle gap moves continuously with its leader.
    // A tour landmark changes the guidance, without imposing a full stop.
    const fence=min(red,trip.through?Infinity:remaining,q.stop?q.d-n.d:Infinity);
    if(fence<32){
      const b=red===fence?2.33:sport?5:2.11;
      target=min(target,max(0,sqrt(max(0,2*b*fence)) - b*dt));
    }
    if(fence<.035&&fence>.000001)target=min(max(target,.026),.42);
    const oncoming=c.speed*sign<-.05;
    if(oncoming)target=0;
    if(s.taxi&&!s.fokus&&status==='車間調整'&&target===trip.trafficLimit&&target>.5&&fence>speed*speed/4.2+2){
      target=speed+(target-speed)*min(1,dt*2.6);
    }
    const grade=sport?clip((ground(q.x,q.z)-ground(p.x,p.z))/max(.1,q.d-p.d),-.18,.18):0;
    const mt=s.fokus?s.fokusTransmission:null,demand=clip((target-speed)*.8+grade*3,0,1);
    if(mt){mt.throttle=demand;target=min(target,s.towerGearCap??Infinity)}
    const force=sport?(mt?mtForce(mt,speed):roadForce(s,dt,grade,demand,target<speed-.15)):0;
    let v=clip(target,max(0,speed-dt*(sport?min(tyre.brake,traction(tyre,speed,plan.curve)):3.1)),speed+dt*(sport?pull(tyre,speed,plan.curve,force-grade*9.81):(speed<1.5?1.48:1.92)-.32*soft));
    if(mt)v=finishMT(mt,v);
    let travel=min(remaining,max(0,fence),dt*(v+speed)*.5);
    let next=sample(path,n.d+travel);
    if(trip.join){
      const j=trip.join,t=min(1,(n.d+travel-j.at)/12),k=1-t*t*(3-2*t);
      next.x+=k*j.dx;next.z+=k*j.dz;next.a+=k*j.da;
      if(t>=1)trip.join=null;
    }
    // Recheck the actual joined pose before advancing either car or cursor.
    if(s.taxi&&!s.fokus&&trip.taxiBar&&taxiGap(trip.taxiBar,next)<.01){
      travel=0;next=c;status='信号待ち';
    }
    const unsafe=b=>{
      if(c===b||b.away||abs(b.x-c.x)>7||abs(b.z-c.z)>7)return false;
      const d=separation(next,b);
      // At a merge the rear corner can briefly pass a parallel bumper.
      // The two inflated rectangles already include the exterior mirrors.
      const behind=cos(c.a-b.a)>.82&&(b.x-c.x)*sin(c.a)-(b.z-c.z)*cos(c.a)<-.35;
      return d<(behind?-.05:.11)&&d<separation(c,b)-1e-6;
    };
    const obstruction=s.traffic.find(unsafe)||s.cars.find(unsafe);
    if(obstruction||isBuilding(next.x,next.z)){
      travel=0;next=c;status='通過待ち';
    }
    const stopped=travel<1e-7||fence<=travel+.000001;
    const oldHeading=c.a;
    if(!oncoming){c.x=next.x;c.z=next.z;c.a=wrap(next.a);n.d+=travel}
    c.speed=oncoming?-sign*v:stopped?0:sign*v;
    const angle=clip(wrap(c.a-oldHeading)/max(.01,travel)*3.6,-1,1);
    c.steer+=(angle-c.steer)*(1-Math.exp(-dt*7));
    s.gas=abs(c.speed)>speed+.001;s.brake=s.taxi&&!s.fokus?taxiBrake(trip,speed,abs(c.speed),dt,stopped):abs(c.speed)<speed-.002||stopped;s.drift=false;s.autoStatus=status;
    n.remaining=max(0,trip.end-n.d);
    if(n.d>=q.d-.000001){
      n.start++;
      if(q.stop){trip.hold=s.clock+.63;c.speed=0}
    }
    if(n.remaining<.0002&&(trip.through||abs(c.speed)<.055)){
      if(!trip.through)c.speed=c.steer=c.slip=0;
      cancel();arrived(n);s.autoReady=true;return;
    }
    const obstacle=obstruction||trip.blocker;
    if(!n.fixedApproach&&speed<.15&&obstacle&&!obstacle.signal&&red>3){
      trip.still+=dt;
      if(trip.still>(cos(c.a-obstacle.a)<-.55?1.5:6)&&planRoute){
        trip.still=0;
        const detour=planRoute(c,n);
        if(detour&&!detour.disconnected&&setPath(c,detour,[obstacle]))s.autoStatus='迂回中';
      }
    }else trip.still=0;
  }
  return {begin,toggle,cancel,update};
}

