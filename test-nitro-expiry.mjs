import assert from 'node:assert/strict';
for(const root of ['dist','dist/pc']){
 const {createState}=await import('./'+root+'/shibuya/game.js?v=c1left87');
 const {startExpress,updateExpress}=await import('./'+root+'/shibuya/c1-drive.js');
 const {setTourRoad,at}=await import('./'+root+'/shibuya/c1-path.js?v=ramp78');
 const {boost,nitroView,tickNitro,claimCue,unlockNitro,settling}=await import('./'+root+'/shibuya/taxi-nitro.js');
 const {taxiLimitKmh}=await import('./'+root+'/shibuya/taxi-speed.js');
 const dt=1/90;
 for(const auto of [true,false])for(const hurry of [false,true]){
  setTourRoad(false);const s=createState();Object.assign(s,{taxi:true,hurry,virtualC1:false,fokus:null});
  startExpress(s,auto,2100);const h=s.highway;
  // Test-only unobstructed road; production traffic is untouched.
  h.traffic=[];for(const l of h.lanes)l.cars=[];
  h.nitro={active:dt*.9,charge:0,elapsed:50,spoken:true,unlocked:true,cueHold:0};
  s.car.speed=50;h.accel=0;h.autoTime=0;h.target=h.side=1.78;
  const limit=taxiLimitKmh(s),before=s.car.speed;
  let prev=before,peakDrop=0,minAccel=0,maxAccel=0,atLimit=null;
  const rows=[];
  for(let i=0;i<11*90;i++){
   s.clock+=dt;updateExpress(s,dt,{right:0,up:auto?0:1,drift:false});
   const v=s.car.speed,accel=(v-prev)/dt,view=nitroView(s);
   peakDrop=Math.max(peakDrop,(prev-v)*3.6);minAccel=Math.min(minAccel,accel);maxAccel=Math.max(maxAccel,accel);
   if(atLimit===null&&v*3.6<=(hurry?100:60)+.01)atLimit=(i+1)*dt;
   if(i<3||i%90===89)rows.push({t:+((i+1)*dt).toFixed(3),kmh:+(v*3.6).toFixed(3),charge:+view.charge.toFixed(3),active:view.active,ready:view.ready,accel:+accel.toFixed(2),side:+h.side.toFixed(3)});
   if(i===0){assert(!view.active);assert.equal(view.charge,5);assert.equal(taxiLimitKmh(s),hurry?100:60);}
   assert(Number.isFinite(v)&&!h.wall);prev=v;
  }
  assert(peakDrop<.18&&minAccel>=-4.301,'unobstructed expiry must not teleport speed');
  assert(atLimit>4&&atLimit<8.1,'settle at the normal cap');
  assert(!settling(s)&&nitroView(s).ready);
  console.log(root,JSON.stringify({auto,hurry,limit,before:before*3.6,peakDrop,minAccel,maxAccel,atLimit,rows}));
 }
 // A test-only clear road at an expiry frame; these are direct game-state
 // checks, not changes to traffic spawn or game settings.
 function fixture(auto=true){
   setTourRoad(false);
   const s=createState();Object.assign(s,{taxi:true,hurry:false,virtualC1:false,fokus:null});
   startExpress(s,auto,2100);const h=s.highway;
   const lead=h.lanes[1].cars[0];
   h.traffic=[];for(const l of h.lanes)l.cars=[];
   h.nitro={active:dt*.9,charge:0,elapsed:50,spoken:true,unlocked:true,cueHold:0};
   s.car.speed=50;h.accel=0;h.autoTime=0;h.target=h.side=1.78;
   return {s,h,lead}
 }
 function step(s,u=0){s.clock+=dt;updateExpress(s,dt,{right:0,up:u,drift:false})}
 const again=fixture();step(again.s);
 for(let i=0;i<5*90-1;i++){step(again.s);assert(!nitroView(again.s).ready)}
 step(again.s);
 assert(nitroView(again.s).ready&&settling(again.s)&&again.s.car.speed*3.6>60);
 assert(boost(again.s)&&!settling(again.s)&&nitroView(again.s).active);
 const brake=fixture(false);step(brake.s,0);const prev=brake.s.car.speed;step(brake.s,-1);
 assert((prev-brake.s.car.speed)/dt>12,'L2 full brake overrides the settle speed budget');
 assert(brake.s.brake);
 const blocked=fixture(true),lead=blocked.lead;
 const d=blocked.h.d+26;
 Object.assign(lead,{...at(d,1.78),visible:true,d,side:1.78,speed:16,cruise:16,auto:true,accel:0,steer:0,npcMerge:null});
 blocked.h.traffic=[lead];blocked.h.lanes[1].cars=[lead];
 let gap=Infinity,drop=0,peak=blocked.s.car.speed;
 for(let i=0;i<2*90;i++){
   const before=blocked.s.car.speed;step(blocked.s);
   drop=Math.max(drop,(before-blocked.s.car.speed)/dt);
   if(Math.abs(blocked.h.side-lead.side)<2.75)gap=Math.min(gap,lead.d-blocked.h.d);
   assert(Number.isFinite(blocked.s.car.speed));
 }
 assert(drop>4.3,'physical gap/following brake remains able to override settle');
 assert(gap>=6.6-1e-4,'must not overlap the lead in the same game lane');
 console.log(root,JSON.stringify({retriggerReadyAt:5,retriggerActive:true,L2Deceleration:(prev-brake.s.car.speed)/dt,obstacleMaxDeceleration:drop,minLaneGap:gap}));

}
