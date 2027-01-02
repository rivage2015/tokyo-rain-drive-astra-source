import {makeTamagawaGuardrail} from './tamagawa-guardrail.js';
import {entryLink,exitLink} from './ramp-link.js?v=78';
import {ghostOpacity,fadeGhostMaterials,restoreGhostMaterials} from './traffic-ghost.js?v=73';
import {skyUniforms,skyLight,cloudShader} from './rain-sky.js'
import {hachiView} from './hachi-view.js?v=156';
import {driveLens} from './drive-lens.js?v=135';
import {displayedSignal} from './turn-signals.js';
import {setSignals} from './signal-lamps.js';
import {setSignals as fokusSignals} from '../signal-lamps.js';
import {towerInFrame} from './tower-hud.js';
import {towerView} from './c1-tower.js?v=ramp78';
import {prepareMotorway} from './c1-soft.js?v=c1-build107';
import {prepareExpressCity,startSkyline} from './c1-city.js?v=c1-build107';
import {makeDeck} from './c1-deck.js?v=c1test1';
import {makeSigns} from './c1-signs.js?v=ramp78';
import {at,shibaTour} from './c1-path.js?v=ramp78';
import {budokanSite} from './c1-budokan.js?v=ramp78';
import {makeLandmarks,landmarkLots} from './landmarks.js?roads=157';
import {nearDeck,underDeck} from './viaduct-cover.js';
import {makeViaduct} from './viaduct.js';
import {makeGuidance} from './guidance.js?v=67';
import {makeSakura} from "./sakura.js?roads=54";
import {software} from "./soft.js?v=ramp78";
import * as T from './three.js';
import {pcPhase,installHeightFog,contacts,tyreSpray,beginStats,endStats} from '../pc-quality.js';
import {makeStreets} from './streets.js?v=gridlock98';
import {makeCity} from './city.js?garden=59';
import {makeCrowd,makePlayer} from './people.js?v=ped65';
import {makeCar,distantCar,prepareCars} from './cars.js';
import {night} from './night.js';
import {carFinish} from './finish.js';
import {makeCab} from './cab.js?v=120';
import {eliseLook,makeElise} from './elise-choice.js?v=liora84';
import {makeDriver} from './driver.js';
const sin=Math.sin,cos=Math.cos;
import {road} from './terrain.js';
import {make109} from './landmark.js';
import {ground,isBuilding} from './geo.js';
function incline(x,z,dx,dz,span=2.2){
 return Math.atan((ground(x+dx*span,z+dz*span)-ground(x-dx*span,z-dz*span))/(span*2))
}
import {litRain,westLamps} from './rain-light.js'
export function rainSystem(scene){
  const g=new T.BufferGeometry();let n=1000,b=new Float32Array(n*6),a=new T.BufferAttribute(b,3);
  for(let i=0;i<n*6;i+=6){b[i]=Math.random()*45-22.5;b[i+1]=Math.random()*17-2;b[i+2]=Math.random()*45-22.5;}
  g.setAttribute('position',a);a.setUsage(T.DynamicDrawUsage);
  const {lines:rain,lamps}=litRain(g),collect=westLamps(scene)
  const opacity=[.16,.17,.18,.185]
  scene.add(rain)
  return (dt,cam,s)=>{rain.visible=s.rain;if(!s.rain)return;
    const level=s.qualityLevel??1;
    rain.material.uniforms.rainOpacity.value=opacity[level];
    lamps.begin(cam);collect(lamps,s.highway);
    g.setDrawRange(0,[940,1480,1840,2000][level]);
    let x=cam.position.x,z=cam.position.z;rain.position.set(x,s.highway?s.car.y:ground(x,z),z);
    lamps.finish(rain.position,dt);
    const check=!s.highway&&nearDeck(x,z);
    for(let i=0;i<b.length;i+=6){
      b[i+1]-=dt*(s.reduce?4:11+i%8);if(b[i+1]<-.5)b[i+1]+=16;
      // Keep simulating hidden drops. A zero-length segment prevents a
      // streak from crossing the soffit or reappearing below the deck.
      if(check&&underDeck(x+b[i],z+b[i+2],rain.position.y+b[i+1])){
        b[i+3]=b[i];b[i+4]=b[i+1];b[i+5]=b[i+2];continue;
      }
      const trail=(.14+.019*(i%13))*(s.reduce?.45:1);
      b[i+3]=b[i]+trail*.138;b[i+4]=b[i+1]+trail;b[i+5]=b[i+2]+.01;
    }a.needsUpdate=true;
  }
}
// The hall is north of the outer carriageway. Open a side view only in
// the gap between the Chiyoda and Kitanomaru tunnels, before the next portal.
function hallView(s,aspect){
  const {d,tunnel}=s.highway;
  if(!shibaTour||!s.autoDrive||!s.taxi||tunnel||d<=7945||d>=8228||
      s.view>1||s.reduce||s.orbitLeft>0||Math.abs(s.orbit)>.01||Math.abs(s.pitch)>.09)return null;
  const t=Math.min(1,(d-7945)/91,(8228-d)/103),weight=t*t*(3-2*t);
  const dx=budokanSite.x-s.car.x,dz=s.car.z-budokanSite.z;
  const a=Math.atan2(dx,dz)-s.camA;
  const portrait=aspect<.88,v=Math.abs(s.car.speed);
  const f=(s.view===1?69:55)+Math.min(8,v*.32)+(portrait?12:0);
  const base=(s.view===1?.19:.165)+(portrait?.037:0)+v*.0014+s.pitch;
  return {yaw:Math.atan2(Math.sin(a),Math.cos(a))*weight,lift:(base+.05)*weight,
    fov:((portrait?37:28)-f)*weight,rise:2.4*weight};
}
// Advance a single set of buffers in small slices during the approach.
// A jump straight onto C1 still uses the original on-demand entry window.
export function* prepareExpressChunks(root,entry=true,renderer=null,job=null){
  const deck=makeDeck(root);
  yield;
  const city=yield* prepareExpressCity(root,job);
  const signs=makeSigns(root);
  yield;
  if(entry){
    yield* deck.prepareEntry();
    yield* city.prepareEntry();
    yield* signs.prepareEntry();
    // Upload the shared city atlas and the two gate textures separately.
    // The landmark materials remain lazy until the corresponding district.
    if(renderer?.initTexture){
      const maps=new Set();
      root.traverse(o=>{
        const map=o.material?.map;
        if(map&&(o.name.startsWith('C1 skyline ')||o.name==='首都高 案内標識'))maps.add(map);
      });
      for(const map of maps){renderer.initTexture(map);yield}
    }
  }
  return [deck,city,signs];
}

export function world(canvas,s){
  installHeightFog(T);
  const lens=driveLens();
  const attrs={alpha:false,antialias:true,powerPreference:'high-performance',stencil:false};
  const context=canvas.getContext('webgl2',attrs)||canvas.getContext('webgl',attrs);
  const renderer=context?new T.WebGLRenderer({canvas,context,...attrs}):null;
  const scene=new T.Scene(),cam=new T.PerspectiveCamera(60,1,.075,260);
  scene.background=new T.Color(0x0a1226);scene.fog=new T.FogExp2(0x262d48,.0093);
  let amb=new T.HemisphereLight(0xe4edff,0x63678f,1.72);scene.add(amb);
  let sun=new T.DirectionalLight(0xc5e4ff,1.82);sun.position.set(21,39,8);scene.add(sun);
  let rim=new T.DirectionalLight(0xff73b3,1.4);rim.position.set(-16,9,-12);scene.add(rim);
  const sky=new T.Mesh(new T.SphereGeometry(218,28,20),new T.ShaderMaterial({uniforms:{...skyUniforms(),midnight:{value:0}},side:T.BackSide,depthWrite:false,vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`${cloudShader}
uniform float midnight;varying vec3 p;void main(){vec3 dir=normalize(p);
  float v=max(0.,dir.y);
  float haze=1.-smoothstep(.0,.46,v);
  vec3 horizon=mix(vec3(.013,.028,.064),vec3(.045,.024,.055),.5+.5*dir.z);
  vec3 sky=mix(vec3(.0013,.0031,.011),horizon,haze*haze);
  float w=dir.x*5.+dir.z*3.;
  sky+=vec3(.006,.009,.016)*haze*(.5+.5*cos(4.*w+3.*sin(w*1.4)));
  sky=rainCeiling(sky,dir);
  gl_FragColor=vec4(mix(sky,sky*vec3(.22,.36,.60),midnight),1.);
  #include <colorspace_fragment>
  }`}));sky.renderOrder=-10;scene.add(sky);
  const asphalt=renderer?road(scene):null, cpu=renderer?null:software(canvas,scene);
  makeCity(scene,landmarkLots);make109(scene);const signals=makeStreets(scene);
  const landmarks=makeLandmarks(scene);
  const viaduct=makeViaduct(scene),guidance=makeGuidance(scene);
  const entryRamp=entryLink(true);scene.add(entryRamp,makeTamagawaGuardrail());
  asphalt?.attachRamp(entryRamp.getObjectByName("ランプ連続アスファルト"));
  makeSakura(scene);
  const hero=makePlayer();scene.add(hero);const crowd=makeCrowd(scene);
  const rain=rainSystem(scene),optics=renderer?night(scene,renderer):null;
  const shadow=renderer?contacts(scene):null,spray=renderer?tyreSpray(scene):null,visible=[];
  // Hysteresis avoids swapping models back and forth in slow traffic.
  prepareCars();
  const fleet=[...s.cars,...s.traffic,s.target].map(a=>({a,models:[],tier:-1}));
  const nearRadius=[0,15,23,28],midRadius=[30,45,63,72],sight=[100,133,163,179];
  function showVehicle(item,d,level,driver,root,taxi,onFoot=false,fokus=null){
    const a=item.a, near=a.auto?nearRadius[level]:24,mid=midRadius[level];
    const detailed=a===driver||(!a.oncoming&&near>0&&d<near+(item.tier===2?2:0));
    // Keep a separate slot for the complete touring cab, including its chauffeur.
    const tier=fokus?2:taxi?3:a.kind===4||detailed?2:d<mid+(item.tier===1?4:0)?1:0;
    // Reuse both bodies across studio visits. Reparent the same driver on a switch.
    const slot=fokus?'shared-fokus':!taxi&&a.kind===4?eliseLook:tier;
    if(slot!==item.slot||(fokus&&a.obj!==fokus)){
      item.slot=slot;
      if(a.obj){restoreGhostMaterials(a.obj);a.obj.removeFromParent();}
      item.tier=tier;
      a.obj=fokus||(item.models[slot]??=(taxi?makeCab():a.kind===4?makeElise():tier===0?distantCar(a.color,a.kind):carFinish(makeCar(a.color,a.kind,tier===2))));
    }
    if(a.obj.parent!==root)root.add(a.obj);
    if(tier===2&&!fokus){
      if(!item.driver){
        item.driver=makeDriver(a.kind===4?0:a.kind,!a.auto);
        if(a.kind===4){
          item.driver.position.set(-.725,-.137,.155);
          item.driver.scale.set(.91,.902,.89);
        }
      }
      if(item.driver.parent!==a.obj)a.obj.add(item.driver);
      item.driver.visible=a.auto||(a===driver&&!onFoot);
    }
    if(taxi)a.obj.getObjectByName('左後席｜乗客').visible=!onFoot;
    a.obj.visible=true;
  }
  let w,h,ratio=1,mirrorCanvas,mirrorCam,mirrorGL,mirror2d,buf,lastRear=0;
  function resize(width,height,scale=1,level=s.qualityLevel??1){
    w=width;h=height;ratio=scale;
    const budget=[1200000,2520000,3950000,4340000][level];
    // The maximum preset prioritizes lighting. Bound the combined colour,
    // depth and reflection buffers on high-DPI screens, even in landscape.
    const dpr=Math.max(devicePixelRatio,level===3?1.55:level===2?1.2:1);
    const pr=Math.min([1.65,2.15,2.75,3][level],dpr,Math.sqrt(budget/(w*h)))*(level===3?ratio/1.6:ratio);
    if(renderer){renderer.setPixelRatio(pr);renderer.setSize(w,h,false)}else cpu.resize(w,h,ratio);
    cam.aspect=w/h;cam.updateProjectionMatrix();asphalt?.resize(w*pr,h*pr,level);
    optics?.resize(canvas.width,canvas.height,level);
    scene.fog.density=[.0093,.0093,.0089,.00835][level];
  }
  function project(x,y,z){let p=new T.Vector3(x,y+ground(x,z),z).project(cam);return {x:(p.x+1)*w/2,y:(1-p.y)*h/2,show:p.z<1&&p.z>0&&Math.abs(p.x)<1&&Math.abs(p.y)<1}}
  // Keep a second scene graph so a transition never has to rebuild Shibuya.
  // Both modes share one WebGL context and the same player vehicle and driver meshes.
  let express=null;const warm=new T.Color(0xffcf8f);
  let preparation=null,skylineJob=null;
  function* enterHighway(entry){
    const root=new T.Scene();
    root.background=scene.background;
    root.fog=new T.FogExp2(0x242f4b,.00365);
    const dome=sky.clone(),hemi=amb.clone(),lamp=sun.clone(),edge=rim.clone();
    dome.material=sky.material.clone();
    dome.scale.setScalar(2.68);root.add(hemi,lamp,edge,dome);
    const chunks=renderer?yield* prepareExpressChunks(root,entry,renderer,skylineJob):[];
    root.add(entryLink(),exitLink());
    skylineJob=null;
    if(cpu&&entry)yield* prepareMotorway();
    const shadow=renderer?contacts(root):null,spray=renderer?tyreSpray(root):null;
    return {root,dome,hemi,lamp,edge,chunks,shadow,spray,gaze:{yaw:0,lift:0,fov:0,rise:0},rain:null,actors:[],tint:0}
  }
  function prepareHighway(immediate){
    preparation??=enterHighway(!immediate);
    // Even with a coarse timer, never drain the generator on a street frame.
    const deadline=performance.now()+.8;
    let steps=0;
    do{
      const next=preparation.next();
      if(next.done){express=next.value;preparation=null;break}
    }while(immediate||(++steps<4&&performance.now()<deadline));
  }
  let c1Arm=null;
  function render(dt,s,pose=null){
    if(renderer)beginStats(renderer);visible.length=0;
    const highway=s.highway;
    // Keep the actual city in view while the car climbs the ramp. The
    // driving state is already highway; only the scene selection is deferred.
    const streetRamp=!!(highway?.entryStreetView&&highway.d>=0&&highway.d<72&&!s.virtualC1);
    if(highway?.entryStreetView&&!streetRamp)highway.entryStreetView=false;
    s.towerVisible=false;
    if(!express){
      if(highway)prepareHighway(true);
      else if(!s.car||!s.destination?.toExpress){
        skylineJob?.cancel();skylineJob=null;
      }else if(!pose&&!s.paused){
        const left=s.destination.remaining;
        if(left<1100)prepareHighway(false);
        else if(renderer&&!preparation&&left<1300)skylineJob??=startSkyline();
      }
    }
    // Keep the random rain stream on its original first visible frame.
    if(renderer&&highway&&!express.rain)express.rain=rainSystem(express.root);
    const root=highway&&!streetRamp?express.root:scene;
    cam.far=highway&&!streetRamp?2240:260;
    // C1 chase position is several metres from the car. Increase depth precision without altering the body.
    cam.near=s.virtualC1&&s.view===0?.32:.075;
    if(highway&&highway.tunnel)s={...s,rain:false};
    // Static, paused street view. The driver, route and mission stay put.
    if(pose)s={...s,man:pose,car:null,destination:null,shake:0,mission:null,orbit:0,pitch:0,camA:pose.a};

    const c=s.car||s.man,driving=!!s.car,inside=driving&&s.view===2,hood=driving&&s.view===3;
    const gaze=highway&&express.gaze;
    if(gaze){
      const target=hallView(s,w/h)||towerView(s,w/h);
      // Ease the return to forward vision when the player takes over.
      const factor=inside||hood||s.reduce||Math.abs(highway.d-(gaze.d??Infinity))>70?1:1-Math.exp(-dt*5);
      for(const k of ['yaw','lift','fov','rise'])gaze[k]+=((target?.[k]||0)-gaze[k])*factor;
      gaze.d=highway.d;
    }
    const v=lens(s,dt).speed,angle=s.camA+s.orbit+(gaze?gaze.yaw:0),portrait=w/h<.88,narrow=w/h<1.28;
    const f=driving?(inside?75:hood?70:s.view===1?69:55)+Math.min(8,v*.32):(portrait?76:57);
    cam.fov=f+(driving&&portrait?12:0)+(gaze?gaze.fov:0);cam.updateProjectionMatrix();
    let dist=driving?((s.view===1?10.4:7.16)+v*.058):4.28;
    // Keep both shoes above the keyboard legend when looking up at 109.
    if(!driving&&!portrait)dist+=.54*Math.min(1,Math.max(0,-s.pitch/.122));
    let height=driving?(s.view===1?4.25:2.68)+.033*v:1.94;
    if(portrait&&!inside&&!hood){dist+=driving?1.72:1.27;height+=driving?1.03:.47;}
    if(inside||hood){dist=inside?-.14:-1.25;height=inside?1.23:1.05}
    const taxi=driving&&s.taxi&&!s.fokus,sport=driving&&(!!s.fokus||c.kind===4);
    if(taxi){
      if(inside||hood){height=inside?1.25:1.06;dist=inside?-.18:-1.14}
      else {
        dist=(s.view===1?11.75:8.28)+Math.min(v*.058,2.35)+(portrait?1.66:0);
        height=(s.view===1?4.6:2.95)+Math.min(v*.033,1.05)+(portrait?.83:0);
      }
    }else if(sport){
      if(inside||hood){height=inside?.952:.81;dist=inside?.096:-.95}
      else if(s.view===0){dist-=portrait?1.09:1.02;height-=portrait?.395:.354}
    }
    // Chase distance changes only on the C1 course, not the vehicle,
    // steering, cockpit, or other tours. Ease to the next setting.
    if(s.virtualC1&&driving&&!inside&&!hood){
      const target=Math.max(.85,Math.min(1.15,s.c1CameraDistance??.85));
      c1Arm=c1Arm==null||s.reduce?target:c1Arm+(target-c1Arm)*(1-Math.exp(-dt*7));
      dist*=c1Arm;height*=c1Arm;
    }else c1Arm=null;
    if(s.reveal&&!inside&&!hood){
      dist+=((portrait?6.35:4.72)-dist)*s.reveal;
      height+=((portrait?1.83:1.53)-height)*s.reveal;
    }
    let dx=Math.sin(angle),dz=-Math.cos(angle),px=c.x,pz=c.z;
    if(!driving){const shift=portrait?.86:.30;px-=cos(angle)*shift;pz-=sin(angle)*shift}
    if(inside){const eye=taxi?.423:sport?-.33:.39;px+=cos(c.a)*eye;pz+=sin(c.a)*eye}
    if(highway&&!inside&&!hood){
      height+=gaze.rise;
      if(highway.tunnel){height=Math.min(height,3.36);dist=Math.min(dist,9.3)}
      const skew=Math.sin(angle-c.a+highway.yaw);
      const offset=highway.side-dist*skew;
      const limit=highway.tunnel?3.95:4.42;
      if(Math.abs(offset)>limit){
        const shift=Math.sign(offset)*limit-offset;
        px+=shift*cos(c.a-highway.yaw);pz+=shift*sin(c.a-highway.yaw);
      }
    }
    if(!highway&&!inside&&!hood){
      // Ease under the cherry canopy without a jump at either end of the hill.
      if(driving&&pz>258&&pz<505){
        const lateral=Math.abs(px-(172+(465-pz)*.34));
        const u=Math.max(0,Math.min(1,(pz-258)/24,(505-pz)/24,(52-lateral)/22));
        const blend=u*u*(3-2*u),high=s.view===1;
        height-=blend*Math.max(0,height-(high?3.5:3.15));
        dist-=blend*Math.max(0,dist-(high?9.4:8.4));
      }
      // Approach the Sakura Stage hairpin with a shorter boom before
      // the camera swings towards the facade. Blend on both approaches.
      if(driving&&px>251&&px<319&&pz>275&&pz<345){
        const r=Math.hypot(px-285,pz-310);
        const u=Math.max(0,Math.min(1,(32-r)/24)),blend=u*u*(3-2*u);
        const high=s.view===1;
        dist-=blend*Math.max(0,dist-(high?5.45:4.85));
        height-=blend*Math.max(0,height-(high?2.65:2.12));
      }
      // Sweep a padded camera path past shop fronts, including eaves
      // projecting beyond the footprint at the bends on Sakurazaka.
      for(let t=.8;t<dist;t+=.25){
        const x=px-dx*t,z=pz-dz*t,r=Math.min(1.12,t*.25);
        if(isBuilding(x,z)||isBuilding(x+r,z)||isBuilding(x-r,z)||
           isBuilding(x,z+r)||isBuilding(x,z-r)||Math.hypot(x-48.95,z-4.94)<5.865+r){
          dist=Math.max(.48,t-.36);break;
        }
      }
    }
    let j=s.shake*(s.reduce?0:1);
    cam.position.set(px-dx*dist+j*(Math.random()-.5),(highway?at(highway.d-dist*Math.cos(angle-c.a)).y:ground(px-dx*dist,pz-dz*dist))+height+Math.sin(s.clock*63)*j*.5,pz-dz*dist);
    const grade=highway?Math.atan(c.grade*Math.cos(angle-c.a)):incline(c.x,c.z,dx,dz,driving?7:5);
    const pitch=(inside?(sport&&!portrait?.146:.028):hood?.05:driving?(s.view===1?.19:taxi?.165:.125)+(portrait?.037:0)+v*.0014:portrait?.066:.084)+s.pitch-grade*.88-(gaze?gaze.lift:0);
    cam.rotation.order='YXZ';cam.rotation.set(-pitch,-angle,s.reduce||!driving?0:c.steer*v*.00092,'YXZ');cam.updateMatrixWorld();
    if(!pose&&s.hachiAt!=null)hachiView(cam,s);
    if(s.streetWalk){
      const eye=s.sight;
      cam.position.set(eye.x,eye.y,eye.z);
      cam.lookAt(eye.tx,eye.ty,eye.tz);
      cam.fov=eye.walkFov;
      cam.updateProjectionMatrix();cam.updateMatrixWorld();
    }
    if(pose){
      cam.position.set(c.x,ground(c.x,c.z)+pose.eye,c.z);
      cam.fov=portrait?Math.min(105,pose.fov+30):pose.fov;
      cam.rotation.set(pose.elevation,-pose.a,0,'YXZ');
      cam.updateProjectionMatrix();cam.updateMatrixWorld();
    }
    const level=s.qualityLevel??1;
    if(highway){
      const e=express;
      if(streetRamp){
        signals(s.clock);landmarks(cam.position);viaduct(cam.position,c);guidance(s);
        sky.position.set(c.x,cam.position.y,c.z);skyLight(sky.material.uniforms,cam,s);
      }
      e.dome.position.copy(cam.position);skyLight(e.dome.material.uniforms,cam,s);
      e.dome.material.uniforms.midnight.value=highway.midnight?1:0;
      e.root.fog.color.setHex(highway.midnight?0x111b35:0x242f4b);
      for(const update of e.chunks)update(s);
      e.tint+=((highway.tunnel?1:0)-e.tint)*(1-Math.exp(-dt*8));
      e.hemi.intensity=1.68-e.tint*.52-(highway.midnight?.42*(1-e.tint):0);
      e.lamp.intensity=1.60+e.tint*.52;
      e.lamp.color.set(0xd6ebff).lerp(warm,e.tint);
      e.edge.color.set(0x83bfff).lerp(warm,e.tint);
      const pulse=(1+Math.cos(highway.d*(Math.PI*2/(highway.tunnel?13:31))))*.5;
      e.edge.intensity=.78+pulse*(.81+.51*e.tint);
      if(s.virtualC1&&s.c1Fx>1.5&&level>1.5){
        const p=.5+.5*Math.cos(highway.d*(Math.PI*2/(highway.tunnel?8:48)));
        e.edge.color.set(0x83bfff).lerp(warm,highway.tunnel?1:p*.55);
        e.edge.intensity+=.33+.5*p;
        e.lamp.intensity+=.13+.31*p;
      }
      // Reuse the existing model cache but keep the two traffic simulations separate.
      const count=highway.traffic.length,opposite=highway.oncoming||[];
      for(let i=-1;i<count+opposite.length;i++){
        const a=i===-1?c:i<count?highway.traffic[i]:opposite[i-count];
        const item=i===-1?fleet[0]:(e.actors[i]??={a,models:[],tier:-1});
        if(item.a!==a){a.obj=item.a.obj;item.a=a}
        const d=i<0?0:Math.abs(a.d-highway.d);
        const opacity=i===-1?1:ghostOpacity(a);
        if(i===-1?(inside||hood):streetRamp&&(a.oncoming||a.d>112)||!opacity||a.oncoming&&cpu&&a.deckLight===0||d>(cpu?132:260+level*42)||d<3.2&&Math.abs(a.side-highway.side)<1.5){
          if(a.obj){restoreGhostMaterials(a.obj);a.obj.visible=false;}
          continue;
        }
        // Oncoming traffic passes quickly. Keep the middle LOD up close
        // on phones, with detailed lamps supplied by the shared light batch.
        showVehicle(item,d,a.oncoming?Math.min(level,1):level,c,root,i===-1&&s.taxi&&!s.fokus,false,i===-1?s.fokus?.model:null);
        const body=a.obj;
        body.position.set(a.x,a.y+.02,a.z);
        body.rotation.set(Math.atan(a.grade),-a.a,(i<0?-c.steer*.012:0),'YXZ');
        (i<0&&s.fokus?fokusSignals:setSignals)(body,displayedSignal(a,s.clock));
        body.userData.drive(a.speed||0,a.steer||0,i<0?s.brake:a.stopped,dt);
        if(i<0)body.userData.door(0);
        else fadeGhostMaterials(body,opacity);
        if(pcPhase)visible.push({actor:a,object:body,opacity});
      }
    }else{
    signals(s.clock);landmarks(cam.position);viaduct(cam.position,c);guidance(s);
    sky.position.set(c.x,cam.position.y,c.z);skyLight(sky.material.uniforms,cam,s);
    hero.position.set(s.man.x,ground(s.man.x,s.man.z),s.man.z);    hero.rotation.y=-s.man.a;hero.visible=!driving&&!pose;if(!pose)hero.userData.walk(s.man.speed,dt);
    crowd(s.clock,c.x,c.z,s.car,level,s.rain);
    for(const item of fleet){
      const a=item.a, d=Math.hypot(a.x-cam.position.x,a.z-cam.position.z);
      if(pose||a.away||(a.auto&&a!==s.target&&d<3.35)||(a===s.target&&!s.mission)||(a===c&&(inside||hood))||d>sight[level]){
        if(a.obj)a.obj.visible=false;
        continue;
      }
      showVehicle(item,d,level,c,scene,s.taxi&&!s.fokus&&a===(s.car||s.cars[0]),s.streetWalk,a===(s.car||s.cars[0])?s.fokus?.model:null);
      const fx=sin(a.a),fz=-cos(a.a),tilt=incline(a.x,a.z,fx,fz,1.5),roll=incline(a.x,a.z,-fz,fx,1);
      a.obj.position.set(a.x,ground(a.x,a.z)+.016,a.z);a.obj.rotation.set(tilt,-a.a,roll,'YXZ');
      (a===(s.car||s.cars[0])&&s.fokus?fokusSignals:setSignals)(a.obj,displayedSignal(a,s.clock));
      a.obj.userData.drive(a.speed||0,a.steer||0,a===s.car?s.brake:a.stopped,dt);
      if(!a.auto)a.obj.userData.door(a.door||0)
      if(pcPhase)visible.push({actor:a,object:a.obj});
    }
    }
    if(!pose&&s.autoDrive&&highway)s.towerVisible=towerInFrame(cam,s,18,1880);
    const drawState=streetRamp?{...s,highway:null,rampMirror:true}:s;
    if(cpu){cpu.render(cam,drawState,root);return null}
    // The first 72 metres of C1 are rendered in the street scene.
    (root===scene?shadow:express.shadow)?.(visible,cam,level);
    (root===scene?spray:express.spray)?.(visible,cam,drawState,level);
    optics.light(drawState);
    if(inside&&s.clock-lastRear>.12){
      if(!mirrorCanvas){
        mirrorCanvas=document.createElement('canvas');mirrorCanvas.width=252;mirrorCanvas.height=66;mirror2d=mirrorCanvas.getContext('2d');
        mirrorGL=new T.WebGLRenderTarget(252,66);mirrorCam=new T.PerspectiveCamera(31,252/66,.2,145);buf=new Uint8Array(252*66*4);
        mirrorGL.texture.colorSpace=T.SRGBColorSpace;
      }
      mirrorCam.position.set(px,(highway?c.y:ground(px,pz))+(taxi?1.31:sport?1.03:1.45),pz);mirrorCam.rotation.set(-.068-grade,-c.a+Math.PI,0,'YXZ');
      renderer.setRenderTarget(mirrorGL);renderer.render(root,mirrorCam);
      renderer.readRenderTargetPixels(mirrorGL,0,0,252,66,buf);renderer.setRenderTarget(null);
      const img=mirror2d.createImageData(252,66);for(let i=0;i<66;i++)img.data.set(buf.subarray((65-i)*1008,(66-i)*1008),i*1008);
      mirror2d.putImageData(img,0,0);lastRear=s.clock;
    }
    if(highway&&!streetRamp)express.rain(dt,cam,s);
    else{rain(0,cam,{rain:false});asphalt.update(renderer,cam,drawState);rain(dt,cam,drawState)}
    optics.draw(cam,drawState,dt,root);
    endStats(renderer,{level,hdr:optics.hdr,samples:optics.samples,phase:pcPhase,streetRamp});
    return inside?mirrorCanvas:null;
  }
  return {render,resize,project,cam,renderer,walkSurface:{ground,inside:isBuilding}}
}
