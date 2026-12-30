import * as T from './three.js';
import {ground} from './altitude.js';
import {wells} from './ginza-openings.js';
import {lightProbe} from './finish.js';

const well=wells.find(o=>o.id===234945946);
const {u,v,x,z,h}=well;
export const paneOffset=.842;
const normal=new T.Vector3(-v,0,u);
const center=new T.Vector3(x,ground(x,z)+1.91,z).addScaledVector(normal,paneOffset);
const streets={value:null},strength={value:0};

export function stationGlass(mat,rain){
 mat.userData.depthGlass=true;
 mat.customProgramCacheKey=()=>'ginza-station-glass249';
 mat.onBeforeCompile=s=>{
  Object.assign(s.uniforms,{ginzaStreetMap:streets,ginzaWeight:strength,ginzaRain:rain,
   ginzaSky:{value:lightProbe},ginzaCenter:{value:center},ginzaNormal:{value:normal}});
  const vary='varying vec3 paneWorld, paneNormal;\n';
  s.vertexShader=vary+s.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    paneWorld=(modelMatrix*vec4(position,1.)).xyz;
    paneNormal=mat3(modelMatrix)*normal;
  `);
  s.fragmentShader=vary+`
    uniform vec3 ginzaCenter,ginzaNormal;
    uniform float ginzaWeight,ginzaRain;
    uniform sampler2D ginzaStreetMap,ginzaSky;
  `+s.fragmentShader.replace('#include <map_fragment>',`
   {
    vec3 nG=normalize(paneNormal),viewG=normalize(cameraPosition-paneWorld);
    vec3 rayG=reflect(-viewG,nG);
    vec3 deltaG=paneWorld-ginzaCenter;
    float rimG=1.-abs(dot(nG,viewG));
    vec4 layerG=texture2D(map,vMapUv);
    float beadG=ginzaRain*smoothstep(.36,.92,layerG.a);
    vec2 envG=vec2(.5+atan(rayG.x,rayG.z)*.159155,clamp(.5+.48*rayG.y,.025,.975));
    vec3 reflectedG=texture2D(ginzaSky,envG).rgb;
    if(ginzaWeight>0. && abs(dot(deltaG,ginzaNormal))<.02 && abs(dot(nG,ginzaNormal))>.99){
      vec2 mirrorG=.5+vec2(dot(deltaG.xz,vec2(-ginzaNormal.z,ginzaNormal.x))/${(2*h+.2).toFixed(6)},deltaG.y/2.2);
      mirrorG+=beadG*.0035*vec2(1.,-1.);
      reflectedG=mix(reflectedG,texture2D(ginzaStreetMap,mirrorG).rgb,ginzaWeight);
    }
    float fresG=.18+.65*pow(rimG,3.);
    diffuseColor.rgb=vec3(.014,.033,.039)+reflectedG*vec3(.85,1.,1.06)*(.78+fresG*.48)+beadG*.17;
    diffuseColor.a=clamp(.14+fresG+.13*beadG,.2,.87);
   }
  `);
 };
}

// The virtual eye is behind the glass. Its asymmetric frustum exactly spans
// the window, so the camera can slide along it without sliding the texture.
export function makeStationMirror(){
 const eye=new T.PerspectiveCamera(),stage=new T.Scene(),last=new T.Vector3();
 const right=new T.Vector3(-u,0,-v),delta=new T.Vector3(),look=new T.Vector3();
 const cache=new WeakMap(),frustum=new T.Frustum(),vp=new T.Matrix4();
 const bounds=new T.Sphere(center,h+.25);
 stage.background=new T.Color(0x121c33);stage.fog=new T.FogExp2(0x26304b,.013);
 let target=null,elapsed=0,ready=false;
 function collect(o){
  if(!o.isMesh||o.isInstancedMesh||o.material.transparent||!frustum.intersectsObject(o))return;
  let copy=cache.get(o);
  if(!copy){copy=new T.Mesh(o.geometry,o.material);copy.matrixAutoUpdate=false;cache.set(o,copy)}
  copy.material=o.material;copy.geometry=o.geometry;
  copy.matrix.copy(o.matrixWorld);copy.matrixWorldNeedsUpdate=true;stage.add(copy)
 }
 return (renderer,city,cam,dt,level)=>{
  strength.value=0;
  delta.subVectors(cam.position,center);
  const dist=delta.length(),d=delta.dot(normal);
  if(!city||dist>43||level<1||d<.18){ready=false;return}
  cam.updateMatrixWorld();
  frustum.setFromProjectionMatrix(vp.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));
  if(!frustum.intersectsSphere(bounds)){ready=false;return}
  elapsed+=dt;
  strength.value=Math.min(1,(43-dist)/12,d*2);
  if(ready&&elapsed<(level>1?.045:.09)&&last.distanceToSquared(cam.position)<.36)return;
  if(!target)target=new T.WebGLRenderTarget(384,112,{generateMipmaps:false,minFilter:T.LinearFilter});
  eye.position.copy(cam.position).addScaledVector(normal,-2*d);
  eye.lookAt(look.copy(eye.position).add(normal));eye.updateMatrixWorld();
  const a=-delta.dot(right),b=-delta.y,k=(d+.075)/d;
  eye.near=d+.075;eye.far=d+95;
  eye.projectionMatrix.makePerspective((a-h-.1)*k,(a+h+.1)*k,(b+1.1)*k,(b-1.1)*k,eye.near,eye.far);
  eye.projectionMatrixInverse.copy(eye.projectionMatrix).invert();
  frustum.setFromProjectionMatrix(vp.multiplyMatrices(eye.projectionMatrix,eye.matrixWorldInverse));
  city.updateMatrixWorld();city.traverseVisible(collect);
  const old=renderer.getRenderTarget();
  try{renderer.setRenderTarget(target);renderer.render(stage,eye)}
  finally{renderer.setRenderTarget(old);stage.clear()}
  streets.value=target.texture;last.copy(cam.position);elapsed=0;ready=true;
 };
}
