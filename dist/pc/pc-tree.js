// Harumi-dori, west of the stairs. The long axis follows the kerb.
// Bare winter crown, with a fixed seed so a district reload cannot move a twig.
export function winterTree({local,ground}){
 const X=6003.3,Z=-1325,D=Math.hypot(.74,.67)
 const {quad}=local(X,ground(X,Z)+.14,Z,-.67/D,.74/D)
 const {sin,cos,PI}=Math
 let seed=1932
 const rand=()=>(seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296
 const drift=()=>rand()-.5
 const point=([x,y,z],u,v,w)=>[x+u,y+v,z+w]
 const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t)
 // Cast iron frame and paired slotted panels. Slightly sunk sidewalls
 // join the paving even on the gentle grade across the footway.
 const bed=(u,r,v,s,h,c)=>quad([u,h,v],[u,h,s],[r,h,s],[r,h,v],c)
 bed(-.89,.89,-.59,.59,.014,0x1a181d)
 for(const sign of [-1,1]){
  const a=sign*.89,b=sign*.59
  quad([a,-.03,-.59],[a,-.03,.59],[a,.035,.59],[a,.035,-.59],0x27252b)
  quad([-.89,-.03,b],[.89,-.03,b],[.89,.035,b],[-.89,.035,b],0x29262a)
  bed(a,sign*.83,-.59,.59,.035,0x55535a)
  bed(-.83,.83,b,sign*.53,.035,0x767071)
  for(let i=0;i<10;i++){
   const u=sign*(.32+.051*i)
   bed(u,u+.027*sign,-.53,.53,.027,i%2?0x464145:0x3a383d)
  }
  bed(-.32,.32,sign*.32,sign*.53,.027,0x342f31)
 }
 // Each ring is shared by adjacent segments. Radius tapers through the
 // forks, with a warm edge toward the windows and a cool street-facing side.
 const bark=[0x44332e,0x31292a,0x27242b,0x383336,0x4d4140,0x735742,0x5b4337]
 function wood(nodes,r,n){
  let last
  for(let i=0;i<nodes.length;i++){
   const p=nodes[i],before=nodes[Math.max(0,i-1)],after=nodes[Math.min(i+1,nodes.length-1)]
   const dx=after[0]-before[0],dy=after[1]-before[1],dz=after[2]-before[2]
   const L=Math.hypot(dx,dy,dz),f=1/(L*(L+dy))
   const ring=[]
   for(let j=0;j<n;j++){
    const angle=j*2*PI/n+.25,du=r[i]*cos(angle),dv=r[i]*sin(angle),d=du*dx+dv*dz
    ring.push(point(p,du-dx*d*f,-d/L,dv-dz*d*f))
   }
   if(last)for(let j=0;j<n;j++){
    const k=(j+1)%n
    quad(last[j],last[k],ring[k],ring[j],bark[Math.floor(j*7/n)])
   }
   last=ring
  }
 }
 // Use three-sided sections for lateral shoots and two intersecting
 // tapered strips for the fine tips. No foliage cards or alpha sorting.
 function twig(a,b,r){
  for(const [dx,dz] of [[r,0],[0,r]]){
   quad(point(a,-dx,0,-dz),point(a,dx,0,dz),point(b,dx*.32,0,dz*.32),
        point(b,-dx*.32,0,-dz*.32),0x403536)
  }
 }
 function leaf(p){
  const a=rand()*PI,u=.067*cos(a),v=.067*sin(a),s=drift()*.13
  quad(p,point(p,s-u,-.06,v),point(p,s*1.7,-.137,.012),point(p,s+u,-.075,-v),
       [0xab762d,0xe4b960,0x8e5423,0xc79740][Math.floor(rand()*4)])
 }
 const stem=[[0,0,0],[.01,.15,0],[.07,.63,.03],[.09,1.63,-.03],
  [.015,2.44,-.04],[.06,2.96,.03],[.26,3.62,.04],[.32,4.19,-.04],
  [.13,4.88,.08],[.12,5.61,.17],[-.1,6.24,.05],[-.16,7.04,.14],
  [.13,7.87,.26],[.06,8.78,.54],[.19,9.35,.51]]
 const radii=[.299,.235,.178,.158,.165,.134,.119,.098,.094,.072,.056,.046,.034,.019,.007]
 wood(stem,radii,7)
 // Set the branch skeleton by hand to leave gaps in front of the arch
 // and to keep the nearby roadway and the steps free below head height.
 for(const [k,x,y,z,reach] of [
  [4,-3.14,6.79,.28,.68],[5,2.8,6.01,-1.06,.72],[6,.95,7.68,2.03,.64],
  [7,-1.46,7.59,-1.86,.65],[8,2.37,8.31,.47,.71],[9,-2.22,8.82,.95,.58],
  [10,.64,9.05,-1.55,.64],[11,-.84,9.32,-.48,.68],[12,1.23,9.48,.18,.57]
 ]){
  const a=stem[k],angle=Math.atan2(z-a[2],x-a[0]),path=[a],r=radii[k]*.66
  for(const t of [.19,.45,.73,1]){
   const f=t*t+2*t*(1-t)*reach
   path.push([a[0]+f*(x-a[0])+drift()*.23,a[1]+t*(y-a[1])+drift()*.22,a[2]+f*(z-a[2])+drift()*.22])
  }
  wood(path,[r,r*.72,r*.52,r*.32,.008],4)
  for(let j=1;j<=3;j++){
   const root=path[j],yaw=angle+(j%2?1:-1)*(.69+rand()*1.18)
   const rise=Math.min(9.81-root[1],(.82+rand()*.96)*(k<10?1:.71)),span=(.5+rand()*.86)*(k<10?1:.65)
   const b=point(root,span*cos(yaw),rise,span*sin(yaw))
   const joint=point(mix(root,b,.54),drift()*.39,drift()*.18,drift()*.44)
   wood([root,joint,b],[.032-j*.004,.015,.005],3)
   for(let l=0;l<3;l++){
    const t=l===0?mix(root,joint,.65):l===1?joint:mix(joint,b,.76)
    const side=yaw+(l%2?1:-1)*(.48+rand()*1.12),length=.24+rand()*.41
    const u=point(t,length*cos(side),.15+rand()*.55,length*sin(side))
    u[1]=Math.min(9.97,u[1])
    twig(t,u,.012)
    if((l+j+k)%3===0){
     const tip=mix(t,u,.56)
     twig(tip,point(tip,.27*cos(side+1.5),Math.min(.35,9.96-tip[1]),.27*sin(side+1.5)),.008)
    }
    if(rand()<.22)leaf(u)
   }
  }
 }
 // A restrained string of lights catches along the trunk. Part of the
 // opaque mesh so it never consumes a rain-light slot or a render pass.
 for(let j=0;j<28;j++){
  const f=2.64+j*.254,i=Math.floor(f),t=f-i,a=j*2.24
  const [x,y,z]=mix(stem[i],stem[i+1],t),r=radii[i]*(1-t)+radii[i+1]*t+.012
  const p=[x+r*cos(a),y,z+r*sin(a)],u=.031*sin(a),v=-.031*cos(a)
  quad(point(p,-u,0,-v),point(p,0,.041,0),point(p,u,0,v),point(p,0,-.039,0),j%3?0xffd193:0xc68d53)
 }
}
