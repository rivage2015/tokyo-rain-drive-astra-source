import assert from 'node:assert/strict';import fs from 'node:fs';
const roots=['dist/shibuya','dist/pc/shibuya','dist'].filter(root=>fs.existsSync(root+'/tamagawa-profile.js'));
for(const root of roots){
 const {trafficPaths}=await import('./'+root+'/routes.js');
 const {shibuyaApproach}=await import('./'+root+'/drive-path.js');
 const {tamagawaAt,shinsenInner,junctions}=await import('./'+root+'/tamagawa-profile.js');
 const {paintGrid}=await import('./'+root+'/road-field.js');
 const {fullRoadAt}=await import('./'+root+'/full-road-field.js');
 const data=JSON.parse(fs.readFileSync(root+'/tamagawa-road-section-v1.json'));
 assert.deepEqual(data.shinsenInner,shinsenInner);assert.deepEqual(data.junctions,junctions);
 const f=paintGrid();const report={};
 for(const [name,arr] of [['eastboundNpc',trafficPaths[7]],['crossStreetNpc',trafficPaths[8]],['taxi',shibuyaApproach()]]){
  let n=0,minEdge=99;
  for(const p of arr){
   if(p.x< -845||p.x> -470||p.z<600||p.z>805)continue;
   for(const a of [-2.4,0,2.4])for(const b of [-1.05,0,1.05]){
    const x=p.x+Math.sin(p.a)*a+Math.cos(p.a)*b,z=p.z-Math.cos(p.a)*a+Math.sin(p.a)*b;
    const k=((Math.floor(z*2)+2048)*4096+Math.floor(x*2)+2048)*4;
    const t=tamagawaAt(x,z,fullRoadAt(x,z,(f[k]-128)/16).edge);
    if(t.gate<.5)continue;
    assert(t.edge>.1,name+' is outside visual pavement at '+x+','+z);
    assert(t.median<.5,name+' is over visible central divider at '+x+','+z);
    n++;minEdge=Math.min(minEdge,t.edge);
   }
  }
  assert(n>200);report[name]={n,minEdge};
 }
 console.log(root,JSON.stringify(report),'PASS');
}
