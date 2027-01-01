import assert from 'node:assert/strict';
import {setTourRoad,loopLength,entryLength,at} from './dist/shibuya/c1-path.js?v=ramp78';
import {createState,attach} from './dist/shibuya/game.js?v=c1left87';
const state=createState();
const ctl=attach(state,()=>{},()=>{},()=>null);
state.fokus={};state.taxi=false;state.virtualC1=true;state.rain=true;
setTourRoad(false);ctl.express(true,18,4900);
assert(state.highway.emptyRoad);
const start=state.highway.d;let last=state.highway.d,speedMax=0,min=Infinity,seams=0;
for(let i=0;i<150000&&state.highway.d<start+2*loopLength;i++){
 ctl.update(1/45,{up:0,right:0,drift:false});
 const h=state.highway;
 assert(Number.isFinite(h.d)&&h.d>=last&&Number.isFinite(state.car.x)&&Number.isFinite(state.car.y)&&Number.isFinite(state.car.z));
 assert(h.emptyRoad&&!h.traffic.some(c=>c.visible)&&!h.oncoming.some(c=>c.visible));
 if(Math.floor((h.d-entryLength)/loopLength)>Math.floor((last-entryLength)/loopLength))seams++;
 last=h.d;speedMax=Math.max(speedMax,state.car.speed);min=Math.min(min,state.car.speed);
}
assert(state.highway.d>=start+2*loopLength);
assert(seams===2);
ctl.toggleAuto();assert(!state.autoDrive);
ctl.update(1/45,{up:.8,right:.3,drift:false});assert(!state.autoDrive&&Number.isFinite(state.car.speed));
ctl.toggleAuto();assert(state.autoDrive);
console.log(JSON.stringify({distance:state.highway.d-start,seams,peakKmh:speedMax*3.6,minKmh:min*3.6,emptyRoad:state.highway.emptyRoad,manualAuto:true}));
