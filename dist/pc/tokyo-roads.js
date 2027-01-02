import {pcGuide} from './road-guide.js'
import {paintPairedRoads} from './road-marking-pairs.js';
import {northMask} from './north-lines.js?v=33-road1'
import {cuts,cutMask} from './hibiya-cut.js'
import {shibaBed} from './shiba-underpass.js'
import {wells,wellMask} from './ginza-openings.js';
import {tourPaint,approach,stationSingle} from './tour-paint.js'
import {northExit} from './station-approach.js'
import {wetFilmGLSL,tuneStreet} from './wet-contrast.js'
import {surface} from './yuraku-through.js'
import {levelAt,lowEdge,grassHeight} from './moat-level.js'
import {traceRibbon} from './tokyo-ribbon.js';
import {nearBridge} from './district.js?v=club2';
// Tokyo • one continuous relief mesh per tile. Rasterizing *distances* to
// carriageways, not colours, gives sub-texel paint and seamless junctions.
import * as T from './three.js';
import {pcPhase} from './pc-quality.js';
import {ground} from './altitude.js';
import {collectLamps} from './tokyo-city.js?v=club2';
import {lightProbe} from './finish.js';

const {min,max,abs,sqrt,floor,ceil,round,hypot}=Math;
const SIZE=128, HALF=SIZE/2, ROW=SIZE*2+1, N=SIZE/2+1, RING=7;
const clamp=(x,lo,hi)=>min(hi,max(lo,x));
const cell=x=>floor((x+HALF)/SIZE);
const modulo=x=>(x%RING+RING)%RING;
const key=(i,j)=>modulo(i)+RING*modulo(j);
function grit(){
  const f=new Uint8Array(256*256*4);
  let r=15412;
  for(let i=0;i<f.length;i++){
    r=(Math.imul(r,1664525)+1013904223)>>>0;f[i]=r>>>24;
  }
  const t=new T.DataTexture(f,256,256);
  t.wrapS=t.wrapT=T.RepeatWrapping;t.generateMipmaps=true;
  t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.needsUpdate=true;
  return t;
}
// Under the tyres use exactly the car's tangent plane. Fade the correction
// back into the road profile outside the wheelbase, without moving a flyover
// above the car or the other carriageway below it.
const contact=`
  uniform vec4 driver;
  uniform vec3 travel;
  vec3 contactPoint(vec3 p){
    vec3 delta=p-driver.xyz;
    float fw=dot(delta.xz,travel.xy);
    float dy=fw*driver.w-delta.y;
    p.y+=dy*(1.-smoothstep(2.9,6.7,length(delta.xz)))*(1.-smoothstep(.6,1.65,abs(dy)));
    return p;
  }`;
const vertex=contact+`
  attribute vec4 relief;
  varying vec3 w;
  varying vec4 data;
  void main(){
    w=contactPoint(position);
    data=relief;
    gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);
  }`;
const fragment=`
  uniform highp sampler2D streets,stone,windows,wetScene;
  #ifndef BRIDGE
  uniform highp sampler2D northPaint,pairedPaint;
  uniform bool northTile;
  #endif
  uniform mat4 wetVP;
  #ifdef BRIDGE
  uniform vec2 dashPattern;
  #endif
  uniform float wetMix;
  uniform float roadTuning;
  uniform vec3 travel,haze;
  uniform vec4 driver;
  uniform vec2 lamp[4];
  uniform float density,rain,brake,timer,quality;
  varying vec4 data;
  varying vec3 w;
  #ifndef BRIDGE
  // RGBA8: B holds the marking class and five fractional distance bits.
  // Decode each tap before interpolation so flags never leak into distances.
  vec4 roadSample(vec2 at){
    vec4 f=floor(texture2D(streets,at)*255.+.5);
    float id=floor(f.b/32.);
    f.r+=mod(f.b,4.)*.25;
    f.g+=mod(floor(f.b/4.),8.)*.125;
    f.b=id<2.?id*3.:(id<4.?(id==2.?34.:78.):(id==4.?153.:244.));
    // Negative marking values carry three lanes without an extra lookup.
    if(id>=6.)f.b=id<7.?-34.:-78.;
    return f;
  }
  #endif
  float band(float x,float h,float aa){return 1.-smoothstep(h-aa,h+aa,abs(x));}
  float lobe(float x){return 1./(1.+x*x);}
  vec3 fogged(vec3 color,float d){
    float f=d*density;return mix(color,haze,1.-exp(-f*f));
  }
  float ripple(vec2 q){
    vec2 tile=floor(q);
    vec3 h=fract(tile.xyx*vec3(.103,.113,.137));
    h+=dot(h,h.zxy+19.19);
    h=fract((h.xxy+h.yzz)*h.zyx);
    vec2 r=fract(q)-.5-(h.xy-.5)*.31;
    float age=fract(timer*(.47+.35*h.x)+h.z);
    float radius=length(r);
    return band(radius-.4*age,.018,.028)*smoothstep(.01,.1,age)*(1.-smoothstep(.09,.74,age));
  }
  ${wetFilmGLSL}
  void main(){
    float dist=distance(cameraPosition,w);
    vec2 q=w.xz;
    #ifdef HIBIYA_CUT
    ${cutMask}
    #endif
    #ifdef GINZA_WELLS
    ${wellMask}
    #endif
    float detail=1.-smoothstep(12.,44.,dist);
    float visible=1.-smoothstep(57.,162.,dist);
    vec2 away=w.xz-driver.xz;
    float fw=dot(away,travel.xy);
    float side=abs(dot(away,vec2(-travel.y,travel.x)));
    float low=travel.z*(1.-smoothstep(.72,2.75,abs(w.y-driver.y-fw*driver.w)));
    float reach=max(0.,fw-1.79);
    float aim=smoothstep(.1,1.4,reach)*(1.-smoothstep(5.,31.,reach));
    float beam=aim*low*(lobe((side-.616)/(.28+.109*reach))+.61*lobe((side+.616)/(.32+.15*reach)));
    float edge,lane,halfW,mark,zebra,lux,park,sea,oneway,extra;
    float pairGate=0.,pairAcross=0.,pairInk=0.;
    float approachBar=0.,triple=0.;
    #ifdef BRIDGE
      if(data.y<0.){
        float joint=band(fract(data.z*.25)-.5,.009,.007);
        vec3 wall=vec3(.078,.101,.167)*(.75+.23*smoothstep(.08,.44,data.w)-.33*joint*detail);
        if(data.y< -2.5)wall*=1.6;
        else if(data.y< -1.5)wall*=.35;
        else wall+=vec3(1.24,.38,.027)*band(fract(data.z*.125)-.5,.009,.006)*band(data.w-.51,.067,.016);
        gl_FragColor=vec4(fogged(wall+vec3(.27,.31,.43)*beam,dist),1.);
        #include <colorspace_fragment>
        return;
      }
      lane=data.x;halfW=data.y;edge=halfW-abs(lane);
      mark=1.;oneway=step(.5,data.w);zebra=.47;park=0.;sea=0.;
      extra=band(fract(data.z*dashPattern.x)-.5,dashPattern.y,.027);
      lux=.75*lobe((fract(data.z/34.)-.5)*4.);
    #else
      // Explicit high-precision interpolation avoids mobile UNORM filtering
      // rounding lateral offsets to a decimetre at oblique viewing angles.
      vec2 cell=data.xy*257.-.5;
      vec2 base=(floor(cell)+.5)/257.,uv=fract(cell);
      vec2 tap=vec2(1./257.,0.);
      vec4 f=mix(mix(roadSample(base),roadSample(base+tap),uv.x),
                 mix(roadSample(base+tap.yx),roadSample(base+tap.xx),uv.x),uv.y);
      edge=(f.r-128.)*.0625;
      vec4 paired=texture2D(pairedPaint,data.xy);
      pairAcross=(paired.r*255.*256.+paired.g*255.-32768.)/4096.;
      pairGate=paired.b;pairInk=paired.a;
      // A narrow gap between two parallel, opposing OSM carriageways is
      // not a kerb. The continuous median replaces the raster seam only.
      edge=mix(edge,max(edge,1.62),pairGate);
      lane=(f.g-128.)*.1;
      halfW=abs(lane)+edge;
      triple=step(f.b,-1.);
      f.b=abs(f.b);
      mark=smoothstep(4.,37.,f.b);
      oneway=1.-smoothstep(85.,143.,f.b);
      extra=smoothstep(39.,70.,f.b)*oneway+smoothstep(164.,219.,f.b)*(1.-oneway);
      zebra=f.a/255.;
      approachBar=smoothstep(1.,2.,f.b)*(1.-smoothstep(3.,4.,f.b));
      lux=data.z;
      park=smoothstep(1.11,1.79,data.w);
      sea=1.-smoothstep(.1,.61,data.w);
    #endif
    float aa=clamp(.009+dist*.001,.009,.19);
    float bw=aa;
    #if __VERSION__ >= 300 || defined(GL_OES_standard_derivatives)
      aa=clamp(fwidth(edge)*.62,.007,.22);
      bw=clamp(fwidth(lane)*.62,.007,.19);
    #endif
    vec4 nearGrit=texture2D(stone,q*.266);
    vec4 tar=texture2D(stone,q*.049);
    vec4 bed=texture2D(stone,q*.0061);
    float grain=.54+.4*nearGrit.r+.31*tar.g+.21*bed.b;
    float pavement=1.-smoothstep(-aa,aa,edge);
    float shoulder=smoothstep(.21,.77,halfW-1.63);
    float multi=smoothstep(5.31,5.86,halfW);
    float spacing=mix(halfW,halfW*.5,multi);
    float track=abs(mod(abs(lane),max(.6,spacing))-.5*spacing);
    float tyre=band(track-.745,.143,.18)*mark*shoulder;
    float trench=band(edge-.19,.16,.14);
    float film=.65*bed.r+.31*tar.r+.04*nearGrit.b+.068*trench-.054*tyre;
    float pool=smoothstep(.383,.602,film);
    if(quality>1.5){
      vec4 pebbles=texture2D(stone,mat2(.6,-.8,.8,.6)*q*.139);
      grain+=detail*(pebbles.y-.5)*.33;
      pool=mix(pool,smoothstep(.454,.526,film+.044*(pebbles.w-.5)),.71);
    }
    // Median, lane dividers, chipped edge paint, zebra crossings, stop bars.
    float clearance=smoothstep(.31,.73,edge);
    float divider=band(lane,.079,bw)*smoothstep(2.74,3.16,halfW);
    float yellow=(1.-oneway)*divider*mark;
    float dashed=max(divider*oneway,multi*band(abs(lane)-spacing,.069,bw))*extra*mark;
    #ifndef BRIDGE
      dashed=mix(dashed,band(abs(lane)-halfW*.28,.077,bw)*extra*mark,triple);
    #endif
    float margin=band(edge-.438,.071,aa)*shoulder*mark;
    float crosswalk=band(fract(lane*1.06)-.5,.237,min(.24,bw*1.14))*smoothstep(.55,.705,zebra);
    float stop=1.-smoothstep(.188,.31,zebra);
    // Reserve the lower range for a single stop bar on the approach side.
    stop*=max(approachBar,smoothstep(.1,.48,-lane))*(1.-smoothstep(26.,54.,dist));
    float white=max(max(margin,dashed),max(crosswalk,stop)*clearance);
    #ifndef BRIDGE
      float centre=band(abs(pairAcross)-.17,.069,bw)*pairInk;
      white=max(max(margin,dashed)*(1.-pairGate),max(max(crosswalk,stop)*clearance,centre));
      yellow*=1.-pairGate;
    #endif
    #ifndef BRIDGE
    if(northTile){
      vec2 rel=q-vec2(6025.9,-2591.5);
      vec2 coord=(mat2(.96314,-.269,.269,.96314)*rel+18.)/128.;
      white=max(white,texture2D(northPaint,coord).r*smoothstep(.03,.22,edge));
    }
    #endif
    float paint=max(white,yellow)*visible;
    float wear=grain*(.63+.37*smoothstep(.157,.38,.49*nearGrit.w+.51*tar.b));
    vec3 luxColor=vec3(.049,.061,.085)*lux;
    vec3 paintColor=mix(vec3(.274,.316,.394),vec3(.68,.267,.032),yellow);
    vec3 color=(vec3(.015,.019,.033)+luxColor)*grain*(1.-.146*tyre-.115*pool*rain);
    color*=mix(vec3(1.),vec3(.31,.36,.425),rain);
    color=mix(color,(paintColor+luxColor*1.43)*wear,paint);
    color*=1.-.23*trench;
    float kerb=band(edge+.098,.098,aa);
    float curbJoin=band(fract((q.x+q.y)*.91)-.5,.014,.012);
    float paver=band(edge+1.02,.147,aa);
    float rib=band(abs(edge+1.02)-.084,.013,.014)+band(edge+1.02,.013,.014);
    vec2 tile=mat2(.946,.324,-.324,.946)*q*vec2(1.65,3.31);
    tile.x+=.5*mod(floor(tile.y),2.);
    vec2 seam=abs(fract(tile)-.5);
    float joint=smoothstep(.449,.495,max(seam.x,seam.y));
    float fleck=fract(dot(floor(tile),vec2(.345,.617)));
    vec3 sidewalk=(vec3(.053,.055,.083)+luxColor)*grain*(.83+.27*fleck-.397*joint*detail);
    sidewalk=mix(sidewalk,vec3(.251,.14,.028)*grain*(.87+.19*rib*detail),paver*shoulder);
    sidewalk=mix(sidewalk,vec3(.173,.184,.20)*grain*(1.-.41*curbJoin*detail),kerb);
    ${pcPhase?'sidewalk*=1.-.19*band(edge+.22,.11,aa);':''}
    vec3 vacant=mix(vec3(.022,.024,.041),vec3(.012,.037,.032),park)*(.57+.62*grain+.41*bed.b);
    // Continue jointed paving across wide setbacks. The shorter granite
    // courses follow the Marunouchi street grid and stop at grass and water.
    vec2 slab=mat2(.966,.259,-.259,.966)*q*vec2(1.11,1.88);
    slab.x+=.5*mod(floor(slab.y),2.);
    vec2 cut=abs(fract(slab)-.5);
    float mortar=smoothstep(.469,.498,max(cut.x,cut.y));
    float tone=fract(dot(floor(slab),vec2(.417,.291)));
    vec3 granite=(vec3(.041,.046,.063)+luxColor*.54)*(.91+tone*.19-.34*mortar*detail)*grain;
    vacant=mix(vacant,granite,(1.-park)*(1.-sea)*.77);
    // Warm gravel on the approach, deep grass with patches of reflected sky.
    if(q.x>4970. && q.x<5650.-(q.y+2400.)*.274 && q.y< -1820. && q.y> -2730.){
      float grit=nearGrit.r*.57+bed.b*.43;
      vec3 turf=mix(vec3(.009,.026,.024),vec3(.042,.095,.062),grit);
      float path=1.-smoothstep(4.,5.,abs(dot(q-vec2(5486.,-2144.),vec2(-.26,.966))));
      vacant=mix(turf*(.7+.52*grain),vec3(.081,.081,.094)*(.44+grit),max(path,1.-park));
    }
    sidewalk=mix(sidewalk,vacant,1.-smoothstep(-2.8,-1.75,edge));
    float water=sea*(1.-smoothstep(-2.1,-.69,edge));
    sidewalk=mix(sidewalk,vec3(.007,.014,.033)+.039*bed.b*vec3(.25,.46,1.),water);
    color=mix(color,sidewalk*(1.-rain*.22*(1.-water)),pavement);
    float wet=max(water,rain);
    #ifdef PC_ASPHALT
    // Stable metre-space grain. Each band uses the existing mipmapped stone
    // texture, with a different orientation to break up repeating patterns.
    // Water fills shallow depressions first. Paint is smoother than stone.
    float asphalt=rain*(1.-pavement)*(1.-water);
    float gritMask=asphalt*(1.-.83*paint);
    vec2 aggregate=texture2D(stone,mat2(.49,.36,-.36,.49)*q).rg-.5;
    vec4 chip=texture2D(stone,mat2(.093,-.053,.053,.093)*q)-.5;
    vec4 poolBed=texture2D(stone,mat2(.013,.007,-.007,.013)*q)-.5;
    float mottling=.66*(bed.g-.5)+.48*poolBed.r+.23*(tar.w-.5);
    float depthMark=mottling+.14*trench-.085*tyre;
    float filled=smoothstep(.088,.33,depthMark);
    float dryGrain=1.-.61*filled;
    float facets=((nearGrit.b-.5)*1.21+chip.x*.66+.33*(tar.b-.5)+1.06*aggregate.y)*dryGrain;
    float returnGain=clamp(.88+.80*mottling+.94*facets+.53*facets*facets+.11*tyre,.27,2.8);
    float speckle=mix(1.,returnGain,gritMask);
    vec2 slope=(vec2(1.04,.84)*(nearGrit.rg-.5)+.79*chip.yz+.58*(tar.zw-.5)+.38*aggregate+.38*poolBed.bg)*dryGrain;
    color*=1.+asphalt*mix(-.32+.14*facets+.18*mottling,-.28+.16*mottling,paint);
    #endif
    // The lightweight panorama covers distant or occluded streets.
    // Near the camera, sample the real reflected façades in linear colour.
    if(wet>.0){
      vec3 ray=(w-cameraPosition)/max(.05,dist);
      float grazing=1.-abs(ray.y);
      // Change the reflected layer only, retaining the underlying road texture.
      float roadMask=roadTuning*(1.-pavement)*(1.-paint);
      float calm=filmBlend*roadMask;
      float scatter=1.-warpDamping*calm;
      float broad=.50+.30*(bed.r-.5);
      pool=mix(pool,broad,calm);
    #ifdef PC_ASPHALT
      // Wet but rough stone reflects the lights in broken vertical bands.
      // Only the more saturated hollows keep a legible mirror image.
      pool=mix(pool,clamp(.35+.44*depthMark+.29*filled,.12,.96),gritMask);
    #endif
      float drop=0.;
      // Keep fine rain rings near the tyres. Let larger, world-locked
      // pools carry the distant colour without pixel-sized flashes.
      if(roadTuning<.5&&quality>1.5&&dist<11.)drop=ripple(q*1.55)*pool*(1.-smoothstep(5.,11.,dist));
      vec2 warp=(nearGrit.xy-.5)*mix(.33,.19,rain)+(tar.zw-.5)*.52+(bed.zy-.5)*.19;
      warp*=(1.29-.87*pool)*scatter;
    #ifdef PC_ASPHALT
      warp=mix(warp,.38*slope,gritMask);
    #endif
      warp+=drop*vec2(.045,.17);
      if(water>.01)warp+=.58*water*(texture2D(stone,q*vec2(.002,.036)+timer*vec2(.014,.057)).gb-.5);
      float angle=atan(ray.x,ray.z)*.15915494+.5;
      vec2 uv=vec2(angle,.521+abs(ray.y)*.87)+warp*vec2(.017,.17);
      vec3 glow=texture2D(windows,uv).rgb;
      vec3 refl=glow*(.070+.245*pool+.36*water)*(.20+.80*grazing*grazing);
      // Smooth pools on Marunouchi granite hold the silhouette of the
      // station. Keep the rough asphalt and distant streets unchanged.
      vec2 forecourt=mat2(.96639,-.25708,.25708,.96639)*(q-vec2(6109.,-2415.));
      float granite=(1.-smoothstep(112.,144.,abs(forecourt.y)))
                    *smoothstep(9.,24.,-forecourt.x)*(1.-smoothstep(110.,153.,-forecourt.x))
                    *(.54+.46*pavement)*rain;
      float still=granite*(.40+.60*smoothstep(.35,.61,film));
    #ifdef PC_ASPHALT
      still*=1.-gritMask;
    #endif
      float local=0.;
      if(wetMix>.5&&dist<82.){
        vec4 image=wetVP*vec4(w,1.);
        vec2 pos=image.xy/max(.01,image.w)*.5+.5;
        vec2 bounds=min(pos,1.-pos);
        local=smoothstep(.006,.070,min(bounds.x,bounds.y))*smoothstep(.05,.64,image.w)
              *(1.-smoothstep(50.,82.,dist))*(1.-.68*water);
        float rough=1.-pool;
        // Small ripples disrupt the image locally, while the larger pools
        // keep the window mullions and shop colours recognisable.
        vec2 bend=warp*vec2(.016,.096)*(.66+.34*detail);
        bend+=(nearGrit.zw-.5)*vec2(.0012,.006)*detail*scatter;
        bend*=1.-.83*still;
        bend.y+=still*drop*.005;
        vec2 st=pos+bend;
        vec2 stepUV=vec2(.00065,.005+.018*rough+.004*tyre)*(1.-.75*still);
        vec3 core=texture2D(wetScene,st).rgb;
        vec3 soft=.5*(texture2D(wetScene,st-stepUV).rgb+texture2D(wetScene,st+stepUV).rgb);
        vec3 light=mix(core,soft,.39+.18*rough);
    #ifdef PC_ASPHALT
        if(gritMask>.0){
          // A narrow transverse lobe and a longer vertical tail. Keep the
          // convolution weights normalized, independent of framebuffer size.
          vec2 broadTap=vec2(.004+.006*rough,.028+.046*rough);
          vec3 wings=texture2D(wetScene,st+broadTap).rgb+texture2D(wetScene,st-broadTap).rgb;
          broadTap*=vec2(-.79,.52);
          wings+=texture2D(wetScene,st+broadTap).rgb+texture2D(wetScene,st-broadTap).rgb;
          vec3 diffuse=.23*core+.35*soft+.105*wings;
          light=mix(light,diffuse,gritMask*(1.-.69*filled));
        }
    #endif
        float sheen=(.28+.72*grazing*grazing)*(.36+.39*pool-.079*tyre);
        // The real mirrored camera already contains the roof, lettering,
        // stone and window colours. Avoid adding a second row of lit bays.
        vec3 glass=mix(light*sheen,mix(core,soft,.28)*(.52+.25*pool),still);
        refl=mix(refl,glass,local*.96);
      }
      refl=wetFilm(refl,rain*(1.-pavement)*(1.-paint),pool,tar.b,detail);
      // Keep the mirrored city separate from the projected street lamps.
      vec3 facade=refl;
      float facadeCut=facadeDamping*roadTuning*(1.-pavement)*(1.-water);
      // Project the four closest lamps onto the wet film. Streaks point
      // towards the camera and broaden with the roughness of each patch.
      if(dist<38.){
        float eye=clamp(cameraPosition.y-driver.y,1.,8.);
        float u=eye/(eye+7.);
        vec3 tint=vec3(.33,.318,.306)*(1.-.7*local)*(1.-.12*rain);
        for(int i=0;i<4;i++){
          vec2 dir=lamp[i]-cameraPosition.xz;
          float span=max(.18,length(dir));dir/=span;
          vec2 pt=w.xz-cameraPosition.xz-dir*span*u+warp*.75;
          float wide=dot(pt,vec2(dir.y,-dir.x));
          float along=dot(pt,dir);
          float value=lobe(wide/(.153+.32*(1.-pool)))*lobe(along*.233)*(1.-smoothstep(32.,66.,span));
          refl+=tint*value*(.37+.89*pool)*(.44+tar.g)*vec3(1.,.905,.76);
        }
      }
      refl=wetBalance(refl,facade,facadeCut,roadMask,calm);
    #ifdef PC_ASPHALT
      // Restore a little colour from bright windows and signal lights
      // after the mobile highlight limiter. Keep the unlit pavement quiet.
      float intensity=max(facade.r,max(facade.g,facade.b));
      float lit=smoothstep(.012,.095,intensity);
      // Short dim sections in a streak come from the material, not time.
      float breaks=smoothstep(.055,.39,.74*poolBed.g-.67*(bed.r-.5)+.35*(tar.z-.5));
      float response=(1.-.45*breaks)*(1.-.12*(1.-lit));
      refl=mix(refl,(refl+facade*(.028+.90*lit))*speckle*response,asphalt);
    #endif
      color+=wet*refl*(1.-.73*pavement+.59*water+.64*still*pavement)*(1.-.65*paint)*mix(grain,1.,.65*calm)*(1.+.27*drop);
      #ifndef BRIDGE
      // Chuo-dori. Project the reflected ray onto the two illuminated shop
      // fronts and the rounded Wako corner. No additional texture reads.
      if(quality>.5 && abs(driver.x-5940.)<163. && abs(driver.z+1200.)<193. && dist<82.){
        vec2 along=vec2(-.655,.7556),normal=vec2(.7556,.655);
        vec2 street=q-vec2(6006.1,-1270.1);
        float run=dot(street,along),across=dot(street,normal);
        float look=dot(ray.xz,normal),sideSign=sign(look);
        float scale=(1.-.88*local)*(.325+.64*pool)*grain*wet*(1.-pavement*.68)*(1.-.65*paint)
                    *(1.-smoothstep(56.,82.,dist))*(1.-facadeCut);
        if(abs(across)<12. && abs(look)>.08 && run> -18. && run<252.){
          float depth=(11.9-across*sideSign)/abs(look);
          float x=run+depth*dot(ray.xz,along)+warp.x*3.;
          float h=abs(ray.y)*depth+warp.y*3.;
          float bay=abs(fract(x*.273)-.5);
          float glass=smoothstep(.021,.142,bay);
          float hem=lobe((h-4.6)*1.11)+.57*lobe((h-1.7)*.9);
          float lit=(.22+.78*glass)*hem+.26*lobe((h-8.)*.85);
          float fade=smoothstep(.08,.31,abs(look))*smoothstep(0.,14.,x)*(1.-smoothstep(212.,247.,x));
          float six=step(0.,look)*smoothstep(93.,117.,x)*(1.-smoothstep(201.,223.,x));
          float cool=(1.-six)*smoothstep(.4,.73,cos(floor(x/14.)*3.8+sideSign));
          vec3 shop=mix(vec3(.293,.144,.055),vec3(.074,.135,.203),cool);
          color+=shop*lit*fade*scale*(.82+.64*six);
        }
        if(ray.z<-.16 && q.y> -1319. && q.y< -1210.){
          float depth=(q.y+1319.8)/(-ray.z);
          float x=q.x-6022.5+ray.x*depth+warp.x*2.5;
          float h=-ray.y*depth+warp.y*2.5;
          float fade=(1.-smoothstep(11.,22.,abs(x)))*(1.-smoothstep(68.,123.,depth+dist));
          float beam=abs(fract(x*.276)-.5);
          float piers=(.21+.68*lobe(beam*5.))*(1.-smoothstep(16.,28.,h));
          float cornice=lobe((h-9.3)*1.05)+.54*lobe((h-4.6)*1.75);
          color+=vec3(.344,.221,.123)*(piers+cornice)*fade*scale;
        }
      }
      // Marunouchi. Intersect the reflected eye ray with the station facade.
      // Local U runs along the red brick wall, D into the station from the plaza.
      // The same roughness field as the asphalt breaks the light into puddles.
      if(abs(driver.x-6109.)<372. && abs(driver.z+2415.)<395.){
        vec2 axis=vec2(.96639,.25708),along=vec2(-axis.y,axis.x);
        vec2 plaza=q-vec2(6109.,-2415.);
        float u=dot(plaza,along),d=dot(plaza,axis),front=dot(ray.xz,axis);
        if(d< -9. && d> -311. && abs(u)<170. && front>.13){
          float depth=(-10.-d)/front;
          float span=dist+depth;
          float x=u+depth*dot(ray.xz,along);
          float h=w.y-3.25-ray.y*depth;
          float fade=(1.-smoothstep(119.,135.,abs(x)))*(1.-smoothstep(208.,372.,span))
                   *smoothstep(.13,.53,front)*smoothstep(0.,1.,depth);
          float wetStone=(1.-smoothstep(126.,151.,abs(u)))*pavement;
          // Broad aprons of light below the entrances illuminate the stone
          // even where no window is reflected directly toward the camera.
          float entrance=min(abs(u),abs(abs(u)-102.));
          color+=vec3(.21,.071,.017)*wetStone*lobe((d+13.)*.068)
               *(.23+.82*lobe(entrance*.072))*(.45+.61*pool)*grain;
          if(fade>.001 && h<66.){
            float rough=(.39+.69*(1.-pool))*(1.-.64*still);
            float X=abs(x+(warp.x+.22*(tar.w-.5))*rough*(1.7+.026*span));
            float H=h+warp.y*rough*(2.1+.105*depth);
            float end=abs(X-102.);
            float hall=1.-smoothstep(9.,14.,min(X,end));
            float roof=15.+max(0.,9.5-X*.56)+16.*(1.-smoothstep(0.,14.,end));
            float face=1.-smoothstep(roof-1.,roof+5.,H);
            float period=X<14.5?4.83333:(end<12.5?4.16667:3.125);
            float bay=X<14.5?X:(end<12.5?end:X-14.5);
            float lampLine=abs(fract(bay/(2.*period)+.5)-.5)*period*2.;
            float sash=abs(fract(bay/period)-.5)*period;
            float bar=lobe(lampLine/(.45+.33*rough));
            float panes=lobe(sash*1.83)*(.54+.46*cos(1.24*H));
            float apron=lobe((H-1.25)*.30);
            float cornice=lobe((H-15.-2.65*hall)*.76);
            vec3 light=(vec3(.23,.024,.015)+vec3(1.,.37,.11)*(.07*hall+.5*panes+.65*bar))*face;
            light+=vec3(1.,.61,.21)*(.5*cornice+apron*(.27+1.17*bar+.69*hall));
            light+=vec3(.48,.59,1.)*.19*face*smoothstep(17.,23.,H);
            float filmLight=(1.-(.67+.29*still)*local)*(.056+.40*pool+.16*still)*(.54+.91*tar.g)*grain;
            color+=light*wet*fade*filmLight*(1.-facadeCut)*(1.-.63*paint)*(1.+.23*drop)
                 *(.6+.4*smoothstep(1.5,10.,dist));
          }
        }
      }
      #endif
    }
    // Dipped headlights, rectangular taxi tail lamps and contact shadow.
    #ifdef PC_ASPHALT
    float headGain=mix(1.,max(.11,.315+.14*facets+.13*mottling),gritMask);
    beam*=headGain;
    aim*=headGain;
    #endif
    color+=(vec3(.126,.162,.192)*beam+vec3(.026,.029,.035)*aim*low*lobe(side/(.55+.23*reach)))
       *grain*(1.+.78*paint);
    float back=-fw-2.30;
    float gap=side-.728;
    float red=lobe(abs(gap)*5.2)*lobe(back*1.74);
    float rippleX=(tar.r-.5)*.124+(nearGrit.b-.5)*.068+(bed.g-.5)*.127;
    float streak=abs(gap+rippleX);
    float trace=smoothstep(.015,.35,back)*(1.-smoothstep(.47,5.5,back))
                 *lobe(streak/(.129+.043*abs(back)));
    vec3 stopLight=vec3(.56,.006,.016)*(.53+.85*brake)*grain*low;
    #ifdef PC_ASPHALT
    stopLight*=speckle;
    #endif
    color+=stopLight*(red+.97*trace*rain*(.39+.45*pool+.20*tar.b)*(1.-.67*paint));
    color*=1.-.53*low*(1.-smoothstep(.61,1.17,length(vec2(side*.81,fw*.43))));
    gl_FragColor=vec4(fogged(color,dist),1.);
    #include <colorspace_fragment>
  }`;

function topology(){
  const f=new Uint16Array((N-1)*(N-1)*6);
  for(let z=0,k=0;z<N-1;z++)for(let x=0;x<N-1;x++){
    const i=z*N+x;
    f[k++]=i;f[k++]=i+N;f[k++]=i+1;
    f[k++]=i+1;f[k++]=i+N;f[k++]=i+N+1;
  }
  return new T.BufferAttribute(f,1);
}
function tile(scene,base,index){
  const g=new T.BufferGeometry();
  const pos=new T.BufferAttribute(new Float32Array(N*N*3),3).setUsage(T.DynamicDrawUsage);
  const info=new T.BufferAttribute(new Float32Array(N*N*4),4).setUsage(T.DynamicDrawUsage);
  g.setAttribute('position',pos);g.setAttribute('relief',info);g.setIndex(index);
  const pixels=new Uint8Array(ROW*ROW*4);
  const paired=new Uint8Array(ROW*ROW*4);
  const pairedTex=new T.DataTexture(paired,ROW,ROW);
  pairedTex.magFilter=pairedTex.minFilter=T.LinearFilter;pairedTex.generateMipmaps=false;
  const tex=new T.DataTexture(pixels,ROW,ROW);
  tex.magFilter=tex.minFilter=T.NearestFilter;tex.generateMipmaps=false;
  const material=new T.ShaderMaterial({uniforms:{...base,streets:{value:tex},pairedPaint:{value:pairedTex},northTile:{value:false}},
    vertexShader:vertex,fragmentShader:fragment,extensions:{derivatives:true}});
  const mesh=new T.Mesh(g,material);mesh.visible=false;mesh.name='東京 • 地形と路面';
  scene.add(mesh);
  for(let v=0,p=0;v<N;v++)for(let u=0;u<N;u++,p++){
    info.array[4*p]=(4*u+.5)/ROW;
    info.array[4*p+1]=(4*v+.5)/ROW;
  }
  return {mesh,tex,pixels,paired,pairedTex,pos,info,lamps:[],deck:null,i:NaN,j:NaN};
}
// Keep road engineering and cartographic ground separate. The nearest
// carriageway supplies an exact linear height inside the lane. Blend to
// the DEM over five metres beyond the shoulder.
function paint(e,ox,oz,f,heights,score,joins,priority,plan){
  const dx=e.X-e.x,dz=e.Z-e.z,len=hypot(dx,dz);
  if(len<.001)return;
  const ux=dx/len,uz=dz/len,h=e.width*.5,r=h+5.5;
  const x0=e.x-ox,z0=e.z-oz,x1=e.X-ox,z1=e.Z-oz;
  const left=max(0,ceil(2*(min(x0,x1)-r))),right=min(ROW-1,floor(2*(max(x0,x1)+r)));
  const near=max(0,ceil(2*(min(z0,z1)-r))),far=min(ROW-1,floor(2*(max(z0,z1)+r)));
  if(left>right||near>far)return;
  const layout=plan?.layout(e.id)??tourPaint(e.id),start=layout?.[0]??e.apron??joins(e.i),end=layout?.[1]??e.exit??joins(e.j),y0=Math.fround(e.y),dy=Math.fround(e.Y)-y0;
  const zebra=e.rank>=2&&!e.bridge&&!e.tunnel;
  // In the shared road texture, Showa's tunnel dividers bleed through
  // Harumi-dori. Blank only the span under the Miharabashi crossing.
  const underMihara=e.tunnel&&(e.id===7||e.id===1584);
  const inv=plan?1/plan.period:.1,painted=plan?plan.dash[0]*inv:.42;
  const phase=(plan?.phase[e.id]??(e.x*ux+e.z*uz))*inv;
  const triple=plan?.three.has(e.id);
  const solid=triple?6:e.oneway?2:4,dashed=stationSingle(e)?solid:solid+1;
  const crossLen=clamp(len-.5*(start+end),0,4);
  const rad2=r*r;
  for(let v=near;v<=far;v++){
    const z=v*.5-z0;
    // Clip the scanline to the diagonal strip before sampling its caps.
    let lo=left,hi=right;
    if(abs(uz)>.04){
      const center=x0+z*ux/uz,margin=r/abs(uz);
      lo=max(left,ceil(2*(center-margin)));hi=min(right,floor(2*(center+margin)));
    }
    for(let u=lo,k=(v*ROW+lo)*4;u<=hi;u++,k+=4){
      const x=u*.5-x0,along=x*ux+z*uz,side=z*ux-x*uz;
      const t=min(len,max(0,along)),dd=along-t;
      const d2=side*side+dd*dd;
      if(d2>rad2)continue;
      const gap=dd===0?abs(side):sqrt(d2);
      const edge=h-gap;
      if(!((u|v)&3)){
        const p=(v>>2)*N+(u>>2);
        const weight=edge-.31*abs(dd);
        if(weight>score[p]){
          score[p]=weight;
          heights[p]=y0+dy*t/len;
        }
      }
      // Half the Harumi span including its stop bars, measured along the
      // street normal. Cap at zero clearance so surface lanes always win.
      const covered=underMihara&&abs((ox+.5*u-6204.85)*.719-(oz+.5*v+1112.425)*.695)<17.5;
      const value=min(covered?128:255,128+round(16*edge));
      if(value<=priority[k>>2])continue;
      priority[k>>2]=value;
      // Preserve overlap priority separately. Edge step 1/64 m, lateral step 1/80 m.
      const border=clamp(512+round(64*edge),0,1023);
      f[k]=border>>2;
      const lateral=clamp(1024+round(80*side),0,2047);
      f[k+1]=lateral>>3;
      let zone=1e4;
      if(start)zone=along-start;
      const first=!end||zone<len-along-end;
      if(end)zone=min(zone,len-along-end);
      let symbol=120;
      if(zebra&&zone>-.12&&crossLen>2.9){
        // Complementary signed distances keep stop lines distinct from
        // crosswalk edges through interpolation, even at oblique angles.
        const sep=min(zone-.15,3.08-zone);
        if(sep>-.27)symbol+=clamp(round((sep+.27)*162),0,135);
        else symbol-=clamp(round((.57-abs(zone-4.01))*227),0,120);
      }
      const skip=covered||layout?.[2]||zone<(zebra&&crossLen>2.9?4.56:.32);
      const cycle=phase+along*inv;
      let kind=skip||e.rank===0?0:!e.through&&cycle-floor(cycle)<painted?dashed:solid;
      if(layout&&symbol<120){
        if(!approach(e,first,side))symbol=120;
        else kind=1;
      }
      f[k+2]=(kind<<5)|((lateral&7)<<2)|(border&3);
      f[k+3]=symbol;
    }
  }
}
function illuminate(tile,x,z){
  const u=(x-tile.ox)*.5,v=(z-tile.oz)*.5;
  if(u>=0&&v>=0&&u<N-1&&v<N-1)tile.lamps.push({x,z});
  const dst=tile.info.array;
  for(let j=max(0,ceil(v-7));j<=min(N-1,v+7);j++)
    for(let i=max(0,ceil(u-7));i<=min(N-1,u+7);i++){
      const d2=(u-i)*(u-i)+(v-j)*(v-j);
      if(d2<49)dst[4*(j*N+i)+2]+=(1-d2/49)**2/(1+d2*.086);
    }
}
// At shared bridge nodes use a bisector rather than independent square
// end caps, so expansion joints remain closed on bends.
function wing(net,e,node,c,s){
  let x=c,z=s,h=e.width*.5,best=-.25;
  for(const link of net.links(node)){
    if(link.id===e.id)continue;
    const n=net.edge(link.id);if(!n?.bridge)continue;
    const dir=(node===e.j?1:-1)*(node===n.i?1:-1);
    const dx=n.X-n.x,dz=n.Z-n.z,f=dir/max(.01,hypot(dx,dz));
    const score=(c*dx+s*dz)*f;
    if(score>best){
      best=score;
      x=(c+dx*f)/(1+score);z=(s+dz*f)/(1+score);
      h=.25*(e.width+n.width);
    }
  }
  return {x:-z,z:x,h};
}
function bridges(list,net,material,scene,plan){
  if(!list.length)return null;
  const pos=[],attr=[],indices=[];
  for(const e of list){
    const dx=e.X-e.x,dz=e.Z-e.z,len=hypot(dx,dz);
    if(len<.05)continue;
    const c=dx/len,s=dz/len;
    const a=wing(net,e,e.i,c,s),b=wing(net,e,e.j,c,s);
    // Bridge dashes are centred at 5 m. Start on the 2.9 m shoulder of
    // that interval to continue the 0...4.2 m marks on the approach.
    const start=plan?.phase[e.id]
    const d=start==null?e.x*c+e.z*s:start+plan.dash[1]*.5;
    function point(which,side,offset,y,kind){
      const r=which?b:a,dist=side*(r.h+offset);
      pos.push((which?e.X:e.x)+dist*r.x,(which?e.Y:e.y)+y,(which?e.Z:e.z)+dist*r.z);
      attr.push(dist,kind?-kind:r.h,d+(which?len:0),kind?y:(e.oneway?1:0));
    }
    function face(side,inset,height,other,far,top,kind){
      const i=pos.length/3;
      point(false,side,inset,height,kind);point(true,side,inset,height,kind);
      point(true,other,far,top,kind);point(false,other,far,top,kind);
      indices.push(i,i+1,i+2,i,i+2,i+3);
    }
    face(-1,0,0,1,0,0,0);
    face(-1,.21,-.65,1,.21,-.65,2);
    if(nearBridge(e.x,e.z))continue;
    for(const side of [-1,1]){
      face(side,0,-.005,side,.04,.7,1);
      face(side,.04,.7,side,.21,.7,3);
      face(side,.21,.7,side,.21,-.65,2);
      face(side,.075,.81,side,.075,.945,3);
    }
  }
  if(!pos.length)return null;
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  g.setAttribute('relief',new T.Float32BufferAttribute(attr,4));
  g.setIndex(indices);g.computeBoundingSphere();
  const mesh=new T.Mesh(g,material);mesh.name='東京 • 橋梁';scene.add(mesh);return mesh;
}
function builder(scene,net,deck){
  const priority=new Uint8Array(ROW*ROW);
  const score=new Float32Array(N*N),heights=new Float32Array(N*N),bed=new Float32Array(N*N);
  const land=new Float32Array(9*9);
  return (slot,i,j,plan)=>{
    slot.i=i;slot.j=j;
    // Only the terrain tiles containing station entrances need a cutout.
    const material=slot.mesh.material;
    const portal=cuts.some(o=>abs(o.cx-i*SIZE)<HALF+o.len*.5+5&&abs(o.cz-j*SIZE)<HALF+o.len*.5+5);
    if(portal!==!!material.defines.HIBIYA_CUT){
      if(portal)material.defines.HIBIYA_CUT=1;
      else delete material.defines.HIBIYA_CUT;
      material.needsUpdate=true;
    }
    const cut=wells.some(o=>abs(o.x-i*SIZE)<HALF+5&&abs(o.z-j*SIZE)<HALF+5);
    if(cut!==!!material.defines.GINZA_WELLS){
      if(cut)material.defines.GINZA_WELLS=1;
      else delete material.defines.GINZA_WELLS;
      material.needsUpdate=true;
    }
    const ox=slot.ox=i*SIZE-HALF,oz=slot.oz=j*SIZE-HALF;
    material.uniforms.northTile.value=ox<6136&&ox+SIZE>5992&&oz< -2481&&oz+SIZE> -2615
    const segments=net.near(ox+HALF,oz+HALF,HALF+32).sort((a,b)=>a.id-b.id);
  surface(net,segments);
    const seen=new Map(),spans=[];
    function joins(node){
      if(seen.has(node))return seen.get(node);
      const links=net.links(node);
      let radius=0,major=0;
      if(links.length>=3)for(const p of links){
        const e=net.edge(p.id);
        if(e&&e.rank>0){radius=max(radius,e.width*.5+.52);major++}
      }
      if(major<3)radius=0;
      seen.set(node,radius);return radius;
    }
    const {pixels,pos,info}=slot;
    slot.lamps.length=0;
    pixels.fill(0);priority.fill(0);score.fill(-99);bed.fill(0);
    for(let v=0;v<N*N;v++)info.array[v*4+2]=0;
    for(const e of segments){
      if(e.bridge){
        if(cell((e.x+e.X)*.5)===i&&cell((e.z+e.Z)*.5)===j)spans.push(e);
        // Cut a shallow bed beneath the bridge approaches. Keep other roads
        // passing underneath in the same continuous tile as their neighbours.
        const dx=e.X-e.x,dz=e.Z-e.z,inv=1/max(.0001,dx*dx+dz*dz);
        const w=e.width*.5+2.5;
        for(let z=max(0,ceil((min(e.z,e.Z)-oz-w)*.5));z<=min(N-1,(max(e.z,e.Z)-oz+w)*.5);z++)
          for(let x=max(0,ceil((min(e.x,e.X)-ox-w)*.5));x<=min(N-1,(max(e.x,e.X)-ox+w)*.5);x++){
            const X=ox+2*x-e.x,Z=oz+2*z-e.z,t=clamp((X*dx+Z*dz)*inv,0,1);
            const fall=clamp((w-hypot(X-t*dx,Z-t*dz))*.43,0,1);
            const k=z*N+x;
            if(fall>0)bed[k]=max(bed[k],fall*max(.07,.12+ground(ox+2*x,oz+2*z)-e.y-t*(e.Y-e.y)));
          }
      }else{
        // The additional Hibiya surface strips use different edge records.
        // Keep a single input shape for the hot road-paint loop.
        const a=plan?plan.pave(northExit(e)):northExit(e);
        paint({x:a.x,z:a.z,X:a.X,Z:a.Z,y:a.y,Y:a.Y,width:a.width,id:a.id,i:a.i,j:a.j,
          apron:a.apron??null,exit:a.exit??null,rank:a.rank,bridge:!!a.bridge,
          tunnel:!!a.tunnel,oneway:!!a.oneway,through:!!a.through},
          ox,oz,pixels,heights,score,joins,priority,plan);
        collectLamps(e,(x,z)=>illuminate(slot,x,z));
      }
    }
    paintPairedRoads(slot.paired,ROW,ox,oz,segments,plan,joins);
    slot.pairedTex.needsUpdate=true;
    for(let z=0;z<=8;z++)for(let x=0;x<=8;x++)land[z*9+x]=net.land?.(ox+16*x,oz+16*z)??1;
    for(let v=0,k=0;v<N;v++)for(let u=0;u<N;u++,k++){
      const x=ox+2*u,z=oz+2*v;
      const a=min(u>>3,7),b=min(v>>3,7),p=b*9+a,h=u*.125-a,r=v*.125-b;
      const biome=(land[p]*(1-h)+land[p+1]*h)*(1-r)+(land[p+9]*(1-h)+land[p+10]*h)*r;
      const base=ground(x,z)-bed[k];
      const f=clamp(1+score[k]*.21,0,1);
      const bedY=base+(heights[k]-base)*f*f*(3-2*f);
      const y=x>4321&&x<4552&&z>303&&z<365?shibaBed(x,z,bedY):bedY;
      // Resolve bank edges on the same 8 m grid as the stone revetments.
      if(x>4100&&x<5840&&z< -1710&&z> -3900&&net.land){
        const X=floor(x/8)*8,Z=floor(z/8)*8,m=(x-X)/8,n=(z-Z)/8;
        const a=net.land(X,Z),b=net.land(X+8,Z),c=net.land(X,Z+8),d=net.land(X+8,Z+8);
        const water=((!a)*(1-m)+(!b)*m)*(1-n)+((!c)*(1-m)+(!d)*m)*n;
        info.array[4*k+3]=water>=.5?0:net.land(x,z)||1;
      }else info.array[4*k+3]=biome;
      const pool=levelAt(x,z);
      // Preserve the road bed. Only the basin drops below the DEM surface.
      if(pool&&f<.1)info.array[4*k+3]=0;
      pos.setXYZ(k,x,f<.1?(pool||grassHeight(x,z,y)):y,z);
    }
    if(slot.deck){scene.remove(slot.deck);slot.deck.geometry.dispose()}
    slot.deck=bridges(spans,net,deck,scene,plan);
    pos.needsUpdate=info.needsUpdate=slot.tex.needsUpdate=true;
    slot.mesh.geometry.computeBoundingSphere();slot.mesh.visible=true;
  };
}

// A soft-edged, depth-tested ribbon. Subdivide each road segment and use
// the exact triangle plane of the rendered tile on slopes and intersections.
function guidance(scene,cache,base){
  const g=new T.BufferGeometry(),maxPoints=750;
  const f=new T.BufferAttribute(new Float32Array(maxPoints*6),3).setUsage(T.DynamicDrawUsage);
  const side=new Float32Array(maxPoints*2),indices=new Uint16Array((maxPoints-1)*6);
  for(let i=0;i<maxPoints;i++){
    side[i*2]=-1;side[i*2+1]=1;
    if(i+1<maxPoints){
      const k=i*2;
      indices.set([k,k+1,k+2,k+1,k+2,k+3],i*6);
    }
  }
  g.setAttribute('position',f);g.setAttribute('offset',new T.BufferAttribute(side,1));
  g.setIndex(new T.BufferAttribute(indices,1));
  const mat=new T.ShaderMaterial({uniforms:base,side:T.DoubleSide,transparent:true,
    depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1.75,polygonOffsetUnits:-2,
    vertexShader:contact+`
      attribute float offset;
      varying vec2 v;
      void main(){
        vec3 w=contactPoint(position);w.y+=.034;
        v=vec2(offset,distance(cameraPosition,w));
        gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);
      }`,fragmentShader:`
      varying vec2 v;
      void main(){
        float l=abs(v.x);
        float a=(.22*(1.-smoothstep(.24,1.,l))+.35*(1.-smoothstep(.24,.51,l)))*(1.-smoothstep(75.,211.,v.y));
        gl_FragColor=vec4(.97,.857,.347,a);
        #include <colorspace_fragment>
      }`});
  mat.forceSinglePass=true;
  const mesh=new T.Mesh(g,mat);mesh.name='東京 • ナビ経路';mesh.frustumCulled=false;scene.add(mesh);
  function altitude(x,z,y){
    const i=cell(x),j=cell(z),slot=cache[key(i,j)];
    if(slot.i!==i||slot.j!==j)return y;
    const u=(x-slot.ox)*.5,v=(z-slot.oz)*.5;
    const a=clamp(floor(u),0,N-2),b=clamp(floor(v),0,N-2);
    const h=u-a,t=v-b,k=b*N+a,P=slot.pos;
    const r=h+t<1?P.getY(k)*(1-h-t)+P.getY(k+1)*h+P.getY(k+N)*t:
        P.getY(k+N+1)*(h+t-1)+P.getY(k+1)*(1-t)+P.getY(k+N)*(1-h);
    return abs(r-y)>.55?y:r;
  }
  let last=null,station=0;
  return s=>{
    const path=s.laneRoute;
    if(s.autoDrive||!path||s.laneIndex>=path.length-1){mesh.visible=false;last=null;return}
    if(path===last&&abs(s.laneD-station)<.48)return;
    last=path;station=s.laneD;
    let count=0;
    traceRibbon(s,230,.78,(px,y,pz,nx,nz)=>{
      if(count>=maxPoints)return;
      const x=nx*.284,z=nz*.284;
      f.setXYZ(2*count,px-x,altitude(px-x,pz-z,y),pz-z);
      f.setXYZ(2*count+1,px+x,altitude(px+x,pz+z,y),pz+z);
      count++;
    });
    f.needsUpdate=true;g.setDrawRange(0,max(0,count-1)*6);mesh.visible=count>1;
  };
}
export function makeRoads(scene,net,wet={wetScene:{value:null},wetVP:{value:new T.Matrix4()},wetMix:{value:0}},webgl2=true){
  const lamps=Array.from({length:4},()=>new T.Vector2());
  // One shared single-channel mask. Other neighbourhoods skip the sample.
  const ink=new T.DataTexture(northMask(pcGuide?.north,false),1024,1024,webgl2?T.RedFormat:T.LuminanceFormat)
  ink.generateMipmaps=true;ink.minFilter=T.LinearMipmapLinearFilter
  ink.magFilter=T.LinearFilter;ink.needsUpdate=true
  const base={...wet,northPaint:{value:ink},roadTuning:{value:0},stone:{value:grit()},windows:{value:lightProbe},lamp:{value:lamps},
    driver:{value:new T.Vector4()},travel:{value:new T.Vector3()},rain:{value:1},
    quality:{value:1},timer:{value:0},brake:{value:0},density:{value:.005},
    haze:{value:scene.fog?.color||new T.Color(0x383559)}};
  const span=pcGuide?.period??10
  base.dashPattern={value:new T.Vector2(1/span,pcGuide?pcGuide.dash[0]*.5/span:.207)}
  const deck=new T.ShaderMaterial({uniforms:base,defines:{BRIDGE:1},side:T.DoubleSide,
    vertexShader:vertex,fragmentShader:fragment,extensions:{derivatives:true}});
  const indices=topology(),cache=Array.from({length:RING**2},()=>tile(scene,base,indices));
  const rebuild=builder(scene,net,deck);
  const guide=guidance(scene,cache,base);
  let originX=NaN,originZ=NaN,queue=[],lastX=1e10,lastZ=1e10;
  const nearby=[];
  // The paint layout is fixed before the scene opens. Only the sampling
  // density changes with quality. Switching quality keeps the road tiles.
  const plan=pcGuide
  let pcRoad=false,detailInk
  function roadProgram(material){
    if(pcRoad)material.defines.PC_ASPHALT=1;
    else delete material.defines.PC_ASPHALT;
    material.needsUpdate=true;
  }
  return function update(s,dt){
    if(pcRoad!==(s.qualityLevel===3)){
      pcRoad=s.qualityLevel===3;
      if(pcRoad&&plan&&!detailInk){
        detailInk=new T.DataTexture(northMask(plan.north,true),2048,2048,ink.format);
        detailInk.generateMipmaps=true;detailInk.minFilter=T.LinearMipmapLinearFilter;
        detailInk.magFilter=T.LinearFilter;detailInk.anisotropy=8;detailInk.needsUpdate=true;
      }
      base.northPaint.value=pcRoad&&detailInk?detailInk:ink;
      roadProgram(deck);
      for(const slot of cache)roadProgram(slot.mesh.material);
    }
    const c=s.car,x=c.x,z=c.z,i=cell(x),j=cell(z);
    base.driver.value.set(x,c.y,z,c.grade||0);
    base.travel.value.set(Math.sin(c.a),-Math.cos(c.a),s.sight?0:1);
    base.quality.value=s.qualityLevel??1;base.brake.value=s.brake?1:0;
    base.rain.value=s.rain&&!s.road?.tunnel?1:0;
    base.roadTuning.value=tuneStreet(s)?1:0;
    base.timer.value=s.reduce?0:(s.clock||0);
    base.density.value=scene.fog?.density??.005;
    if(i!==originX||j!==originZ){
      originX=i;originZ=j;queue=[];
      for(let u=i-3;u<=i+3;u++)for(let v=j-3;v<=j+3;v++){
        const slot=cache[key(u,v)];
        if(slot.i!==u||slot.j!==v){
          const d2=(x-u*SIZE)**2+(z-v*SIZE)**2;
          queue.push({u,v,d2,slot});
        }
      }
      queue.sort((a,b)=>b.d2-a.d2);
    }
    // On spawn and teleport load the immediate neighbourhood synchronously.
    // Further tiles are built incrementally, well before entering view.
    let built=0;
    while(queue.length&&(built<1||queue[queue.length-1].d2<196*196)){
      const {slot,u,v}=queue.pop();rebuild(slot,u,v,plan);built++;
    }
    if(abs(x-lastX)+abs(z-lastZ)>1.3){
      lastX=x;lastZ=z;nearby.length=0;
      for(let u=i-1;u<=i+1;u++)for(let v=j-1;v<=j+1;v++){
        const tile=cache[key(u,v)];
        for(const lamp of tile.lamps){
          const dx=lamp.x-x,dz=lamp.z-z,d2=dx*dx+dz*dz;
          if(d2<74*74){lamp.d2=d2;nearby.push(lamp)}
        }
      }
      nearby.sort((a,b)=>a.d2-b.d2);
      for(let n=0;n<4;n++)lamps[n].set(nearby[n]?.x??x+300,nearby[n]?.z??z+300);
    }
    guide(s);
    return built>0;
  };
}
