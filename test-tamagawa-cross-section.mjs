import assert from 'node:assert/strict';import fs from 'node:fs';
for(const base of ['dist','dist/pc']){
 const {shibuyaApproach}=await import('./'+base+'/shibuya/drive-path.js');const {sample}=await import('./'+base+'/shibuya/routes.js');const {tamagawaAt,controls,junctions,bounds,rowAt,tamagawaPixels}=await import('./'+base+'/shibuya/tamagawa-profile.js');
 const {fullRoadAt}=await import('./'+base+'/shibuya/full-road-field.js');const {paintGrid}=await import('./'+base+'/shibuya/road-field.js');
 const profile=JSON.parse(fs.readFileSync(base+'/shibuya/tamagawa-road-section-v1.json'));assert.deepEqual(profile.controls,controls);assert.deepEqual(profile.junctions,junctions);assert.deepEqual(profile.bounds,bounds);assert(tamagawaPixels.every(Number.isFinite));
 const path=shibuyaApproach(),f=paintGrid();let n=0,minEdge=99;
 function read(x,z){const k=((Math.floor(z*2)+2048)*4096+Math.floor(x*2)+2048)*4;return {...tamagawaAt(x,z,fullRoadAt(x,z,(f[k]-128)/16).edge)}}
 for(const p of path)for(const off of [-.95,0,.95]){const q=read(p.x+Math.cos(p.a)*off,p.z+Math.sin(p.a)*off);if(q.gate<.75)continue;assert(q.edge>.3);assert(q.median<.25);minEdge=Math.min(minEdge,q.edge);n++}
 for(const d of [1490,1080,955,628]){const p=sample(path,path.at(-1).d-d),r=rowAt(p.x);const off=(p.z-r[0])*Math.sin(r[1]);assert(Math.abs(off-(r[4]-4.875))<.65);}
 console.log(base,n,'path swept samples, minimum clear edge',minEdge,'four lane centers match, fixed JSON identical PASS');
}
