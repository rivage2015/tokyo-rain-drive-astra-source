
import * as T from './three.js';
import {mobileDevice} from './graphics-profile.js';
// Private prototype only: select a cumulative stage with ?pcquality=0|1|2|3.
const query=new URLSearchParams(globalThis.location?.search||'');
const requested=query.get('pcquality');
// Even an explicitly opened PC URL on a mobile-class device retains its original rendering.
const desktop=globalThis.location&&!mobileDevice(globalThis.navigator,globalThis.matchMedia?.bind(globalThis));
export const pcPhase=desktop?(requested!==null&&/^[0-3]$/.test(requested)?Number(requested):3):0;
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
export const trialStats=desktop&&query.get('pcperf')==='1';
let realWiper=null;
export function updateWindshieldWiper(state){if(pcPhase>=3)realWiper=state;}
export function beginStats(renderer){
 if(trialStats){renderer.info.autoReset=false;renderer.info.reset();}
}
export function endStats(renderer,details={}){
 if(trialStats)globalThis.__pcQualityStats={calls:renderer.info.render.calls,triangles:renderer.info.render.triangles,...details};
}
// Camera-relative height (dot of world-up transformed into view space) works
// even in elevated districts, with no DEM lookup or extra geometry.
export function installHeightFog(api=T){
 if(!pcPhase||api.ShaderChunk.fog_vertex.includes('pcHeightFog'))return;
 api.ShaderChunk.fog_vertex=api.ShaderChunk.fog_vertex.replace('vFogDepth = - mvPosition.z;',`
 vFogDepth = - mvPosition.z;
 #ifdef FOG_EXP2
   float pcHeightFog=dot(mvPosition.xyz,viewMatrix[1].xyz);
   vFogDepth*=mix(1.15,.90,smoothstep(-2.,28.,pcHeightFog));
 #endif`);
}
export function baseAO(colors,strength=.72,start=colors.length-12){
 if(!pcPhase)return;
 for(let j=start;j<start+6;j++)colors[j]*=strength;
}
// One instanced transparent batch, never included in collision data.
export function contacts(scene,capacity=40){
 if(!pcPhase)return null;
 const g=new T.PlaneGeometry(1,1);g.rotateX(-Math.PI/2);
 const alpha=new T.InstancedBufferAttribute(new Float32Array(capacity),1);
 g.setAttribute('pcOpacity',alpha);alpha.setUsage(T.DynamicDrawUsage);
 const m=new T.ShaderMaterial({transparent:true,depthWrite:false,polygonOffset:true,
  polygonOffsetFactor:-2,polygonOffsetUnits:-2,side:T.DoubleSide,
  vertexShader:`attribute float pcOpacity; varying vec2 q; varying float a;
    void main(){q=uv*2.-1.;a=pcOpacity;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec2 q; varying float a;
    void main(){float d=dot(q,q);gl_FragColor=vec4(.001,.002,.005,a*(1.-smoothstep(.25,1.,d)));}`});
 const mesh=new T.InstancedMesh(g,m,capacity);mesh.name='PC car contact shadows';mesh.count=0;
 mesh.frustumCulled=false;mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);mesh.renderOrder=1;scene.add(mesh);
 const pose=new T.Object3D();
 function update(list,cam,level){
  let n=0;if(level<2){mesh.count=0;return;}
  for(const item of list){
   const {actor:a,object:o,opacity=1}=item;
   if(!o?.visible||opacity<=0||n>=capacity||Math.hypot(a.x-cam.position.x,a.z-cam.position.z)>70)continue;
   pose.position.copy(o.position);pose.position.y+=.035;
   pose.rotation.copy(o.rotation);pose.scale.set(a.kind===4?2.40:2.55,1,a.kind===4?4.65:5.3);
   pose.updateMatrix();mesh.setMatrixAt(n,pose.matrix);alpha.setX(n++,opacity*.48);
  }
  mesh.count=n;mesh.instanceMatrix.needsUpdate=true;alpha.needsUpdate=true;
 }
 return update;
}
// Use only render-visible nearby actors and deterministic wakes, no gameplay
// random numbers. Fill a single bounded points buffer; no new draw per wheel.
export function tyreSpray(scene){
 if(pcPhase<3)return null;
 const max=128,g=new T.BufferGeometry(),p=new T.Float32BufferAttribute(new Float32Array(max*3),3);
 const alpha=new T.Float32BufferAttribute(new Float32Array(max),1),color=new T.Float32BufferAttribute(new Float32Array(max*3),3);
 for(const [k,a] of [['position',p],['opacity',alpha],['tint',color]]){a.setUsage(T.DynamicDrawUsage);g.setAttribute(k,a);}
 const m=new T.ShaderMaterial({transparent:true,depthWrite:false,
  vertexShader:`attribute float opacity;attribute vec3 tint;varying float a;varying vec3 c;
    void main(){a=opacity;c=tint;vec4 v=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*v;
    gl_PointSize=clamp(180./max(1.,-v.z),2.,19.);}`,
  fragmentShader:`varying float a;varying vec3 c;void main(){vec2 q=gl_PointCoord*2.-1.;
    gl_FragColor=vec4(c,a*(1.-smoothstep(.04,1.,dot(q,q)))); #include <colorspace_fragment> }`.replace(' #include','\n #include').replace('fragment> }','fragment>\n }')});
 g.setDrawRange(0,0);
 const mesh=new T.Points(g,m);mesh.frustumCulled=false;mesh.renderOrder=2;mesh.name='PC bounded tyre mist';scene.add(mesh);
 return (list,cam,s,level)=>{
  let n=0;if(!s.rain||s.highway?.tunnel||s.road?.tunnel||s.car?.tunnel||level<2||s.sight||s.reduce||s.visit){g.setDrawRange(0,0);return;}
  let actors=0;const count=level===3?16:8;
  for(const {actor:a,object:o,opacity=1} of list){
   if(actors>=6||!o?.visible||opacity<=0||Math.abs(a.speed||0)<3.8||
      Math.hypot(a.x-cam.position.x,a.z-cam.position.z)>35)continue;
   const speed=Math.abs(a.speed),dir=a.speed<0?-1:1,fx=Math.sin(a.a)*dir,fz=-Math.cos(a.a)*dir;
   const t=s.clock||0,brake=a===s.car?s.brake:a.stopped;
   for(let j=0;j<count&&n<max;j++){
    const k=(j*.61803398875+actors*.371+t*(.8+(j%3)*.16))%1;
    const side=(j%2?1:-1)*(.82+k*.22),back=1.35+k*Math.min(3.8,speed*.135);
    const scatter=Math.sin(j*37.45+actors*5)*k*.55;
    const x=a.x-fx*back+fz*(side+scatter),z=a.z-fz*back-fx*(side+scatter);
    const y=o.position.y+.11+k*(.36+Math.min(.33,speed*.009))-(a.grade||0)*back;
    p.setXYZ(n,x,y,z);alpha.setX(n,opacity*Math.min(.20,speed*.007)*(1-k));
    color.setXYZ(n,brake?.30:.094,brake?.039:.12,brake?.045:.16);n++;
   }
   actors++;
  }
  g.setDrawRange(0,n);p.needsUpdate=alpha.needsUpdate=color.needsUpdate=true;
 };
}
// Single alpha-blended overlay on the road canvas, underneath the existing
// DOM cockpit. No readback/copy; rain opacity and simulated wipe are bounded.
export function windshield(){
 if(pcPhase<3)return null;
 const u={clock:{value:0},motion:{value:1},aspect:{value:1},strength:{value:1},wipe:{value:new T.Vector4()},wipeSport:{value:0},wipeActive:{value:0}};
 const mat=new T.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,depthTest:false,
  vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader:`uniform float clock,motion,aspect,strength,wipeSport,wipeActive;uniform vec4 wipe;varying vec2 v;
    float wipedAt(float pole){
      vec2 q=vec2((pole-v.x)/max(.01,wipe.y),(wipe.x-(1.-v.y))/max(.01,wipe.z));
      float r=dot(q,q);float rel=3.14159265+atan(q.y,q.x);
      float inside=smoothstep(.117,.17,r)*(1.-smoothstep(.91,1.,r));
      return 1.-wipeActive*.84*inside*(1.-smoothstep(.055,.44,abs(rel-wipe.w)));
    }
    float rnd(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
    void main(){
     vec2 p=v*vec2(12.*aspect,12.)+vec2(0.,clock*.11*motion);vec2 i=floor(p),q=fract(p)-.5;
     float h=rnd(i);q-=vec2((h-.5)*.60,(rnd(i+8.)-.5)*.50);
     q.y*=.70;
     float d=length(q),drop=((1.-smoothstep(.09,.16,d))-(1.-smoothstep(.025,.08,d)))*step(.48,h);
     float shine=(1.-smoothstep(.025,.07,length(q+vec2(.045,.04))))*step(.48,h);
     float wiped=wipedAt(mix(.487,.51,wipeSport));
     if(wipeSport<.5)wiped=min(wiped,wipedAt(.907));
     float mask=smoothstep(.07,.26,v.y)*smoothstep(.0,.07,v.x)*(1.-smoothstep(.93,1.,v.x));
     float a=(drop*.16+shine*.24)*mask*wiped*strength;
     gl_FragColor=vec4(vec3(.58,.70,.80),a);
     #include <colorspace_fragment>
    }`});
 const quad=new T.Mesh(new T.PlaneGeometry(2,2),mat);quad.frustumCulled=false;
 const cam=new T.OrthographicCamera(-1,1,1,-1,0,1);
 return (r,s,level)=>{
  if(s.view!==2||!s.rain||s.visit||s.sight||level<2)return;
  u.clock.value=s.reduce?0:s.clock||0;u.motion.value=s.reduce?0:1;
  u.aspect.value=r.domElement.width/Math.max(1,r.domElement.height);u.strength.value=level===3?1:.60;
  const w=realWiper;
  u.wipeActive.value=w&&Math.abs((s.clock||0)-w.time)<.4?1:0;
  if(w){u.wipe.value.set(w.py/w.H,w.rx/w.W,w.ry/w.H,w.angle);u.wipeSport.value=w.sport?1:0;}
  const prev=r.autoClear;r.autoClear=false;r.setRenderTarget(null);r.render(quad,cam);r.autoClear=prev;
 };
}
// Use a half-float target only if the context supports rendering it. Clamp
// supported multisample counts to actual colour + depth internal formats.
export function hdrOptions(renderer){
 const gl=renderer.getContext();
 if(pcPhase<2||!renderer.capabilities.isWebGL2||!gl.getExtension('EXT_color_buffer_float'))
  return {hdr:false,samples:0};
 const preferred=query.get('pcmsaa')==='4'?4:2;
 try{
  const rgba=Array.from(gl.getInternalformatParameter(gl.RENDERBUFFER,gl.RGBA16F,gl.SAMPLES)||[]);
  const depth=Array.from(gl.getInternalformatParameter(gl.RENDERBUFFER,gl.DEPTH_COMPONENT24,gl.SAMPLES)||[]);
  return {hdr:true,samples:rgba.filter(x=>x<=preferred&&depth.includes(x)).sort((a,b)=>b-a)[0]||0};
 }catch{return {hdr:false,samples:0};}
}
export const acesGLSL=`
vec3 pcACES(vec3 x){
 // Narkowicz ACES fit, limited exposure and crossfade preserve the original
 // night palette instead of flattening the reflective black floor.
 vec3 v=x*1.10;
 vec3 mapped=clamp((v*(2.51*v+.03))/(v*(2.43*v+.59)+.14),0.,1.);
 return mix(clamp(x,0.,1.),mapped,.68);
}`;
