import * as T from './three.js';

// A small camera beneath the local street plane sees only the façades,
// signals and lamps. No road, route, rain sprites, player, or HUD.
// Keep the streaming hint in step with the mirror. The main view is
// always full rate. Only recapture the reprojected image on demand.
// Keep the main camera at full rate. Reuse the reprojected street image between captures.
const interval=(level,scale)=>level===3?(scale<.64?.15:scale<.82?.115:scale<.94?.09:.07):scale<.76?.19:.14;
export function makeWetCity(){
  const wetScene={value:null},wetVP={value:new T.Matrix4()},wetMix={value:0};
  const reflected=new T.Scene(),eye=new T.PerspectiveCamera();
  reflected.name='東京 • 路面に映る街';
  reflected.background=new T.Color(0x060d1d);
  reflected.fog=new T.FogExp2(0x101933,.008);
  const center=new T.Vector3(),normal=new T.Vector3(),axis=new T.Vector3();
  const origin=new T.Vector3(),last=new T.Vector3(),face=new T.Vector3();
  const clip=new T.Plane(),plane=new T.Vector4(),corner=new T.Vector4();
  const lastRot=new T.Quaternion(),cache=new WeakMap();
  let target=null,elapsed=0,lastLevel=-1,reach=115,ready=false,grade=0;

  function collect(m){
    if(!m.isPoints&&(!m.isMesh||m.material.transparent||m.isInstancedMesh))return;
    const b=m.geometry.boundingSphere;
    if(!m.isPoints&&b&&center.copy(b.center).applyMatrix4(m.matrixWorld).distanceToSquared(last)>(b.radius+reach)**2)return;
    let copy=cache.get(m);
    if(!copy){
      copy=m.isPoints?new T.Points(m.geometry,m.material):new T.Mesh(m.geometry,m.material);
      copy.matrixAutoUpdate=false;copy.frustumCulled=m.frustumCulled;
      cache.set(m,copy);
    }
    copy.geometry=m.geometry;copy.material=m.material;
    copy.matrix.copy(m.matrixWorld);copy.matrixWorldNeedsUpdate=true;
    reflected.add(copy);
  }

  function draw(renderer,city,cam,s,dt,level,scale=1){
    if(!city||!s.rain||s.road?.tunnel||level<2){
      if(level<2&&target){target.dispose();target=null;wetScene.value=null}
      ready=false;return;
    }
    const c=s.car,high=level===3,limited=scale<.76;
    const long=high?(scale<.64?192:scale<.76?216:scale<.94?320:416):limited?192:256,aspect=cam.aspect;
    const w=Math.round(long*Math.min(1,aspect)),h=Math.round(long/Math.max(1,aspect));
    if(!target){
      target=new T.WebGLRenderTarget(w,h,{generateMipmaps:false,minFilter:T.LinearFilter});
      target.texture.name='wetScene';wetScene.value=target.texture;
    }
    const changed=lastLevel!==level||target.width!==w||target.height!==h;
    if(changed)target.setSize(w,h);
    elapsed+=Math.max(0,dt);
    const delta=cam.position.distanceToSquared(last),angle=1-Math.abs(lastRot.dot(cam.quaternion));
    // Reproject through the last *captured* matrix, including on skipped
    // frames. Refresh on a turn, after a camera cut or while driving.
    if(ready&&!changed&&delta<1.6*1.6&&angle<.0004){
      if(elapsed<interval(level,scale)||(delta<.0025&&angle<.000001&&elapsed<.45)){
        wetMix.value=1;return;
      }
    }
    const reset=!ready||delta>64;
    const slope=Math.max(-.18,Math.min(.18,c.grade||0));
    grade+=(slope-grade)*(reset?1:1-Math.exp(-elapsed*13));
    normal.set(-Math.sin(c.a)*grade,1,Math.cos(c.a)*grade).normalize();
    origin.set(c.x,c.y,c.z);
    eye.position.copy(cam.position).sub(origin).reflect(normal).add(origin);
    axis.setFromMatrixColumn(cam.matrixWorld,1).reflect(normal).negate();
    eye.up.copy(axis);
    cam.getWorldDirection(face).reflect(normal);
    eye.lookAt(face.add(eye.position));
    eye.aspect=aspect;eye.near=.12;eye.far=high?197:125;
    // A little overscan lets a distorted reflection cross the screen edge.
    eye.fov=cam.fov;eye.zoom=.88;
    eye.updateProjectionMatrix();eye.updateMatrixWorld();
    // Clip geometry below the road, e.g. the foot of a building on a slope.
    clip.setFromNormalAndCoplanarPoint(normal,origin).applyMatrix4(eye.matrixWorldInverse);
    plane.set(clip.normal.x,clip.normal.y,clip.normal.z,clip.constant+.035);
    corner.set(Math.sign(plane.x),Math.sign(plane.y),1,1).applyMatrix4(eye.projectionMatrixInverse);
    const denom=plane.dot(corner);
    if(denom<.035||clip.constant>=-.08){ready=false;return}
    plane.multiplyScalar(2/denom);
    const p=eye.projectionMatrix.elements;
    p[2]=plane.x;p[6]=plane.y;p[10]=plane.z+1;p[14]=plane.w;
    eye.projectionMatrixInverse.copy(eye.projectionMatrix).invert();
    last.copy(cam.position);lastRot.copy(cam.quaternion);
    reach=high?(limited?78:scale<.94?108:132):(limited?70:86);
    city.updateMatrixWorld();city.traverseVisible(collect);
    const old=renderer.getRenderTarget();
    try{
      renderer.setRenderTarget(target);renderer.render(reflected,eye);
    }finally{renderer.setRenderTarget(old);reflected.clear()}
    wetVP.value.multiplyMatrices(eye.projectionMatrix,eye.matrixWorldInverse);
    wetMix.value=1;elapsed=0;lastLevel=level;ready=true;return true;
  }
  // Scheduling hint only. Camera cuts and the actual reflection cadence
  // continue to be decided in draw() after the camera has moved.
  function due(s,dt,level,scale){
    return level>=2&&s.rain&&!s.road?.tunnel&&(!ready||elapsed+dt>=interval(level,scale))
  }
  return {get size(){return wetMix.value&&target?Math.max(target.width,target.height):0},uniforms:{wetScene,wetVP,wetMix},draw,due};
}
