// Hibiya-dori, northbound. Local metres from node 6267 towards 6268.
// The path into the park (2894/2895) crosses the kerb at station -14.5.
// The frontage and planting heights are visual estimates, not a survey.
const ux=.6342211362,uz=-.7731516995
const pos=(t,d)=>[5355.2+t*ux+d*uz,-1515.3+t*uz-d*ux]
export function hibiyaEdge(x,z){
 if(x<5220||x>5510||z< -1730||z> -1370)return false
 x-=5355.2;z+=1515.3
 const t=x*ux+z*uz,d=x*uz-z*ux
 // The south approach curves west. Test against its own kerb so buildings
 // on the opposite side of the divided avenue are never affected.
 return t>=-133&&t<=222&&d>3.8+Math.min(0,(t+20)*.2)&&d<36
}

export function hibiyaPark({quad,glow,texture,ground},plantTree,addPoly){
 // One textured face per hedge side, baked once. Cap and edge colours
 // provide depth in both renderers without an extra light or shadow pass.
 texture('hibiyaLeaves',384,96,g=>{
   let seed=3761
   const rand=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)
   g.fillStyle='#102c22';g.fillRect(0,0,384,96)
   for(let n=0;n<3900;n++){
    const x=384*rand(),y=96*rand(),r=1+rand()*3
    g.fillStyle=['#30563a','#1d402c','#426b44','#547342','#617741'][Math.floor(rand()*5)]
    g.beginPath();g.ellipse(x,y,r*1.4,r*.68,rand()*3,0,Math.PI*2);g.fill()
   }
   const a=g.createLinearGradient(0,0,0,96)
   a.addColorStop(0,'#bdd99944');a.addColorStop(.35,'#0a261c40');a.addColorStop(1,'#041121dd')
   g.fillStyle=a;g.fillRect(0,0,384,96)
 })
 texture('hibiyaName',96,368,g=>{
   g.fillStyle='#2a3735';g.fillRect(0,0,96,368)
   g.fillStyle='#f1d8a2';g.textAlign='center';g.font='bold 73px serif'
   Array.from('日比谷公園').forEach((v,i)=>g.fillText(v,48,66+71*i))
 })
 const iron=0x243235,stone=0xb3b1a3,slate=0x405859
 const base=(t,d)=>ground(...pos(t,d))
 // Depth increases into the park.
 function site(t,d){
  const y=base(t,d)
  const p=(u,v,h)=>{const [x,z]=pos(t+u,d+v);return [x,y+h,z]}
  function face(a,b,l,h,v,c,id){quad(p(a,v,l),p(b,v,l),p(b,v,h),p(a,v,h),c,id)}
  function box(a,b,l,h,v,w,c,id){
   face(a,b,l,h,v,c,id)
   face(b,a,l,h,w,c,id)
   for(const u of [a,b])quad(p(u,v,l),p(u,w,l),p(u,w,h),p(u,v,h),c,id)
   quad(p(a,v,h),p(b,v,h),p(b,w,h),p(a,w,h),id==='hibiyaLeaves'?0x45613c:c)
  }
  const light=(u,v,h)=>glow(...p(u,v,h),0xffda9b,1.36)
  return {face,box,p,light}
 }
 // Lanterns and granite piers flank the mapped path. Leave its full
 // width unobstructed and set the iron fence back from the paving.
 for(const sign of [-1,1]){
  const {box,face,light}=site(-15+sign*5.4,9.6)
  for(const [w,a,b,c] of [[.76,-.4,.25,slate],[.69,.25,.49,stone],[.61,.49,2.42,0xb1ada0],[.68,2.42,2.58,slate],[.76,2.58,2.76,stone],[.55,2.76,2.92,0x959388],[.22,2.92,3.16,iron],[.30,3.16,3.24,iron],[.23,3.24,3.78,0xffe2a8],[.32,3.78,3.87,iron],[.19,3.87,3.98,iron],[.06,3.98,4.13,iron]])
   box(-w,w,a,b,-w,w,c)
  face(-.205,.205,.69,2.26,-.62,0xffffff,'hibiyaName')
  for(const u of [-.23,.23])box(u-.022,u+.022,3.22,3.8,-.254,-.21,iron)
  light(0,-.26,3.53)
  const a=sign*.64,b=sign*6.7
  box(a,b,-.25,.4,-.16,.16,stone)
  for(const y of [.54,1.43])box(a,b,y,y+.06,-.03,.03,iron)
  for(let i=1;i<=17;i++){
   const u=a+sign*.35*i
   face(u-.028,u+.028,.4,1.56,-.025,iron)
  }
 }
 // Small pale park building with a recessed entry and a deep return.
 const {box,face,p,light}=site(12,17)
 const wall=0xc3bfb0
 box(-5,5,-.5,5.52,-3,3,wall)
 addPoly([[-5,-3],[5,-3],[5,3],[-5,3]].map(([a,b])=>pos(12+a,17+b)),p(0,0,5.8)[1])
 box(-5.4,5.4,5.51,5.83,-3.54,3.5,slate)
 box(-5.18,5.18,2.84,3,-3.52,3.2,0x848e89)
 box(-5.04,5.04,-.35,.38,-3.07,3.08,0x707972)
 for(const h of [.83,3.46])for(const u of [-3.6,-1.2,1.2,3.6]){
  const sill=h<1&&u===-1.2?.02:h
  face(u-.95,u+.95,sill,h+1.52,-3.02,iron)
  for(const side of [-.43,.43])face(u+side-.39,u+side+.39,sill+.09,h+1.44,-3.04,h>3&&u>0?0x445b68:0xe6c995)
  face(u-.88,u+.88,h+1.04,h+1.10,-3.05,slate)
 }
 for(const side of [-1,1])for(const y of [.85,3.45])for(const v of [-1.4,1.4]){
  const u=side*5.01
  quad(p(u,v-.88,y),p(u,v+.88,y),p(u,v+.88,y+1.44),p(u,v-.88,y+1.44),0x415360)
 }
 box(-2.89,.51,2.52,2.73,-4.41,-3,slate)
 light(-1.2,-3.95,2.43)
 // Vary the depth of the planting rather than placing a green wall
 // across the gate. Both renderers use their existing avenue tree atlas.
 for(const [a,b] of [[-72,-25],[-9,6],[19,94],[98,143],[148,213]]){
  const n=Math.ceil((b-a)/6)
  for(let i=0;i<n;i++){
   const u=a+(b-a)*i/n,v=a+(b-a)*(i+1)/n,t=(u+v)/2,w=(v-u)/2
   const depth=8.6+Math.min(0,(t+22)*.18)
   const {box,p}=site(t,depth)
   box(-w,w,-.36,.22,-.27,1.12,0x737c78)
   const h=x=>1.08+.14*Math.sin(x*.45)+.07*Math.sin(x*1.19)
   const crown=(x,v,y)=>p(x-t,v,h(x)+y)
   const left=crown(u,-.15,-.17),right=crown(v,-.15,-.17)
   const l=crown(u,.12,0),r=crown(v,.12,0)
   const L=crown(u,1.04,-.04),R=crown(v,1.04,-.04)
   quad(p(-w,-.15,.19),p(w,-.15,.19),right,left,0xc0d0ac,'hibiyaLeaves')
   quad(left,right,r,l,0xe9f6c2,'hibiyaLeaves')
   quad(l,r,R,L,0xc7e3a4,'hibiyaLeaves')
   quad(p(-w,1.04,.18),p(w,1.04,.18),R,L,0x738a78,'hibiyaLeaves')
   if(i===0)quad(p(-w,-.15,.18),p(-w,1.04,.18),L,left,0xa1b38f,'hibiyaLeaves')
   if(i===n-1)quad(p(w,-.15,.18),p(w,1.04,.18),R,right,0xa1b38f,'hibiyaLeaves')
   if(i%2===0)plantTree(...pos(t,depth+2.42),7.2+1.15*Math.sin(t*23))
   if(t>19||t< -27)plantTree(...pos(t+2,depth+10+3*Math.sin(t)),10+2.1*Math.cos(t))
  }
 }
}
