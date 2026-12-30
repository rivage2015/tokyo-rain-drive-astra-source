import * as T from './three.js'
import {makeDrops,makeScreenDrops} from './rain-layers.js'
import {rainMix} from './rain-mix.js'
export {setRainMix} from './rain-mix.js'

// The existing two vertices of a streak carry its ends and a stable drop
// strength. All lamp distances are local, even on the far side of town.
export function litRain(geometry,drops=makeDrops(geometry.attributes.position.count/2)){
 const n=geometry.attributes.position.count
 const profile=new Int8Array(n*2)
 for(let i=0;i<n;i+=2){
   const j=i*2,strength=Math.round(drops[i/2].strength*127)
   profile[j]=-127;profile[j+2]=127
   profile[j+1]=profile[j+3]=strength
 }
 geometry.setAttribute('rainProfile',new T.BufferAttribute(profile,2,true))
 const lamps=rainLights()
 const material=new T.ShaderMaterial({
   uniforms:{rainMix,rainOpacity:{value:.17},rainLamp:{value:lamps.position},rainColor:{value:lamps.color}},
   transparent:true,depthWrite:false,blending:T.AdditiveBlending,
   vertexShader:`
    attribute vec2 rainProfile;
    uniform float rainMix;
    uniform float rainOpacity;
    uniform vec4 rainLamp[4];
    uniform vec3 rainColor[4];
    varying vec4 streak;
    varying vec2 profile;
    void main(){
      vec3 energy=vec3(0.);
      float total=0.;
      for(int i=0;i<4;i++){
        vec3 d=(position-rainLamp[i].xyz)*vec3(.085,.095,.085);
        // A short spill above the fixture and a wider pool below it.
        float fall=max(0.,1.-dot(d,d)-max(0.,d.y)*2.6);
        float lit=fall*fall*rainLamp[i].w;
        energy+=rainColor[i]*lit;
        total+=lit;
      }
      vec3 ambient=vec3(.45,.65,.86);
      float light=min(1.,total);
      vec3 tint=mix(ambient,energy/max(.001,total),min(1.,total*3.5));
      float front=1.-smoothstep(81.,225.,dot(position.xz,position.xz));
      // Lift both parts of the streak in shadow only, before rasterization.
      float shadowGain=max(1.,1.5-2.32*light);
      streak=vec4(tint,max(.145,.058+.402*light)*shadowGain*rainProfile.y*(.83+.28*front));
      // Perspective gives the foreground streaks a faster apparent speed.
      // Restore more of their original stroke in shadow, without adding a
      // second mesh or washing out the light directly under a street lamp.
      vec4 viewPos=modelViewMatrix*vec4(position,1.);
      float nearWeight=(.77+.45*front)*(.84+.19*rainProfile.y);
      profile=vec2(rainProfile.x,shadowGain*rainMix*rainOpacity*nearWeight*(1.-light));
      gl_Position=projectionMatrix*viewPos;
    }`,
   fragmentShader:`
    varying vec4 streak;
    varying vec2 profile;
    void main(){
      float fade=max(0.,1.-profile.x*profile.x);
      float base=profile.y*min(1.,4.*fade);
      gl_FragColor=vec4(streak.rgb,streak.a*fade*fade+base);
      #include <colorspace_fragment>
    }`
 })
 const lines=new T.LineSegments(geometry,material)
 lines.frustumCulled=false
 return {lines,lamps}
}

// Select lights near the rain volume, a little ahead of the camera. Reuse
// four slots, easing out the outgoing bulb before admitting its replacement.
export function rainLights(){
 const position=new Float32Array(16),color=new Float32Array(12)
 const make=()=>({x:0,y:0,z:0,hex:0,d:0,gain:0,used:false})
 const best=Array.from({length:4},make),active=Array.from({length:4},make)
 const tint=new T.Color()
 let X,Y,Z,n=0,first=true
 function begin(cam){
   const m=cam.matrixWorld.elements
   X=cam.position.x-9*m[8];Z=cam.position.z-9*m[10];Y=cam.position.y
   n=0
 }
 function offer(x,y,z,hex){
   const d=(x-X)**2+(z-Z)**2+.5*(y-Y)**2
   if(d>=26*26||n===4&&d>=best[3].d)return
   let i=Math.min(3,n);const p=best[i]
   while(i>0&&best[i-1].d>d){best[i]=best[i-1];i--}
   p.x=x;p.y=y;p.z=z;p.hex=hex;p.d=d;p.used=false;best[i]=p
   if(n<4)n++
 }
 function finish(origin,dt){
   const step=first?1:Math.min(1,Math.max(0,dt)*8)
   first=false
   for(const a of active){
     if(!a.gain)continue
     let keep=false
     for(let i=0;i<n;i++){
       const p=best[i]
       if(p.x===a.x&&p.z===a.z&&p.y===a.y&&p.hex===a.hex){p.used=keep=true;break}
     }
     a.gain=keep?Math.min(1,a.gain+step):Math.max(0,a.gain-step)
   }
   let next=0
   for(let i=0;i<4;i++){
     const a=active[i],j=4*i
     if(!a.gain){
       while(next<n&&best[next].used)next++
       if(next<n){
         const p=best[next++]
         a.x=p.x;a.y=p.y;a.z=p.z;a.hex=p.hex;a.gain=step
         tint.setHex(p.hex).toArray(color,i*3)
       }
     }
     position[j]=a.x-origin.x;position[j+1]=a.y-origin.y
     position[j+2]=a.z-origin.z;position[j+3]=a.gain
   }
 }
 return {position,color,begin,offer,finish,active}
}

// Read the actual Shibuya fixtures. Skip the smaller traffic signal halos.
export function westLamps(scene){
 let street,deck
 return (lamps,highway)=>{
   if(!highway){
     street??=scene.getObjectByName('Rain • lamp haze')?.geometry.attributes
     if(!street)return
     const {position:p,radius}=street
     for(let i=0;i<p.count;i+=4)if(radius.getX(i)>2)
       lamps.offer(p.getX(i),p.getY(i),p.getZ(i),0x8bd4ff)
   }else{
     // The C1 light batches are recycled in place as the car advances.
     deck??=scene.getObjectByName('首都高 • 高架とトンネル')?.children.filter(o=>o.name==='C1 • optics')
     if(!deck)return
     for(const mesh of deck){
       if(!mesh.visible)continue
       const g=mesh.geometry,{position:p,track}=g.attributes
       const end=Math.min(p.count,g.drawRange.count*2/3)
       for(let i=0;i<end;i+=4)if(track.getZ(i)>=2.3)
         lamps.offer(p.getX(i),p.getY(i),p.getZ(i),track.getW(i)<.5?0x97c2ff:0xffc882)
     }
   }
 }
}

// Canvas fallback: blend the streaks into the existing display buffer. No
// readback, canvas gradients, per-drop draw calls or full-screen blur.
export function softRain(){
 const lamps=rainLights(),drops=makeScreenDrops()
 let undo,pixels,used=0
 function paint(cam,w,h,rgba,clock,dt,amount=1,cache=false,west=false,shelter=null,depth=null){
   lamps.finish(cam.position,dt)
   const m=cam.matrixWorld.elements,f=h*.5*cam.projectionMatrix.elements[5]
   const count=west?370:Math.min(530,w*h*.00066)
   // Match the opacity and subpixel line width of the old Canvas strokes.
   const original=amount*rainMix.value*(west ? .21*.73 : .165*.7)
   let drawn=0
   // A stationary camera can reuse its clean frame. Only save the touched
   // pixels and undo in reverse order, including overlapping drops.
   if(cache){
     undo??=new Uint32Array(530*11*4)
     if(pixels?.buffer!==rgba.buffer)pixels=new Uint32Array(rgba.buffer,rgba.byteOffset,rgba.length/4)
   }
   for(let i=0;i<count;i++){
     const drop=drops[i],lean=west?1.3:drop.slant
     const x=(i*.7549%1)*w,y=((i*.23453+clock*(west?.42+i%7*.072:drop.rate))%1)*h
     const d=drop.depth,u=(x-w*.5)*d/f,v=(h*.5-y)*d/f
     const X=m[12]+m[0]*u+m[4]*v-m[8]*d
     const Y=m[13]+m[1]*u+m[5]*v-m[9]*d
     const Z=m[14]+m[2]*u+m[6]*v-m[10]*d
     if(shelter&&(depth[(y|0)*w+(x|0)]>1/d||shelter(X,Z,Y)))continue
     drawn++
     let total=0,r=0,g=0,b=0
     for(let j=0;j<4;j++){
       const a=lamps.active[j]
       if(!a.gain)continue
       const dx=(X-a.x)*.085,dy=(Y-a.y)*.095,dz=(Z-a.z)*.085
       const fall=1-dx*dx-dy*dy-dz*dz-Math.max(0,dy)*2.6
       if(fall<=0)continue
       const lit=fall*fall*a.gain
       total+=lit;r+=(a.hex>>16)*lit;g+=(a.hex>>8&255)*lit;b+=(a.hex&255)*lit
     }
     const mix=Math.min(1,total*3.5),scale=mix/Math.max(.001,total)
     r=183*(1-mix)+r*scale;g=211*(1-mix)+g*scale;b=239*(1-mix)+b*scale
     const light=Math.min(1,total)
     const shadowGain=Math.max(1,1.5-2.32*light)
     const peak=amount*shadowGain*Math.max(.145,.058+.402*light)*(west?.67+(i*29%45)/141:drop.gain)
     const base=original*shadowGain*(1-light)*(west?.76+.08*(i%7):drop.base)
     const len=west?4+i%8:drop.rows
     for(let k=0;k<len;k++){
       const j=(y|0)+k
       if(j>=h)break
       const t=(k+.5)/len,px=x-lean*t,s=Math.floor(px)
       if(s<0||s>=w-1)continue
       const fade=4*t*(1-t),alpha=peak*fade*fade+base*Math.min(1,4*fade)
       for(let l=0;l<2;l++){
         const p=j*w+s+l,c=p*4,a=alpha*(l?px-s:1-(px-s))
         if(cache){undo[used++]=p;undo[used++]=pixels[p]}
         rgba[c]+=(r-rgba[c])*a
         rgba[c+1]+=(g-rgba[c+1])*a
         rgba[c+2]+=(b-rgba[c+2])*a
       }
     }
   }
   return drawn
 }
 function restore(){
   while(used){const rgb=undo[--used];pixels[undo[--used]]=rgb}
 }
 return {lamps,paint,restore}
}
