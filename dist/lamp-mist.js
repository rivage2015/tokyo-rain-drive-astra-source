import * as T from './three.js'

// Projected cross-section of a downlight in rain. Bake the soft falloff once.
export function lampMist(scene,lamps){
 const w=96,h=128,data=new Uint8Array(w*h*4)
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const t=1-y/(h-1),r=(2*x/(w-1)-1)/(.095+.9*t)
   const plume=.75*Math.exp(-4*r*r)+.25*Math.exp(-12*r*r)
   const fade=Math.min(1,t*32)*(1-t)**1.65
   const i=4*(y*w+x)
   data[i]=data[i+1]=data[i+2]=255
   data[i+3]=Math.round(255*plume*fade)
 }
 const map=new T.DataTexture(data,w,h)
 map.magFilter=map.minFilter=T.LinearFilter
 map.needsUpdate=true
 // Crop the transparent margins to the plume, retaining its original UVs.
 const geo=new T.BufferGeometry(),n=lamps.active.length
 const pos=new T.BufferAttribute(new Float32Array(n*12),3).setUsage(T.DynamicDrawUsage)
 const color=new T.BufferAttribute(new Float32Array(n*16),4).setUsage(T.DynamicDrawUsage)
 const uv=[],idx=[]
 for(let i=0;i<n;i++){
   const j=i*4
   uv.push(.43,1,.57,1,0,0,1,0)
   idx.push(j,j+2,j+1,j+2,j+3,j+1)
 }
 geo.setIndex(idx);geo.setAttribute('position',pos);geo.setAttribute('color',color)
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 const mesh=new T.Mesh(geo,new T.MeshBasicMaterial({
   map,vertexColors:true,transparent:true,depthTest:true,depthWrite:false,
   blending:T.AdditiveBlending,fog:false,toneMapped:false
 }))
 mesh.visible=false;mesh.frustumCulled=false;mesh.name='Streetlight rain mist'
 scene.add(mesh)
 const gain=[0,.087,.115,.18],tint=new T.Color(),clip=new T.Matrix4()
 const frustum=new T.Frustum(),sphere=new T.Sphere()
 return (cam,enabled,level)=>{
   mesh.visible=false
   if(!enabled||!gain[level])return 0
   cam.updateMatrixWorld()
   frustum.setFromProjectionMatrix(clip.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse))
   let count=0
   for(const p of lamps.active){
     if(level===2&&count>=2)break;
     if(p.gain<=0)continue
     const dx=cam.position.x-p.x,dz=cam.position.z-p.z,d=Math.hypot(dx,dz)
     const strength=gain[level]*p.gain*T.MathUtils.smoothstep(d,1,4)*(1-T.MathUtils.smoothstep(d,19,32))
     if(strength<=0)continue
     const h=p.hex===0xcaf1ff?7.35:5.45
     sphere.center.set(p.x,p.y-h*.5,p.z);sphere.radius=h*.71
     if(!frustum.intersectsSphere(sphere))continue
     const x=.49*h*dz/d,z=-.49*h*dx/d,j=count++*4
     pos.setXYZ(j,p.x-.14*x,p.y,p.z-.14*z)
     pos.setXYZ(j+1,p.x+.14*x,p.y,p.z+.14*z)
     pos.setXYZ(j+2,p.x-x,p.y-h,p.z-z)
     pos.setXYZ(j+3,p.x+x,p.y-h,p.z+z)
     tint.setHex(p.hex)
     for(let k=j;k<j+4;k++)color.setXYZW(k,tint.r,tint.g,tint.b,strength)
   }
   if(count){
     geo.setDrawRange(0,count*6)
     pos.needsUpdate=color.needsUpdate=true
     mesh.visible=true
   }
   return count
 }
}
