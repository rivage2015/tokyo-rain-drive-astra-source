import * as T from '../three.js';

// One small cylindrical light probe for all the lacquer and glass in the street.
// The upper half is a skyline, the lower half is stretched wet pavement.
function panorama(){
  const w=512,h=128, pixels=new Uint8Array(w*h*4);
  const hues=[[85,203,254],[255,72,140],[184,213,255],[255,185,92],[255,240,219],[127,114,243]];
  let seed=1384;
  const rand=()=>((seed=seed*48271%2147483647)/2147483647);
  for(let left=0;left<w;){
    const width=8+Math.floor(rand()*24),top=20+rand()*38;
    const sign=hues[Math.floor(rand()*hues.length)],windows=hues[rand()>.65?4:2];
    const lum=.2+.48*rand(),eave=7+rand()*12,side=rand()>.5;
    const panes=Array.from({length:80},()=>rand()>.58?rand()*.56+.18:.07);
    for(let x=left;x<Math.min(w,left+width);x++){
      const u=x-left;
      for(let y=0;y<h;y++){
        const v=y-h/2, t=v<0?-v*.62:v, i=(y*w+x)*4;
        const strip=side?u<3:u>=width-3;
        const store=t>1&&t<eave-1;
        const light=t>top?0:strip&&t<top*.78?.97:store?lum*(u%7===1?.28:.95):Math.abs(t-eave)<.82?.91:0;
        const wall= t<top&&t>eave&&t%5>2.4&&u%5>1?panes[(Math.floor(t/5)*6+Math.floor(u/5))%80]:0;
        const k=v<0?.57*Math.exp(.047*v):1;
        for(let j=0;j<3;j++){
          const base=(t>top?38:18)+j*12+(1-t/64)*9;
          pixels[i+j]=Math.min(255,base+k*(light*sign[j]+wall*windows[j]));
        }
        pixels[i+3]=255;
      }
    }
    left+=width;
  }
  // Slightly defocus broad reflections. Preserve the narrow vertical neons.
  const temp=pixels.slice();
  for(let x=0;x<w;x++)for(let y=1;y<h-1;y++)for(let j=0;j<3;j++){
    const i=(y*w+x)*4+j;
    pixels[i]=(4*temp[i]+temp[i-w*4]+temp[i+w*4]+temp[(y*w+(x+1)%w)*4+j]+temp[(y*w+(x+w-1)%w)*4+j])/8;
  }
  const env=new T.DataTexture(pixels,w,h);
  env.wrapS=T.RepeatWrapping;env.magFilter=T.LinearFilter;env.minFilter=T.LinearMipmapLinearFilter;
  env.generateMipmaps=true;env.colorSpace=T.SRGBColorSpace;env.needsUpdate=true;
  return env;
}
export const lightProbe=panorama();
// Shared uniforms keep the material count independent of the quality menu.
// The room's paint uses its own values even while the city is paused.
export const paintLight={
  nearbyMap:{value:null},panelLight:{value:new T.Vector4(0,0,0,0)},
  layerDetail:{value:1},probeMix:{value:0},beads:{value:0},
  probePoint:{value:new T.Vector3()}
};
const fitted=new WeakSet();
const vary='varying vec3 coatWorld; varying vec3 coatNormal; varying vec3 localCoat;\n';
export function carFinish(root){
  root.traverse(mesh=>{
    const m=mesh.material, tag=m?.userData.surface;
    if((tag!=='paint'&&tag!=='glass')||fitted.has(m))return;
    fitted.add(m);
    const hero=!!m.userData.elise;
    if(tag==='glass'){
      m.transparent=true;m.opacity=.64;m.forceSinglePass=true;
    }
    m.customProgramCacheKey=()=> 'street-coat-'+tag+'-'+hero;
    m.onBeforeCompile=shader=>{
      const studio=m.userData.studio;
      Object.assign(shader.uniforms,paintLight);
      if(studio){
        shader.uniforms.layerDetail={value:3};
        shader.uniforms.nearbyMap={value:null};
        shader.uniforms.probeMix={value:0};
        shader.uniforms.panelLight={value:new T.Vector4()};
        shader.uniforms.beads={value:0};
      }
      shader.uniforms.streetLight={value:lightProbe};
      shader.vertexShader=vary+shader.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        coatWorld=(modelMatrix*vec4(position,1.)).xyz;
        coatNormal=mat3(modelMatrix)*normal;
        localCoat=position;
      `);
      shader.fragmentShader=vary+`
        uniform sampler2D streetLight;
        uniform float layerDetail,probeMix,beads;
        uniform vec4 panelLight;
        uniform vec3 probePoint;
        uniform samplerCube nearbyMap;

        float flakeHash(vec2 p){
          vec3 a=fract(p.xyx*vec3(.1031,.11369,.13787));
          a+=dot(a,a.yzx+19.19);
          return fract((a.x+a.y)*a.z);
        }
      `+shader.fragmentShader.replace('#include <color_fragment>',`
        #include <color_fragment>
        vec3 eyeDir=normalize(cameraPosition-coatWorld);
        vec3 coatN=normalize(coatNormal);
        if(dot(eyeDir,coatN)<0.)coatN=-coatN;
        float edge=1.-clamp(dot(eyeDir,coatN),0.,1.);
        float gloss=edge*edge*edge;
        vec3 ray=reflect(-eyeDir,coatN);
        vec2 uvLight=vec2(.5+atan(ray.x,ray.z)*.159155+.006*coatWorld.x+.004*coatWorld.z,
                          clamp(.5+.49*ray.y-.015,.01,.99));
        vec3 cityGlow=texture2D(streetLight,uvLight).rgb;
        ${hero&&!studio?`
        if(probeMix>.0){
          // A first-order parallax correction across the length of the car.
          vec3 boxRay=ray+(coatWorld-probePoint)*.064;
          vec3 shop=textureCube(nearbyMap,boxRay).rgb;
          float cover=smoothstep(-.2,.16,ray.y)*(1.-smoothstep(.75,.99,ray.y));
          cityGlow=mix(cityGlow,shop*1.6+.17*cityGlow,probeMix*cover);
        }`:''}
        float softbox=pow(max(0.,dot(ray,normalize(vec3(.43,.77,-.46)))),36.);
        float lineGloss=smoothstep(.89,.99,ray.y);
        float streetKey=clamp(.48+.4*coatN.y+.136*coatN.x-.10*coatN.z,.17,1.);
        vec3 skyCoat=vec3(.55,.74,1.)*(.35*softbox+.12*lineGloss);
        vec3 rim=vec3(.175,.256,.39)*gloss;
        ${hero?`
        // A second, tight reflection lobe over the pigmented base coat.
        vec3 lampDir=panelLight.xyz-coatWorld;
        float lux=panelLight.w*clamp(1.-dot(lampDir,lampDir)*.0026,0.,1.);
        lampDir=normalize(lampDir+vec3(.0,.0001,.0));
        float spec=max(0.,dot(lampDir,ray));
        float lampKey=max(0.,dot(lampDir,coatN));
        streetKey+=lux*(.075+.21*lampKey);
        skyCoat+=vec3(.67,.87,1.)*lux*(.16*pow(spec,16.)+.8*pow(spec,196.));
        vec2 uvFlake=localCoat.xz+localCoat.y*vec2(.58,.83);
        if(layerDetail>1.5){
          float mica=flakeHash(floor(uvFlake*600.))-.5;
          streetKey+=mica*(.021+.035*softbox);
          if(beads>.0){
            vec2 cell=uvFlake*41.;
            float pick=flakeHash(floor(cell));
            vec2 drop=fract(cell)-(.31+.38*vec2(fract(43.*pick),fract(97.*pick)));
            float dist=length(drop*vec2(1.,.82));
            float keep=beads*smoothstep(.76,1.,pick)*max(0.,coatN.y);
            float shine=1.-smoothstep(.008,.135,length(drop+vec2(.057,.057)));
            skyCoat+=vec3(.64,.82,1.)*keep*(.22*shine);
            streetKey-=.114*keep*(1.-smoothstep(.09,.18,dist));
          }
        }`:''}
        ${tag==='glass'?`
          diffuseColor.rgb=diffuseColor.rgb*.75+cityGlow*(.33+.5*gloss)+skyCoat*.86+rim;
          diffuseColor.a=min(.94,diffuseColor.a*.91+.39*gloss);
        `:`
          float dielectric=.16+.44*gloss;
          diffuseColor.rgb=diffuseColor.rgb*streetKey*(1.-.16*gloss)+cityGlow*dielectric+skyCoat+rim;
        `}
      `);
    };
  });
  return root;
}
