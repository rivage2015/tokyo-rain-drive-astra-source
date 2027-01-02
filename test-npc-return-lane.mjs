import assert from 'node:assert/strict';
for(const root of ['dist','dist/pc']){
 const {createState}=await import('./'+root+'/shibuya/game.js?v=c1left87');
 const {startExpress,updateExpress}=await import('./'+root+'/shibuya/c1-drive.js');
 const {at,setTourRoad}=await import('./'+root+'/shibuya/c1-path.js?v=ramp78');
 const {near}=await import('./'+root+'/shibuya/traffic-flow.js?v=122');
 const lane=1.78,dt=1/90,step=()=>({up:0,right:0,drift:false});
 const side=b=>{const p=at(b.d);return (b.x-p.x)*Math.cos(p.a)+(b.z-p.z)*Math.sin(p.a)};
 function configure({actors=[{side:lane,d:70,speed:58}],playerSpeed=0,playerSide=-lane,auto=false,start=3250}={}){
   setTourRoad(false);const s=createState();s.taxi=true;s.fokus=null;s.hurry=playerSpeed>60;s.virtualC1=false;s.clock=0;
   startExpress(s,auto,start);s.car.speed=playerSpeed/3.6;s.highway.side=s.highway.target=playerSide;
   const h=s.highway;h.lanes.forEach(l=>l.cars=[]);
   const cars=actors.map((v,i)=>{
     const b=h.traffic[i],d=start+v.d;Object.assign(b,{...at(d,v.side),d,side:v.side,visible:true,steer:0,speed:v.speed/3.6,cruise:(v.cruise??v.speed)/3.6,accel:0,brake:false,npcMerge:null,npcLaneTime:0,sampleD:null});
     h.lanes[v.side>0?1:0].cars.push(b);return b;
   });
   h.traffic=cars;h.lanes.forEach(l=>l.cars.sort((a,b)=>a.d-b.d));return {s,h,cars};
 }
 function tick(s){s.clock+=dt;updateExpress(s,dt,step())}
 function advance(s,secs,fn){for(let i=0;i<Math.round(secs/dt);i++){tick(s);fn?.(i)}}
 const a=configure(),b=a.cars[0];let intent=false,maxStep=0,old=b.side,actualMin=Infinity;
 advance(a.s,12,()=>{if(b.visible){intent ||= b.indicatorSide===-1;maxStep=Math.max(maxStep,Math.abs(b.side-old));old=b.side;actualMin=Math.min(actualMin,side(b));}});
 assert(intent,'NPC signals before merge');assert(a.h.lanes[0].cars.includes(b)&&!b.npcMerge,'slow right NPC must finish left return');
 assert(Math.abs(side(b)+lane)<.45,'real render pivot should settle in travel lane: '+side(b));assert(maxStep<.04,'must not snap sideways');
 // A faster rear car will enter the gap before the merge completes.
 const blocked=configure({actors:[{side:lane,d:95,speed:54},{side:-lane,d:78,speed:70}]});
 let cutIn=false;advance(blocked.s,3,()=>{cutIn ||= !!blocked.cars[0].npcMerge});
 assert(!cutIn,'do not reserve with fast rear left car close');
 // A slower left leader makes an actual pass useful. Remain on right
 // rather than repeatedly merging into a slower queue.
 const useful=configure({actors:[{side:lane,d:80,speed:57,cruise:64},{side:-lane,d:130,speed:45}]});
 let premature=false;advance(useful.s,5,()=>{if(useful.cars[1].d>useful.cars[0].d)premature ||= !!useful.cars[0].npcMerge});
 assert(!premature,'allow needed overtaking of slower left leader');
 // With the player closing in the passing lane, a usable opening is
 // prioritized over holding the lane to pass a distant slow car.
 const urged=configure({actors:[{side:lane,d:78,speed:55,cruise:65},{side:-lane,d:133,speed:47}],playerSpeed:95,playerSide:lane,auto:true});
 let urgent=false;advance(urged.s,2.5,()=>{urgent ||= !!urged.cars[0].npcMerge||urged.h.lanes[0].cars.includes(urged.cars[0])});
 assert(urgent,'closing player gets priority over distant pass');
 // At equal speed a 20 m opening is enough; formerly the 30 m blanket
 // threshold could strand the passing-lane NPC indefinitely.
 const tighter=configure({actors:[{side:lane,d:100,speed:56},{side:-lane,d:78,speed:56},{side:-lane,d:124,speed:56}]});
 let reserved=false;advance(tighter.s,3,()=>{reserved ||= !!tighter.cars[0].npcMerge||tighter.h.lanes[0].cars.includes(tighter.cars[0])});
 assert(reserved,'use moderate gap promptly');
 // Nearby right-lane followers must not reserve the same unsafe slot.
 const pair=configure({actors:[{side:lane,d:80,speed:56},{side:lane,d:112,speed:56}]});
 let double=false,collision=false;
 advance(pair.s,14,()=>{const [x,y]=pair.cars;if(x.visible&&y.visible){double ||= !!x.npcMerge&&!!y.npcMerge&&Math.abs(x.d-y.d)<25;collision ||= near(x,y,.02)}});
 assert(!double,'same slot cannot be reserved twice');assert(!collision,'merging NPCs must not overlap');
 // An open road merge is independent of the user's manual input/state.
 const manual=configure({actors:[{side:lane,d:90,speed:55}],playerSide:-.5,auto:false});
 const orig=manual.h.side;advance(manual.s,9);assert(!manual.s.autoDrive);assert.equal(manual.h.side,orig);
 // Stress the actual streaming traffic with a normal taxi tour, then
 // boost, including the upper speed limit and repeated left/right flow.
 setTourRoad(true,true);const s=createState();s.taxi=true;s.hurry=true;s.virtualC1=false;s.fokus=null;s.clock=0;
 startExpress(s,true,1000);s.car.speed=80/3.6;
 const {boost,tickNitro,claimCue,unlockNitro}=await import('./'+root+'/shibuya/taxi-nitro.js');
 tickNitro(s,20);claimCue(s);tickNitro(s,10);unlockNitro(s);assert(boost(s));
 let mergeCount=0,physical=0,playerOverlap=0,badLane=0,minGap=Infinity,peak=0;
 const observed=new Set();
 advance(s,75,()=>{const h=s.highway,actors=h.traffic.filter(b=>b.visible);peak=Math.max(peak,s.car.speed*3.6);
   for(const b of actors){if(b.npcMerge&&!observed.has(b.npcMerge)){observed.add(b.npcMerge);mergeCount++}
     if(!h.lanes.some(l=>l.cars.includes(b)))badLane++;
     if(near(b,s.car,.05))playerOverlap++;
     for(const c of actors){if(c===b)continue; if(Math.abs(b.side-c.side)<2.75){minGap=Math.min(minGap,Math.abs(b.d-c.d));} if(c.d>b.d&&near(b,c,.02))physical++;}
   }
   assert(Number.isFinite(s.car.speed)&&s.car.speed*3.6<=180.00001&&!h.wall);
 });
 assert(mergeCount>0,'actual traffic must perform merges');assert(!badLane,'NPC ownership corruption');assert.equal(physical,0,'streamed NPC overlap');assert.equal(playerOverlap,0,'player overlap with streamed NPC');
 console.log(root,JSON.stringify({openReturn:true,signal:intent,maxStep,actualMin,settled:side(b),blockedRear:true,usefulPass:true,pairSafe:true,manualUnchanged:true,mergeCount,physical,playerOverlap,minGap,peak}));
}
