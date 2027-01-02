import assert from 'node:assert/strict';
for(const p of ['dist','dist/pc']){
 const {createState,attach}=await import('./'+p+'/shibuya/game.js?v=c1left87');
 const {startExpress,updateExpress}=await import('./'+p+'/shibuya/c1-drive.js');
 const {setTourRoad}=await import('./'+p+'/shibuya/c1-path.js?v=ramp78');
 const {boost,nitroView,tickNitro,claimCue,unlockNitro}=await import('./'+p+'/shibuya/taxi-nitro.js');
 const {taxiLimitKmh}=await import('./'+p+'/shibuya/taxi-speed.js');
 const s=createState();s.taxi=true;s.hurry=true;s.car=s.cars[0];assert(!boost(s));assert.equal(taxiLimitKmh(s),100);
 setTourRoad(true,true);startExpress(s,false,2100);assert.equal(taxiLimitKmh(s),100);s.hurry=false;assert.equal(taxiLimitKmh(s),80);s.hurry=true;
 assert(!boost(s)&&!nitroView(s).visible);tickNitro(s,30);assert(claimCue(s));tickNitro(s,9.9);assert(!unlockNitro(s));tickNitro(s,.1);assert(!unlockNitro(s,true));assert(unlockNitro(s,false));assert(boost(s)&&!boost(s));assert.equal(taxiLimitKmh(s),180);
 for(let i=0;i<30*90-1;i++)tickNitro(s,1/90);
 assert(nitroView(s).active);tickNitro(s,1/90);assert.equal(nitroView(s).charge,10);assert.equal(taxiLimitKmh(s),100);assert(!boost(s));assert(!claimCue(s));
 for(let i=0;i<10*90;i++)tickNitro(s,1/90);
 assert(nitroView(s).ready&&boost(s));
 s.fokus={};tickNitro(s,1/90);assert(!nitroView(s).visible&&!boost(s));s.fokus=null;
 // Run the actual physics on a test-only empty road to check the 180 ceiling; no traffic removal in shipped code.
 startExpress(s,false,2100);tickNitro(s,30);claimCue(s);tickNitro(s,10);unlockNitro(s);s.car.speed=100/3.6;s.highway.traffic=[];s.highway.lanes.forEach(l=>l.cars=[]);assert(boost(s));
 let max=0;
 for(let i=0;i<29*90;i++){updateExpress(s,1/90,{up:1,right:0,drift:false});max=Math.max(max,s.car.speed*3.6);assert(s.car.speed*3.6<=180.00001)}
 assert(max>178,'manual clear road can reach 180: '+max);
 // Normal on-road traffic: use actual traffic simulation and verify no overlap.
 startExpress(s,true,1000);tickNitro(s,30);claimCue(s);tickNitro(s,10);unlockNitro(s);s.car.speed=80/3.6;assert(boost(s));let actual=0;
 for(let i=0;i<40*90;i++){updateExpress(s,1/90,{up:0,right:0,drift:false});actual=Math.max(actual,s.car.speed*3.6);assert(Number.isFinite(s.car.speed)&&s.car.speed*3.6<=180.00001);assert(!s.highway.wall)}
 assert(nitroView(s).ready);
 // Reproduce a slower lead with a free passing lane using actual physics.
 startExpress(s,true,3050);s.car.speed=65/3.6;const h=s.highway;const lead=h.lanes[0].cars[0];lead.d=h.d+58;lead.speed=55/3.6;lead.cruise=55/3.6;h.lanes[0].cars=[lead];for(const b of h.traffic)if(b!==lead)b.visible=false;h.lanes[1].cars=[];h.traffic=[lead];tickNitro(s,30);claimCue(s);tickNitro(s,10);unlockNitro(s);assert(boost(s));let passPeak=0,passed=false;for(let i=0;i<15*90;i++){updateExpress(s,1/90,{up:0,right:0,drift:false});passPeak=Math.max(passPeak,s.car.speed*3.6);if(h.side>1&&h.d>lead.d)passed=true;assert(!h.wall)};assert(passed&&passPeak>100,JSON.stringify({passed,passPeak,side:h.side,d:h.d,lead:lead.d}));
 // With a safe empty lane, ON chooses right even without a leader; expiry deliberately returns left.
 startExpress(s,true,3300);s.car.speed=70/3.6;const lane=s.highway;lane.traffic=[];lane.lanes.forEach(l=>l.cars=[]);tickNitro(s,30);claimCue(s);tickNitro(s,10);unlockNitro(s);assert(boost(s));let right=false,leftAgain=false;for(let i=0;i<42*90;i++){updateExpress(s,1/90,{up:0,right:0,drift:false});if(i<30*90&&lane.target>0&&lane.side>1)right=true;if(i>30*90&&lane.side< -1.6)leftAgain=true;assert(!lane.wall)};assert(right&&leftAgain,JSON.stringify({right,leftAgain,side:lane.side,target:lane.target}));
 console.log(p,JSON.stringify({clearRoadPeak:max,trafficPeak:actual,passPeak,passed,right,leftAgain,gameplayActive:30,recharge:10,offRoadUnavailable:true}));
}
