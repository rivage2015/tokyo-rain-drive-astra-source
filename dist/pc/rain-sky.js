import * as T from './three.js'
// Periodic, softly interpolated noise. Generate once and share between
// the two sky domes and the low-resolution software sky pass.
let field,texture
function clouds(){
 if(field)return field
 let seed=4707
 const sum=new Float32Array(65536)
 for(let n=4,amp=1;n<=128;n*=2,amp*=.54){
  const knots=Float32Array.from({length:n*n},()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)-.5)
  const cubic=x=>x*x*(3-2*x)
  for(let y=0;y<256;y++){
   const v=y*n/256,j=Math.floor(v),a=j*n,b=((j+1)%n)*n,t=cubic(v-j)
   for(let x=0;x<256;x++){
    const u=x*n/256,i=Math.floor(u),k=(i+1)%n,s=cubic(u-i)
    const l=knots[a+i]*(1-s)+knots[a+k]*s,r=knots[b+i]*(1-s)+knots[b+k]*s
    sum[y*256+x]+=amp*(l+(r-l)*t)
   }
  }
 }
 field=Uint8Array.from(sum,v=>Math.round(Math.max(0,Math.min(255,128+210*v))))
 return field
}
// Relative RGB of the light returned by low clouds. Blend nearby
// neighbourhoods continuously, including the quieter palace grounds.
const districts=[
 [6015,-1287,390,1.22,1,.84],[5774,-1500,275,1.12,1,.79],
 [5985,-2439,480,.85,1,1.22],[6880,-2750,510,1.2,1,.88],
 [5000,-2320,690,.35,.48,.67],[0,0,840,1.18,.82,1.16]
]
export function tint(x,z){
 let r=.22,g=.24,b=.27,w=.24
 for(const [cx,cz,radius,R,G,B] of districts){
  const k=Math.exp(-((x-cx)**2+(z-cz)**2)/(radius*radius))
  r+=R*k;g+=G*k;b+=B*k;w+=k
 }
 return [r/w,g/w,b/w]
}
export function skyUniforms(){
 if(!texture){
  texture=new T.DataTexture(clouds(),256,256,T.RedFormat)
  texture.wrapS=texture.wrapT=T.RepeatWrapping
  texture.minFilter=texture.magFilter=T.LinearFilter
  texture.needsUpdate=true
 }
 return {rainClouds:{value:texture},skyTint:{value:new T.Vector3()},cloudDrift:{value:new T.Vector2()}}
}
function wind(s){return s.reduce?0:(s.clock||0)*.00047}
export function skyLight(uniforms,cam,s){
 const {x,z}=cam.position
 const a=wind(s)
 uniforms.cloudDrift.value.set(a%1,(-a*.41)%1)
 if(!s.rain||s.road?.tunnel||s.highway?.tunnel)uniforms.skyTint.value.set(0,0,0)
 else uniforms.skyTint.value.set(...tint(x,z))
}
// Project the sky hemisphere onto a low ceiling, softening perspective
// near the horizon. One filtered sample per fragment, in linear light.
export const cloudShader=`
uniform sampler2D rainClouds;
uniform vec3 skyTint;
uniform vec2 cloudDrift;
vec3 rainCeiling(vec3 base,vec3 ray){
 if(ray.y<=0. || skyTint.g<=0.)return base;
 vec2 uv=ray.xz*(.46/(.32+ray.y))+cloudDrift;
 float n=texture2D(rainClouds,uv).r;
 float low=1.-smoothstep(.02,.46,ray.y);
 float lift=(.10+.085*low)+(.45-.15*low)*(n-.5);
 return base+skyTint*smoothstep(0.,.06,ray.y)*
  (base*lift+vec3(.00073,.00087,.00104)*(.12+2.01*n));
}`
function sample(data,u,v){
 const x=u*256-.5,y=v*256-.5,i=Math.floor(x),j=Math.floor(y)
 const l=i&255,r=(i+1)&255,a=(j&255)*256,b=((j+1)&255)*256
 const p=data[a+l]+(data[a+r]-data[a+l])*(x-i)
 return (p+(data[b+l]+(data[b+r]-data[b+l])*(x-i)-p)*(y-j))/255
}
// Sample in world directions at 1/8 resolution. The CPU renderer stores
// display bytes so the veil adds only a few code values to dark sky.
let grid=new Float32Array(0),veil,im
export function softClouds(cam,s,w,h,horizon,rgba,ctx){
 if(!s.rain||s.road?.tunnel||s.highway?.tunnel||horizon<=0)return
 const limit=Math.min(h,Math.ceil(horizon)),cols=Math.ceil(w/8)+1,rows=Math.ceil(limit/8)+1
 if(grid.length<cols*rows)grid=new Float32Array(cols*rows)
 const m=cam.matrixWorld.elements,f=h*.5*cam.projectionMatrix.elements[5]
 const [R,G,B]=tint(m[12],m[14]),a=wind(s),data=clouds()
 const gain=s.highway?.midnight ? .46 : 1
 for(let j=0,k=0;j<rows;j++)for(let i=0;i<cols;i++,k++){
  const u=(i*8-w*.5)/f,v=(h*.5-j*8)/f
  const x=m[0]*u+m[4]*v-m[8],y=m[1]*u+m[5]*v-m[9],z=m[2]*u+m[6]*v-m[10]
  const len=Math.sqrt(1+u*u+v*v),alt=Math.max(0,y/len)
  const q=.46/(.32*len+Math.max(0,y)),n=sample(data,x*q+a,z*q-a*.41)
  grid[k]=gain*Math.min(1,alt/.06)*Math.max(0,9.2*n-1.6+2.75*Math.max(0,1-alt/.45))
 }
 if(ctx){
  if(!veil)veil=document.createElement('canvas')
  if(veil.width!==cols||veil.height!==rows){veil.width=cols;veil.height=rows}
  const g=veil.getContext('2d')
  if(!im||im.width!==cols||im.height!==rows)im=g.createImageData(cols,rows)
  for(let i=0;i<cols*rows;i++){
   const c=grid[i],p=i*4;im.data[p]=c*R;im.data[p+1]=c*G;im.data[p+2]=c*B;im.data[p+3]=255
  }
  g.putImageData(im,0,0);ctx.save();ctx.globalCompositeOperation='lighter'
  ctx.drawImage(veil,-4,-4,cols*8,rows*8);ctx.restore()
  return
 }
 for(let y=0;y<limit;y++){
  const t=(y&7)/8
  let k=(y>>3)*cols,p=y*w*4,c=grid[k]+t*(grid[k+cols]-grid[k])
  for(let x=0;x<w;x+=8){
   k++
   const end=grid[k]+t*(grid[k+cols]-grid[k]),step=(end-c)*.125
   for(let n=Math.min(8,w-x);n>0;n--,p+=4,c+=step){
    rgba[p]+=R*c;rgba[p+1]+=G*c;rgba[p+2]+=B*c
   }
   c=end
  }
 }
}
