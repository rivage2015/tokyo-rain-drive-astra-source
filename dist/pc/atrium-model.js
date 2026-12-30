// Local coordinate frame shared with the two curved perimeter walls.
// Beam sections have different soffit, front and crown colours at night.
export function glassHall({quad,texture,glow},p,rim,N){
 const pearl=[0xfff5da,0xbbc9d4,0x768b9f,0xf3e2bf]
 const steel=[0x9bafc2,0x596d85,0x263953,0xcad6db]
 function beam(a,b,r,col=pearl){
  const [x,y,z]=a,dx=b[0]-x,dy=b[1]-y,dz=b[2]-z
  const L=Math.hypot(dx,dy,dz),k=Math.hypot(dx,dz)
  if(L<.001)return
  const n=k?[dz/k,0,-dx/k]:[1,0,0]
  const m=[dy*n[2]/L,(dz*n[0]-dx*n[2])/L,-dy*n[0]/L]
  const section=q=>[[1,1],[-1,1],[-1,-1],[1,-1]].map(([s,t])=>p(...q.map((v,j)=>v+r*(s*n[j]+t*m[j]))))
  const A=section(a),B=section(b)
  for(let j=0;j<4;j++){const h=(j+1)%4;quad(A[j],B[j],B[h],A[h],col[j])}
 }
 texture('atriumPane',256,512,(g,w,h)=>{
  const sky=g.createLinearGradient(0,0,0,h)
  for(const [t,c] of [[0,'#447fa75e'],[.5,'#4d9cbb2d'],[.8,'#14335448'],[1,'#f6b76c21']])sky.addColorStop(t,c)
  g.fillStyle=sky;g.fillRect(0,0,w,h)
  for(let i=0;i<4;i++){
   g.fillStyle='#122942bb';g.fillRect(i*64,0,3,h)
   g.fillStyle='#caf2ff88';g.fillRect(i*64+3,0,1,h)
  }
  for(let i=1;i<15;i++){
   g.fillStyle='#19354a96';g.fillRect(0,i*h/15,w,1.5)
   g.fillStyle='#ccf3ff61';g.fillRect(0,i*h/15+1.5,w,.8)
  }
  g.fillStyle='#9ecde616';g.beginPath();g.moveTo(0,120);g.lineTo(w,0);g.lineTo(w,80);g.lineTo(0,200);g.fill()
 })
 function section(i){
  const t=i/N*2-1,[u,l]=rim(t,-1),[,r]=rim(t,1),h=53-5*t*t
  return {u,l,r,h,keel:[u,29+16*t*t,44]}
 }
 for(let i=1;i<=N;i++){
  const a=section(i-1),b=section(i)
  const {u,l,r,h,keel}=b
  quad(p(a.u,a.h,a.l),p(u,h,l),p(u,h,r),p(a.u,a.h,a.r),i%2?0x30475c:0x273a50)
  quad(p(a.u,-.5,a.l),p(u,-.5,l),p(u,-.5,r),p(a.u,-.5,a.r),0x7c776a)
  beam(a.keel,keel,.69)
  beam([a.u,a.h-1,44],[u,h-1,44],.36,steel)
  for(const side of [-1,1]){
   const tip=[u,h-1,side<0?l+1:r-1]
   const mid=[u,h-6.1,44+(tip[2]-44)*.79]
   beam(tip,mid,.42);beam(mid,keel,.45)
   beam(tip,[u,h-1,44],.29)
   beam(mid,[u,h-1,44],.15,steel)
   beam(mid,a.keel,.115)
  }
  if(i%2)beam([u,h-1,44],keel,.13,steel)
  // Curtain wall suspension rods stand in front of the bridges.
  beam([u,0,l+.45],[u,h,l+.45],.105,steel)
  for(const y of [7.6,15.6,23.6,31.6,39.6]){
   if(i<3||i>N-2)continue
   const A=[a.u,y,a.r-4],B=[u,y,r-4]
   beam(A,B,.38,steel)
   quad(p(a.u,y,a.r-4),p(u,y,r-4),p(u,y,r),p(a.u,y,a.r),0x928274)
   beam([a.u,y+.42,a.r-4],[u,y+.42,r-4],.09,Array(4).fill(0xffd793))
  }
 }
 for(const u of [-42,74]){
  const crown=29+16*((u-16)/104)**2
  beam([u,0,44],[u,crown,44],1.23)
  for(const s of [-1,1])beam([u,crown-9,44],[u+10*s,crown,44],.55)
  glow(...p(u,2,42),0xffc56e,4)
 }
 // Sloping suspended walkways, with lit rails and narrow vertical hangers.
 for(const [lo,hi,y,rise] of [[-57,51,9,7],[-31,80,21,-5]]){
  const at=(t,h=0,z=0)=>[lo+(hi-lo)*t,y+t*rise+h,32+z+4*t]
  for(const offset of [-1.4,1.4]){
   beam(at(0,0,offset),at(1,0,offset),.38,steel)
   beam(at(0,1.54,offset),at(1,1.54,offset),.079)
  }
  quad(p(...at(0,0,-1.4)),p(...at(1,0,-1.4)),p(...at(1,0,1.4)),p(...at(0,0,1.4)),0x415671)
  for(let j=0;j<=16;j++){
   const x=at(j/16,0,-1.4)
   beam(x,[x[0],j%4?x[1]+1.54:49,x[2]],.057,steel)
  }
 }
}
