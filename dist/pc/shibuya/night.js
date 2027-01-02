import * as T from './three.js';
import {hdrOptions,acesGLSL,windshield} from '../pc-quality.js';
import {paintLight} from './finish.js';
import {ground} from './geo.js';

// An incremental environment probe. Reuse the actual district buffers and
// textures, never the road, the driver or the windscreen. Just one side is
// updated per frame. The final ground-facing side is dark from below.
function cityProbe(scene){
  const district=scene.getObjectByName('渋谷 | PLATEAU');
  const block=new T.Scene();
  block.background=new T.Color(0x1a2543);
  block.fog=new T.Fog(0x353251,29,89);
  const target=new T.WebGLCubeRenderTarget(128,{minFilter:T.LinearFilter,generateMipmaps:false});
  const cube=new T.CubeCamera(.23,90,target);
  cube.coordinateSystem=T.WebGLCoordinateSystem;cube.updateCoordinateSystem();
  const fixed=[],copy=new WeakMap();
  function proxy(mesh){
    let out=copy.get(mesh);
    if(!out){
      out=new T.Mesh(mesh.geometry,mesh.material);out.matrixAutoUpdate=false;copy.set(mesh,out);
    }
    out.matrix.copy(mesh.matrixWorld);out.matrixWorldNeedsUpdate=true;
    block.add(out);
  }
  const tower=scene.getObjectByName('SHIBUYA109');
  tower?.traverse(o=>{if(o.isMesh&&!o.material.transparent)fixed.push(o)});
  let index=0,faces=0,mode=null;
  const order=[0,1,4,5,2,3],last=new T.Vector3(0,-100,0),pos=new T.Vector3();
  return {
    update(renderer,c,dt,road){
      if(mode!==road){
        mode=road;index=faces=0;paintLight.probeMix.value=0;block.clear()
      }
      pos.set(c.x,(road?c.y:ground(c.x,c.z))+1.08,c.z);
      const d=last.distanceToSquared(pos);
      if(d>40*40){faces=0;index=0;paintLight.probeMix.value=0}
      if(faces<6||index||d>1.4){
        if(!index){
          last.copy(pos);block.clear();
          cube.position.copy(pos);cube.updateMatrixWorld(true);
          if(!road)for(const item of district?.children||[]){
            if(item.material.transparent||!item.geometry.boundingSphere)continue;
            const {center,radius}=item.geometry.boundingSphere;
            if(center.distanceToSquared(pos)<(radius+76)**2)proxy(item);
          }
          if(!road&&Math.hypot(c.x-49,c.z-5)<80)for(const m of fixed)proxy(m);
        }
        if(road){
          // Tiles are recycled as we drive. Rebind this face to live geometry.
          block.clear();
          const backdrop=road.getObjectByName('首都高 ｜ 都心の街灯り');
          const walls=road.getObjectByName('首都高 • 高架とトンネル');
          for(const group of [backdrop,walls])for(const m of group?.children||[]){
            if(m.material.transparent||m.name==='C1 • asphalt')continue;
            const bs=m.geometry.boundingSphere;
            if(bs&&bs.center.distanceToSquared(pos)<(bs.radius+58)**2)proxy(m);
          }
          for(const m of road.children)if(m.name==='首都高 案内標識'&&m.visible&&m.position.distanceToSquared(pos)<6400){
            m.updateMatrixWorld();proxy(m);
          }
        }
        const old=renderer.getRenderTarget(),face=order[index];
        try{
          renderer.setRenderTarget(target,face);
          renderer.render(block,cube.children[face]);
        }finally{renderer.setRenderTarget(old)}
        index=(index+1)%6;
        if(++faces>=6){
          paintLight.nearbyMap.value=target.texture;
          paintLight.probePoint.value.copy(last);
        }
      }
      if(faces>=6)paintLight.probeMix.value=Math.min(.86,paintLight.probeMix.value+dt*3);
    },
    dispose(){paintLight.nearbyMap.value=null;paintLight.probeMix.value=0;block.clear();target.dispose()}
  }
}

// One linear scene target, depth-aware local lighting, then a quarter-size
// separable glow. The DOM instruments never take part in the camera pass.
function lens(w,h,renderer){
  const options=hdrOptions(renderer);
  const full=new T.WebGLRenderTarget(w,h,{depthTexture:new T.DepthTexture(w,h,T.UnsignedIntType),type:options.hdr?T.HalfFloatType:T.UnsignedByteType,samples:options.samples});
  full.texture.colorSpace=options.hdr?T.LinearSRGBColorSpace:T.SRGBColorSpace;
  const down=(scale=4)=>new T.WebGLRenderTarget(Math.ceil(w/scale),Math.ceil(h/scale),{depthBuffer:false,type:options.hdr?T.HalfFloatType:T.UnsignedByteType});
  const extra=options.hdr?[down(10),down(10)]:null;
  const a=down(),b=down(),flat=new T.OrthographicCamera(-1,1,1,-1,0,1);
  const geo=new T.PlaneGeometry(2,2);
  const vert='varying vec2 v; void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}';
  const u={colorFrame:{value:full.texture},depthFrame:{value:full.depthTexture},glare:{value:a.texture},glare2:{value:extra?extra[0].texture:a.texture},hdrOn:{value:options.hdr?1:0},
    src:{value:a.texture},blurStep:{value:new T.Vector2()},sizeUV:{value:new T.Vector2(1/w,1/h)},
    unprojectWorld:{value:new T.Matrix4()},driver:{value:new T.Vector4()},beamDir:{value:new T.Vector4()},
    panelLight:paintLight.panelLight,rainOn:{value:1}};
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
    uniform mat4 unprojectWorld;
    uniform vec4 driver,beamDir,panelLight;
    uniform float rainOn;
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
        vec4 wp=unprojectWorld*vec4(2.*v-1.,2.*dep-1.,1.);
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
      a.setSize(Math.ceil(w/4),Math.ceil(h/4));b.setSize(a.width,a.height);
      if(extra)for(const target of extra)target.setSize(Math.ceil(w/10),Math.ceil(h/10));
      u.sizeUV.value.set(1/w,1/h);
    },
    draw(r,scene,cam,s){
      const c=s.car||s.man;
      const dx=Math.sin(c.a),dz=-Math.cos(c.a);
      u.driver.value.set(c.x,s.highway?c.y:ground(c.x,c.z),c.z,s.car?1:0);
      const rise=(x,z)=>(ground(c.x+2*x,c.z+2*z)-ground(c.x-2*x,c.z-2*z))*.25;
      u.beamDir.value.set(dx,dz,s.highway?c.grade:rise(dx,dz),s.highway?0:rise(-dz,dx));
      u.rainOn.value=s.rain?1:0;
      u.unprojectWorld.value.multiplyMatrices(cam.matrixWorld,cam.projectionMatrixInverse);
      r.setRenderTarget(full);r.render(scene,cam);
      r.setRenderTarget(a);r.render(bright,flat);
      u.src.value=a.texture;u.blurStep.value.set(1.68/a.width,0);
      r.setRenderTarget(b);r.render(blur,flat);
      u.src.value=b.texture;u.blurStep.value.set(0,1.22/b.height);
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
export function night(scene,renderer){
  const {radius,position}=scene.getObjectByName('Rain • lamp haze').geometry.attributes;
  const lamps=[];
  for(let i=0;i<position.count;i+=4)if(radius.getX(i)>2)lamps.push(new T.Vector3().fromBufferAttribute(position,i));
  let probe,fx;const glass=windshield();
  return {
    resize(w,h,level){
      if(level===3&&renderer.capabilities.isWebGL2){
        fx??=lens(w,h,renderer);fx.resize(w,h);
      }else{
        fx?.dispose();probe?.dispose();fx=probe=null;
      }
    },
    light(s){
      const c=s.car||s.man;
      paintLight.layerDetail.value=s.qualityLevel;
      paintLight.beads.value=s.rain?1:0;
      const key=paintLight.panelLight.value;
      let best=18*18;
      key.w=0;
      if(s.highway){
        const t=s.highway.d, span=s.highway.tunnel?13:31;
        const delta=Math.round(t/span)*span-t;
        key.set(c.x+Math.sin(c.a)*delta+3.9*Math.cos(c.a),c.y+(s.highway.tunnel?4:7),c.z-Math.cos(c.a)*delta+3.9*Math.sin(c.a),Math.max(0,1-Math.abs(delta)*2/span));
        if(!fx||s.view>1)paintLight.probeMix.value=0;
        return;
      }
      for(const p of lamps){
        const d=(p.x-c.x)**2+(p.z-c.z)**2;
        if(d>=best)continue;
        best=d;key.set(p.x,p.y,p.z,1-d/(18*18));
      }
      if(!fx||!s.car||s.view>1)paintLight.probeMix.value=0;
    },
    get samples(){return fx?.samples||0}, get hdr(){return !!fx?.hdr},
    draw(cam,s,dt,root=scene){
      if(fx&&s.car&&s.view<2&&s.car.kind===4){
        probe??=cityProbe(scene);probe.update(renderer,s.car,dt,s.highway?root:null);
      }
      if(fx)fx.draw(renderer,root,cam,s);else renderer.render(root,cam);
      glass?.(renderer,s,s.qualityLevel??1);
    }
  }
}
