// Reproduce dense Miyamasuzaka queues, including two route streams
// converging into the identical lane. Actual displayed position and
// physical right of way must determine release, not mutual reservations.
import assert from 'node:assert/strict';
import {createState,attach} from './dist/pc/shibuya/game.js';
import {taxiStand} from './dist/pc/shibuya/drive-path.js';
import {setTourRoad} from './dist/pc/shibuya/c1-path.js?v=ramp78';
import {trafficPaths,sample} from './dist/pc/shibuya/routes.js';
import {stopLines} from './dist/pc/shibuya/lights.js?v=gridlock98';
import {planFleet} from './dist/pc/shibuya/traffic-flow.js';
const pose=(id,x)=>({id,x,z:0,y:0,a:Math.PI/2,speed:0,d:x,look(){return Array.from({length:16},(_,i)=>({x:x+i*2,z:0,y:0,a:Math.PI/2,d:i*2}))}});
for(const gap of [0,.02,1.7,3.2,6.5]){
 const rear=pose(1,0),front=pose(0,gap);planFleet([rear,front]);
 assert.equal(front.room,Infinity);assert.equal(front.limit,Infinity);
 assert.equal(rear.limit,0);
}
setTourRoad(true,true);
const state=createState(),ctl=attach(state,()=>{},()=>{},()=>null);
Object.assign(state.cars[0],taxiStand());
Object.assign(state,{clock:0,car:state.cars[0],taxi:true,hurry:true,nightRun:true,qualityLevel:2,assist:true});
assert(ctl.pilotC1());const dt=1/30;
const step=()=>ctl.update(dt,{up:0,right:0,drift:false});
let tries=0;
while(state.destination.remaining>1760&&tries++<6000)step();
assert(state.destination.remaining<=1760);
for(const n of [0,5,3,4]){
 const queue=state.traffic.filter(a=>a.path===trafficPaths[n]).slice(0,3);
 const bar=stopLines(queue[0].path).find(b=>b.group===6);
 queue.forEach((a,j)=>{
  const d=bar.d-1.2-j*7.3;
  Object.assign(a,sample(a.path,d),{d,speed:0,accel:0,stopped:true,brake:true,away:false,commit:null,crossing:null,crossUntil:0,heldAt:null,redAt:null,room:Infinity,limit:Infinity,autoYield:Infinity});
 });
}
let last=state.destination.remaining,stuck=0,longest=0,elapsed=0;
for(let i=0;i<120/dt;i++){
 step();elapsed+=dt;const r=state.destination?.remaining||0;
 if(state.highway||r<1680)break;
 stuck=state.car.speed<.05&&Math.abs(last-r)<.003?stuck+dt:0;
 longest=Math.max(longest,stuck);last=r;
}
assert(state.highway||state.destination.remaining<1680,'Miyamasuzaka did not clear');
assert(longest<30,'permanent stop in clustered NPC queue');
console.log('Four simultaneous queues cleared in',elapsed.toFixed(2),'seconds; longest stop',longest.toFixed(2),'seconds');
