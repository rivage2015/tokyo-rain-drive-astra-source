import assert from 'node:assert/strict';
for(const root of ['dist','dist/pc']){
 const base='./'+root+'/shibuya/';
 const {paintGrid}=await import(base+'road-field.js');const {width:W,height:H}=await import(base+'geo.js');
 const {visualEdge}=await import(base+'road-visual-boundary.js');
 const {designAt,fixStreetEdge,corridorData}=await import(base+'street-design.js');
 const {naturalAt}=await import(base+'natural-junctions.js');const {fullRoadAt}=await import(base+'full-road-field.js');
 const {tamagawaAt}=await import(base+'tamagawa-profile.js');const {rampGroundAt}=await import(base+'ramp-fit.js');
 const {shibuyaApproach}=await import(base+'drive-path.js?v=brisk76');
 const field=paintGrid();
 function edge(x,z){
  const gx=Math.max(0,Math.min(W-1.01,x*2+2047.5)),gz=Math.max(0,Math.min(H-1.01,z*2+2047.5)),ix=Math.floor(gx),jz=Math.floor(gz),u=gx-ix,v=gz-jz,i=(jz*W+ix)*4,j=i+W*4;
  const raw=(field[i]*(1-u)*(1-v)+field[i+4]*u*(1-v)+field[j]*(1-u)*v+field[j+4]*u*v-128)*.0625;
  const design=designAt(x,z,visualEdge(x,z,raw)).edge,natural=naturalAt(x,z,design).edge,full=fullRoadAt(x,z,natural).edge,tama=tamagawaAt(x,z,full).edge;
  return rampGroundAt(x,z,fixStreetEdge(x,z,tama)).edge;
 }
 let previous=-Infinity,maxDeviation=0,minStep=Infinity;
 for(let z=105;z<=124;z+=.25){
  const f=z+4,i=Math.floor(f),u=f-i,p=corridorData[1][i],q=corridorData[1][i+1];
  const c=p[0]+(q[0]-p[0])*u,R=p[2]+(q[2]-p[2])*u,ideal=c+R*Math.hypot(1,q[0]-p[0]);
  let l=c,r=c+16;
  assert(edge(l,z)>0&&edge(r,z)<0,'no curb crossing');
  for(let i=0;i<24;i++){const m=(l+r)/2;if(edge(m,z)>0)l=m;else r=m}
  const actual=(l+r)/2;
  if(previous!==-Infinity)minStep=Math.min(minStep,actual-previous);
  maxDeviation=Math.max(maxDeviation,Math.abs(ideal-actual));
  previous=actual;
 }
 assert(minStep>0,'east curb has reverse curvature / step');
 assert(maxDeviation<.07,'east curb no longer follows designed width');
 const taxi=shibuyaApproach().filter(p=>p.z>=105&&p.z<=124&&p.x>370&&p.x<420);
 assert(taxi.length&&taxi.every(p=>edge(p.x,p.z)>1.4),'taxi route not clear of visual curb');
 console.log(root,'Meiji east curb max model deviation',maxDeviation.toFixed(3),'min 0.25m step',minStep.toFixed(3),'taxi clear',taxi.length,'PASS');
}
