import assert from 'node:assert/strict';
import fs from 'node:fs';
// Works with both the flat main build and Shibuya subfolders in the two-edition build.
const roots=['dist/shibuya','dist/pc/shibuya'].filter(p=>fs.existsSync(p+'/ramp-fit.js'));
if(!roots.length)roots.push('dist');
for(const root of roots){
 const p='./'+root+'/';
 const {loopAt,setTourRoad}=await import(p+'c1-path.js');
 const {ground,isRoad}=await import(p+'geo.js');
 const {trafficPaths}=await import(p+'routes.js');
 const {entryProjection,rampGroundAt}=await import(p+'ramp-fit.js');
 setTourRoad(true,true);
 const cab=loopAt(0,-1.85,true);
 assert(Math.abs(ground(cab.x,cab.z)-cab.y)<.55,'entrance height mismatch');
 let minDeck=Infinity,maskCount=0,minNpc=Infinity,npcCount=0;
 // The local asphalt mask owns the ramp until a complete elevated deck clears terrain.
 for(let d=-12;d<=65;d+=.25)for(let s=-4.4;s<=4.4;s+=.1){
   const q=loopAt(d,s,true),r=rampGroundAt(q.x,q.z,-2);
   assert(r.edge>0,'pedestrian pavement would remain in the ramp '+d+','+s);
   maskCount++;
 }
 for(let d=64;d<=116;d+=.25)for(let s=-4.71;s<=4.71;s+=.25){
   const q=loopAt(d,s,true);minDeck=Math.min(minDeck,q.y+.024-ground(q.x,q.z));
 }
 assert(minDeck>.045,'deck intersects terrain');
 for(const q of trafficPaths[7]){
   const e=entryProjection(q.x,q.z);
   if(e.d<-16||e.d>116||e.dist>21**2)continue;
   minNpc=Math.min(minNpc,e.side);npcCount++;
   assert(e.side>6.25,'NPC centre in wall space');
   for(const a of [-2.4,2.4])for(const b of [-1.05,1.05]){
      const x=q.x+Math.sin(q.a)*a+Math.cos(q.a)*b,z=q.z-Math.cos(q.a)*a+Math.sin(q.a)*b;
      assert(isRoad(x,z),'NPC corner left road');
      const f=entryProjection(x,z);if(f.d>=-16&&f.d<=116)assert(f.side>4.96,'NPC body intersects parapet');
   }
 }
 assert(npcCount>30&&maskCount>20000);
 console.log(root,JSON.stringify({maskCount,minDeck,npcCount,minNpc}));
}
