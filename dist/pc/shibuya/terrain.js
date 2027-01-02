import {rampGroundGLSL} from './ramp-fit.js';
import {tamagawaPixels,bounds,tamagawaEnabled,tamagawaGLSL} from './tamagawa-profile.js';
import {fullWidth,fullHeight,fullEnabled,edgePixels,lanePixels,fullRoadGLSL} from './full-road-field.js';
import {naturalPixels,naturalWidth,naturalHeight,naturalEnabled,naturalGLSL} from './natural-junctions.js';
import {designPhase,corridorPixels,corridorWidth,corridorHeight,streetDesignGLSL} from './street-design.js?v=natural93';
import {roadVisualPixels,roadVisualCount,roadVisualGLSL,visualEnabled} from './road-visual-boundary.js';
import {wetFilmGLSL} from './wet-contrast.js'
// Street classification and relief are derived from the PLATEAU surface mask and
// GSI DEM in geo.js. The paint is a gameplay illustration, not a traffic survey.
import * as T from './three.js';
import {pcPhase} from '../pc-quality.js';
import {ground,width as W,height as H} from './geo.js';

import {underDeck} from './viaduct-cover.js';
import {paintGrid} from './road-field.js';
import {crossingMap} from './streets.js';
export {paintGrid};
function relief(material){
  const terrain=new T.Group();
  terrain.name='道玄坂・標高メッシュ';
  // Each 128m patch is culled separately. All share index topology.
  const N=64,side=N+1;
  const triangles=new Uint16Array(N*N*6);
  for(let v=0,k=0;v<N;v++)for(let u=0;u<N;u++){
    const p=v*side+u;
    triangles[k++]=p;triangles[k++]=p+side;triangles[k++]=p+1;
    triangles[k++]=p+side+1;triangles[k++]=p+1;triangles[k++]=p+side;
  }
  const indices=new T.BufferAttribute(triangles,1);
  // One byte at each 2 m DEM vertex. Unlit patches share the same buffer.
  const unlit=new T.BufferAttribute(new Uint8Array(side*side),1,true);
  for(let j=0;j<17;j++)for(let i=0;i<17;i++){
    const vertices=new Float32Array(side*side*3),cover=new Uint8Array(side*side);
    for(let v=0,k=0;v<side;v++)for(let u=0;u<side;u++){
      const x=(i*N+u)*2-1088,z=(j*N+v)*2-1088;
      const y=ground(x,z);
      cover[v*side+u]=underDeck(x,z,y)?1:0;
      vertices[k++]=x;vertices[k++]=y;vertices[k++]=z;
    }
    const g=new T.BufferGeometry();
    g.setAttribute('roadLux',unlit);
    g.setAttribute('cover',new T.BufferAttribute(cover,1));
    g.setAttribute('position',new T.BufferAttribute(vertices,3));g.setIndex(indices);g.computeBoundingSphere();
    const piece=new T.Mesh(g,material);
    piece.renderOrder=-1;terrain.add(piece);
  }
  return terrain;
}

// Bake the diffuse part of the lamp pools once. The batched halo positions
// are already in world metres. Each light contributes one quad, signals
// have smaller radii. Sharing seam samples keeps patch edges invisible.
function bakeLampPools(scene,terrain){
  const lamps=scene.getObjectByName('Rain • lamp haze')?.geometry.attributes;
  if(!lamps?.radius)return;
  const {position,radius}=lamps;
  const light=new Uint8Array(1089*1089);
  for(let i=0;i<position.count;i+=4){
    if(radius.getX(i)<2)continue;
    const u=544+.5*position.getX(i),v=544+.5*position.getZ(i);
    for(let z=Math.max(0,Math.ceil(v-6));z<=Math.min(1088,v+6);z++){
      for(let x=Math.max(0,Math.ceil(u-6));x<=Math.min(1088,u+6);x++){
        const d2=(x-u)**2+(z-v)**2;
        if(d2>36)continue;
        const j=z*1089+x;
        // An approximately 6m-high luminaire with a shielded perimeter.
        light[j]=Math.min(255,Math.round(light[j]+255*(1-d2/36)**2/(1+d2/8)));
      }
    }
  }
  for(let k=0;k<terrain.children.length;k++){
    const first=(k%17)*64+Math.floor(k/17)*64*1089;
    const pool=new Uint8Array(65*65);
    for(let y=0,r=first;y<=64;y++,r+=1089)pool.set(light.subarray(r,r+65),65*y);
    if(pool.some(Boolean))terrain.children[k].geometry.setAttribute('roadLux',new T.BufferAttribute(pool,1,true));
  }
}

export function road(scene){
  const size=512,noise=new Uint8Array(size*size*4);
  let seed=95163;
  for(let i=0;i<noise.length;i++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;noise[i]=seed>>>24}
  const tex=new T.DataTexture(noise,size,size);
  tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter;tex.generateMipmaps=true;tex.needsUpdate=true;
  const field=new T.DataTexture(paintGrid(),W,H,T.RGBAFormat);
  field.minFilter=field.magFilter=T.LinearFilter;field.generateMipmaps=false;field.needsUpdate=true;
  const boundary=new T.DataTexture(roadVisualPixels,roadVisualCount,1,T.RGBAFormat);boundary.minFilter=boundary.magFilter=T.NearestFilter;boundary.generateMipmaps=false;boundary.needsUpdate=true;
  const fullE=new T.DataTexture(edgePixels,fullEnabled?fullWidth:1,fullEnabled?fullHeight:1,T.RGBAFormat,T.UnsignedByteType),fullL=new T.DataTexture(lanePixels,fullEnabled?fullWidth:1,fullEnabled?fullHeight:1,T.RGBAFormat,T.UnsignedByteType);for(const tx of [fullE,fullL]){tx.minFilter=tx.magFilter=T.LinearFilter;tx.generateMipmaps=false;tx.needsUpdate=true;}
  const tama=new T.DataTexture(tamagawaPixels,bounds.count,3,T.RGBAFormat,T.FloatType);tama.minFilter=tama.magFilter=T.NearestFilter;tama.generateMipmaps=false;tama.needsUpdate=true;
  const natural=new T.DataTexture(naturalPixels,naturalWidth,naturalHeight,T.RGBAFormat,T.UnsignedByteType);natural.minFilter=natural.magFilter=T.LinearFilter;natural.generateMipmaps=false;natural.needsUpdate=true;
  const streets=new T.DataTexture(corridorPixels,corridorWidth,corridorHeight,T.RGBAFormat,T.FloatType);streets.minFilter=streets.magFilter=T.NearestFilter;streets.generateMipmaps=false;streets.needsUpdate=true;
  const rt=new T.WebGLRenderTarget(640,360,{minFilter:T.LinearFilter,depthBuffer:true});
  const uniforms={
    tamagawaProfile:{value:tama},tamagawaOn:{value:tamagawaEnabled?1:0},fullEdge:{value:fullE},fullLane:{value:fullL},fullOn:{value:fullEnabled?1:0},naturalField:{value:natural},naturalOn:{value:naturalEnabled?1:0},streetProfile:{value:streets},streetPhase:{value:designPhase},visualBoundary:{value:boundary},visualBoundaryEnabled:{value:visualEnabled?1:0},roadCrossings:{value:crossingMap()},rainTime:{value:0},elise:{value:0},
    roadNoise:{value:tex},roadField:{value:field},worldSpan:{value:new T.Vector2(W*.5,H*.5)},
    reflection:{value:rt.texture},reverseVP:{value:new T.Matrix4()},hero:{value:new T.Vector3()},
    car:{value:0},brake:{value:0},wet:{value:1},quality:{value:1}
  };
  const asphalt=new T.ShaderMaterial({uniforms,extensions:{derivatives:true},
    vertexShader:`attribute float roadLux,cover;
    varying float lux,shelter;
    varying vec3 w;
    void main(){lux=roadLux;shelter=cover;w=position;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
    fragmentShader:`uniform sampler2D reflection,roadNoise,roadField,roadCrossings;
    uniform float rainTime,elise;varying float lux,shelter;
    uniform mat4 reverseVP;uniform vec3 hero;uniform vec2 worldSpan;
    uniform float car,brake,wet,quality;varying vec3 w;
    float strip(float x,float width,float aa){return 1.-smoothstep(width-aa,width+aa,abs(x));}
    // Radial slope of a fading capillary wave. Anchor hits to the street so
    // the pattern stays in place when driving or turning the camera.
    vec2 ripple(vec2 pos){
      vec2 cell=floor(pos);
      vec3 rng=fract(cell.xyx*vec3(.1031,.11369,.13787));
      rng+=dot(rng,rng.yzx+19.19);
      rng=fract((rng.xxy+rng.yzz)*rng.zyx);
      vec2 r=fract(pos)-.5-(rng.xy-.5)*.37;
      float phase=fract(rainTime*(.47+rng.y*.4)+rng.z);
      float radius=length(r);
      float wave=abs(radius-.43*phase);
      float peak=1.-smoothstep(0.,.037,wave);
      float skirt=1.-smoothstep(.02,.065,wave);
      float fade=smoothstep(0.,.10,phase)*(1.-smoothstep(.12,.64,phase));
      return r/max(.024,radius)*(1.7*peak-.72*skirt)*fade;
    }
    ${roadVisualGLSL}
    ${streetDesignGLSL}
    ${naturalGLSL}
    ${fullRoadGLSL}
    ${tamagawaGLSL}
    ${rampGroundGLSL}
    ${wetFilmGLSL}
    void main(){
      vec2 q=w.xz;float d=distance(cameraPosition,w);
      vec2 coord=(q+vec2(1024.))/worldSpan;
      vec4 f=texture2D(roadField,coord);
      vec2 e=vec2(.47,.47)/worldSpan;
      vec4 avg=.25*(texture2D(roadField,coord+e)+texture2D(roadField,coord-e)
                  +texture2D(roadField,coord+vec2(e.x,-e.y))+texture2D(roadField,coord-vec2(e.x,-e.y)));
      float physicalEdge=(mix(f.r,avg.r,.63)*255.-128.)*.0625;
      float edge=visualEdge(q,physicalEdge);
      float sideDist=(mix(f.b,avg.b,.55*smoothstep(.54,.65,avg.a))*255.-128.)/24.;
      float aa=clamp(.015+d*.0008,.018,.12);
      float laneAA=aa,footprint=d*.002;
      #if __VERSION__ >= 300 || defined(GL_OES_standard_derivatives)
        // Projected distances change much faster along the road than across
        // it. Filter each stripe perpendicular to its own axis.
        aa=max(aa,min(.29,.61*fwidth(edge)));
        laneAA=max(laneAA,min(.27,.61*fwidth(sideDist)));
        footprint=max(length(dFdx(q)),length(dFdy(q)));
      #endif
      StreetDesign design=designStreet(q,edge,laneAA);vec2 naturalFix=fixNatural(q,design.edge,laneAA);FullRoad full=fullRoadAt(q,naturalFix.x,laneAA);Tamagawa tama=tamagawaAt(q,full.edge,laneAA);RampGround ramp=rampGround(q,fixStreetEdge(q,tama.edge),laneAA);edge=ramp.edge;
      float pavement=1.-smoothstep(-.1,.08,edge);
      vec4 p=reverseVP*vec4(w,1.);
      vec2 uv=p.xy/max(.01,p.w)*.5+.5;
      vec4 n=texture2D(roadNoise,q*.31);
      vec4 m=texture2D(roadNoise,q*.042);
      vec4 v=texture2D(roadNoise,q*.0044);
      float track=smoothstep(.45,.62,f.a)*smoothstep(.66,1.12,physicalEdge);
      // Two worn ribbons either side of the centre of each traffic lane.
      float path=abs(mod(abs(sideDist),3.32)-1.66);
      float tires=strip(path-.75,.16,.16)*track;
      float detail=1.-smoothstep(5.,27.,d);
      float grazing=1.-clamp(abs(cameraPosition.y-w.y)/max(.1,d),0.,1.);
      // Coarse standing water, aggregate and fine grit use separate scales.
      // The mip chain removes subpixel roughness at shallow viewing angles.
      float puddle=smoothstep(.30,.70,v.r*.65+m.g*.18+v.b*.17);
      float micro=1.-smoothstep(.017,.072,footprint);
      float grain=dot(n.rgb,vec3(.53,.31,.38))+.36*m.r+.21;
      float roadLux=0.,shore=0.,gravel=0.;
      vec2 facets=vec2(0.);
      if(quality>1.5){
        roadLux=lux*(.64+.36*step(2.5,quality));
        // Tyre contact squeezes the film out. It collects near the kerb and
        // hollows. Widen the meniscus only where the pixel footprint grows.
        vec4 bed=texture2D(roadNoise,mat2(.8,-.6,.6,.8)*q*.00151);
        float channel=strip(edge-.31,.18,.21);
        float depth=dot(bed.xy,vec2(.43,.17))+.28*v.r+.12*m.z-.51+.08*channel-.042*tires;
        float transition=.025+.056*min(1.,footprint*5.);
        float basin=smoothstep(-transition,transition,depth);
        shore=4.*basin*(1.-basin)*detail*wet;
        puddle=mix(puddle,.08+.87*basin,.69*(1.-pavement));
        if(quality>2.5){
          // Roughly 18mm aggregate clusters remain fixed in world space.
          vec4 pebbles=texture2D(roadNoise,mat2(.6,.8,-.8,.6)*q*.104);
          float pinch=pebbles.w-.5+.56*(n.g-.5);
          gravel=(smoothstep(-.18,.28,pinch)-.44)*detail;
          facets=(pebbles.xy-.5)*.56+(n.zy-.5)*.29;
        }
      }
      float roadWet=wet*(1.-pavement);
      float calm=filmBlend*roadWet;
      float film=mix(puddle,.50+.30*(v.r-.5),calm);
      float rough=1.-film;
      vec3 refl=vec3(0.);
      float drops=0.;
      if(wet>.5){
        vec2 warp=(n.xy-.5)*.15+(m.zw-.5)*.46+(v.wy-.5)*.28;
        // Preserve sharp glancing reflections in still pools. Coarser
        // patches scatter passing lights into vertical streaks.
        vec2 shift=warp*vec2(.008,.036)*(.35+rough*.87);
        if(quality>2.5)shift+=facets*vec2(.004,.019)*rough*rough;
        shift*=1.-warpDamping*calm;
        if(quality>.5&&d<12.){
          vec2 drop=ripple(q*1.28);
          // One ripple field avoids beating between two animated frequencies.
          drop*=(1.-smoothstep(.12,.5,shelter))*puddle*micro*(1.-smoothstep(7.,12.,d));
          shift+=drop*vec2(.009,.013);
          drops=length(drop)*(1.-glintDamping*roadWet);
        }
        vec2 reflectUV=clamp(uv+shift,.002,.998);
        vec2 delta=vec2(.00053,.0039+.0091*rough);
        if(quality>1.5)delta*=.66+rough*(.64+grazing*.63);
        refl=texture2D(reflection,reflectUV).rgb*.52;
        refl+=.24*(texture2D(reflection,reflectUV+delta).rgb+texture2D(reflection,reflectUV-delta).rgb);
        if(quality>1.5&&d<45.){
          vec2 tail=delta*(2.7+.77*rough);
          vec3 longLight=.5*(texture2D(reflection,reflectUV+tail).rgb+texture2D(reflection,reflectUV-tail).rgb);
          float peakLight=max(max(longLight.r,longLight.g),longLight.b);
          float nearby=1.-smoothstep(30.,45.,d);
          refl=mix(refl,longLight,(.16+.094*rough)*nearby);
          refl+=longLight*smoothstep(.06,.45,peakLight)*(.06+.085*rough)*grazing*nearby;
        }
      }
      float border=min(min(uv.x,uv.y),min(1.-uv.x,1.-uv.y));
      float fres=(.35+.65*grazing*grazing)*smoothstep(-.02,.028,border);
      float darkPatch=smoothstep(.41,.52,v.y*.84+m.w*.16);
      float grit=.57+.35*grain+.12*darkPatch+.14*v.a;
      float skin=1.+.39*gravel-(.1+.115*puddle)*wet-.15*tires;
      vec3 col=vec3(.011,.015,.026)*grit*skin*(1.-.37*wet);
      // Staggered granite with narrow mortar joints, flecks and bevels.
      vec2 tile=mat2(.946,-.324,.324,.946)*q*vec2(1.66,3.33);
      tile.x+=mod(floor(tile.y),2.)*.5;
      vec2 seam=fract(tile)-.5;
      float nearest=max(abs(seam.x),abs(seam.y));
      float groove=smoothstep(.45,.495,nearest)*detail*micro;
      float fleck=fract(dot(floor(tile),vec2(.345,.637)));
      vec3 stone=mix(vec3(.024,.025,.042),vec3(.079,.080,.109),.28+.54*f.g);
      stone*=.68+.22*grain+.23*mix(.5,fleck,detail)-.41*groove+
             .13*smoothstep(.429,.462,max(seam.x,seam.y))*detail*micro;
      col=mix(col,stone,pavement);
      float lightLevel=max(refl.r,max(refl.g,refl.b));
      float specular=mix(.58,1.22,smoothstep(.015,.27,lightLevel));
      vec3 bounce=refl*specular*(.245+.36*film-.018*tires)*fres*mix(.81+.18*grain,1.,.65*calm)*
           (1.-pavement*.72)*(1.-.6*groove);
      if(quality>1.5){
        float glint=clamp(max(refl.r,max(refl.g,refl.b))+roadLux*.4,0.,1.);
        bounce*=1.+.17*film+.44*gravel*rough;
        // Rim light and expanding rings catch the local neon colour.
        bounce+=(refl+vec3(.16,.24,.32))*glint*(.19*shore+.30*drops)*fres;
      }
      bounce=wetFilm(bounce,roadWet,film,m.b,detail);
      // Curbstones and slotted rain channel, then tactile safety paving.
      float kerb=strip(edge+.09,.094,aa);
      float gutter=strip(edge-.115,.085,aa);
      float join=1.-smoothstep(.008,.033,abs(fract((q.x+q.y)*1.17)-.5));
      col*=1.-(.50+.23*detail*join)*gutter;
      col+=vec3(.150,.156,.184)*kerb*(.74+.24*grain-.39*join*detail);
      ${pcPhase?'col*=1.-.16*strip(edge+.21,.10,aa);':''}
      float paving=strip(edge+.97,.135,aa)*max(f.g,design.weight*pavement);
      float rib=strip(abs(edge+.97)-.079,.013,.014)+strip(edge+.97,.014,.014);
      col=mix(col,vec3(.34,.189,.035)*(.72+.23*grain+detail*(.19*rib-.23*join)),paving*.81);
      // Worn paint exposes the underlying wet surface between brighter flakes.
      float sidePaint=strip(edge-.49,.072,aa);
      float orange=strip(sideDist,.106,laneAA)*track;
      float dash=strip(abs(sideDist)-3.32,.086,laneAA)*smoothstep(.875,.91,f.a)*track;
      float chips=(1.-smoothstep(.17,.36,n.w*.44+m.y*.56))*detail;
      float wear=.65+.19*grain+.20*v.z-.45*chips;
      float visibility=1.-smoothstep(40.,103.,d);
      float zebra=texture2D(roadCrossings,(q-vec2(56.,-24.))/vec2(160.,80.)).r;
      // R246 under the viaduct. Measure from the eastbound approach,
      // keeping both buffers clear of the turning circle and the ramp seam.
      if(tama.gate<.001 && ramp.gate<1. && q.x< -636. && q.x> -770. && q.y>660. && q.y<760.){
        vec2 local=q-vec2(-694.,702.);
        float along=dot(local,vec2(.942,-.335));
        float across=dot(local,vec2(.335,.942));
        float east=1.-step(12.,across);
        float offset=mix(21.15+.009*along-across,across+.35-.011*along,east);
        float activePaint=smoothstep(-70.,-57.,along)*(1.-smoothstep(42.,56.,along))
                          *smoothstep(1.,1.6,physicalEdge);
        float shoulder=offset-3.12;
        float rails=strip(abs(shoulder)-.83,.085,aa);
        float arrow=mod((east*2.-1.)*along+abs(shoulder)+1.8,3.6)-1.8;
        float chevron=strip(arrow,.205,aa)*strip(shoulder,.83,aa);
        float broken=strip(offset+1.61,.088,aa)*strip(mod(along,8.)-4.,1.68,aa);
        dash=max(dash,activePaint*max(max(rails,chevron),broken));
        col+=vec3(.048,.008,.005)*east*strip(offset+3.24,1.52,aa)*activePaint*(.6+.4*grain);
      }
      float white=visibility*max(max(max(sidePaint,mix(mix(dash,design.white,design.weight),full.white,full.gate)),naturalFix.y*(1.-full.gate)),zebra);
      float yellow=visibility*mix(mix(orange,design.yellow,design.weight),full.yellow,full.gate)*(1.-zebra);
      // Within the owned surface corridor, one profile paints all lines.
      // Fade only at the distant longitudinal/lateral extent; preserve zebra.
      float tamaOwner=smoothstep(.001,.18,tama.gate);
      white=mix(white,visibility*max(tama.white,zebra),tamaOwner);yellow*=1.-tamaOwner;white=mix(white,visibility*ramp.white,ramp.gate);yellow*=1.-ramp.gate;
      // Dark, textured paved separator rather than a flat grey slab.
      float medJoint=1.-smoothstep(.025,.13,abs(fract((q.x+q.y*.32)*.25)-.5));
      col=mix(col,vec3(.037,.048,.051)*(.64+.44*grain+.19*gravel-.22*medJoint),(1.-ramp.gate)*mix(mix(design.median,full.median,full.gate),tama.median,tama.gate));
      bounce*=1.-.52*(1.-ramp.gate)*mix(mix(design.median,full.median,full.gate),tama.median,tama.gate);
      col+=vec3(.078,.020,.010)*design.bus*(1.-ramp.gate)*(1.-tama.gate)*(.6+.4*grain);
      col+=vec3(.072,.018,.010)*tama.red*(1.-ramp.gate)*(.6+.4*grain);
      float marking=max(white,yellow);
      // Road markings share the same water film and illumination as the
      // asphalt, with worn glass beads and subdued reflections in the paint.
      float paintLight=(.65+.19*v.b+.11*grain-.09*tires)*wear;
      col=mix(col,vec3(.39,.435,.535)*paintLight,white);
      col=mix(col,vec3(.96,.38,.048)*paintLight,yellow);
      bounce=wetBalance(bounce,bounce,facadeDamping*roadWet,roadWet*(1.-marking),calm*(1.-marking));
      col+=bounce*(1.-.67*marking);
      col+=vec3(.029,.045,.069)*roadLux*(.76+.48*grain+.76*marking+.31*gravel);
      vec2 away=q-hero.xy,dir=vec2(sin(hero.z),-cos(hero.z));
      float forward=dot(away,dir),side=abs(dot(away,vec2(-dir.y,dir.x)));
      if(car>.5){
        // Twin dipped beams broaden gradually, with a warmer centre
        // and stronger retroreflection off the road markings.
        float nose=mix(2.24,1.80,elise), lamp=mix(.68,.61,elise);
        float reach=max(0.,forward-nose);
        float lobe=abs(side-lamp)/(.46+.21*reach);
        float front=smoothstep(0.,1.3,reach)*(1.-smoothstep(4.,23.,reach));
        float beam=front*(1.-smoothstep(.47,1.26,lobe));
        col+=vec3(.056,.082,.116)*beam*(.62+.36*grain+.56*marking);
        col+=vec3(.036,.036,.032)*front*(1.-smoothstep(.08,.69,lobe));
        if(quality>1.5){
          // Two separate bright centres and a broader, cool lateral falloff.
          // Their cones overlap at distance and lose energy over wet seams.
          float spread=.225+.086*reach;
          vec2 aim=(vec2(side,-side)-lamp-.014*reach)/spread;
          vec2 lamps=1./(1.+aim*aim*1.73);
          float hot=(lamps.x+lamps.y)*smoothstep(.28,2.75,reach)*
                    (1.-smoothstep(5.,24.,reach));
          float fringe=front*(1.-smoothstep(.53,1.95,lobe));
          float beads=1.+.37*gravel+.42*marking+.64*drops+.13*shore;
          col+=(vec3(.073,.089,.096)*hot+vec3(.012,.019,.033)*fringe)*
               beads*mix(.69,1.,step(2.5,quality));
        }
        // The Elise has two circular tail lamps on either side of a
        // shorter rear clam. Apply light about their actual contact points.
        float back=-forward-mix(2.30,1.83,elise);
        float source=mix(abs(side-.73),abs(abs(side-.525)-.10),elise);
        float pool=exp(-abs(back)*.85-source*3.8);
        float drag=abs(side-.73+.095*(m.b-.5)+.055*(n.r-.5));
        float swath=mix(drag,source,elise);
        float streak=smoothstep(-.05,.26,back)*(1.-smoothstep(.45,5.1,back))*
          (1.-smoothstep(.024,.21-.077*elise+.072*max(0.,back),swath))*(.49+.61*puddle);
        col+=vec3(.48,.006,.018)*(pool+.759*streak*wet)*(.39+.71*brake)*grain;
        if(quality>2.5){
          // The rear lamps skim the surface towards an observer behind the
          // car. Split the trail with the same aggregate as the neon.
          float nearTail=max(0.,back);
          float taper=1.-smoothstep(.32,4.7,nearTail);
          float ribbon=1.-smoothstep(.009,.063+.068*nearTail,abs(source+.045*facets.x));
          float glimmer=wet*smoothstep(.02,.24,back)*taper*ribbon*(.47+.58*puddle+.38*gravel);
          col+=vec3(.29,.012,.018)*1.1*glimmer*(.43+.84*brake);
        }
        vec2 shadow=vec2(side,forward)*mix(vec2(.69,.39),vec2(.79,.46),elise);
        col*=.52+.48*smoothstep(.52,1.19,length(shadow));
      }
      col=mix(col,vec3(.0194,.026,.065),smoothstep(59.,160.,d));
      gl_FragColor=vec4(col,1.);
      #include <colorspace_fragment>
    }`});
  const terrain=relief(asphalt);scene.add(terrain);scene.userData.roadPaint=true;
  const mirror=new T.PerspectiveCamera(),v=new T.Vector3(),up=new T.Vector3(0,1,0);
  const axis=new T.Vector3(),origin=new T.Vector3();
  let baked=false,rampMesh=null;
  function attachRamp(mesh){
    if(!mesh)return; rampMesh=mesh;mesh.material=asphalt;mesh.renderOrder=-1;
    const a=mesh.geometry.getAttribute("position"),cover=new Uint8Array(a.count);
    for(let i=0;i<a.count;i++)cover[i]=underDeck(a.getX(i),a.getZ(i),a.getY(i))?1:0;
    mesh.geometry.setAttribute("cover",new T.BufferAttribute(cover,1));
    mesh.geometry.setAttribute("roadLux",new T.BufferAttribute(new Float32Array(a.count),1));
  }
  function update(r,cam,s){
    if(uniforms.quality.value>=2&&!baked){
      bakeLampPools(scene,terrain);baked=true;
    }
    const c=s.car||s.man,x=c.x,z=c.z,L=5.5;
    uniforms.rainTime.value=s.reduce?0:(s.clock||0);uniforms.elise.value=s.car?.kind===4?1:0;
    uniforms.hero.value.set(x,z,c.a);uniforms.car.value=s.car?1:0;
    uniforms.brake.value=s.brake?1:0;uniforms.wet.value=s.rain?1:0;
    if(!s.rain)return;
    // Reflect the view around a local secant plane fitted across an 11m
    // neighborhood, instead of reflecting around an arbitrary fixed elevation.
    origin.set(x,ground(x,z),z);
    axis.set(ground(x-L,z)-ground(x+L,z),2*L,ground(x,z-L)-ground(x,z+L)).normalize();
    if(s.rampMirror&&c.y!=null){origin.y=c.y;axis.set(-Math.sin(c.a)*c.grade,1,Math.cos(c.a)*c.grade).normalize()}
    mirror.projectionMatrix.copy(cam.projectionMatrix);
    mirror.projectionMatrixInverse.copy(cam.projectionMatrixInverse);
    mirror.position.copy(cam.position).sub(origin).reflect(axis).add(origin);
    cam.getWorldDirection(v).reflect(axis);
    mirror.up.copy(up).reflect(axis).negate();
    mirror.lookAt(v.add(mirror.position));mirror.updateMatrixWorld();
    const before=r.getRenderTarget();
    terrain.visible=false;if(rampMesh)rampMesh.visible=false;
    try{r.setRenderTarget(rt);r.render(scene,mirror)}
    finally{r.setRenderTarget(before);terrain.visible=true;if(rampMesh)rampMesh.visible=true}
    uniforms.reverseVP.value.multiplyMatrices(mirror.projectionMatrix,mirror.matrixWorldInverse);
  }
  return {update,attachRamp,resize(w,h,level=1){
    uniforms.quality.value=level;
    // Keep both portrait and landscape reflection buffers under the same
    // area budget. Preserve the camera aspect even on a 3x Retina display.
    const scale=Math.min([.30,.42,.53,.62][level],Math.sqrt(1320000/Math.max(1,w*h)),
                         2160/Math.max(1,w,h));
    rt.setSize(Math.max(1,Math.floor(w*scale)),Math.max(1,Math.floor(h*scale)));
  }};
}
