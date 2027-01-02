import assert from 'node:assert/strict';
for(const root of ['dist','dist/pc']){
 const {fullEnabled,fullRoadAt,fullWidth,fullHeight,edgePixels,lanePixels}=await import('./'+root+'/shibuya/full-road-field.js');
 const {shibuyaApproach}=await import('./'+root+'/shibuya/drive-path.js');
 const {paintGrid}=await import('./'+root+'/shibuya/road-field.js');
 const {designAt}=await import('./'+root+'/shibuya/street-design.js');
 const {visualEdge}=await import('./'+root+'/shibuya/road-visual-boundary.js');
 const {naturalAt}=await import('./'+root+'/shibuya/natural-junctions.js');
 assert.equal(fullEnabled,true);assert.equal(edgePixels.length,fullWidth*fullHeight*4);assert.equal(lanePixels.length,edgePixels.length);
 assert.equal(fullRoadAt(-1000,-1000,2).edge,2);
 const path=shibuyaApproach(),f=paintGrid();let n=0,min=999;
 for(const p of path)for(const off of [-.95,0,.95]){
  const x=p.x+Math.cos(p.a)*off,z=p.z+Math.sin(p.a)*off,k=((Math.floor(z*2)+2048)*4096+Math.floor(x*2)+2048)*4;const raw=(f[k]-128)/16,old=naturalAt(x,z,designAt(x,z,visualEdge(x,z,raw)).edge).edge,next=fullRoadAt(x,z,old).edge;
  n++;min=Math.min(min,next);assert.ok(Number.isFinite(next));assert.ok(next>.3,'Taxi width leaves visual road '+p.d);
 }
 console.log(root,'all approach samples',n,'minimum rendered clear distance',min);
}
