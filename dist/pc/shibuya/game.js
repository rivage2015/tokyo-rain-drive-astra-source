import {roadForce} from './c1-at.js';
import {takeWheel,steeringEnabled} from './manual-steering.js?v=362';
import {safeStop,westZones} from './npc-safety.js?v=gridlock98'
import {manualTaxiStop,taxiGap,prioritiseStreet} from './lights.js?v=gridlock98';
import {near,protectMoves,driveArc,sightDistance,progress,planFleet,roll,taxiLeader,taxiPace} from './traffic-flow.js?v=122'
// Sample the same route distances used for the signal and navigation
// markers. Interpolate the tangents as well as the centre positions.
function streetPose(car,d){
 const path=car.path
 let lo=0,hi=path.length-1
 while(hi-lo>1){const m=(lo+hi)>>1;if(path[m].d<d)lo=m;else hi=m}
 const p=path[lo],q=path[hi],dx=q.x-p.x,dz=q.z-p.z,len=hypot(dx,dz)||1
 const t=clamp((d-p.d)/(q.d-p.d||1),0,1),a=atan2(dx,-dz)
 const l=sin(p.a-a),r=sin(q.a-a),off=len*t*(1-t)*((1-t)*l-t*r)
 const slope=(1-t)*(1-3*t)*l+t*(3*t-2)*r
 return {x:p.x+t*dx+cos(a)*off,z:p.z+t*dz+sin(a)*off,a:a+Math.atan(slope),
   bend:((6*t-4)*l+(6*t-2)*r)/len}
}
// A parked car or a pedestrian on a bend’s tangent may not be on
// the route. Verify distant candidates against the lane before reserving
// the intersection. Keep the full immediate bumper guard.
function inLaneAhead(b,object,along){
 if(along<=14)return true
 for(let ds=along-7;ds<=along+11&&b.d+ds<=b.total;ds+=1.5){
   if(near(streetPose(b,b.d+ds),object,.65))return true
 }
 return false
}
import {tourRoute} from "./tour.js";
import {slide} from './arcade-slide.js?v=sport65';
import {beginMT,mtForce,finishMT} from './elise-mt.js';
import {besidePlayer} from './summon.js?v=56';
import {sights} from './sights.js';
import {loopAt as motorwayPoint} from './c1-path.js?v=ramp78';
import {startExpress,recoverExpress,updateExpress,syncExpressTraffic} from './c1-drive.js?v=npcreturn95';
import {createAuto,trafficSignal,clearTrafficSpawn,opposingApproach} from './autodrive.js?v=gridlock98';
import {separation,shibuyaApproach,taxiStand} from './drive-path.js?v=brisk76';
import {createGlide,parkingSpace} from './glide.js';
import {isRoad,ground,isBuilding} from './geo.js';
import {scenic,checkpoints,viaBunka,bunkaStops,guide,place,trafficPaths,nearestLine,sample,pursuit,boundary} from './routes.js';
export const clamp=(a,l,h)=>Math.min(h,Math.max(l,a)), PI=Math.PI;
const {abs,hypot,sin,cos,atan2,sign,round}=Math;
const wrap=(a)=>atan2(sin(a),cos(a)),lerp=(a,b,k)=>a+(b-a)*k;
const start={x:105.55,z:8.9,a:-PI/2,speed:0};
const startingView=-PI/2-.065;
function walkable(x,z){
 return x>=boundary.x0&&x<=boundary.x1&&z>=boundary.z0&&z<=boundary.z1&&
  !isBuilding(x,z)&&hypot(x-48.95,z-4.94)>5.865;
}
export const dist=(a,b)=>hypot(a.x-b.x,a.z-b.z);
const car=(name,kind,color,x,z,a)=>({name,kind,color,x,z,a,start:{x,z,a},speed:0,steer:0,door:0});
export function createState(){
  const cars=[car('FoKus Liora 1.6',4,0xffbb0a,102,11,-1.76),car('蜜柑 RS',1,0xffad13,119,10.7,-1.59),car('蒼天 GT',0,0x379ee5,205,-138,0),car('杏 RS',1,0xf23a66,-94,-86,-1.13),car('北斗 GT',0,0x935eef,-146,143.5,.60)];
  let traffic=[],rand=147;const rnd=()=>((rand=48271*rand%2147483647)/2147483647);
  for(let i=0;i<trafficPaths.length;i++){
    const path=trafficPaths[i],total=path.at(-1).d,n=Math.floor(total/113);
    for(let k=0;k<n;k++){
      const d=(k+.18+rnd()*.6)*total/n,p=sample(path,d),kind=[2,1,3,2,0,1,0][(i+k)%7],color=kind===2?[0x214747,0xf2a238,0x136b54][k%3]:[0x4a647f,0x92bec6,0xddd9dc,0x9d3450,0x474e69,0xcfc4b6][(i+k)%6];
      traffic.push({...p,d,path,total,kind,color,auto:true,speed:0,limit:Infinity,room:Infinity,accel:0,steer:0,curveLimit:10,cruise:6.4+rnd()*5.4,stopped:false})
    }
  }
  for(let i=0;i<traffic.length;i++)if(traffic.slice(0,i).some(b=>dist(traffic[i],b)<6))traffic[i].d+=25;
  for(const t of traffic)Object.assign(t,streetPose(t,t.d));
  return {cars,traffic,visited:new Set(),man:{...start},car:null,target:{...sample(pursuit,47),kind:1,color:0xffc300,speed:12,auto:true},clock:0,
   assist:true,streetTour:false,autoReady:false,autoDrive:false,autoStatus:"",shake:0,camA:startingView,orbit:0,orbitLeft:0,pitch:-.122,view:0,rain:true,wipers:true,brake:false,drift:false,gas:false,mission:null,step:0,hit:0,anim:null,paused:false,reduce:false,steering:0,finish:0};
}
export function nearest(s){
 // A called car takes priority even if another parked car is a little closer.
 if(s.calledCar&&dist(s.calledCar,s.man)<4.8)return s.calledCar;
 let pick=null,best=4.8;for(let c of s.cars){let h=dist(c,s.man);if(h<best){pick=c;best=h}}return pick
}
export function attach(s,fx,notice,planRoute){
 let fork=0,pulse=0,lastCar=null;
 const glide=createGlide();
 let trafficRefresh=0,emptyRoad=null
 function syncTraffic(){
   const empty=!!s.fokus||!s.taxi&&s.car?.kind===4
   syncExpressTraffic(s)
   if(empty===emptyRoad)return
   emptyRoad=empty;trafficRefresh=0
   // Activation is a spawn, not a movement. Never activate a vehicle
   // in a signal-controlled crossing or overlapping an already active one.
   const placed=[];
   for(const a of s.traffic){
     a.away=empty||!!s.car&&dist(a,s.car)<13||!clearTrafficSpawn(a)||placed.some(b=>dist(a,b)<6.6||near(a,b,.35))
     if(!a.away)placed.push(a)
     a.autoYield=Infinity;a.taxiBoost=0
   }
   for(const a of s.cars)a.away=empty&&a!==s.car
 }
 for(const [i,b] of s.traffic.entries()){
   b.id=i;b.accel=0
   b.look=()=>{
     const out=[]
     for(let d=0;d<=30&&b.d+d<=b.total;d+=2)out.push({...sample(b.path,b.d+d),d})
     return out
   }
 }
 const auto=createAuto(s,planRoute,notice,switchCar,arrive);
 const circuit=['bunka','parco','tower','miyashita','cross','sakura','cerulean','109']
   .map(id=>sights.find(place=>place.id===id));
 let nextStop=0,queued=false,waiting=0;
 // A manual takeover keeps directions. Ending a tour clears its generated route.
 function cancelAuto(keepDirections=false){
   const generated=s.streetTour||s.destination?.toExpress;
   if(keepDirections&&(s.autoDrive||s.autoReady))takeWheel(s);
   auto.cancel();queued=s.streetTour=false;s.mergeNext=null;
   if(generated&&!keepDirections){s.nav=s.destination=null;fork=pulse=0}
 }
 // Hand over the existing car in place. A manual taxi may still have
 // steering, wheel slip or a pending lane change even with the pilot off.
 function releaseForSports(){
   cancelAuto(true);
   fork=pulse=waiting=0;glide.clear();s.autoStatus='';
   s.gas=s.brake=s.drift=false;s.steering=s.shake=s.hit=0;
   if(s.car)s.car.steer=s.car.slip=0;
   if(s.nav){
     // Keep an explicit map pin as directions, never inherit its steering.
     s.nav.engaged=false;s.nav.steer=s.nav.uTurn=0;s.nav.turnAround=false;
   }
   // Leave the wheel neutral through the reveal even with assist selected.
   // A real steering input is still applied on the very first step.
   s.manualUntil=s.clock+1.2;s.awaitingDriver=true;
   const h=s.highway;
   if(h){
     h.sportTakeover=true;h.lateral=h.autoTime=h.accel=0;
     h.target=h.side;h.automatic=false;h.at.throttle=0;
   }
 }
 function toggleAuto(){
   if(s.highway){if(s.autoDrive&&s.fokus){releaseForSports();return false}s.autoDrive=!s.autoDrive;if(s.autoDrive){s.freeSteering=false;s.awaitingDriver=false}return s.autoDrive}
   if(s.autoDrive||s.autoReady){
     if(s.fokus)releaseForSports();else cancelAuto(true);notice('オートパイロット OFF　手動運転に戻りました',1.6);return false
   }
   if(!s.destination||s.destination.toExpress)return streetPilot();
   auto.toggle();return s.autoDrive
 }
 function boardForPilot(car){
   if(s.car||s.anim)return;
   if(nearest(s)===car)switchCar();
   else{s.car=car;resetCam(car.a);s.view=0}
 }
 function nextStreet(){
   const car=s.car||s.anim?.c;
   const queuedLeg=queued;queued=false;waiting=0;
   if(!car)return false;
   for(let i=0;i<circuit.length;i++){
     const spot=circuit[nextStop];
     nextStop=(nextStop+1)%circuit.length;
     if(dist(car,spot.target)<35)continue;
     const regular=queuedLeg||dist(car,s.cars[0].start)<26;
     const path=(regular&&planRoute&&tourRoute(planRoute,car,spot.id))||planRoute?.(car,spot.target);
     if(!path||path.disconnected||path.path.length<2)continue;
     path.label=spot.name;path.spot=spot.id;
     auto.cancel();
     if(setDestination(path)&&auto.begin(path)){
       s.streetTour=true;return true
     }
   }
   endRoute();return false
 }
 function streetPilot(from109=false){
   if(!from109&&(s.highway||s.mission||s.anim&&!s.anim.enter))return false;
   if(from109)reset();
   const car=s.car||s.anim?.c||nearest(s)||s.cars[0];
   if(s.destination&&!s.destination.toExpress){
     if(s.autoDrive)return true;
     boardForPilot(car);
     return auto.begin()
   }
   cancelAuto();boardForPilot(car);
   // Enter the loop ahead of the car where possible, even mid-drive.
   let best=Infinity;
   circuit.forEach((spot,i)=>{
     const b=spot.target,d=dist(car,b);
     if(d<70)return;
     const forward=((b.x-car.x)*sin(car.a)-(b.z-car.z)*cos(car.a))/d;
     const score=d*(1.35-.65*forward);
     if(score<best){best=score;nextStop=i}
   });
   if(dist(car,s.cars[0].start)<26)nextStop=0;
   if(!nextStreet())return false;
   notice('渋谷の街を自動で周遊します',2.1);return true
 }
 function arrive(n){
   if(n.toExpress&&s.car){
     const merge={auto:s.autoDrive||s.autoReady,speed:s.car.speed};
     endRoute();s.mergeNext=merge;return
   }
   if(n.spot)s.visited.add(n.spot);
   // createAuto sets autoReady after this callback. Advance only once
   // it returns, so the next leg owns both the route and the pilot state.
   if(s.streetTour){queued=true;return}
   endRoute();notice(n.spot?n.next.name+'付近に到着しました':'目的地に着きました',3);
 }
 function resetCam(a){glide.clear();fork=pulse=0;s.camA=a;s.orbit=s.orbitLeft=s.pitch=0}
 function reset(){
   s.calledCar=lastCar=null;s.mt=null;s.manualUntil=0;s.freeSteering=false;
   if(s.highway){
     s.highway=null;
     for(const prop of ['y','grade','tunnel','d','side','curve'])delete s.cars[0][prop]
   }
   cancelAuto();emptyRoad=null;
   s.cars.forEach(c=>Object.assign(c,c.start,{door:0,steer:0,speed:0,slip:0}));
   s.car=s.anim=s.mission=s.nav=s.destination=null;Object.assign(s.man,start);
   s.view=0;s.hit=s.shake=0;s.finish=0;resetCam(startingView);s.pitch=-.122;s.brake=s.drift=s.gas=false;
 }
 function express(auto,rolling=0,atDistance=0){
   const view=s.view,manual=s.freeSteering&&!auto;
   const moving=rolling>0&&!atDistance&&!!s.car, camera={camA:s.camA,orbit:s.orbit,orbitLeft:s.orbitLeft,pitch:s.pitch};
   // A fresh highway taxi entry starts at easy pace. Rewind starts from
   // an existing highway state and retains the passenger's selected pace.
   if(!s.highway&&s.taxi&&!s.fokus&&!s.virtualC1)s.hurry=false;
   reset();startExpress(s,auto,atDistance);
   if(moving)Object.assign(s,camera,{view});
   if(manual)takeWheel(s);
   s.car.speed=Math.max(0,(s.fokus||moving?rolling:Math.min(rolling,s.highway.lanes[0].cars.find(c=>c.d>0)?.speed||26)));
   if(!atDistance)notice(auto?'首都高　オートドライブで周回します':'首都高　アクセルで出発',2.1);
 }
 // This is a start command, not a toggle. It may replace another
 // destination or continue after an arrival with autoReady already set.
 function pilotC1(from109=false){
   if(s.highway){s.autoDrive=true;return true}
   if(!from109&&(s.mission||s.anim&&!s.anim.enter))return false;
   if(!from109&&s.destination?.toExpress&&s.autoDrive)return true;
   const entrance=motorwayPoint(0);
   const car=from109?s.cars[0]:s.car||s.anim?.c||nearest(s)||s.cars[0];
   const origin=from109?car.start:car;
   if(!from109&&s.taxi&&s.destination?.fixedApproach)return auto.begin();
   if(!from109&&s.taxi&&dist(origin,taxiStand())<.1){
     cancelAuto();boardForPilot(car);
     return setDestination({path:shibuyaApproach(),toExpress:true,fixedApproach:true,label:'首都高 渋谷入口'})&&auto.begin();
   }
   if(dist(origin,entrance)<8){
     express(true,car.speed);return true
   }
   const path=planRoute?.(origin,entrance);
   if(!path||path.disconnected||path.path.length<2)return false;
   if(from109)reset();
   cancelAuto();boardForPilot(car);
   path.toExpress=true;path.label='首都高 渋谷入口';
   if(!setDestination(path)||!auto.begin()){endRoute();return false}
   notice('高速道路　渋谷入口へ自動合流',2.3);
   return true
 }
 function summon(){
   if(s.car||s.anim||s.highway||s.mission||s.paused)return false;
   const c=lastCar||s.cars[0],spot=besidePlayer(s,c);
   if(!spot)return false;
   Object.assign(c,{x:spot.x,z:spot.z,a:spot.a,speed:0,steer:0,slip:0,door:0,away:false});
   if(spot.stand)Object.assign(s.man,spot.stand);
   s.calledCar=c;s.man.speed=0;s.man.a=spot.face;
   s.shake=s.hit=0;s.view=0;resetCam(spot.camera);s.pitch=.096;
   return true
 }
 function switchCar(){
   if(s.highway)return notice('一時停止から渋谷に戻れます');
   if(s.anim)return;
   const c=s.car||nearest(s);
   if(!c)return notice('車に近づいてください');
   if(abs(c.speed)>1.25)return notice('停車すると降りられます');
   if(s.mission)return notice('追跡を終了してから降りられます');
   if(s.autoDrive||s.autoReady)cancelAuto();
   glide.clear();c.speed=0;c.steer=0;c.slip=0;s.man.speed=0;s.view=0;
   const side={x:c.x+cos(c.a)*1.68+sin(c.a)*.12,z:c.z+sin(c.a)*1.68-cos(c.a)*.12};
   if(s.car){const blocked=()=>!walkable(side.x,side.z)||[...s.cars,...s.traffic].some(b=>!b.away&&b!==c&&[-1.23,0,1.23].some(l=>hypot(side.x-b.x-l*sin(b.a),side.z-b.z+l*cos(b.a))<1.36));if(blocked()){side.x-=cos(c.a)*3.36;side.z-=sin(c.a)*3.36;if(blocked())return notice("少し車を移動してください")}}
   if(s.car)lastCar=c;
   s.calledCar=null;
   constrainFoot(side);s.anim={c,t:0,start:{...s.man},side,enter:!s.car};s.orbitLeft=0;s.pitch=0;
   if(s.car){s.man.x=side.x;s.man.z=side.z;s.man.a=c.a;}
 }
 function recover(){
   s.mt=null;
   if(s.highway){recoverExpress(s);notice('車線に復帰しました');return}
   cancelAuto(!!s.nav?.fixedApproach);
   if(s.anim)return;
   const a=s.car||s.man;if(!s.car){const c=s.cars.reduce((b,k)=>dist(a,k)<dist(a,b)?k:b);
    a.x=c.x+cos(c.a)*2.5;a.z=c.z+sin(c.a)*2.5+1.7;a.a=c.a;constrainFoot(a);resetCam(c.a);return}
   if(s.nav){
     const n=s.nav;
     n.start=Math.max(n.start,n.roadStart||0);n.disconnected=false;
     const p=n.path[n.start];Object.assign(a,{x:p.x,z:p.z,a:p.a,speed:0,slip:0,steer:0});
     s.hit=s.shake=0;s.manualUntil=0;resetCam(a.a);notice('案内ルートに戻りました');return
   }
   const found=nearestLine(a,1600,Math.PI);if(!found)return;
   const {path,p,dir}=found;
   for(let i=0;i<90;i++){
     const point=sample(path,p.d+(i%2?-1:1)*Math.ceil(i/2)*3);
     let heading=point.a+(dir===-1?PI:0);
     const x=point.x-cos(heading)*2.4,z=point.z-sin(heading)*2.4;
     if(!parkingSpace(x,z,heading)||[...s.cars,...s.traffic].some(b=>!b.away&&b!==a&&hypot(b.x-x,b.z-z)<4.95))continue;
     a.x=x;a.z=z;a.a=wrap(heading);break;
   }
   a.speed=a.steer=a.slip=0;s.hit=s.shake=0;resetCam(a.a);notice('道路に復帰しました');
 }
 function tour(){
   reset();const c=s.car=s.cars[0];
   Object.assign(c,sample(scenic,0));resetCam(c.a);s.manualUntil=0;
   s.nav={path:scenic,start:0,next:checkpoints[0],d:0,off:false};
   notice(s.assist?'アクセルで出発　ハンドル操作で自由に曲がれます':'手動運転　地図のルートに沿って走りましょう',3.5)
 }
 // Manual steering chooses the branch. Hold it through the short stretch
 // where both paths overlap, even once the player releases the button.
 function chooseFork(c,turn,dt){
   const n=s.nav;
   if(s.destination||c.speed<0||c.x<54||c.x>130||c.z< -20||c.z>33||sin(c.a)>-.58||n&&n.d>850){
     fork=pulse=0;return;
   }
   if(abs(turn)>.08){
     pulse=sign(turn)===sign(pulse)?pulse+dt*turn:dt*turn;
     if(abs(pulse)>.045&&c.x>=70)fork=sign(pulse);
   }else pulse=0;
   if(!n&&!fork&&c.x<116&&c.x>68){
     const zAhead=c.z-cos(c.a)*Math.min(21,Math.max(0,c.x-75));
     fork=zAhead<6?1:-1;
   }
   // At the mouth of the fork the physical side takes precedence.
   if(c.x<76&&c.z<3)fork=1;
   if(c.x<76&&c.z>11)fork=-1;
   if(!n||!fork||n.off||c.x>125)return;
   const path=fork===1?viaBunka:scenic;
   if(n.path===path)return;
   n.path=path;n.stops=fork===1?bunkaStops:checkpoints;
 }
 function setDestination(route,quiet=false){
    if(!route?.path?.length)return false;
    const p=route.path.at(-1);
    if(!quiet){
      if(s.mission)return false;
      queued=s.streetTour=false;s.mergeNext=null;fork=pulse=0;
    }
    const name=route.label||(quiet&&s.destination?.next.name)||place(p)[1];
    const spot=route.spot||(quiet&&s.destination?.spot);
    const origin=s.car||s.man;
    s.destination=s.nav={...route,toExpress:!!(route.toExpress||(quiet&&s.destination?.toExpress)),spot,x:p.x,z:p.z,start:0,
      fromX:origin.x,fromZ:origin.z,next:{name,d:p.d},off:false,d:0,engaged:false,
      rerouteAt:s.clock+.72,remaining:p.d};
    if(!quiet)s.manualUntil=0;
    if(s.autoDrive||s.autoReady)auto.begin();
    return true;
 }
 function endRoute(){cancelAuto();s.nav=s.destination=null;fork=pulse=0}
 // When the destination is behind the car, check both turning arcs for
 // space. The player can still take over at any time with the steering keys.
 function turningSide(c,delta){
   function room(k){
     let free=0;
     for(const r of [3.8,5.2]){
       for(let i=1;i<=13;i++){
         const a=c.a+k*i*PI/13,x=c.x+k*r*(cos(c.a)-cos(a)),z=c.z+k*r*(sin(c.a)-sin(a));
         if(!isRoad(x,z))break;
         free++;
       }
     }
     return free;
   }
   const right=room(1),left=room(-1);
   return left===right?sign(delta):right>left?1:-1;
 }
 function track(c){
    let n=s.nav;if(!n)return;
    const path=n.path;let best=Infinity,idx=n.start;
    for(let i=Math.max(0,idx-24),stop=Math.min(path.length,idx+29);i<stop;i++){
      const d=dist(c,path[i]);if(d<best){best=d;idx=i}
    }
    n.start=idx;n.d=path[idx].d;n.off=best>13;
    if(s.destination){
      const direct=dist(c,n),last=path.at(-1);
      n.remaining=Math.max(direct,last.d-n.d+best);
      if(direct<(s.car?5.2:3.8)&&last.d-n.d<18){
        arrive(n);return;
      }
      // A few metres of lateral movement are normal when passing a car.
      // Recalculate after leaving the street, never for every physics step.
      if(n.disconnected&&isRoad(c.x,c.z))n.disconnected=false;
      const moved=hypot(c.x-n.fromX,c.z-n.fromZ);
      if(!n.fixedApproach&&best>8.5&&s.clock>=n.rerouteAt&&planRoute&&(moved>4||!n.disconnected&&moved>.8)){
        n.rerouteAt=s.clock+1.2;
        if(setDestination(planRoute(c,n),true))return;
      }
      if(!s.car||n.disconnected){n.engaged=false;return}
    }else{
      const stops=n.stops||checkpoints;
      n.next=stops.find(p=>p.d>n.d+4)||stops.at(-1);
      if(n.d>path.at(-1).d-7&&best<10){
        endRoute();notice('渋谷周遊　'+(path.at(-1).d/1000).toFixed(2)+' km 完走！',4);fx('success');return;
      }
    }
    // Track progress and reroutes above even when the line is only a map aid.
    if(s.freeSteering){n.engaged=false;return}
    const t=sample(path,n.d+clamp(abs(c.speed)*.66,5,s.destination?10:13));
    const delta=wrap(atan2(t.x-c.x,c.z-t.z)-c.a);
    n.steer=clamp(delta*2.86,-1,1);
    const bend=abs(wrap(sample(path,n.d+21).a-c.a));
    n.straight=bend<.424;
    if(s.destination){
      const closeBend=abs(wrap(sample(path,n.d+10).a-c.a));
      n.straight=Math.max(bend,closeBend)<.365;
      if(abs(delta)>1.28&&!(s.manualUntil>s.clock)){
        if(!n.uTurn)n.uTurn=turningSide(c,delta);
        n.steer=abs(delta)>2.27?n.uTurn:sign(delta);n.straight=false;
      }else n.uTurn=0;
      n.turnAround=abs(delta)>1.9;
    }
    n.engaged=(!!s.destination||isRoad(c.x,c.z)||best<4)&&!n.off&&(!!s.destination||abs(delta)<1.05)&&s.assist&&!(s.manualUntil>s.clock);
 }
 function chase(){
   if(s.highway)return;
   cancelAuto();
   if(s.anim)return;
   if(s.mission){s.mission=null;return notice('追跡を終了しました')}
   s.nav=s.destination=null;s.manualUntil=0;const c=s.car||nearest(s)||s.cars[0],orig=s.cars[0].start;
   for(const k of s.cars)if(k!==c&&dist(k,orig)<6)Object.assign(k,c.start);
   s.car=c;Object.assign(c,orig,{speed:0,steer:0,door:0});s.view=s.view===2?2:0;c.slip=s.hit=s.shake=0;
   s.finish=0;resetCam(c.a);s.mission={left:65,held:0,d:47,route:47};
   Object.assign(s.target,sample(pursuit,47),{speed:9,stopped:false});fx('start');notice('',0);
 }
 function view(){if(s.car&&!s.anim){s.view=(s.view+1)%4;s.orbit=s.pitch=0;notice(['追従視点','ワイド視点','運転席','ボンネット'][s.view],1.05)}else{resetCam(s.man.a);notice('正面に戻しました',1)}}
 function constrainFoot(p,oldx=p.x,oldz=p.z){
   const fits=walkable;
   if(fits(p.x,p.z))return false;
   if(fits(p.x,oldz)){p.z=oldz;return true}
   if(fits(oldx,p.z)){p.x=oldx;return true}
   p.x=oldx;p.z=oldz;
   if(!fits(oldx,oldz)){
     for(let r=.25;r<6;r+=.25)for(let i=0;i<16;i++){
       const x=oldx+r*sin(i*PI/8),z=oldz+r*cos(i*PI/8);
       if(fits(x,z)){p.x=x;p.z=z;return true}
     }
   }
   return true
 }
 function footContact(c,b){
   if(abs(c.x-b.x)>4||abs(c.z-b.z)>4)return;
   const dx=c.x-b.x,dz=c.z-b.z,f=sin(b.a),g=-cos(b.a);
   const along=clamp(dx*f+dz*g,-1.22,1.22);
   const x=dx-f*along,z=dz-g*along,d=hypot(x,z);
   if(d<1.31&&d>.001){c.x+=x*(1.31/d-1);c.z+=z*(1.31/d-1)}
 }
 function chaseContact(c){
   const b=s.target;
   if(dist(c,b)>4.1)return;
   for(const i of [-1,0,1])for(const j of [-1,0,1]){
     const x=c.x+sin(c.a)*i-b.x-sin(b.a)*j,z=c.z-cos(c.a)*i-b.z+cos(b.a)*j;
     if(x*x+z*z>1.52*1.52)continue;
     if(!s.mission.penalty){
       fx('hit');notice('接触！　少し離れよう',1);
       if(c.speed>b.speed+1)c.speed=Math.max(b.speed+1,c.speed*.90);
     }
     s.mission.held=0;s.mission.penalty=1.1;
     return;
   }
 }
 function foot(dt,u){
   if(s.calledCar&&dist(s.man,s.calledCar)>=4.8)s.calledCar=null;
   let c=s.man,dx=u.right,dz=u.up,l=hypot(dx,dz);
   if(l>.04){
    let oldx=c.x,oldz=c.z;let phi=atan2(dx,dz)+s.camA+s.orbit;
    c.a+=wrap(phi-c.a)*Math.min(1,13*dt);
    c.speed=(u.run?6.55:3.85)*Math.min(1,l);
    c.x+=sin(phi)*c.speed*dt;c.z-=cos(phi)*c.speed*dt;
    s.step-=dt*c.speed;if(s.step<0){fx('step');s.step=1.15}
    for(let b of s.cars)footContact(c,b);constrainFoot(c,oldx,oldz);
   }else c.speed=0
 }
 function drive(dt,u){
   const c=s.car;
   const vel=abs(c.speed);let turn=clamp(u.right,-1,1);
   // When released, gently follow the curve of the nearest main road.
   chooseFork(c,turn,dt);
   if(abs(turn)>.04)s.manualUntil=s.clock+(fork ? .06 : .25);
   track(c);
   if(s.nav?.engaged&&c.speed>0){
      // Stay on the bend during a pass. Reduce lane-centering only on
      // straight sections, where the player has room to clear the vehicle.
      turn=s.nav.steer;
      if(glide.passing(s.clock)&&s.nav.straight)turn=0;
   }
   else if(!glide.passing(s.clock)&&!s.nav&&steeringEnabled(s)&&isRoad(c.x,c.z)&&c.speed>1&&!(s.manualUntil>s.clock)){
      const choice=fork?guide[fork===1?1:0]:null;
      const lane=choice?nearestLine(c,13,.98,choice):nearestLine(c,8,.53);
      if(lane){
        const t=sample(lane.path,lane.p.d+lane.dir*clamp(vel*.90,12,23));
        const ox=cos(t.a)*lane.dir*2.35,oz=sin(t.a)*lane.dir*2.35;
        turn=clamp(wrap(atan2(t.x-ox-c.x,c.z-t.z+oz)-c.a)*1.83,-.66,.66);
      }
   }
   // The input adapter removes controller jitter before the simulation.
   const pedal=clamp(u.up,-1,1),mt=s.fokus?s.fokusTransmission:beginMT(s,dt,pedal);
   if(s.fokus&&mt)mt.throttle=Math.max(0,pedal);
   s.gas=pedal>0;s.brake=pedal<0||u.drift;s.drift=slide(s,dt,u.drift,u.right)||(s.taxi&&!s.fokus&&u.drift&&vel>5);
   c.steer=lerp(c.steer,turn,1-Math.exp(-dt*(turn===0?9.5:6.7)));
   // With manual pedals, the guide only steers. The vehicle's drive
   // force tapers against rolling and aerodynamic resistance at speed.
   const pressure=abs(pedal),coast=2.36+vel*.055;
   const opposing=pedal*c.speed<0;
   const drag=pressure&&!opposing?Math.min(coast,vel*.46):coast;
   c.speed-=sign(c.speed)*Math.min(vel,dt*(1-pressure)*drag);
   const dx=sin(c.a)*2,dz=-cos(c.a)*2;
   const slope=vel>.05?(ground(c.x+dx,c.z+dz)-ground(c.x-dx,c.z-dz))*.25:0;
   const sport=!mt&&(!!s.fokus||!s.taxi&&c.kind===4)&&c.speed>=0;
   const power=sport?roadForce(s,dt,clamp(slope,-.18,.18),Math.max(0,pedal),s.brake):0;
   if(s.gas){
     const thrust=sport?power:mt?mtForce(mt,vel):c.kind===4?6.11-vel*(.089+.00026*vel):10.4-vel*(.149+.00061*vel);
     c.speed+=dt*pressure*(opposing?19:thrust);
   }else if(pedal<0)c.speed-=dt*pressure*(opposing?19.8:4.75-vel*vel*.0475);
   if(vel>.05){

     c.speed-=dt*clamp(slope,-.18,.18)*9.81;
   }
   if(u.drift)c.speed-=sign(c.speed)*Math.min(abs(c.speed),dt*(s.taxi&&!s.fokus||c.speed<=3?9:3.6));
   if(mt)c.speed=finishMT(mt,c.speed);
   const stop=s.taxi&&!s.fokus&&c.speed>=0&&manualTaxiStop(c,s.clock,s.traffic);
   const x=c.x,z=c.z,a=c.a;
   if(stop){
     const room=Math.max(0,taxiGap(stop,c)-1);
     const cap=Math.min(room/dt,Math.sqrt(7*room));
     if(c.speed>=cap){c.speed=cap;s.brake=true;s.gas=false}
   }
   const steerRate=Math.min(.26*vel,Math.max(.62,1.79-vel*.013))*(s.drift?1.34+.42*Math.abs(c.slideYaw||0):1)*c.steer;
   c.a=wrap(c.a+sign(c.speed)*dt*steerRate);
   c.slip=lerp(c.slip||0,steerRate*(s.drift?.14:.069),1-Math.exp(-dt*(s.drift?13:7.4)));
   // Preserve sub-cell collision and kerb checks at high road speeds.
   const steps=Math.max(1,Math.ceil(abs(c.speed)*dt/.48));
   for(let i=0;i<steps;i++)glide.move(c,s,dt/steps);
   // Guard the final swept position after lateral and kerb corrections.
   if(stop&&taxiGap(stop,c)<.01){
     c.x=x;c.z=z;c.a=a;c.speed=0;s.brake=true;s.gas=false;
   }
   if((abs(c.x)>928||abs(c.z)>928)&&s.clock>=(s.edgeNotice||0)){
     s.edgeNotice=s.clock+4;notice('街の端です。内側へ曲がります',1.7);
   }
   if(s.mission)chaseContact(c);
   followCamera(c,vel,dt);
 }
 function followCamera(c,vel,dt){
   s.camA+=wrap(c.a-s.camA)*(1-Math.exp(-dt*(s.view>1?28:7.75)));
   s.orbitLeft-=dt;
   if(s.orbitLeft<=0&&vel>1){s.orbit*=Math.exp(-dt*5);s.pitch*=Math.exp(-dt*4)}
 }
 function tickTarget(dt){
   const m=s.mission,b=s.target;
   const elapsed=65-m.left;
   let v=m.route<141?11:m.route<173?7:m.route<184&&elapsed<19?0:m.route<330?12:8;
   if(m.route>=pursuit.at(-1).d-15)v=0;
   b.speed=lerp(b.speed,v,1-Math.exp(-dt*3.7));b.stopped=b.speed<2;
   m.route+=dt*b.speed;Object.assign(b,sample(pursuit,m.route));
 }
 function update(dt,u){
   syncTraffic()
   s.clock+=dt;s.hit=Math.max(0,s.hit-dt);s.shake*=Math.exp(-8*dt);s.finish=Math.max(0,s.finish-dt);
   if(s.awaitingDriver){
     if(s.taxi&&!s.fokus||s.autoDrive||!s.car||abs(u.right)>.04||abs(u.up)>.04||u.drift)s.awaitingDriver=false;
     else s.manualUntil=Math.max(s.manualUntil,s.clock+.01);
   }
   if(s.highway){
     const auto=s.autoDrive,lap=s.highway.lap;
     updateExpress(s,dt,u);
     if(auto&&!s.autoDrive)notice('手動運転に戻りました',1.4);
     if(s.highway.lap>lap)notice(lap?'C1 外回り　'+s.highway.lap+'周目':'谷町JCT　C1 外回りに合流',2.6);
     return
   }
   if((s.autoDrive||s.autoReady)&&(abs(u.right)>.04||abs(u.up)>.04||u.drift)){
     if(s.fokus)releaseForSports();else{cancelAuto(true);s.manualUntil=s.clock+.48;}
     notice('手動運転に戻りました',1.5)
   }
   if(s.mt&&(s.anim||s.autoDrive||s.autoReady||!s.car))s.mt=null;
   if(s.anim){
     const a=s.anim,c=a.c;a.t+=dt;let t=clamp(a.t/.74,0,1);c.door=Math.sin(Math.PI*t);
     if(a.enter){s.man.x=lerp(a.start.x,a.side.x,Math.min(1,t*2));s.man.z=lerp(a.start.z,a.side.z,Math.min(1,t*2));s.man.a=c.a-1.38;s.man.speed=1.3;s.camA+=wrap(c.a-s.camA)*dt*5}
     if(t>.53&&a.enter!==!!s.car){s.car=a.enter?c:null;fx(a.enter?'enter':'exit');s.man.speed=0;if(!s.car){s.brake=s.gas=s.drift=false;resetCam(c.a)}}
     if(t>=1){s.anim=null;c.door=0;s.man.speed=0;if(s.car&&!s.autoDrive)notice(c.name,1.2)}
   }else if(s.car&&s.autoDrive){
     slide(s,dt,false,0);glide.clear();auto.update(dt);followCamera(s.car,abs(s.car.speed),dt);
   }else if(s.car)drive(dt,u);else {foot(dt,u);if(s.destination)track(s.man)}
   if(s.streetTour&&!s.anim){
     // Skip a blocked stop only after a prolonged stationary queue.
     waiting=abs(s.car.speed)<.1?waiting+dt:0;
     if(queued||waiting>35){
       if(!nextStreet())notice('周遊を終了しました。車道から再開できます',2.4)
     }
   }
   // Carry the current speed onto the on-ramp before street navigation
   // would park the car at its final waypoint.
   if(s.car&&s.destination?.toExpress&&s.destination.remaining<8&&dist(s.car,s.destination)<9&&
      (!s.destination.fixedApproach||abs(wrap(s.car.a-motorwayPoint(0).a))<.35)){
     s.mergeNext={speed:s.car.speed,auto:s.autoDrive}
   }
   if(s.mergeNext){
     const auto=s.mergeNext.auto||s.autoReady;
     express(auto,s.mergeNext.speed);if(s.highway)s.highway.entryStreetView=true;return
   }
   syncTraffic()
   if(!s.fokus&&!s.autoDrive&&s.car&&Math.floor(s.clock*8)!==Math.floor((s.clock-dt)*8))prioritiseStreet(s.car,s.clock)
   const p=s.car||s.man,active=[]
   if(!emptyRoad)for(const b of s.traffic){
     if(b.away){
       if(dist(b,p)<=98||!isRoad(b.x,b.z)||!clearTrafficSpawn(b)){
         b.d=(b.d+dt*10)%b.total;Object.assign(b,streetPose(b,b.d));continue
       }
       if(s.traffic.some(t=>!t.away&&dist(t,b)<12)){b.d=(b.d+dt*10)%b.total;Object.assign(b,streetPose(b,b.d));continue}
       b.away=false;b.commit=b.heldAt=b.coast=b.redAt=b.queuedAt=b.releaseAt=b.crossing=b.holdZone=b.freeSince=null;b.launchLeft=0;b.crossUntil=0;b.taxiBoost=0;b.signal=false;b.stopped=false;b.autoYield=Infinity;trafficRefresh=0
     }
     active.push(b)
   }
   const roadUsers=[p,...active],opposing=opposingApproach(s)
   for(const b of active){
     b.stop=trafficSignal(b,s.clock,roadUsers,opposing)
     if(b.greenStart)trafficRefresh=0
   }
   if((trafficRefresh-=dt)<=0){
     trafficRefresh=.105
     planFleet(active)
     for(const b of active){
       b.curveLimit=Infinity
       for(let d=0;d<=20&&b.d+d<b.total;d+=2){
         const k=abs(streetPose(b,b.d+d).bend)
         if(k>.006)b.curveLimit=Math.min(b.curveLimit,Math.sqrt(Math.min(2.2/k,(.7/k)**2)+4.2*Math.max(0,d-2)))
       }
     }
   }
   const leader=taxiLeader(s,active)
   for(const b of active){
     const x=sin(b.a),z=-cos(b.a),dx=p.x-b.x,dz=p.z-b.z,along=x*dx+z*dz
     let gap=Math.min(b.stop,s.autoDrive?Math.max(0,(b.autoYield??Infinity)-b.d):Infinity)
     if(along>0&&abs(dx*z-dz*x)<2.25&&(s.car||inLaneAhead(b,p,along)))gap=Math.min(gap,Math.max(0,along-(s.car?6.6:9)))
     for(const t of s.cars)if(t!==s.car){
       const d=(t.x-b.x)*x+(t.z-b.z)*z
       if(d>0&&abs((t.x-b.x)*z-(t.z-b.z)*x)<2.13&&inLaneAhead(b,t,d))gap=Math.min(gap,Math.max(0,d-6.6))
     }
     const pace=taxiPace(b,b.cruise,b===leader&&!b.signal?dist(b,p):Infinity,dt)
     if(b.greenStart&&b.holdZone&&b.holdZone.start<b.greenStart.d+32&&
        Math.min(gap,b.room)>Math.max(b.greenStart.d+32,b.holdZone.end+3.75)-b.d)
       b.holdZone=b.freeSince=null
     gap=safeStop(b,westZones(b.path),gap,s.clock)
     const step=roll(b,Math.min(b.curveLimit,pace),gap,dt)
     b.next=b.d+progress(b,streetPose(b,b.d),step)
     const aim=streetPose(b,Math.min(b.total,b.d+sightDistance(b)))
     b.move=driveArc(b,aim,step,dt)
   }
   protectMoves(active,s.car)
   for(const b of active){
     b.room=Math.max(0,b.room-(b.next-b.d))
     b.d=b.next;Object.assign(b,b.move)
     b.move=null;b.stopped=b.brake
     if(b.d>=b.total){b.commit=null;b.d%=b.total;b.away=true;Object.assign(b,streetPose(b,b.d))}
     if(!isRoad(b.x,b.z)||s.nav&&!s.destination&&(b.path===trafficPaths[5]||b.path===trafficPaths[1]||b.path===trafficPaths[6])||s.mission&&b.path===trafficPaths[5]||s.mission&&dist(b,s.target)<9){
       b.away=true;b.d=(b.d+dt*10)%b.total;Object.assign(b,streetPose(b,b.d))
     }
   }
   if(s.mission){
     const m=s.mission;tickTarget(dt);m.left-=dt;m.d=dist(s.car,s.target);m.penalty=Math.max(0,(m.penalty||0)-dt);m.held=m.d<=17&&!m.penalty?m.held+dt:0;
     if(m.held>=3.2||m.left<=0){
       let won=m.held>=3.2;s.finish=4.2;s.won=won;s.time=65-m.left;fx(won?'success':'fail');s.mission=null;
     }
   }
 }
 return {syncTraffic,summon,switchCar,reset,express,pilotC1,streetPilot,recover,chase,view,update,tour,setDestination,endRoute,toggleAuto,cancelAuto,releaseForSports}
}
