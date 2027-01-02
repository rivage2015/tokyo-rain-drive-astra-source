import {exitLink} from './shibuya/ramp-link.js?v=78';
import {lampMist} from './lamp-mist.js?v=31'
import {cutCamera,rampLens} from './hibiya-cut.js'
import {shibaLens,shibaBed} from './shiba-underpass.js'
import {bodyMotion,poseBody} from './body-motion.js?v=sport65'
import {makeStationMirror} from './ginza-mirror.js';
import {underTower} from './tower-cover.js'
import {showaCover} from './showa-deck.js'
import {skyUniforms,skyLight,cloudShader} from './rain-sky.js'
import {driveLens} from './drive-lens.js?v=sport65';
import {junctionView} from './junction-view.js';
import {displayedSignal} from './turn-signals.js';
import {setSignals} from './signal-lamps.js';
import {evening,trafficLivery} from './evening.js?v=ped65'
import {frameGinza} from './ginza-tour.js';
import {tokyoInFrame} from './tokyo-frame.js';
import {transferScene} from './station-change.js';
import {sightCam} from './district.js?v=club2';
import * as T from './three.js';
import {pcPhase,installHeightFog,contacts,tyreSpray,windshield,hdrOptions,acesGLSL,beginStats,endStats} from './pc-quality.js';
import {ground} from './altitude.js';
import {makeWetCity} from './wet-city.js?v=31';
import {makeRoads} from './tokyo-roads.js?v=ginzapair95';
import {makeTokyoCity} from './tokyo-city.js?v=club2';
import {makeCab} from './cab.js';
import {makeDriver} from './driver.js';
import {makeCar,distantCar} from './cars.js';
import {carFinish,paintLight} from './finish.js';

const {min,max,abs,hypot,cos,sin,atan,atan2,exp,PI}=Math;
const clamp=(n,a,b)=>min(b,max(a,n));

function nightSky(scene){
  const dome=new T.Mesh(new T.SphereGeometry(383,32,20),new T.ShaderMaterial({
    uniforms:skyUniforms(),side:T.BackSide,depthWrite:false,
    vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`${cloudShader}
varying vec3 p;
    void main(){
      vec3 dir=normalize(p);
      float v=max(0.,dir.y),haze=1.-smoothstep(.0,.46,v);
      vec3 horizon=mix(vec3(.013,.028,.064),vec3(.045,.024,.055),.5+.5*dir.z);
      vec3 sky=mix(vec3(.0013,.0031,.011),horizon,haze*haze);
      float w=dir.x*5.+dir.z*3.;
      sky+=vec3(.006,.009,.016)*haze*(.5+.5*cos(4.*w+3.*sin(w*1.4)));
      gl_FragColor=vec4(rainCeiling(sky,dir),1.);
      #include <colorspace_fragment>
    }`
  }));
  dome.renderOrder=-10;
  const hemi=new T.HemisphereLight(0xe4edff,0x63678f,1.72);
  const sun=new T.DirectionalLight(0xc5e4ff,1.82);sun.position.set(21,39,8);
  const rim=new T.DirectionalLight(0xff73b3,1.4);rim.position.set(-16,9,-12);
  scene.add(hemi,sun,rim,dome);
  return {dome,hemi,sun,rim};
}

// Local floating coordinates preserve millimetre streak detail at the far
// edge of the city. Keep drops fixed in the world as the camera moves.
import {roof} from './yuraku-light.js';
import {litRain} from './rain-light.js'
import {makeDrops,foreground} from './rain-layers.js'
export function rainfall(scene){
  const g=new T.BufferGeometry(),n=1152;
  const p=new Float32Array(n*6),a=new T.BufferAttribute(p,3);
  for(let i=0;i<p.length;i+=6){
    p[i]=Math.random()*36-18;p[i+1]=Math.random()*16-2;p[i+2]=Math.random()*36-18;
  }
  g.setAttribute('position',a);a.setUsage(T.DynamicDrawUsage);
  const drops=makeDrops(n)
  const {lines:rain,lamps}=litRain(g,drops)
  scene.add(rain)
  const mist=lampMist(scene,lamps)
  const wrap=x=>x-36*Math.floor(x/36+.5);
  function update(dt,cam,s,level){
    rain.visible=!!s.rain&&!s.road?.tunnel&&!s.stationRoof;
    if(!rain.visible){update.count=mist(cam,false,level);return}
    const dx=cam.position.x-rain.position.x,dz=cam.position.z-rain.position.z;
    rain.position.set(cam.position.x,s.car.y,cam.position.z);
    lamps.finish(rain.position,dt);
    update.count=mist(cam,!s.visit,level)
    const showa=Math.abs(cam.position.x-6986)<105&&Math.abs(cam.position.z+3315)<212;
    const towerBay=Math.abs(cam.position.x-4280)<75&&Math.abs(cam.position.z-145)<75;
    const nearRail=Math.abs(cam.position.x-5774)<48&&Math.abs(cam.position.z+1500)<48;
    const count=[504,704,800,n][level];
    g.setDrawRange(0,count*2);
    const k=s.reduce?.42:1, velocity=.0065*(s.car.speed||0)*k;
    const vx=sin(s.car.a)*velocity,vz=-cos(s.car.a)*velocity;
    for(let j=0,i=0;j<count;j++,i+=6){
      const drop=drops[j]
      p[i]=wrap(p[i]-dx-.9*dt);p[i+2]=wrap(p[i+2]-dz)
      const x=p[i],z=p[i+2]
      const near=foreground(x*x+z*z)
      p[i+1]-=dt*k*drop.speed*(.94+.14*near)
      if(p[i+1]<-.55)p[i+1]+=14;
      const len=drop.length*(.90+.24*near)
      p[i+3]=x+len*drop.lean+vx;p[i+4]=p[i+1]+len*k;p[i+5]=z+vz;
      if(towerBay&&p[i+1]+s.car.y<25.58&&underTower(p[i]+cam.position.x,p[i+2]+cam.position.z)||showa&&p[i+1]+s.car.y<14.2&&showaCover(p[i]+cam.position.x,p[i+2]+cam.position.z)||nearRail&&p[i+1]+s.car.y<9.22&&roof(p[i]+cam.position.x,p[i+2]+cam.position.z)){
        p[i+3]=p[i];p[i+4]=p[i+1];p[i+5]=p[i+2]
      }
    }
    a.needsUpdate=true;
  }
  update.lamps=lamps;return update;
}

function trafficModels({color,kind}){
  const far=distantCar(color,kind),mid=carFinish(makeCar(color,kind,false));
  const near=carFinish(makeCar(color,kind,true));
  near.add(makeDriver(kind,false));
  return {color,kind,models:[far,mid,near],tier:-1};
}

// Each moving car owns its pose, lamps and wheels. Geometry is shared by cars.js.
export async function prepareTokyoAssets(){
  const fleet=[];
  for(const livery of trafficLivery){
    fleet.push(trafficModels(livery));
    await new Promise(resolve=>setTimeout(resolve,0));
  }
  return fleet;
}
function traffic(scene,fleet){
  const suspend=bodyMotion();
  let hero,stage,cab,towerStage;
  const shadow=contacts(scene),spray=tyreSpray(scene),visible=[];
  function pose(obj,c,dt,brake,hero=false){
    const steer=c.steer||0;
    obj.position.set(c.x,c.y+.016,c.z);
    if(hero)poseBody(obj,c,hero);else obj.rotation.set(atan(c.grade||0),-c.a,0,'YXZ');
    obj.userData.drive(c.speed||0,steer,brake,dt);
    if(hero)obj.userData.door(c.door||0);
  }
  return (s,dt,level,cam)=>{
    const c=s.car,tilt=suspend(s,dt);
    visible.length=0;
    if(s.towerRun&&s.changeTime!=null&&!s.visit&&s.towerScene){
      towerStage??=s.towerScene();if(!towerStage.parent)scene.add(towerStage);towerStage.visible=true;towerStage.userData.stage(s);if(hero)hero.visible=false;if(stage)stage.visible=false;
    }else if(s.visit){
      if(towerStage)towerStage.visible=false;
      if(!stage){stage=transferScene();scene.add(stage)}
      stage.visible=true;stage.userData.stage(s);
      if(hero)hero.visible=false;
    }else{
      if(stage)stage.visible=false;if(towerStage)towerStage.visible=false;
      const selected=s.fokus?.model??(cab??=makeCab());
      if(hero!==selected){hero?.removeFromParent();hero=selected;scene.add(hero)}
      if(hero===cab)hero.getObjectByName('左後席｜乗客').visible=!s.streetWalk;
      hero.visible=(!s.sight||!!s.streetWalk)&&s.view!==2&&s.view!==3;
      setSignals(hero,displayedSignal(c,s.clock));
      pose(hero,c,dt,s.brake,tilt);
      if(pcPhase&&hero.visible)visible.push({actor:c,object:hero});
    }
    const cars=s.traffic||[];
    for(let i=0;i<max(fleet.length,cars.length);i++){
      const a=cars[i];
      let record=fleet[i];
      const d=a?hypot(a.x-cam.position.x,a.z-cam.position.z):Infinity;
      if(!a||a.visible===false||d>[96,128,165,196][level]||hypot(a.x-c.x,a.z-c.z)<2.65){
        if(record?.obj)record.obj.visible=false;
        continue;
      }
      const tier=d<[0,11,18,23][level]+(record?.tier===2?2:0)?2:
        d<[28,39,54,65][level]+(record?.tier===1?4:0)?1:0;
      if(!record||record.color!==a.color||record.kind!==a.kind){
        record?.obj?.removeFromParent();
        record=fleet[i]=trafficModels(a);
      }
      if(record.tier!==tier){
        record.obj?.removeFromParent();record.tier=tier;
        const m=record.models[tier];
        scene.add(m);record.obj=m;
      }
      record.obj.visible=true;
      setSignals(record.obj,displayedSignal(a,s.clock));
      pose(record.obj,a,dt,a.brake);
      if(pcPhase)visible.push({actor:a,object:record.obj});
    }
    shadow?.(visible,cam,level);spray?.(visible,cam,s,level);
  };
}

// A spring arm tracks the actual city blocks rather than the road centre.
// Compress immediately on occlusion, extend smoothly after a tight turn.
function chase(cam,city){
  const lens=driveLens();
  let length,previous=-1,lastX=Infinity,lastZ=Infinity,grade=0,wasSport=false;
  function clearance(c,a,dist,height){
    const inside=city?.userData.inside;
    if(!inside)return dist;
    const dx=sin(a),dz=-cos(a),rise=(height-.65)/dist;
    const slope=grade*cos(a-c.a);
    for(let t=.98;t<=dist+.32;t+=.32){
      if(inside(c.x-dx*t,c.z-dz*t,c.y+.65+t*(rise-slope)))
        return max(0,t-.45);
    }
    return dist;
  }
  return function camera(s,dt){
    const c=s.car,view=s.view||0,inside=view===2,hood=view===3,wide=view===1;
    const reset=wasSport!==!!s.fokus||previous!==view||dt<=0||hypot(c.x-lastX,c.z-lastZ)>18;wasSport=!!s.fokus;
    lastX=c.x;lastZ=c.z;
    const motion=lens(s,dt);
    grade+=(motion.grade-grade)*(reset?1:1-exp(-dt*(inside||hood?14:9)));
    const portrait=cam.aspect<.88,v=min(motion.speed,64);
    const tight=motion.tight;
    let a=(s.camA??c.a)+(s.orbit||0);
    let fov=(inside?75:hood?70:wide?69:55)+min(8,v*.32)+(portrait?12:0)+(s.tourLens||0);
    let dist,height,pitch;
    let x=c.x,z=c.z;
    if(inside||hood){
      if(inside){const seat=s.fokus?-.33:.423;x+=cos(c.a)*seat;z+=sin(c.a)*seat}
      dist=s.fokus?(inside?.06:-.95):(inside?-.18:-1.14);
      height=s.fokus?(inside?.952:.81):(inside?1.25:1.06);pitch=inside?(s.fokus&&!portrait?.146:.028):.05;
    }else{
      let targetDist=(s.fokus?(wide?10.4:6.14):(wide?11.75:8.28))+min(v*.058,2.35)+(portrait?1.66:0);
      let targetH=(s.fokus?(wide?4.25:2.326):(wide?4.6:2.95))+min(v*.033,1.05)+(portrait?.83:0);
      targetH+=s.moatRise||0;
      if(s.reveal){
        targetDist+=((portrait?6.35:4.72)-targetDist)*s.reveal;
        targetH+=((portrait?1.83:1.53)-targetH)*s.reveal
      }
      const approach=shibaLens(c)||rampLens(c,s.road?.id);
      const limit=approach?5.35-2.23*approach:s.road?.tunnel?3.12:5.35;
      const range=targetDist*(1-(wide?.31:.17)*tight);
      const h=min(limit,targetH-.24*tight);
      let reach=clearance(c,a,range,h);
      if(reach<3.6&&!s.orbit){
        // Swing back onto the driver's line when the lagging camera would
        // pass through the inside wall at a corner.
        const delta=atan2(sin(c.a-a),cos(c.a-a));
        for(const k of [.5,1]){
          const next=a+delta*k,d=clearance(c,next,range,h);
          if(d>reach+.25){a=next;reach=d;break}
        }
      }
      if(reset)length=reach;
      else length=min(reach,length+(reach-length)*(1-exp(-4.8*dt)));
      dist=max(2.52,length);
      height=max(s.reveal?1.5:1.94,min(limit,h*(.38+.62*dist/range)));
      fov+=clamp((targetDist-dist)*3,0,19);
      const compression=clamp(1-dist/targetDist,0,1);
      pitch=(wide?.19:s.fokus?.128:.165)+(portrait?.037:0)+v*.0014;
      const focus=atan2(height-.65,dist)-.18*Math.tan(fov*PI/360);
      pitch+=max(0,focus-pitch)*min(1,compression*4);
      if(length<2.52){
        // No clean chase angle remains. Move in over the roof, keeping
        // the view on the street instead of looking into an opaque wall.
        dist=length;height=2.19+length*.17;
        pitch=.16+length*.058;
      }
    }
    previous=view;
    const slope=grade*cos(a-c.a);
    cam.position.set(x-sin(a)*dist,c.y+height-slope*dist,z+cos(a)*dist);
    if(!inside&&!hood&&!s.road?.tunnel&&!s.road?.bridge&&!cutCamera(cam.position)){
      const floor=shibaBed(cam.position.x,cam.position.z,ground(cam.position.x,cam.position.z));
      if(abs(floor-c.y)<5)cam.position.y=max(cam.position.y,floor+.84);
    }
    cam.rotation.set(-pitch-(s.pitch||0)+atan(slope)*.9,-a,s.reduce?0:(c.steer||0)*v*.00092,'YXZ');
    if(cam.fov!==fov){cam.fov=fov;cam.updateProjectionMatrix()}
    cam.updateMatrixWorld();
  };
}

function rearView(renderer,scene){
  let view,target,canvas,ctx,image,buf,last=-Infinity;
  const w=244,h=64,stride=w*4;
  return function mirror(s,level){
    if(s.view!==2)return null;
    const c=s.car,t=s.clock||0;
    if(!view){
      view=new T.PerspectiveCamera(31,w/h,.23,150);
      target=new T.WebGLRenderTarget(w,h);
      target.texture.colorSpace=T.SRGBColorSpace;
      canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
      ctx=canvas.getContext('2d');image=ctx.createImageData(w,h);
      buf=new Uint8Array(w*h*4);
    }
    if(t<last||t-last>(level>1?.135:.19)){
      view.position.set(c.x,c.y+1.31,c.z);
      view.rotation.set(-.068-atan(c.grade||0),-c.a+PI,0,'YXZ');
      renderer.setRenderTarget(target);
      renderer.render(scene,view);
      renderer.readRenderTargetPixels(target,0,0,w,h,buf);
      renderer.setRenderTarget(null);
      for(let i=0;i<h;i++)image.data.set(buf.subarray((h-1-i)*stride,(h-i)*stride),i*stride);
      ctx.putImageData(image,0,0);last=t;
    }
    return canvas;
  };
}

// One linear scene target, depth-aware local lighting, then a reduced-size
// separable glow. The DOM instruments never take part in the camera pass.
function lens(w,h,renderer){
  const options=hdrOptions(renderer);
  const full=new T.WebGLRenderTarget(w,h,{depthTexture:new T.DepthTexture(w,h,T.UnsignedIntType),type:options.hdr?T.HalfFloatType:T.UnsignedByteType,samples:options.samples});
  full.texture.colorSpace=options.hdr?T.LinearSRGBColorSpace:T.SRGBColorSpace;
  const down=(scale=5)=>new T.WebGLRenderTarget(Math.ceil(w/scale),Math.ceil(h/scale),{depthBuffer:false,type:options.hdr?T.HalfFloatType:T.UnsignedByteType});
  const extra=options.hdr?[down(10),down(10)]:null;
  const a=down(),b=down(),flat=new T.OrthographicCamera(-1,1,1,-1,0,1);
  const geo=new T.PlaneGeometry(2,2);
  const vert='varying vec2 v; void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}';
  const u={colorFrame:{value:full.texture},depthFrame:{value:full.depthTexture},glare:{value:a.texture},glare2:{value:extra?extra[0].texture:a.texture},hdrOn:{value:options.hdr?1:0},
    src:{value:a.texture},blurStep:{value:new T.Vector2()},sizeUV:{value:new T.Vector2(1/w,1/h)},
    unprojectRelative:{value:new T.Matrix4()},driver:{value:new T.Vector4()},beamDir:{value:new T.Vector4()},
    panelLight:{value:new T.Vector4()},railShade:{value:0},rainOn:{value:1}};
  function pass(fragmentShader){
    const mat=new T.ShaderMaterial({depthWrite:false,depthTest:false,uniforms:u,vertexShader:vert,fragmentShader:'varying vec2 v;\n'+fragmentShader});
    const quad=new T.Mesh(geo,mat);quad.frustumCulled=false;return quad;
  }
  const bright=pass(`
    uniform sampler2D colorFrame;
    uniform vec2 sizeUV;
    vec3 sparks(vec2 t){
      vec3 c=texture2D(colorFrame,t).rgb;
      float hi=max(max(c.r,c.g),c.b);
      return c*smoothstep(.48,.97,hi);
    }
    void main(){
      vec2 d=sizeUV*1.07;
      gl_FragColor=vec4(.25*(sparks(v+d)+sparks(v-d)+sparks(v+vec2(d.x,-d.y))+sparks(v+vec2(-d.x,d.y))),1.);
    }`);
  const blur=pass(`
    uniform sampler2D src;uniform vec2 blurStep;
    void main(){
      vec3 light=.227027*texture2D(src,v).rgb;
      light+=.316216*(texture2D(src,v+blurStep*1.384615).rgb+texture2D(src,v-blurStep*1.384615).rgb);
      light+=.070270*(texture2D(src,v+blurStep*3.230769).rgb+texture2D(src,v-blurStep*3.230769).rgb);
      gl_FragColor=vec4(light,1.);
    }`);
  const combine=pass(`
    uniform sampler2D colorFrame,depthFrame,glare,glare2;
    uniform float hdrOn;
    ${acesGLSL}
    uniform mat4 unprojectRelative;
    uniform vec4 driver,beamDir,panelLight;
    uniform float rainOn,railShade;
    uniform vec2 sizeUV;
    float brightness(vec3 c){return dot(c,vec3(.299,.587,.114));}
    void main(){
      vec2 d=.58*sizeUV;
      vec3 c=texture2D(colorFrame,v).rgb;
      vec3 ne=texture2D(colorFrame,v+d).rgb;
      vec3 sw=texture2D(colorFrame,v-d).rgb;
      vec3 se=texture2D(colorFrame,v+vec2(d.x,-d.y)).rgb;
      vec3 nw=texture2D(colorFrame,v+vec2(-d.x,d.y)).rgb;
      vec2 edge=vec2(brightness(ne-sw),brightness(nw-se));
      c=mix(c,.25*(ne+sw+se+nw),.41*smoothstep(.058,.51,length(edge)));
      float dep=texture2D(depthFrame,v).x;
      if(dep<.99998&&driver.w>.5){
        vec4 wp=unprojectRelative*vec4(2.*v-1.,2.*dep-1.,1.);
        vec3 rel=wp.xyz/wp.w-driver.xyz;
        vec2 side=vec2(-beamDir.y,beamDir.x);
        float z=dot(rel.xz,beamDir.xy);
        float x=dot(rel.xz,side);
        float y=rel.y-z*beamDir.z-x*beamDir.w;
        // The same light distribution as the ground shader, extended up
        // the lower storeys, guardrails and the back of nearby vehicles.
        float range=max(.0,z-1.7);
        float width=.56+range*.225;
        float t=(abs(x)-.615)/width;
        float cut=1.-smoothstep(.82,1.18+.05*range,y);
        float lit=smoothstep(.065,.41,y)*cut*smoothstep(.0,1.2,range)
           *(1.-smoothstep(3.,21.,range))*(1.-smoothstep(.24,1.24,abs(t)));
        c+=lit*(vec3(.028,.041,.052)+c*vec3(.45,.56,.71));
        // A short, soft shadow stretches away from the nearest real lamp.
        if(abs(y)<.26&&abs(z)<5.&&abs(x)<4.){
          vec2 lampOffset=(driver.xz-panelLight.xz)*.13;
          float a=clamp(dot(rel.xz,lampOffset)/(.02+dot(lampOffset,lampOffset)),0.,1.);
          vec2 pt=rel.xz-a*lampOffset;
          vec2 q=abs(vec2(dot(pt,side),dot(pt,beamDir.xy)))-vec2(.64,1.51);
          float shadow=1.-smoothstep(.01,.37+.3*a,length(max(q,0.)));
          c*=1.-.46*panelLight.w*shadow*(1.-smoothstep(.07,.26,abs(y)));
        }
      }
      vec3 fogLight=texture2D(glare,v).rgb;
      if(hdrOn>.5)fogLight=.78*fogLight+.22*texture2D(glare2,v).rgb;
      // Preserve the blue floor of the shadows. Let warm lamps scatter
      // above that floor without pushing already bright signs to white.
      float dark=1.-smoothstep(.015,.24,max(c.r,max(c.g,c.b)));
      c*=vec3(1.)-rainOn*dark*vec3(.105,.080,.049);
      c+=(.24+.21*rainOn)*fogLight*(1.-.64*c);
      float vignette=dot(v-.5,v-.5);
      c*=vec3(1.035,1.025,1.)*(1.-.32*vignette);
      c=mix(vec3(brightness(c)),c,1.045);
      // Protect bright lamps and the centre of the exit from the passing shadow.
      float shade=railShade*(.58+.42*smoothstep(.015,.19,vignette));
      c*=1.-shade*vec3(.55,.49,.40)*(1.-smoothstep(.06,.55,brightness(c)));
      c=max(vec3(0.),c);
      if(hdrOn>.5)c=pcACES(c);
      gl_FragColor=vec4(c,1.);
      #include <colorspace_fragment>
    }`);
  return {
    get samples(){return options.samples}, get hdr(){return options.hdr},
    resize(x,y){
      if(x===w&&y===h)return;
      w=x;h=y;full.setSize(w,h);
      a.setSize(Math.ceil(w/5),Math.ceil(h/5));b.setSize(a.width,a.height);
      if(extra)for(const target of extra)target.setSize(Math.ceil(w/10),Math.ceil(h/10));
      u.sizeUV.value.set(1/w,1/h);
    },
    draw(r,scene,cam,s){
      const c=s.car;
      const dx=Math.sin(c.a),dz=-Math.cos(c.a);
      u.driver.value.set(c.x-cam.position.x,c.y-cam.position.y,c.z-cam.position.z,s.sight?0:1);
      u.beamDir.value.set(dx,dz,c.grade||0,0);
      u.rainOn.value=s.rain?1:0;u.railShade.value=s.railShade||0;
      // Camera-relative unprojection avoids cancellation tens of km away.
      u.unprojectRelative.value.makeRotationFromQuaternion(cam.quaternion).multiply(cam.projectionMatrixInverse);
      u.panelLight.value.copy(paintLight.panelLight.value);
      u.panelLight.value.x-=cam.position.x;u.panelLight.value.z-=cam.position.z;
      r.setRenderTarget(full);r.render(scene,cam);
      r.setRenderTarget(a);r.render(bright,flat);
      u.src.value=a.texture;u.blurStep.value.set(1.344/a.width,0);
      r.setRenderTarget(b);r.render(blur,flat);
      u.src.value=b.texture;u.blurStep.value.set(0,.976/b.height);
      r.setRenderTarget(a);r.render(blur,flat);
      if(extra){
        u.src.value=a.texture;u.blurStep.value.set(0,0);
        r.setRenderTarget(extra[0]);r.render(blur,flat);
        u.src.value=extra[0].texture;u.blurStep.value.set(1.25/extra[0].width,0);
        r.setRenderTarget(extra[1]);r.render(blur,flat);
        u.src.value=extra[1].texture;u.blurStep.value.set(0,1.25/extra[1].height);
        r.setRenderTarget(extra[0]);r.render(blur,flat);
      }
      r.setRenderTarget(null);r.render(combine,flat);
    },
    dispose(){
      full.dispose();a.dispose();b.dispose();extra?.forEach(target=>target.dispose());geo.dispose();
      for(const p of [bright,blur,combine])p.material.dispose()
    }
  }
}

// A single low-resolution cubemap side is refreshed per frame in the
// highest quality chase views. Only nearby opaque scenery is reflected.
function reflections(city){
  const scene=new T.Scene();
  scene.background=new T.Color(0x1a2543);scene.fog=new T.Fog(0x353251,27,88);
  const target=new T.WebGLCubeRenderTarget(96,{minFilter:T.LinearFilter,generateMipmaps:false});
  const cube=new T.CubeCamera(.23,90,target);
  cube.coordinateSystem=T.WebGLCoordinateSystem;cube.updateCoordinateSystem();
  const center=new T.Vector3(),last=new T.Vector3(0,-1e5,0);
  const proxies=new WeakMap(),order=[0,1,4,5,2,3];
  let index=0,frames=0,deferred=false,age=0;
  function copy(m){
    if(!m.isMesh||m.isInstancedMesh||m.material.transparent)return;
    const b=m.geometry.boundingSphere;
    if(b&&center.copy(b.center).applyMatrix4(m.matrixWorld).distanceToSquared(last)>(b.radius+58)**2)return;
    let proxy=proxies.get(m);
    if(!proxy){
      proxy=new T.Mesh(m.geometry,m.material);
      proxy.matrixAutoUpdate=false;proxies.set(m,proxy);
    }
    proxy.geometry=m.geometry;proxy.material=m.material;
    proxy.matrix.copy(m.matrixWorld);proxy.matrixWorldNeedsUpdate=true;
    scene.add(proxy);
  }
  return {
    draw(renderer,c,dt,busy,updated,scale){
      age+=dt;
      center.set(c.x,c.y+1.08,c.z);
      const dist=center.distanceToSquared(last);
      if(dist>35*35){index=frames=0;paintLight.probeMix.value=0}
      // Keep the original six faces and resolution. After warm-up, let
      // a busy frame go first, bounded to one deferral and slow motion.
      // Prioritise the road image over a cube face. Bound delay on slow devices.
      if(frames>=6&&dist<16&&age<(scale<.64?.064:scale<.94?.032:.016))return;
      if(frames>=6&&!deferred&&busy&&age<.065&&dist<9){
        deferred=true;return;
      }
      deferred=false;
      if(frames<6||index||dist>1.44){
        if(!index){
          last.copy(center);
          cube.position.copy(last);cube.updateMatrixWorld(true);
        }
        // Chunk geometry may be recycled during the six-frame cycle.
        scene.clear();if(!updated)city.updateMatrixWorld();city.traverseVisible(copy);
        age=0;
        const face=order[index];
        renderer.setRenderTarget(target,face);
        renderer.render(scene,cube.children[face]);
        renderer.setRenderTarget(null);
        index=(index+1)%6;
        if(++frames>=6){
          paintLight.nearbyMap.value=target.texture;
          if(!index)paintLight.probePoint.value.copy(last);
        }
      }
      if(frames>=6)paintLight.probeMix.value=min(.78,paintLight.probeMix.value+dt*3);
    },
    dispose(){
      paintLight.nearbyMap.value=null;paintLight.probeMix.value=0;
      target.dispose();scene.clear();
    }
  };
}

export function makeTokyoWebGL(canvas,net,context,fleet=trafficLivery.map(trafficModels)){
  installHeightFog(T);
  const renderer=new T.WebGLRenderer({canvas,context,precision:'highp',alpha:false,stencil:false});
  const glass=windshield();
  const scene=new T.Scene(),cam=new T.PerspectiveCamera(60,1,.12,960);
  scene.background=new T.Color(0x0a1226);
  const expressLink=exitLink(true);expressLink.visible=false;scene.add(expressLink);
  scene.fog=new T.FogExp2(0x262d48,.005);
  const {dome,hemi,sun,rim}=nightSky(scene);
  const stationMirror=makeStationMirror(),wet=makeWetCity(),updateJunctions=junctionView(scene,net);
  const roads=makeRoads(scene,net,wet.uniforms,renderer.capabilities.isWebGL2),blocks=makeTokyoCity(scene,net);
  const city=scene.getObjectByName('TokyoCity');
  const eveningCity=evening(net,scene),vehicles=traffic(scene,fleet),camera=chase(cam,city),mirror=rearView(renderer,scene);
  const rain=rainfall(scene),warm=new T.Color(0xffcd89),lampTint=new T.Color();
  let w=1,h=1,scale=1,configured=-1,fx,probe,tunnel=0;
  paintLight.probeMix.value=0;
  function configure(level){
    configured=level;
    const dpr=max(globalThis.devicePixelRatio||1,[1,1,1.2,1.55][level]);
    const budget=[1100000,2180000,1450000,3720000][level];
    const ratio=min([1.4,2.1,1.65,3][level],dpr,Math.sqrt(budget/(w*h)))*scale;
    renderer.setDrawingBufferSize(w,h,ratio);
    cam.aspect=w/h;cam.updateProjectionMatrix();
    if(level===3&&renderer.capabilities.isWebGL2){
      fx??=lens(canvas.width,canvas.height,renderer);
      fx.resize(canvas.width,canvas.height);
      if(city)probe??=reflections(city);
    }else{
      fx?.dispose();probe?.dispose();fx=probe=null;
    }
  }
  function resize(width,height,multiplier=1){
    w=max(1,width);h=max(1,height);scale=clamp(multiplier,.33,1.65);
    configured=-1;
  }
  function render(dt,s){
    beginStats(renderer);
    expressLink.visible=!!s.expressLanding&&Math.hypot(s.car.x-4220.9,s.car.z-524.55)<180;
    const level=clamp(s.qualityLevel??1,0,3)|0;
    if(level!==configured)configure(level);
    const paving=roads(s,dt),building=blocks(s,dt,paving||s.mapDue||wet.due(s,dt,level,scale));updateJunctions(s);
    if(s.sight)sightCam(cam,s);else if(s.towerRun&&s.changeTime!=null&&!s.visit&&s.towerCamera){s.towerCamera(cam,s);cam.updateMatrixWorld()}else camera(s,dt);
    if(!s.sight&&s.ginzaFocus)frameGinza(cam,s.ginzaFocus);
    dome.position.copy(cam.position);skyLight(dome.material.uniforms,cam,s);
    s.towerVisible=tokyoInFrame(cam,s);
    eveningCity.tick(s,dt);vehicles(s,dt,level,cam);
    const c=s.car;
    rain.lamps.begin(cam);
    const lamp=city?.userData.lamp?.(c.x,c.z,s.rain?rain.lamps.offer:null),light=paintLight.panelLight.value;
    tunnel+=((s.road?.tunnel?1:0)-tunnel)*(1-exp(-dt*7));
    hemi.intensity=1.72-.48*tunnel;
    sun.color.setHex(0xc5e4ff).lerp(warm,tunnel*.8);
    rim.color.setHex(0xff73b3);
    if(lamp){
      const d=(c.x-lamp.x)**2+(c.z-lamp.z)**2;
      light.set(lamp.x,lamp.y,lamp.z,max(0,1-d/324));
      rim.color.lerp(lampTint.setHex(lamp.color??0xc5e4ff),light.w*.42);
    }else light.w=0;
    rim.intensity=1.17+light.w*.4;
    paintLight.layerDetail.value=level;
    paintLight.beads.value=s.rain?1:0;
    rain(dt,cam,s,level);
    wet.uniforms.wetMix.value=0; // front reflections do not belong in the rear-view camera
    const rear=mirror(s,level);
    stationMirror(renderer,city,cam,dt,level);
    const reflected=wet.draw(renderer,city,cam,s,dt,level,scale);
    if(probe&&!s.sight&&s.view<2)probe.draw(renderer,c,dt,paving||building||reflected||s.mapDue,reflected,scale);
    else paintLight.probeMix.value=0;
    // Lower presets skip the lens pass. Only composite during the crossing.
    const dim=!fx&&s.railShade>0?'brightness('+(1-.205*s.railShade).toFixed(3)+')':'';
    if(canvas.style.filter!==dim)canvas.style.filter=dim;
    if(fx)fx.draw(renderer,scene,cam,s);
    else renderer.render(scene,cam);
    glass?.(renderer,s,level);endStats(renderer,{level,hdr:!!fx?.hdr,samples:fx?.samples||0,phase:pcPhase});
    return rear;
  }
  return {get mistCount(){return rain.count},get wetSize(){return wet.size},resize,render,inside:city?.userData.inside,cam};
}
