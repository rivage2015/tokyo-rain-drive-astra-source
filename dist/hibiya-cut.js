// Hibiya subway road. The mouth faces Sukiyabashi, with a separate
// ground-level right-turn lane to the Forum. Metres in local map space.
const make=(x,z,X,Z,east)=>{
 const len=Math.hypot(X-x,Z-z),dx=(X-x)/len,dz=(Z-z)/len
 return {x,z,dx,dz,len,east,cx:(x+X)/2,cz:(z+Z)/2}
}
export const cuts=[make(5821.1,-1456.6,5748.8,-1512.9,true),make(5425.2,-1764.9,5317.9,-1819.9,false)]
// Positive u is right. Taper the first 18 metres at the split so the
// road beneath cars taking the surface fork is never cut away.
const planes=o=>[[1,0,0],[-1,0,o.len],[0,1,3.31],[0,-1,3.19],...(o.east?[[3.19/18,-1,0]]:[])]
const profiles=cuts.map(o=>({...o,planes:planes(o)}))
export const cutMask=profiles.map(({x,z,dx,dz,planes})=>`{
 vec2 d=q-vec2(${x},${z}),a=vec2(${dx},${dz});
 vec2 p=vec2(dot(d,a),dot(d,vec2(-a.y,a.x)));
 if(${planes.map(([a,b,c])=>'dot(p,vec2('+a.toFixed(8)+','+b.toFixed(8)+'))>'+(-c).toFixed(6)).join(' && ')})discard;
}`).join('\n')

// Cut only roads whose bounding boxes cross the mouth. Clip once on
// tile construction, interpolating the texture and height coordinates.
export function clipMouth(poly){
 const [p,,q]=poly,rad=Math.hypot(q[0]-p[0],q[2]-p[2])*.5
 for(const o of profiles){
  if(Math.abs(.5*(p[0]+q[0])-o.cx)>o.len*.5+rad+4||Math.abs(.5*(p[2]+q[2])-o.cz)>o.len*.5+rad+4)continue
  const out=[]
  let rest=poly
  for(const [a,b,c] of o.planes){
   const A=a*o.dx-b*o.dz,B=a*o.dz+b*o.dx
   const dist=v=>A*(v[0]-o.x)+B*(v[2]-o.z)+c
   const inside=[],outside=[]
   for(let i=0;i<rest.length;i++){
    const v=rest[i],w=rest[(i+1)%rest.length],s=dist(v),t=dist(w)
    ;(s>=0?inside:outside).push(v)
    if((s>=0)!==(t>=0)){
     const u=v.map((n,k)=>n+(w[k]-n)*s/(s-t))
     inside.push(u);outside.push(u)
    }
   }
   if(inside.length<3)return null
   for(let i=1;i<outside.length-1;i+=2)out.push([outside[0],outside[i],outside[i+1],outside[i+2]||outside[0]])
   rest=inside
  }
  return out
 }
 return null
}
export function lowRoad(id){return id>=987&&id<=991}
export function cutCamera(c){
 if(c.x<5300||c.x>5835||c.z< -1835||c.z> -1440)return false
 for(const o of cuts){
  const x=c.x-o.x,z=c.z-o.z,d=x*o.dx+z*o.dz
  if(d> -12&&d<o.len+14&&Math.abs(z*o.dx-x*o.dz)<3.3)return true
 }
 return false
}

// All the way to the portal on the middle road, never applied to the
// two adjacent at-grade lanes. East taper begins before the height bar.
export function rampLens(c,id){
 if(id!==4137&&id!==961)return 0
 const o=cuts[id===4137?0:1],t=(c.x-o.x)*o.dx+(c.z-o.z)*o.dz
 const u=Math.min(1,Math.max(0,(o.east?t:o.len-t)/24))
 return u*u*(3-2*u)
}
