import {ghostOpacity} from './traffic-ghost.js?v=73';
// One set of lamp positions drives the lenses, the wet road and the median.
// Keep the four nearest pairs for shading. More distant lenses are drawn
// together in a single depth-tested batch, without a render target per car.
import * as T from './three.js';
import {tourRoad} from './c1-path.js?v=ramp78';
import {OPPOSITE_PORTAL} from './c1-opposite.js?v=ramp78';

const pairs=4,capacity=20;
const nose=[2.296,2.016,2.29,2.30], height=[.606,.656,.640,.776];
const tone=[.04,.27,.75,1];
const declarations=`
  uniform vec4 lamps[${pairs}];     // front centre xz, source height, intensity
  uniform vec4 directions[${pairs}]; // travel xz, colour temperature, station
  uniform float roadHeight;
  vec3 bulb(float k){return mix(vec3(.60,.81,1.),vec3(1.,.81,.56),k);}
  float alongTrack(float a,float b){return mod(a-b+4800.,9600.)-4800.;}
`;

export const medianLight=declarations+`
  vec3 grazingLight(float d,float y){
    vec3 tint=vec3(0.);
    for(int i=0;i<${pairs};++i){
      float gap=alongTrack(directions[i].w,d);
      if(gap<0.||gap>35.)continue;
      vec2 ray=w.xz-lamps[i].xy;
      float offset=abs(dot(ray,vec2(-directions[i].y,directions[i].x)));
      float edge=1.-smoothstep(1.0,3.7,abs(offset-.12*gap));
      float sheen=band(y-.61,.034,.057);
      // Rain beads catch a brief highlight on the cap as a car passes.
      float bead=.56+.82*texture2D(grain,vec2(.22*d,.28*y)).g;
      float flash=lobe((gap-6.)*.28)*rain*sheen*bead;
      tint+=bulb(directions[i].z)*lamps[i].w*flash*edge*.52;
      tint+=bulb(directions[i].z)*lamps[i].w*edge*(.037+.27*sheen)
           *smoothstep(0.,7.,gap)*(1.-smoothstep(13.,35.,gap));
    }
    return tint;
  }
`;
export const roadLight=declarations+`
  vec3 headlights(float d,float wet,float film,vec4 rock,vec4 rough,float paint,float aa){
    vec3 result=vec3(0.);
    for(int i=0;i<${pairs};++i){
      vec4 lamp=lamps[i],dir=directions[i];
      float gap=alongTrack(dir.w,d);
      if(lamp.w<=0.||gap < -7.||gap>61.)continue;
      vec2 ray=w.xz-lamp.xy;
      float fwd=dot(ray,dir.xy),lat=abs(dot(ray,vec2(-dir.y,dir.x)));
      // Headlight pools follow the tangent of the car, not the bend ahead.
      float field=smoothstep(-.18,1.6,fwd)*(1.-smoothstep(5.,35.,fwd));
      float beam=lobe((lat-.61)/(.39+.13*max(fwd,0.)))+.4*lobe((lat+.61)/(1.+.084*max(fwd,0.)));
      vec3 tint=bulb(dir.z)*lamp.w;
      result+=tint*(.11+.21*paint)*field*beam*(.52+rock.x);
      if(wet<.01)continue;

      // Reflect the emitter below the road plane. The ray from the eye to
      // that virtual source intersects the film at a fraction h/(eye+h)
      // from the bumper. This also works for a low cockpit and a panned cam.
      vec2 eye=cameraPosition.xz-lamp.xy;
      float range=max(.01,length(eye));
      vec2 axis=eye/range;
      float facing=dot(dir.xy,axis);
      float power=smoothstep(.14,.91,facing)*(1.-smoothstep(68.,158.,range));
      if(power<=0.)continue;
      float u=lamp.z/(max(.58,cameraPosition.y-roadHeight)+lamp.z);
      float along=dot(ray,axis);
      float centre=range*u;
      float beyond=along-centre;
      float crosswise=dot(ray,vec2(axis.y,-axis.x));
      // Ripple and grain belong to the asphalt, so each moving light
      // picks out different puddles and leaves the broken streak behind.
      float ripple=(rough.g-.5)*.27+(rock.g-.5)*.074;
      float split=.618*(1.-u)*facing;
      float across=abs(abs(crosswise+ripple*(1.17-film)) - split);
      float width=.07+.15*(1.-film)+.0026*range+aa*.42;
      float stretch=1.28+.074*range+film*1.65;
      float core=lobe(across/width)*lobe((beyond+ripple*3.)/stretch);
      float fringe=lobe(across/(width*2.93))*lobe(beyond/(stretch*2.1));
      // A narrow path of glints joins each bulb to the specular peak.
      // At shallow angles the median can hide the peak, but the near
      // part of this path stays visible on the traffic side of the wall.
      float path=clamp(along/range,0.,1.);
      float ridge=abs(abs(crosswise+.082*(rock.y-.5)+.16*(rough.x-.5))-.618*(1.-path)*facing);
      float trail=lobe(ridge/(.068+.0025*range+aa*.34))*(1.-smoothstep(0.,stretch*1.35,beyond));
      float glint=(.38+.81*film)*(.38+1.08*rough.w)*(.53+.83*rock.b);
      float feather=smoothstep(-.35,.58,along)*(1.-smoothstep(43.,60.,gap));
      result+=wet*power*feather*glint*(1.-.47*paint)*
              (mix(tint,vec3(lamp.w),.48)*(core*1.58+trail*.74)+tint*.23*fringe);
    }
    return result;
  }
`;

const vertexShader=`
 attribute vec4 optics;
 varying vec2 q;
 varying vec3 tint;
 void main(){
   q=optics.xy;
   vec4 p=viewMatrix*vec4(position,1.);
   float z=max(0.,-p.z);
   p.xy+=q*(1.62+z*.008);
   p.z+=.045;
   tint=mix(vec3(.64,.84,1.),vec3(1.,.84,.61),optics.z)*optics.w*exp(-.000014*z*z);
   gl_Position=projectionMatrix*p;
 }`;
const fragmentShader=`
 varying vec2 q;
 varying vec3 tint;
 void main(){
   float r2=dot(q,q);
   float halo=.24/(1.+48.*r2)+.09/(1.+8.*r2);
   float streak=.37/(1.+19.*q.x*q.x+3900.*q.y*q.y);
   float lens=2.25/(1.+196.*q.x*q.x+1560.*q.y*q.y);
   gl_FragColor=vec4(tint*(halo+streak+lens)*(1.-smoothstep(.31,1.,r2)),1.);
 }`;

export function makeHeadlights(group,uniforms){
  const vectors=()=>Array.from({length:pairs},()=>new T.Vector4(0,0,0,0));
  const lamps=vectors(),directions=vectors(),near=[];
  Object.assign(uniforms,{lamps:{value:lamps},directions:{value:directions},roadHeight:{value:0}});
  const geom=new T.BufferGeometry(),idx=[];
  const buf=new T.InterleavedBuffer(new Float32Array(capacity*2*4*7),7).setUsage(T.DynamicDrawUsage);
  geom.setAttribute('position',new T.InterleavedBufferAttribute(buf,3,0));
  geom.setAttribute('optics',new T.InterleavedBufferAttribute(buf,4,3));
  for(let i=0;i<capacity*8;i+=4)idx.push(i,i+1,i+2,i,i+2,i+3);
  geom.setIndex(idx);
  const mesh=new T.Mesh(geom,new T.ShaderMaterial({vertexShader,fragmentShader,
    blending:T.AdditiveBlending,transparent:true,depthTest:true,depthWrite:false}));
  mesh.frustumCulled=false;mesh.name='C1 • paired headlights';group.add(mesh);
  const byDistance=(a,b)=>a.d-b.d;
  const data=buf.array;
  return s=>{
    const h=s.highway,car=s.car;
    uniforms.roadHeight.value=car?.y??0;
    near.length=0;
    let k=0;
    for(const b of h.oncoming||[]){
      if(!ghostOpacity(b)||b.deckLight===0||b.d<h.d-12||b.d>h.d+340||(b.tunnel&&h.tunnel))continue;
      near.push(b);
    }
    near.sort(byDistance);
    let count=0;
    for(const b of near){
      const fx=Math.sin(b.a),fz=-Math.cos(b.a),reach=nose[b.kind]+.078;
      const x=b.x+fx*reach,z=b.z+fz*reach,high=height[b.kind],y=b.y+high+reach*b.grade;
      const warm=tone[b.kind],dx=car.x-x,dz=car.z-z;
      const facing=(fx*dx+fz*dz)/Math.max(.01,Math.hypot(dx,dz));
      const gain=(b.deckLight??1)*Math.min(1,(340-b.d+h.d)/70,tourRoad?Math.max(0,(OPPOSITE_PORTAL+120-h.d)/70):1);
      if(count<pairs&&b.d-h.d<165){
        lamps[count].set(x,z,high,gain);
        directions[count++].set(fx,fz,warm,b.d%9600);
      }
      const intensity=gain*Math.min(1,Math.max(0,(facing+.05)*1.6));
      if(intensity<=0)continue;
      for(let side=-1;side<=1;side+=2){
        for(let i=0;i<4;i++){
          data[k++]=x-fz*.62*side;data[k++]=y;data[k++]=z+fx*.62*side;
          data[k++]=(i===0||i===3)?-1:1;data[k++]=i<2?-1:1;
          data[k++]=warm;data[k++]=intensity;
        }
      }
    }
    for(let i=count;i<pairs;i++)lamps[i].w=0;
    mesh.visible=k>0;geom.setDrawRange(0,k/28*6);
    if(k){buf.clearUpdateRanges();buf.addUpdateRange(0,k);buf.needsUpdate=true}
  }
}
