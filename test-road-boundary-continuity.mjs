import assert from 'node:assert/strict';
import fs from 'node:fs';
const roots=['dist/shibuya','dist/pc/shibuya'].filter(p=>fs.existsSync(p+'/ramp-fit.js'));if(!roots.length)roots.push('dist');
for(const root of roots){
 const {tamagawaAt,rowAt,bounds,junctions}=await import('./'+root+'/tamagawa-profile.js');
 const {fixStreetEdge}=await import('./'+root+'/street-design.js');
 assert.equal(bounds.lo,-870);assert(junctions.some(j=>Math.abs(j[0]+762)<=1));
 // Isolate the formerly rectangular side-street window with an open base field.
 // Trace both continuous contours in transverse cross-section, not jump between branches.
 for(const center of [-330,-480]){
  for(const direction of [-1,1]){
   const vals=[];
   for(let x=center-25;x<=center+25;x+=.25){
    const [z,a]=rowAt(x);let lo=0,hi=35;
    for(let n=0;n<24;n++){const mid=(lo+hi)/2,edge=tamagawaAt(x,z+direction*mid/Math.sin(a),20).edge;
      if(edge>.49)lo=mid;else hi=mid;}
    vals.push((lo+hi)/2)
   }
   const maxStep=Math.max(...vals.slice(1).map((v,i)=>Math.abs(v-vals[i])));
   assert(maxStep<.65,'hard curb step at '+center+', step='+maxStep);
   console.log(root,'junction',center,'side',direction,'max .25m contour step',maxStep.toFixed(3));
  }
 }
 for(const [x,z] of [[0,-800],[760,900],[-900,860],[180,11]])assert.equal(fixStreetEdge(x,z,-1),-1);
}
