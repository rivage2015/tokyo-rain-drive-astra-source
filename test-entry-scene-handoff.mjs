import assert from 'node:assert/strict';import fs from 'node:fs';
const roots=['dist/shibuya','dist/pc/shibuya','dist'].filter(x=>fs.existsSync(x+'/shibuya-entry-ramp-v1.json'));
for(const root of roots){
 const {createState,attach}=await import('./'+root+'/game.js');
 const {taxiStand}=await import('./'+root+'/drive-path.js');
 const s=createState(),ctl=attach(s,()=>{},()=>{},()=>null);Object.assign(s,{car:s.cars[0],taxi:true,hurry:true,nightRun:true,qualityLevel:2,assist:true});Object.assign(s.car,taxiStand());
 assert(ctl.pilotC1());
 let i=0;while(!s.highway&&i++<18000)ctl.update(1/30,{right:0,up:0,drift:false});
 assert(s.highway&&s.highway.entryStreetView,'street-to-highway visual carryover missing');
 const direct=createState(),other=attach(direct,()=>{},()=>{},()=>null);Object.assign(direct,{taxi:true,nightRun:true,qualityLevel:2,assist:true});other.express(true,12,0);
 assert(direct.highway&&!direct.highway.entryStreetView,'direct highway start must not detour through city scene');
 console.log(root,'city merge and direct highway start flags PASS');
}
