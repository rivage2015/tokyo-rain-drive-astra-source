import {settling} from './taxi-nitro.js';
import {rewindHighway} from './highway-rewind.js';
// The tour uses the same Shibuya physics, vehicles and motorway as free play.
// Keep the player's seat, controls and audio context through both map changes.
import {taxiStand} from './drive-path.js?v=56';
import {world} from './world.js?v=gridlock98';
import {createState,attach} from './game.js?v=gridlock98';
import {place} from './routes.js';
import {planRoute} from './routing.js';
import {drawMap,mapPoint} from './map.js';
import {expressMap,nextSection} from './c1-map.js?v=c1test2';
import {taxiLimitKmh} from './taxi-speed.js?v=brisk76';
import {setTourRoad,branchStart,branchEnd,shibaTour,shibaLanding,entryLength} from './c1-path.js?v=ramp78';

import {shibuyaGuide} from './shibuya-guide.js?v=89';
import {modernShibuyaGuide} from './modern-guide.js?v=77';
import {expressGuide} from './c1-guide.js?v=78';

export function westDrive(canvas,notify){
 const state=createState();
 const controller=attach(state,()=>{},(line,ms)=>{
   if(!state.taxi&&!line.includes('周回'))notify(line,ms)
 },planRoute);
 const renderer=world(canvas,state);
 let guide=expressGuide(),streetGuide=shibuyaGuide(),modernGuide=modernShibuyaGuide();
 // The car leaves eastbound, with the 106 cylinder behind it. Frame the
 // facade over the bonnet, then swing around without steering the car.
 let opening=false;
 let dedicated=false;
 function intro(portrait,take=false){
   if(!opening)return null;
   const s=state;
   if(!s.autoDrive||!s.taxi||s.highway||s.view!==0||s.clock>=(s.reduce?3:7)||s.orbitLeft>0){
     opening=false;return null
   }
   if(take)opening=false;
   const u=Math.max(0,(s.clock-3)/4),w=1-u*u*(3-2*u);
   const a=Math.atan2(48.95-s.car.x,s.car.z-4.94);
   return {yaw:(a-s.camA)*w,pitch:-(portrait?.19:.23)*w}
 }
 function begin(taxi,quality,assist){
   dedicated=false;state.virtualC1=false;state.c1Fx=0;setTourRoad(true,taxi);
   controller.reset();
   // Board at the 106 kerb without requiring a separate walk or tap.
   const fresh=createState();
   state.traffic.forEach((v,i)=>Object.assign(v,fresh.traffic[i],{
     autoYield:Infinity,away:false,commit:null,heldAt:null,coast:null,redAt:null,
     queuedAt:null,releaseAt:null,crossing:null,crossUntil:0,holdZone:null,
     freeSince:null,launchLeft:0,greenStart:null,greenPace:Infinity,signal:false,
     stop:Infinity,brake:false,taxiBoost:0,following:null,preview:null
   }));
   if(taxi)Object.assign(state.cars[0],taxiStand());
   Object.assign(state,{clock:0,car:state.cars[0],taxi,hurry:taxi,qualityLevel:quality,assist,
    camA:state.cars[0].a,pitch:0,reduce:matchMedia('(prefers-reduced-motion: reduce)').matches});
   guide=expressGuide();streetGuide=shibuyaGuide();modernGuide=modernShibuyaGuide();
   opening=taxi;
   return !taxi||controller.pilotC1()
 }
 function beginC1(fokus,quality,assist,fx=2,atDistance=4900){
   dedicated=true;opening=false;setTourRoad(false);
   controller.reset();
   Object.assign(state,{clock:0,taxi:false,hurry:false,midnight:false,fokus,fokusCache:fokus,qualityLevel:quality,assist,virtualC1:true,c1Fx:fx,view:0,reduce:matchMedia('(prefers-reduced-motion: reduce)').matches});
   controller.express(true,18,atDistance);
   return !!state.highway&&state.highway.emptyRoad&&state.autoDrive;
 }
 function map(canvas,large=false){
   if(state.highway)expressMap(canvas,state.highway,large);
   else drawMap(canvas,state,large)
 }
 function pin(canvas,x,y){
   if(state.highway)return false;
   const target=mapPoint(canvas,x,y,true),path=target&&planRoute(state.car,target);
   if(!path?.path?.length||path.disconnected)return false;
   if(target.label)path.label=target.label;
   controller.endRoute();
   return controller.setDestination(path)&&(!state.taxi||controller.toggleAuto())
 }
 function info(announce,busy=false){
   const h=state.highway,n=state.nav;
   if(!h){
     if(state.nightRun&&n?.fixedApproach)modernGuide(state,busy,announce);else streetGuide(state,busy,announce);
     return {area:place(state.car)[1],street:n?.toExpress?'渋谷入口へ':'渋谷',
       name:n?.toExpress?'首都高 渋谷入口':n?.next?.name||'渋谷の街めぐり',distance:n?.remaining||0}
   }
   const d=h.d;
   if(dedicated){
     const section=nextSection(h);
     return {area:section.current.name,street:'VIRTUAL C1',name:section.next.name,distance:section.left};
   }
   if(shibaTour&&state.taxi&&state.autoDrive&&!busy){
     const line=guide(d,state.tourPack);
     if(line)announce(line,16);
   }
   const section=nextSection(h),exit=shibaTour?(state.tourPack?.shibaRamp||'芝公園出口'):'銀座出口';
   const street=shibaTour?'桜田通り':'晴海通り';
   return {area:d>=branchStart?exit:section.current.name,
    street:d<entryLength?'3号 渋谷線 上り':d<branchStart?'C1 都心環状線 外回り':street+'へ',
    name:d<entryLength?'谷町JCT':d<branchStart?exit+(shibaTour?' 19':' 15'):street,
    distance:Math.max(0,(d<entryLength?entryLength:d<branchStart?branchStart:branchEnd)-d)}
 }
 function rewind(){
   if(dedicated||!rewindHighway(state,controller))return false;
   guide=expressGuide();streetGuide=shibuyaGuide();modernGuide=modernShibuyaGuide();opening=false;return true;
 }
 function advance(dt,u){
   controller.update(dt,u);
   if(state.taxi&&!state.fokus&&!settling(state)){
    const vmax=taxiLimitKmh(state)/3.6;
    state.car.speed=Math.max(-vmax,Math.min(vmax,state.car.speed))
   }
   return !dedicated&&state.highway?.d>=branchEnd
 }
 return {state,controller,renderer,begin,beginC1,advance,rewind,info,map,pin,intro,
   get landing(){return shibaTour?shibaLanding:null}}
}
