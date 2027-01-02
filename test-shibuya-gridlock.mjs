import assert from 'node:assert/strict';
// Fixed seeded traffic at start + phase shift previously reproduced the
// indefinite stop 1,741m before the Shibuya Expressway entrance.
for(const root of ['dist','dist/pc']){
 const {createState,attach}=await import('./'+root+'/shibuya/game.js?v=gridlock98');
 const {taxiStand}=await import('./'+root+'/shibuya/drive-path.js');
 const {setTourRoad}=await import('./'+root+'/shibuya/c1-path.js');
 const {trafficPaths,sample}=await import('./'+root+'/shibuya/routes.js');
 const {stopLines,signalState,signals}=await import('./'+root+'/shibuya/lights.js?v=gridlock98');
 const {westPositions}=await import('./'+root+'/shibuya/signal-positions.js?v=gridlock98');
 const {clearTrafficSpawn}=await import('./'+root+'/shibuya/autodrive.js?v=gridlock98');
 assert.equal(signals.length,westPositions.length);
 for(const i of [0,1,3,4,5,6])assert.equal(stopLines(trafficPaths[i]).filter(b=>b.group===6).length,1);
 for(let t=0;t<50;t+=.1){assert.equal(signalState(14,t),signalState(128,t));assert(!(signalState(14,t)===2&&(signalState(15,t)===2||signalState(16,t)===2)))}
 setTourRoad(true,true);
 const seed=22,dt=1/30;
 let rand=seed+1234,rnd=()=>((rand=48271*rand%2147483647)/2147483647);
 const s=createState(),ctl=attach(s,()=>{},()=>{},()=>null);
 Object.assign(s.cars[0],taxiStand());Object.assign(s,{clock:seed*2.5,car:s.cars[0],taxi:true,hurry:true,nightRun:true,qualityLevel:2,assist:true});
 for(const b of s.traffic){b.d=(b.d+35*(rnd()-.5)+b.total)%b.total;Object.assign(b,sample(b.path,b.d))}
 ctl.syncTraffic();
 assert(s.traffic.filter(b=>!b.away).every(clearTrafficSpawn));
 assert(ctl.pilotC1());
 let lastD=0,stuck=0,longest=0,passed=false;
 for(let i=0;i<230/dt;i++){
   ctl.update(dt,{right:0,up:0,drift:false});
   if(s.highway){passed=true;break}
   const r=s.destination?.remaining;
   if(s.car.speed<.05&&Math.abs(r-lastD)<.006)stuck+=dt;else stuck=0;
   longest=Math.max(longest,stuck);lastD=r;
   assert(stuck<30,'stopped for longer than one ordinary signal cycle: '+r);
 }
 assert(passed,'did not reach the expressway');
 console.log(root,'Miyamasuzaka four approaches, safe spawn, seeded full city-to-expressway pass, longest stop seconds',longest.toFixed(2));
}
