import assert from 'node:assert/strict';import fs from 'node:fs';
const roots=['dist/shibuya','dist/pc/shibuya','dist'].filter(r=>fs.existsSync(r+'/shibuya-entry-ramp-v1.json'));
for(const root of roots){
 const {loopAt,entryGradeProfile}=await import('./'+root+'/c1-path.js');
 const {entryProjection,rampGroundAt}=await import('./'+root+'/ramp-fit.js');
 const {entrySurfaceY,entryWallHeight,entryDeckStart,entryDeckEnd,entryWallStart}=await import('./'+root+'/ramp-link.js');
 const {trafficPaths}=await import('./'+root+'/routes.js');
 const {ground}=await import('./'+root+'/geo.js');
 const data=JSON.parse(fs.readFileSync(root+'/shibuya-entry-ramp-v1.json'));assert.deepEqual(data.gradeProfile,entryGradeProfile);
 let maxGrade=0,maxGradeJump=0,minClear=Infinity,maxVisualGap=0,npcCorners=0,roadSamples=0,prev=loopAt(-28);
 for(let d=-27.75;d<=360;d+=.25){
  const p=loopAt(d),numeric=(p.y-prev.y)/.25;
  if(d<=344){assert(p.y>=prev.y-1e-9);assert(Math.abs(p.grade-numeric)<.0015);maxGrade=Math.max(maxGrade,p.grade);maxGradeJump=Math.max(maxGradeJump,Math.abs(p.grade-prev.grade));}
  assert(Number.isFinite(p.y));prev=p;
  if(d>=entryDeckStart&&d<=entryDeckEnd){
   for(let x=-4.71;x<=4.71;x+=.2){
    const q=loopAt(d,x),g=ground(q.x,q.z),y=entrySurfaceY(d,x);
    assert(y-g>=.02,'deck intersects ground');
    if(d>=34){minClear=Math.min(minClear,y-g);assert(Math.abs(y-q.y-.024)<.001)}
    if(d>=0&&d<=34&&Math.abs(x)<3.3)maxVisualGap=Math.max(maxVisualGap,Math.abs(y-q.y));
    if(Math.abs(x)<=4.4){const mark=rampGroundAt(q.x,q.z,-2);assert(mark.edge>0,"ramp pavement mask lost");}
    roadSamples++;
   }
  }
 }
 assert(maxGrade<=.08&&maxGradeJump<.001,'rise too steep or abrupt');assert(maxVisualGap<.25);
 assert.equal(entryWallHeight(entryWallStart),0);assert.equal(entryWallHeight(0),.79);assert.equal(entryWallHeight(116),.79);
 // The existing road-side through lane stays outside the new concrete toe,
 // base and gantry. Check full body at the longer taper, not just the centre.
 for(const p of trafficPaths[7])for(const a of [-2.4,2.4])for(const b of [-1.05,1.05]){
  const x=p.x+Math.sin(p.a)*a+Math.cos(p.a)*b,z=p.z-Math.cos(p.a)*a+Math.sin(p.a)*b;
  const e=entryProjection(x,z);
  if(e.d<entryWallStart||e.d>entryDeckEnd||e.dist>21**2)continue;
  assert(e.side>5.14,'NPC corner crosses new parapet');npcCorners++;
 }
 assert(npcCorners>100);
 console.log(root,JSON.stringify({maxGrade,maxGradeJump,minClear,maxVisualGap,roadSamples,npcCorners}),'PASS');
}
