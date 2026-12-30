import {roadForce} from './shibuya/c1-at.js';
import {mtForce,finishMT} from './shibuya/elise-mt.js';
import {tyres,pull,traction,pace as pilotPace} from './shibuya/elise-pilot.js';
import {slide} from './shibuya/arcade-slide.js?v=sport65';
import {takeWheel,steeringEnabled} from './manual-steering.js';
import {ginzaReturn,returnTraffic} from './ginza-return.js'
import {cabRoom} from './npc-safety.js'
import {comfort} from './driving-style.js';
import {junctions,stopBar,waitAt,priority,manualRequest,redApproach,localPhase,approach,green} from './junctions.js';
import {taxiBrake} from './traffic-flow.js';
import {planTraffic,approachSpeed,crossingPace} from './city-follow.js';
import {setSignal,streetSignals} from './turn-signals.js';
// Tokyo streets. Network coordinates and navigation distances are in metres.
import {makeRibbon} from './tokyo-ribbon.js';
import {leftLane,inLeftLane,taxiPose} from './taxi-lane.js?v=33-road1';
const {abs,atan2,sin,cos,hypot,min,max,sqrt,sign,exp,PI}=Math;
const clip=(v,lo,hi)=>max(lo,min(hi,v));
const wrap=a=>atan2(sin(a),cos(a));
const roadRoom=seg=>clip(seg.width*.5-.95,.6,7);
const damp=(a,b,k,dt)=>a+(b-a)*(1-exp(-k*dt));

function line(a,b,start,seg,index){
  const dx=b.x-a.x,dz=b.z-a.z,len=hypot(dx,dz);
  if(!(len>.001))return null;
  return {x:a.x,z:a.z,y:a.y,X:b.x,Z:b.z,Y:b.y,dx:dx/len,dz:dz/len,
    slope:(b.y-a.y)/len,len,start,end:start+len,a:atan2(dx,-dz),seg,index};
}
function directed(seg,forward,start=0){
  const b={x:seg.X,z:seg.Z,y:seg.Y};
  const e=forward?line(seg,b,start,seg):line(b,seg,start,seg);
  if(e){e.from=forward?seg.i:seg.j;e.to=forward?seg.j:seg.i}
  return e;
}
function projection(e,x,z){
  return clip((x-e.x)*e.dx+(z-e.z)*e.dz,0,e.len);
}
function point(e,d){
  return {x:e.x+e.dx*d,z:e.z+e.dz*d,y:e.y+e.slope*d};
}
function indexOf(path,pos,i){
  while(i>0&&pos<path[i].start)i--;
  while(i+1<path.length&&pos>=path[i].end)i++;
  return i;
}
function sample(path,pos,i){
  const e=path[indexOf(path,pos,i)];
  return point(e,pos-e.start);
}
// Round the apex symmetrically without altering the length coordinate
// used by the map. A bounded window keeps narrow streets navigable.
function shape(path,pos,i,width){
  const e=path[i];
  const r=e.axisStart!==undefined?3.5:clip(width*.66,2.35,8.2);
  const a=sample(path,pos-r,i),b=sample(path,pos+r,i),p=point(e,pos-e.start);
  p.x=(a.x+2*p.x+b.x)*.25;p.z=(a.z+2*p.z+b.z)*.25;
  p.a=hypot(b.x-a.x,b.z-a.z)<.3?e.a:atan2(b.x-a.x,a.z-b.z);
  p.slope=(b.y-a.y)/(2*r);
  return p;
}
function cornerLimit(path,pos,i,v,auto,style=0){
  const approach=auto&&path[i]?.railApproach;
  if(approach){path=approach.path;i=approach.index}
  const horizon=v*v/(auto?4.1-.7*style:12)+v*.65+24;
  let limit=Infinity;
  for(let k=i;k+1<path.length;k++){
    const e=path[k],next=path[k+1],d=e.end-pos;
    if(d>horizon)break;
    if(auto&&e.limit!==undefined){
      // Brake in advance, leaving room for the driver to ease off.
      limit=min(limit,sqrt(e.limit**2*(1-.13*style)+(4.1-.7*style)*max(0,d-8-2*style)));
      continue;
    }
    const angle=abs(wrap(next.a-e.a));
    if(angle<.105)continue;
    const w=e.seg?.width||8;
    const radius=clip(w*.7,3,9)/max(.06,Math.tan(angle*.5));
    const speed2=(auto?2.6:6.7)*radius+(auto?4.2:13)*max(0,d-4);
    limit=min(limit,sqrt(max(9,speed2)));
  }
  return limit;
}

// A narrow horizontal strip index keeps the perimeter test independent
// of map size. Positive clearance means inside the playable district.
function makeBoundary(corners){
  if(!corners?.length)return null;
  const bins=new Map(),row=z=>Math.floor(z/40);
  for(let i=0;i<corners.length;i++){
    const [x,z]=corners[i],[X,Z]=corners[(i+1)%corners.length];
    const dx=X-x,dz=Z-z,den=dx*dx+dz*dz;
    if(!den)continue;
    const edge={x,z,Z,dx,dz,den};
    for(let k=row(min(z,Z)-32);k<=row(max(z,Z)+32);k++){
      let b=bins.get(k);if(!b)bins.set(k,b=[]);b.push(edge);
    }
  }
  return (x,z)=>{
    if(z< -3980&&x>5970&&x<7160)return min(x-5970,7160-x,z+5100,-3980-z);
    let inside=false,nearest=1024;
    const lines=bins.get(row(z));
    if(!lines)return -32;
    for(const m of lines){
      const u=x-m.x,v=z-m.z;
      if((m.z>z)!==(m.Z>z)&&u<v*m.dx/m.dz)inside=!inside;
      const t=clip((u*m.dx+v*m.dz)/m.den,0,1);
      nearest=min(nearest,(u-t*m.dx)**2+(v-t*m.dz)**2);
    }
    return (inside?1:-1)*sqrt(nearest);
  };
}
// Limits are in m/s. Only manual driving may exceed 50 in a taxi. Auto
// always starts at or below the normal taxi ceiling, including on slopes.
const taxiCruise=[4.6,5.6,6.6,8.4,9.8,10],taxiBrisk=[5,6,8.6,11.8,50/3.6,50/3.6];
const taxiLimit=s=>s.fokus?(s.towerGearCap??Infinity):(s.hurry&&!s.autoDrive?100:50)/3.6;
function taxiSpeed(s,v){
  const cap=taxiLimit(s);
  return clip(v,s.fokus?-12:-cap,cap);
}
// Metres to the near edge of the 36 cm stop stripe. Project the cab's
// plate and bumper profile (taxi.js) onto the stripe normal, including
// the outer corner on a skew approach. Slip lanes have a separate plane.
function paintGap(g,c){
  const p=g.barPose||g;
  const along=p.u*sin(c.a)-p.v*cos(c.a),side=abs(p.u*cos(c.a)+p.v*sin(c.a));
  const nose=max(2.410*along+.199*side,2.406*along+.780*side,
    2.373*along+.839*side,2.34752*along+.8721*side,2.2726*along+.92055*side,2.108*along+.969*side);
  return (p.x-c.x)*p.u+(p.z-c.z)*p.v-(g.barPose?0:g.setback)-.18-nose;
}
// Leave a full metre before the paint, including room for suspension,
// road texture feathering and the slightly wider bars at the station.
const stopMargin=1;
// Kinematic speed envelope with a tapered finish. Keep the one-step
// bound even when a signal first changes inside the braking distance.
function stopSpeed(room,speed,dt,brake){
  if(room<.001)return 0;
  const tail=.22;
  const cruise=sqrt(2*brake*room+tail*tail)-tail;
  // A sudden yellow can require more braking than the normal profile.
  // Spread that correction over the remaining distance, not one frame.
  const required=max(brake,speed*speed/(2*room));
  return min(room/dt,max(cruise,speed-required*dt));
}
function manualStop(heads,c,time){
  let room=Infinity,gate=null;
  const x=sin(c.a),z=-cos(c.a);
  for(const g of heads){
    const p=g.barPose||g;
    if(abs(c.y-g.floor)>2.5||p.u*x+p.v*z<.55)continue;
    const side=(p.x-c.x)*p.v-(p.z-c.z)*p.u;
    if(side< -g.width*.5-1.15||side>(g.oneway?g.width*.5:0)+1.15)continue;
    const d=paintGap(g,c);
    // A cab already through the stripe before red clears the junction.
    if(d<0||d>=room)continue;
    const phase=localPhase(g,time);
    if(phase<green||!approach(phase,c,g,d))continue;
    gate=g;room=d;
  }
  return gate?{gate,room:max(0,room-stopMargin)}:null;
}
export function makeTokyoDrive(net,s,border=s.border||net.border){
  const clearance=makeBoundary(border);
  const localHeads=junctions(net).nearby();
  let manualCheck=-1;
  let blocked=0;
  s.atEdge=false;
  const c=s.car;
  let roads=[],cx=Infinity,cz=Infinity,guide=null,nav=null;
  let side=0,lateral=0,turn=null,held=0,lock=0,edgeContact=false,autoAccel=0;
  let lastAuto=false,wasAssisted=false,arrived=false,reverseWait=0;
  let yawMemory=0,freeTime=0,awaitingDriver=false;
  function refresh(x,z){
    if(abs(x-cx)>23||abs(z-cz)>23){
      cx=x;cz=z;roads=net.near(x,z,53).map(seg=>directed(seg,true)).filter(Boolean);
    }
  }
  // An overpass crossing in plan view is never itself a junction. Match
  // height before heading, with a slight preference for the current road.
  function closest(x,z,y,a,spawn=false,manual=false,align=false){
    refresh(x,z);
    let best=null,cost=Infinity;
    for(const e of roads){
      const along=projection(e,x,z),p=point(e,along),d=hypot(x-p.x,z-p.z);
      if(d>cost+1)continue;
      const seg=e.seg;
      const da=Number.isFinite(a)?abs(wrap(a-e.a)):0;
      const bearing=seg.oneway&&!spawn?da:min(da,PI-da);
      const floor=Number.isFinite(y)?abs(y-p.y)*2.5:(seg.bridge||seg.tunnel?3:0);
      // At a wide junction a nearby narrow branch can be the closest
      // centreline while the tyres still occupy the through street.
      const outside=manual?max(0,d-roadRoom(seg)):0;
      // An off-centre car may lie nearer the cross street than its own axis.
      // Reacquire a forward road by its bearing, not distance alone.
      const score=d+outside*4+floor+bearing*(align?6:spawn?1.35:.35)
        -(s.road?.id===seg.id&&!spawn?(align?1:.18):0);
      if(score<cost){cost=score;best={e,p,d,along,da}}
    }
    if(!best){
      const n=net.nearest(x,z,1200);
      if(n){
        const e=directed(n.seg,true);
        if(e)best={e,p:n,d:n.d,along:n.t*e.len,da:Number.isFinite(a)?abs(wrap(a-e.a)):0};
      }
    }
    // Steering preference can keep a car on the rounded end of the old
    // segment even though it is already inside the continuation. Only
    // apply a kerb impact outside the union of the adjoining road strips.
    if(manual&&align&&best&&best.d>roadRoom(best.e.seg)){
      const {from,to}=best.e;
      let rank=Infinity;
      for(const e of roads){
        if(e.from!==from&&e.to!==from&&e.from!==to&&e.to!==to)continue;
        const along=projection(e,x,z),p=point(e,along),d=hypot(x-p.x,z-p.z);
        if(d>roadRoom(e.seg)||abs(p.y-y)>.55)continue;
        const da=abs(wrap(a-e.a)),score=d+6*(e.seg.oneway?da:min(da,PI-da));
        if(score<rank){rank=score;best={e,p,d,along,da}}
      }
    }
    return best;
  }
  function clearGuide(){
    guide=null;turn=null;held=lock=lateral=side=0;edgeContact=false;
  }
  function setRoad(e){
    s.road=e.seg;c.grade=clip(e.slope,-.32,.32);
    c.tunnel=!!e.seg?.tunnel;
  }
  function beginGuide(match){
    const forward=match.e.seg.oneway||match.da<=PI/2;
    const e=forward?match.e:directed(match.e.seg,false);
    const along=forward?match.along:e.len-match.along;
    guide={path:[e],i:0,pos:along};
    side=(c.x-match.p.x)*(-e.dz)+(c.z-match.p.z)*e.dx;lateral=0;
    setRoad(e);
  }
  function releaseEdge(){
    blocked=0;s.atEdge=false;
  }
  function stopAtEdge(direction){
    blocked=direction||1;s.atEdge=true;
    c.speed=c.steer=c.slip=0;
    s.brake=true;s.drift=s.gas=s.autoDrive=false;
    reverseWait=autoAccel=0;
    clearGuide();
  }
  // Prefer a legal way back into the district. On a clipped one-way
  // exit this may be a neighbouring inbound street. Check its continuation
  // so simply pressing the throttle will not lead right back to the edge.
  function inward(x,z){
    let chosen=null,lowest=Infinity;
    for(const radius of [45,125,320]){
      for(const seg of net.near(x,z,radius)){
        const base=directed(seg,true);if(!base)continue;
        for(const dir of [1,-1]){
          if(dir<0&&seg.oneway)break;
          const e=dir===1?base:directed(seg,false);
          const near=projection(e,x,z);
          for(const lead of [0,6,14]){
            const d=clip(near+lead,0,e.len*.95);
            const p=point(e,d),delta=hypot(x-p.x,z-p.z);
            if(delta>lowest+5||clearance(p.x,p.z)<2.3)continue;
            let next=e,goal=d+32,ok=true;
            for(let i=0;next.end<goal&&i<30;i++){
              next=successor(next,0);
              if(!next||next.returning){ok=false;break}
            }
            if(!ok||!next||next.end<goal)continue;
            const ahead=point(next,goal-next.start);
            const room=clearance(ahead.x,ahead.z);
            if(room<4)continue;
            const score=delta+abs((c.y??p.y)-p.y)*1.7+max(0,26-room)*1.6-seg.rank*.6;
            if(score<lowest){
              lowest=score;
              chosen={e:base,p,along:dir===1?d:e.len-d,da:dir===1?0:PI};
            }
          }
        }
      }
      if(chosen)return chosen;
    }
    return null;
  }
  function positionTaxi(){
    const e=guide.path[0],offset=leftLane(e.seg);
    const x=c.x+e.dz*offset,z=c.z-e.dx*offset;
    if(!clearance||clearance(x,z)>.25){c.x=x;c.z=z;side=-offset}
  }
  function spawn(x,z,heading){
    let match=closest(x,z,undefined,heading,true);
    if(match&&clearance&&clearance(match.p.x,match.p.z)<.3)
      match=inward(match.p.x,match.p.z);
    if(!match)return false;
    releaseEdge();
    clearGuide();navigate(null);s.freeSteering=false;
    c.x=match.p.x;c.z=match.p.z;c.y=match.p.y;
    c.speed=c.steer=c.slip=0;
    beginGuide(match);c.a=guide.path[0].a;positionTaxi();
    s.camA=c.a;s.orbit=s.pitch=s.orbitLeft=0;
    s.gas=s.brake=s.drift=false;reverseWait=0;lastAuto=false;wasAssisted=true;
    return true;
  }
  function recover(){
    const atBoundary=clearance&&(s.atEdge||clearance(c.x,c.z)<12);
    const match=(atBoundary&&inward(c.x,c.z))||closest(c.x,c.z,c.y,c.a);
    if(!match)return false;
    releaseEdge();
    clearGuide();
    c.x=match.p.x;c.z=match.p.z;c.y=match.p.y;
    c.speed=c.steer=c.slip=0;
    beginGuide(match);c.a=guide.path[0].a;positionTaxi();
    s.camA=c.a;s.orbit=s.pitch=s.orbitLeft=0;
    s.gas=s.drift=s.brake=false;
    s.autoDrive=false;lastAuto=false;autoAccel=reverseWait=0;
    if(nav)trackRoute(true);
    return true;
  }

  // The map keeps the original array (including any duplicate junction
  // points); motion uses nonzero edges and retains their original indices.
  function navigate(route,auto=false,park=false){
    if(s.autoDrive)setSignal(c,0,s.clock);
    s.route=s.laneRoute=null;s.laneIndex=s.laneD=0;s.routeIndex=0;s.left=0;s.autoDrive=false;nav=null;
    autoAccel=0;arrived=false;clearGuide();
    if(!route||route.length<2)return false;
    const path=[];
    let start=0;
    for(let i=0;i<route.length-1;i++){
      const e=line(route[i],route[i+1],start,null,i);
      if(!e)continue;
      if(!Number.isFinite(e.y)||!Number.isFinite(e.Y)){
        e.y=Number.isFinite(e.y)?e.y:closest(e.x,e.z,undefined,e.a)?.p.y??c.y;
        e.Y=Number.isFinite(e.Y)?e.Y:closest(e.X,e.Z,undefined,e.a)?.p.y??e.y;
        e.slope=(e.Y-e.y)/e.len;
      }
      start=e.end;path.push(e);
    }
    if(!path.length)return false;
    const lane=inLeftLane(net,path,line,park,comfort(s));
    if(!lane.path.length)return false;
    s.returnPlan=null;
    s.route=route;nav={path:lane.path,i:0,pos:0,end:lane.length,axisEnd:start};
    // Route cues and traffic lights still use the original centreline.
    nav.signals=streetSignals();nav.bars=[];
    let previous;
    for(let i=0;i<path.length;i++){
      const e=path[i],road=e.seg;
      if(i){
        const angle=wrap(e.a-path[i-1].a);
        if(abs(angle)>.15){
          const node=road&&(e.dx*(road.X-road.x)+e.dz*(road.Z-road.z)>0?road.i:road.j);
          const junction=road&&previous?net.links(node).length>2:abs(angle)>1;
          nav.signals.add(e.start,angle,junction,previous?.name,road?.name);
        }
      }
      if(road&&i+1<path.length){
        const id=e.dx*(road.X-road.x)+e.dz*(road.Z-road.z)>0?road.j:road.i;
        if(hypot(e.X-net.x(id),e.Z-net.z(id))<1.2){
          const gate=junctions(net).entrance(id,road.id);
          const next=path[i+1];
          if(gate){
            const bar=stopBar(gate,e.end,next.a,next.left);
            // Keep the map coordinate on the paint. Physical clearance
            // comes from the moving car, including both station crossings.
            if(bar.d>0&&bar.d>(nav.bars.at(-1)?.d??-50)+1)nav.bars.push(bar);
          }
        }
      }
      previous=road;
    }
    nav.park=park&&previous&&previous.width*.5-path.at(-1).left>1.28;
    nav.ginzaReturn=ginzaReturn(nav.path);
    s.laneRoute=makeRibbon(nav.path,(i,d)=>taxiPose(nav.path,i,d));
    const first=nav.path[0];
    if(auto&&first.startLane&&c.speed===0&&!s.autoDrive&&hypot(c.x-path[0].x,c.z-path[0].z)<path[0].seg.width*.5){
      c.x=first.x;c.z=first.z;c.a=s.camA=first.a;
    }
    trackRoute(false);
    if(auto&&!arrived)return toggleAuto();
    return true;
  }
  // Directions use map chainage, while the motion planner uses the actual
  // distance along the offset curves. Retain the original landmark indices.
  function routeProgress(){
    const e=nav.path[nav.i];
    s.routeIndex=e.index;s.laneD=nav.pos;
    const strip=s.laneRoute;
    let k=e.firstPoint;
    while(k+1<strip.length&&strip[k+1].d<=nav.pos)k++;
    s.laneIndex=k;
    const d=e.axisStart+e.axisLength*clip((nav.pos-e.start)/e.len,0,1);
    s.left=max(0,nav.axisEnd-d)
  }
  function trackRoute(global){
    if(!nav||arrived)return 0;
    const {path,pos,i}=nav;
    let cost=Infinity,where=pos,k=global?0:i;
    while(k>0&&path[k].start>pos-34)k--;
    for(;k<path.length&&(global||path[k].start<=pos+55);k++){
      const e=path[k],d=projection(e,c.x,c.z),p=point(e,d);
      const error=hypot(c.x-p.x,c.z-p.z,1.6*(c.y-p.y));
      if(error<cost){where=e.start+d;cost=error}
    }
    nav.pos=where;nav.i=indexOf(path,where,i);
    routeProgress();s.left+=cost;
    if(s.left<2.5&&!s.autoDrive&&nav.end-where<2.5)finish(false);
    return cost;
  }
  function cancelPilot(){
    setSignal(c,0,s.clock);s.autoDrive=false;autoAccel=0;clearGuide();takeWheel(s);
  }
  function releaseForSports(){
    s.autoDrive=lastAuto=wasAssisted=false;takeWheel(s);clearGuide();
    reverseWait=autoAccel=c.steer=c.slip=0;
    s.gas=s.drift=s.brake=false;c.slideYaw=0;freeTime=1.2;awaitingDriver=true;
  }
  function toggleAuto(){
    if(s.autoDrive){cancelPilot();if(s.fokus)releaseForSports();return false}
    if(!nav||arrived)return false;
    let distance=trackRoute(false);
    if(distance>7)distance=trackRoute(true);
    if(distance>max(9,(s.road?.width||7)*.9)||arrived)return false;
    nav.shift=0;nav.pass=null;
    releaseEdge();clearGuide();s.autoDrive=true;autoAccel=0;reverseWait=0;
    c.speed=taxiSpeed(s,c.speed);
    return true;
  }
  function finish(park){
    arrived=true;s.left=0;s.routeIndex=s.route.length-1;
    s.laneIndex=s.laneRoute.length-1;s.laneD=nav.end;
    s.autoDrive=false;s.gas=false;autoAccel=0;
    if(park){c.speed=c.steer=c.slip=0;s.brake=true}
  }
  // Prefer continuation of the current named road, then heading and road
  // class. A short steering press reserves one upcoming legal branch.
  function successor(e,request){
    let count=0,best=null,chosen=null,bestScore=Infinity,turnScore=Infinity;
    const links=net.links(e.to);
    let escape=null;
    for(const link of links){
      if(link.id===e.seg.id||link.to===e.from)continue;
      const seg=net.edge(link.id),forward=seg.i===e.to;
      if(seg.oneway&&!forward){
        // An incomplete OSM tile can truncate an entire one-way road.
        // Back out only until a legal branch is available.
        if(e.returning&&!escape)escape=directed(seg,false,e.end);
        continue;
      }
      const next=directed(seg,forward,e.end);
      if(!next)continue;
      count++;
      const da=wrap(next.a-e.a),angle=abs(da);
      const same=seg.name&&e.seg.name===seg.name;
      const score=angle+(e.seg.rank-seg.rank)*.12-(same?.32:0)
        +(seg.rank===5&&e.seg.rank<5?.42:0)+(angle>2.4?1.3:0);
      if(score<bestScore){bestScore=score;best=next}
      if(request&&da*request>.24&&angle<2.78){
        const score=abs(angle-PI*.48)-seg.rank*.065;
        if(score<turnScore){turnScore=score;chosen=next}
      }
    }
    if(count>1&&chosen){chosen.chosen=request;return chosen}
    if(!best&&clearance&&clearance(e.X,e.Z)<19){
      e.cut=true;return null;
    }
    if(!best){
      // A terminal street has no onward edge. Roll around its end at
      // walking speed, allowing a return without a manual reset.
      best=escape||directed(e.seg,e.to===e.seg.i,e.end);
      best.returning=true;
    }
    return best;
  }
  function planAhead(g,velocity,steer,dt){
    const {path,i,pos}=g;
    lock=max(0,lock-dt);
    const wanted=abs(steer)>.26?sign(steer):0;
    if(wanted&&(held!==wanted||(!lock&&!turn))){
      turn={dir:wanted,until:pos+clip(14+velocity*1.65,18,60),time:2.35};
      path.length=i+1;
    }
    held=wanted;
    if(turn&&!turn.reserved){
      turn.time-=dt;
      if(turn.time<=0||turn.until<pos)turn=null;
    }
    const span=clip(velocity*velocity/12+velocity*.7+30,44,285);
    while(path.at(-1).end<pos+span&&path.length-i<180){
      const last=path.at(-1),ask=turn&&!turn.reserved&&turn.until>=last.end;
      const next=successor(last,ask?turn.dir:0);
      if(!next)break;
      if(next.chosen)turn.reserved=true;
      path.push(next);
    }
  }
  function pedals(dt,pedal,drift){
    const v=abs(c.speed),gas=max(0,pedal),back=max(0,-pedal);
    const grade=clip(c.grade||0,-.16,.16);
    const sport=!!s.fokus,mt=s.fokusTransmission;
    if(sport&&mt)mt.throttle=gas;
    const thrust=sport&&c.speed>=0?(mt?mtForce(mt,v):roadForce(s,dt,grade,gas,back>0)):(s.hurry?3.9:2.65)-v*.054;
    let change=gas*thrust-back*(4.6-.052*v*v);
    if(pedal*c.speed<0){
      const next=max(0,v-dt*(1.8+18*abs(pedal)));
      if(!next&&c.speed>0)reverseWait=.27;
      c.speed=sign(c.speed)*next;
    }else{
      if(pedal>=0)reverseWait=0;
      if(reverseWait>0){reverseWait-=dt;change=0}
      const force=change-(abs(change)>.005||v>.05?grade*9.81*(1-.52*gas):0);
      const drag=(1-abs(pedal))*(1.12+.042*v)+(drift?(s.fokus&&v>3?3.6:8.8):0);
      const next=c.speed+force*dt;
      c.speed=sign(next)*max(0,abs(next)-drag*dt);
      if(pedal*c.speed<0)c.speed=0;
      if(v<.05&&!pedal)c.speed=0;
    }
    if(s.fokus&&mt)c.speed=finishMT(mt,c.speed);
    s.gas=gas>.01;s.brake=back>.01||drift;
  }
  // Follow a turning target throughout the frame. Integrating a constant
  // target between updates makes yaw speed pulse when frame times vary.
  function followAngle(angle,from,to,rate,dt){
    const t=rate*dt,gain=-Math.expm1(-t);
    return wrap(from-angle)*gain+wrap(to-from)*(1-gain/t);
  }
  function applyShape(p,e,dt,steer,auto,prior){
    const sport=!!s.fokus;yawMemory=0;
    const width=e.seg?.width||s.road?.width||7;
    if(!auto){
      const room=clip(width*.5-1.18,.2,7);
      const center=sport?clip(guide?.neutral||0,-room,room):-leftLane(e.seg);
      const rate=steer*min(4.2,c.speed*.29)-(side-center)*(abs(steer)>.1?.65:1.75);
      lateral=damp(lateral,clip(rate,-c.speed*.22,c.speed*.22),sport?6.55:7.8,dt);
      side=clip(side+lateral*dt,-room,room);
      if(abs(side)>=room)lateral=0;
      p.x+=side*cos(p.a);p.z+=side*sin(p.a);
      p.a+=atan2(lateral,max(4,c.speed));
    }
    const dx=p.x-c.x,dz=p.z-c.z;
    // Ease a newly selected path into an existing lane. Steering at the
    // last second cannot teleport the car across a junction.
    const pull=abs(c.speed)*1.36+.015;
    const fraction=min(1,min(taxiLimit(s),pull)*dt/max(.00001,hypot(dx,dz)));
    c.x+=dx*fraction;c.z+=dz*fraction;
    const turnRate=clip(prior?followAngle(c.a,prior.a,p.a,sport?14.5:18,dt)/dt:wrap(p.a-c.a)*(sport?12.5:15),-3.3,3.3);
    c.a=wrap(c.a+turnRate*dt);
    const front=clip(turnRate*4.6/max(4,c.speed)+steer*.5,-1,1);
    c.steer=damp(c.steer,front,10,dt);
    c.slip=damp(c.slip,s.drift?clip(turnRate*.16,-.38,.38):0,7,dt);
    if(auto&&!e.seg){
      const match=closest(c.x,c.z,p.y,p.a);
      if(match)setRoad(match.e);
    }else setRoad(e);
    // Height follows the exact arc-length cursor. Projecting the rounded
    // corner back onto one edge can produce a vertical jump at the apex.
    c.y=p.y;
    c.grade=clip(p.slope,-.32,.32);
  }
  function assisted(dt,steer){
    if(!guide){
      const match=closest(c.x,c.z,c.y,c.a,false,false,!!s.fokus);
      if(!match)return;
      if(s.fokus&&(match.e.seg.oneway?match.da:min(match.da,PI-match.da))>.42){freeTime=.18;return manual(dt,steer)}
      beginGuide(match);if(s.fokus)guide.neutral=side;
    }
    const g=guide,path=g.path;
    planAhead(g,c.speed,steer,dt);
    // A steering tap can reserve a branch before the car starts turning.
    for(let k=g.i;k<path.length&&path[k].start<=g.pos+30;k++){
      if(path[k].chosen&&path[k].start>=g.pos-8){
        setSignal(c,path[k].chosen,s.clock);
        break;
      }
    }
    if(c.speed===0){
      c.steer=damp(c.steer,steer,9,dt);c.slip=damp(c.slip,0,8,dt);
      return;
    }
    const last=path.at(-1),stop=last.cut?last.end-g.pos-2.2:Infinity;
    if(stop<.055){stopAtEdge(1);return}
    const limit=min(cornerLimit(path,g.pos,g.i,c.speed,false),sqrt(10.5*stop));
    if(c.speed>limit){
      c.speed=max(limit,c.speed-14*dt);s.brake=true;
    }
    g.pos+=c.speed*dt;
    const prev=g.i;
    g.i=indexOf(path,g.pos,g.i);
    if(g.i>prev){
      for(let k=prev+1;k<=g.i;k++){
        if(path[k].chosen){turn=null;lock=1.02}
      }
      while(g.i>1&&path[0].end<g.pos-10){path.shift();g.i--}
    }
    const e=path[g.i];
    const p=shape(path,g.pos,g.i,e.seg.width);
    applyShape(p,e,dt,steer,false);
  }
  // With assist disabled, integrate the driver's heading freely. Constrain
  // only the outside edge, retaining tangential momentum along the kerb.
  // Reverse uses this same model even when forward assistance is enabled.
  function manual(dt,input){
    const v=abs(c.speed),direction=sign(c.speed)||1;
    c.steer=damp(c.steer,input,9,dt);
    const carry=s.fokus&&!s.drift&&!edgeContact&&c.speed>0?.62*clip((v-1)/5,0,1):0;
    yawMemory=carry?damp(yawMemory,c.steer,14,dt):c.steer;
    const yaw=(c.steer+carry*(yawMemory-c.steer))*min(v*.22,max(.65,1.86-v*.019))*(s.drift?1.26+.48*abs(c.slideYaw||0):1);
    c.a=wrap(c.a+direction*yaw*dt);
    c.slip=damp(c.slip,s.drift?yaw*.2:0,7,dt);
    const bearing=c.a-(s.fokus?(c.slideYaw||0)*.24:0);
    const x=c.x+sin(bearing)*c.speed*dt,z=c.z-cos(bearing)*c.speed*dt;
    if(!v)return;
    const m=closest(x,z,c.y,c.a,false,true,!!s.fokus||s.freeSteering);
    if(!m)return;
    const e=m.e,room=roadRoom(e.seg);
    const tangent=m.da>PI*.5?wrap(e.a+PI):e.a;
    if(m.d>room){
      const scale=room/max(.001,m.d);
      const dx=m.p.x+(x-m.p.x)*scale-c.x,dz=m.p.z+(z-m.p.z)*scale-c.z;
      const amount=min(1,dt*min(taxiLimit(s),v+.2)/max(.001,hypot(dx,dz)));
      c.x+=dx*amount;c.z+=dz*amount;
      if(!edgeContact&&v>2)c.speed*=.66;
      edgeContact=true;
      const nearEnd=m.along<=.01||m.along>=e.len-.01;
      let correction=tangent;
      if(nearEnd){
        const inward=m.along<=.01?e.a:wrap(e.a+PI);
        correction=direction>0?inward:wrap(inward+PI);
      }
      if(!s.freeSteering&&(!s.fokus||s.assist&&freeTime<=0))
        c.a=wrap(c.a+clip(wrap(correction-c.a)*7,-3.6,3.6)*dt);
    }else{
      c.x=x;c.z=z;
      if(m.d<room-.16)edgeContact=false;
    }
    setRoad(e);c.y=m.p.y;c.grade*=cos(c.a-e.a);
  }
  function automatic(dt){
    const {path,i,pos,end}=nav;
    const left=end-pos,v=c.speed;
    const rank=s.road?.rank??2;

    const sport=!!s.fokus,soft=sport?0:comfort(s);
    const cruise=sport?Infinity:(s.hurry||s.ginzaRun?taxiBrisk:taxiCruise)[rank]||6.6;
    const tyre=tyres(s),plan=sport?pilotPace(s.laneRoute,s.laneIndex,s.laneD,tyre):null;
    const bend=sport?plan.speed:cornerLimit(path,pos,i,max(0,v),true,soft);
    const prior=taxiPose(path,i,pos);
    const alignment=abs(wrap(prior.a-c.a));
    const pace=!sport&&s.stroll&&!s.hurry&&s.scenicSpeed?s.scenicSpeed(s.left):Infinity;
    s.returnPlan=sport?null:returnTraffic(s,nav,soft);
    if(sport){nav.pass=null;nav.shift=nav.yaw=nav.requiredBrake=0}
    const traffic=sport?Infinity:planTraffic(s,nav,dt);
    let gap=Infinity,approachPace=Infinity,stopGate=null;
    // Old game sports mode is not a cab: no signals, queues or road-speed cap.
    if(!sport){
    const axis=nav.axisEnd-s.left;
    for(const bar of nav.bars){
      const d=bar.d-axis;
      if(d>150)break;
      // Never shorten cross traffic’s green under an approaching driver.
      if(d>=0&&!s.traffic?.some(a=>a.visible&&a.speed>.15&&a.nextBar&&
        a.nextBar.gate.control===bar.gate.control&&a.nextBar.gate.major!==bar.gate.major&&
        a.nextBar.d-a.d<max(22,a.speed*4))){
        // A stopped queue needs time to clear the far crossing one car
        // at a time. Account only for slow cars on this same approach.
        let queue=0;
        if(s.nightRun&&s.hurry&&d>0&&d<70&&bar.gate.u>0&&
           net.edge(bar.gate.road).name==='永代通り'){
          for(const a of s.traffic||[]){
            const b=a.nextBar;
            if(!a.visible||a.speed>=5||!b||b.gate!==bar.gate||b.commit)continue;
            const toLine=b.d-a.d;
            if(d-toLine>1&&toLine<36)queue++;
          }
        }
        priority(bar.gate,s.clock,d,v,queue);
      }
    }
    for(const bar of nav.bars){
      const ahead=bar.d-axis;
      if(ahead>85)break;
      if(ahead< -8)continue;
      // Use chainage around distant turns, then measure in world space.
      // Aiming short of the stripe is never permission to roll over it.
      const remaining=ahead>18?ahead-2.59:paintGap(bar.gate,c);
      if(remaining<0)continue;
      const room=max(0,remaining-stopMargin);
      if(remaining<max(12,v*1.4+v*v/3.6)){
        // On Edo-dori the crossing stream approaches at an angle. Use
        // the full stop-line approach to ease off before it reaches us.
        const preview=s.nightRun&&s.hurry&&bar.gate.id===9014?4.6:2.2;
        approachPace=min(approachPace,crossingPace(bar,room,s.traffic||[],preview));
      }
      if(waitAt(bar,remaining,s.clock,c,s.traffic||[])){
        gap=room;stopGate=bar.gate;
        approachPace=min(approachPace,redApproach(localPhase(bar.gate,s.clock),gap));
        break
      }
    }
    }
    const obstacle=sport?Infinity:cabRoom(s)
    gap=min(gap,obstacle,s.returnPlan?.room??Infinity)
    const goal=min(sport?left*1.35:Infinity,sport?Infinity:approachSpeed(gap),approachPace,traffic,cruise,pace,bend,sport?sqrt(2*tyre.brake*max(0,left)):approachSpeed(left),alignment>1.45?2.6:Infinity,s.fokus?(s.towerGearCap??Infinity):Infinity);
    const grade=clip(c.grade||0,-.18,.18),mt=s.fokusTransmission;
    const demand=clip((goal-v)*.8+grade*3,0,1);
    const force=sport?(mt?mtForce(mt,v):roadForce(s,dt,grade,demand,goal<v-.15)):0;
    if(sport&&mt)mt.throttle=demand;
    const want=sport?clip((goal-v)*4,-min(tyre.brake,traction(tyre,v,plan.curve)),pull(tyre,v,plan.curve,force-grade*9.81)):clip((goal-v)*(1.17-.16*soft),-2.55,1.38-.18*soft);
    const filtered=damp(autoAccel,want,sport?12:4.6-soft,dt);
    const change=(5.8-3.3*soft)*dt;
    autoAccel=sport?filtered:clip(filtered,autoAccel-change,autoAccel+change);
    let next=v+autoAccel*dt;
    if(v<0)next=min(0,v+6*dt);
    else next=clip(next,0,sqrt((sport?16:6.4)*max(0,left)));
    if(sport&&v>=0){next=clip(next,max(0,v-tyre.brake*dt),max(0,v+tyre.pull*dt));if(left<.28&&next<.06)next=.06}
    else if(v>=0){
      // Taper to walking pace and then ease out over the final metre.
      // Keep the route cursor advancing to the exact drop-off point.
      const parking=sqrt(3.8*max(0,left)+.25)-.5;
      next=min(next,parking);
      if(left<.28)next=max(next,min(.03,left*2+dt));
    }else if(left<.28&&next<.5)next=.5;
    // Use the stronger brake request, never stack a second brake on
    // the normal controller. Keep the swept-body guard as the final cap.
    if(nav.requiredBrake>2.2){
      next=min(next,max(0,v-min(7.2,nav.requiredBrake)*dt));
      autoAccel=min(autoAccel,0)
    }
    if(isFinite(gap)){
      const required=v*v/(2*max(.02,gap));
      if(required>1.9)next=min(next,max(0,v-min(6.5,required)*dt));
      if(gap<.12&&v<.4)next=min(next,max(0,v-1.7*dt));
      if(!next)autoAccel=0;
    }
    if(sport&&mt)next=finishMT(mt,next);
    next=min(taxiSpeed(s,next),obstacle/dt);
    if(stopGate||Number.isFinite(s.returnPlan?.holdAt)){
      next=min(next,stopSpeed(gap,v,dt,2.35));
      if(!next)autoAccel=0;
    }
    s.brake=sport?next<v-.15*dt||traffic<.1||gap<.2:taxiBrake(nav,v,next,dt,traffic<.1||gap<.2);s.gas=next>v+.08*dt;s.drift=false;
    c.speed=next;
    if(stopGate&&!next)return stopGate;
    let advance=max(0,next*dt)*clip(1.6-alignment*.58,.08,1);
    // Station along the map polyline is not distance travelled on a
    // bend. Convert road speed to station speed at the step midpoint.
    const half=pos+advance*.5/max(.48,prior.scale);
    advance/=max(.48,taxiPose(path,indexOf(path,half,i),half).scale);
    nav.pos=min(end,pos+advance,s.returnPlan?.holdAt??Infinity);nav.i=indexOf(path,nav.pos,i);
    routeProgress();
    const e=path[nav.i];
    const p=taxiPose(path,nav.i,nav.pos);
    if(nav.shift){
      p.x+=nav.shift*cos(p.a);p.z+=nav.shift*sin(p.a);
      p.a+=nav.yaw
    }
    applyShape(p,e,dt,0,true,prior);
    if(stopGate)return stopGate;
    if(end-nav.pos<=.001){
      // Very short routes can start off-centre. Let the car finish
      // easing laterally before committing the final parking position.
      const gap=hypot(c.x-e.X,c.z-e.Z);
      if(gap>.025){s.left=gap;return}
      c.x=e.X;c.z=e.Z;c.y=e.Y;
      finish(true);
    }
  }
  function update(dt,u={}){
    c.speed=taxiSpeed(s,c.speed);
    if(!(dt>0))return;
    const steer=clip(u.right||0,-1,1),pedal=clip(u.up||0,-1,1),drift=!!u.drift;
    if(s.autoDrive&&(!nav||arrived||abs(steer)>.045||abs(pedal)>.045||drift)){
      cancelPilot();if(s.fokus)releaseForSports();
    }
    if(s.atEdge&&pedal*blocked<-.045)releaseEdge();
    if(!s.fokus&&!s.autoDrive&&s.clock>=manualCheck&&!s.road?.tunnel){
      manualCheck=s.clock+.12;
      for(const g of localHeads(c))if(abs(c.y-g.y)<7)
        manualRequest(g,c,s.clock,g.x-g.u*g.setback,g.z-g.v*g.setback,g.u,g.v,g.width*.5+1)
    }
    const auto=s.autoDrive,oldX=c.x,oldZ=c.z,oldY=c.y,oldA=c.a,oldRoad=s.road;
    const oldPos=nav?.pos,oldIndex=nav?.i;
    let stopGate=null;
    if(s.fokus&&(auto||s.atEdge))slide(s,dt,false,0);
    if(s.atEdge){
      s.brake=true;s.gas=false;c.speed=0;
    }else if(auto)stopGate=automatic(dt);
    else{
      if(lastAuto){if(s.fokus)releaseForSports();else clearGuide();}
      const oldSpeed=c.speed;
      pedals(dt,pedal,drift);
      s.drift=s.fokus?slide(s,dt,drift,steer):drift&&c.speed>5;
      c.speed=taxiSpeed(s,c.speed);
      if(s.taxi&&!s.fokus&&c.speed>=0&&!s.road?.tunnel){
        const stop=manualStop(localHeads(c),c,s.clock);
        if(stop){
          stopGate=stop.gate;
          const cap=stopSpeed(stop.room,oldSpeed,dt,3.2);
          if(c.speed>=cap){c.speed=cap;s.gas=false;s.brake=true;s.drift=false}
        }
      }
      if(!s.fokus||abs(steer)>.04||abs(pedal)>.04||drift)awaitingDriver=false;
      freeTime=max(awaitingDriver?.01:0,freeTime-dt);
      const guided=steeringEnabled(s)&&c.speed>=0&&(!s.fokus||!freeTime);
      if(guided!==wasAssisted)clearGuide();
      if(guided)assisted(dt,steer);
      else manual(dt,steer);
      wasAssisted=guided;
    }
    // A lane change, curve or steering correction can move the bumper
    // farther than speed*dt. Reject such a step before rendering it,
    // and never leave the route cursor creeping ahead of a held cab.
    if(stopGate&&paintGap(stopGate,c)<stopMargin-.001){
      c.x=oldX;c.z=oldZ;c.y=oldY;c.a=oldA;s.road=oldRoad;
      c.speed=c.slip=autoAccel=0;s.brake=true;s.gas=s.drift=false;
      if(auto){nav.pos=oldPos;nav.i=oldIndex;routeProgress()}
      else clearGuide();
    }
    if(!auto&&nav&&!arrived&&!s.atEdge)trackRoute(false);
    if(clearance&&!s.atEdge){
      const now=clearance(c.x,c.z);
      // The free steering model includes a shoulder. At a cropped road
      // end its rounded cap must never extend the map beyond the ring.
      if(now<0||(!auto&&now<1.25&&now<clearance(oldX,oldZ)-.0001)){
        c.x=oldX;c.z=oldZ;c.y=oldY;s.road=oldRoad;
        stopAtEdge(sign(c.speed));
      }
    }
    if(auto){
      const pass=nav.pass?nav.shift<nav.pass.offset-.1?1:0:nav.shift>.1?-1:0;
      const intent=pass||nav.path[nav.i]?.turnSide||(nav.path[nav.i]?.mergeRight?1:0)||nav.signals.side(nav.axisEnd-s.left)||(nav.park&&s.left<=30?-1:0);
      setSignal(c,s.autoDrive?intent:0,s.clock);
    }
    lastAuto=auto;
    const camRate=s.view>1?29:s.fokus&&!s.reduce?8:9.2;
    s.camA=wrap(s.camA+(auto&&!s.fokus?followAngle(s.camA,oldA,c.a,camRate,dt):wrap(c.a-s.camA)*(1-exp(-dt*camRate))));
    s.orbitLeft=(s.orbitLeft||0)-dt;
    if(s.orbitLeft<=0&&abs(c.speed)>1){
      s.orbit=(s.orbit||0)*exp(-5*dt);s.pitch=(s.pitch||0)*exp(-4*dt);
    }
  }
  return {spawn,update,recover,navigate,toggleAuto,releaseForSports};
}
