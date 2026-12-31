import {wetFilmGLSL} from './wet-contrast.js'
import {towerWindow} from './c1-tower.js?v=ramp78';
// Shuto expressway • all dimensions and road markings are in metres.
// Recycle nine slots across both directions. No extra render targets.
import {OPPOSITE,OPPOSITE_PORTAL,hasOpposite,splitDeck,leftScreen,section} from './c1-opposite.js?v=ramp78';
import {makeHeadlights,medianLight,roadLight} from './c1-headlights.js?v=ramp78';
import * as T from './three.js';
import {at,KASUMI_OPEN,CHIYODA_START,shibaTour,exitAt,cycle,cut,auxiliary,loopAt,laneSplit,branchStart,branchEnd} from './c1-path.js?v=ramp78';

const length=80, slots=9;
function grainTexture(){
  const n=new Uint8Array(256*256*4);
  let seed=15856;
  for(let i=0;i<n.length;i++){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;n[i]=seed>>>24;
  }
  const t=new T.DataTexture(n,256,256);
  t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;
  t.generateMipmaps=true;t.wrapS=t.wrapT=T.RepeatWrapping;t.needsUpdate=true;
  return t;
}
const vertexShader=`
  attribute vec4 track;
  varying vec4 v;
  varying vec3 w;
  void main(){
    v=track;w=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);
  }`;
const common=`
  uniform vec3 mist,hero;
  uniform float density,rain,level,timer,braking,taxi,c1Fx;
  uniform sampler2D grain;
  varying vec4 v;
  varying vec3 w;
  float pulse(float x,float period){return abs(mod(x+period*.5,period)-period*.5);}
  float band(float x,float radius,float aa){return 1.-smoothstep(radius-aa,radius+aa,abs(x));}
  float lobe(float x){return 1./(1.+x*x);}
  vec2 carAxes(){
    vec2 delta=w.xz-hero.xy;float si=sin(hero.z),co=cos(hero.z);
    return vec2(abs(dot(delta,vec2(co,si))),dot(delta,vec2(si,-co)));
  }
  // Overhead sources are staggered, with a much closer pitch inside.
  vec3 lightAt(float d,float x,float tunnel){
    float amber=lobe(pulse(d,48.)*.116)*lobe((x+3.)*.148);
    float white=lobe(pulse(d-24.,48.)*.116)*lobe((x-3.)*.148);
    vec3 sky=amber*vec3(.077,.058,.038)+white*vec3(.037,.057,.089);
    return mix(sky,vec3(.097,.069,.045)*(.65+.48*lobe(pulse(d,8.)*.39)),tunnel);
  }
  vec3 haze(vec3 c,float dist,float tunnel){
    float t=density*dist;
    return mix(c,mix(mist,vec3(.096,.067,.050),tunnel),1.-exp(-t*t));
  }
`;
const paving=common+roadLight+wetFilmGLSL+`
  void main(){
    bool incoming=v.x>4.8;
    float x=incoming?v.x-${OPPOSITE}:v.x,d=v.y,tunnel=max(0.,v.z),curve=v.w;
    float dist=distance(cameraPosition,w);
    float nearPart=1.-smoothstep(24.,62.,dist);
    float xa=min(.14,.006+.00096*dist),da=.018+min(2.6,.0005*dist*dist);
    #if __VERSION__ >= 300 || defined(GL_OES_standard_derivatives)
      xa=clamp(.58*fwidth(x),.006,.19);
      da=clamp(.58*fwidth(d),.012,3.8);
    #endif
    float lateral=abs(x);
    float lane=abs(lateral-1.78);
    float roadWet=rain*(1.-tunnel);
    vec2 uv=vec2(x,d);
    vec4 rock=texture2D(grain,uv*vec2(.28,.25));
    vec4 rough=texture2D(grain,uv*vec2(.073,.03125));
    vec4 patina=texture2D(grain,uv*vec2(.0085,.003125));
    float tires=band(abs(lane-.76),.19,.19);
    float verge=smoothstep(3.65,4.62,lateral);
    float powder=1.+.49*(rock.x-.5)+.37*(rough.r-.5)+.22*(patina.g-.5);
    float film=.37*rough.z+.63*patina.r-.054*tires+.08*verge;
    float water=smoothstep(.39,.62,film);
    if(level>1.5){
      vec4 stone=texture2D(grain,uv*vec2(.185,.125)+vec2(0.,.084));
      powder+=nearPart*.27*(stone.w-.5);
      water=mix(water,smoothstep(.46,.53,film+.055*(stone.g-.5)),.51);
    }
    if(c1Fx>.5&&level>1.5){
      // Finer aggregates and shallow longitudinal film variation, never new geometry.
      float wetTrack=texture2D(grain,vec2(x*.68,d*.049)).r;
      powder+=nearPart*.16*(rock.a-.5);
      water=mix(water,smoothstep(.31,.69,film+.14*(wetTrack-.5)),.45);
    }
    vec3 lux=lightAt(d,incoming?-x:x,tunnel);
    float trackWear=1.-.14*tires-.32*verge-.12*roadWet*water;
    vec3 color=(vec3(.019,.024,.043)+lux*.63)*powder*trackWear;
    color*=mix(vec3(1.),vec3(.35,.42,.50),roadWet);

    // Eight-metre lane dividers and retroreflective edge strips. Solid
    // amber dividers and short approach bars mark sharper curves.
    float turn=smoothstep(.0038,.0069,abs(curve));
    float dash=band(pulse(d-5.,20.),4.,da);
    float stripe=band(x,.085,xa)*mix(dash,1.,turn);
    float edge=band(lateral-3.62,.099,xa);

    if(!incoming&&x<0.&&v.z<-.1)edge*=dash;
    float bars=band(abs(lane-1.47),.112,xa)*band(pulse(d,4.),.7,da)*turn;
    float tip=mod((incoming?-d:d)+144.,160.);
    float stem=band(lane,.098,xa)*band(tip-3.5,2.9,da);
    float head=band(lane-(8.1-tip)*.219,.126,xa)*band(tip-6.57,1.65,da);
    float arrow=max(stem,head)*(1.-smoothstep(46.,106.,dist));
    float paint=max(max(stripe,edge),max(bars,arrow));
    float flecks=smoothstep(.18,.35,.54*rock.b+.46*rough.a);
    vec3 pigment=mix(vec3(.39,.445,.52),vec3(.76,.30,.052),turn*stripe);
    color=mix(color,pigment*(.53+3.4*lux)*(.58+.42*flecks)*powder,paint);
    // Ribbed expansion plates, shoulder drain slots and a thin binder seam.
    float joint=pulse(d-10.,40.);
    float drain=band(lateral-4.39,.134,xa);
    float slat=band(pulse(d,.12),.028,da);
    float metal=band(joint,.104,da)*(1.-smoothstep(.10,.42,da));
    color*=1.-.26*drain-.52*drain*slat*nearPart-.12*band(lateral-1.20,.017,xa)*nearPart;
    color=mix(color,vec3(.065,.076,.089)*(.21+.84*band(joint-.07,.022,da)),metal);

    vec2 car=carAxes();
    float reach=max(0.,car.y-1.8);
    float lighting=smoothstep(.04,1.7,reach)*(1.-smoothstep(5.,37.,reach));
    float lamp=lobe((car.x-.62)/(.27+.109*reach))+.54*lobe((car.x+.62)/(.33+.14*reach));
    if(!incoming)color+=vec3(.125,.154,.18)*lighting*lamp*powder*(1.+.97*paint);
    float shadow=smoothstep(.55,1.18,length(car*vec2(.82,.437)));
    // Compute the mirror footprint of each row of luminaires in deck
    // coordinates. Only the longitudinal component stretches over rough tar.
    if(roadWet>.001 || tunnel>.01){
      float eye=max(.68,cameraPosition.y-w.y);
      float u=clamp(eye/(eye+7.95),.096,.57);
      // Use the local tangent to project the camera.
      vec2 sight=cameraPosition.xz-w.xz;
      float camX=x+dot(sight,vec2(cos(hero.z),sin(hero.z)));
      float camD=d+dot(sight,vec2(sin(hero.z),-cos(hero.z)));
      float jitter=(rough.g-.5)*.52+(rock.g-.5)*.21;
      if(level>1.5&&tunnel>.0)jitter+=(texture2D(grain,vec2(.037*x,d*.0625+timer*.015)).g-.5)*.17;
      // Open road highlights follow the same water as the pavement.
      jitter*=1.-.27*roadWet;
      float xMirror=x-camX*(1.-u)+jitter*(1.32-water);
      if(incoming)xMirror=-xMirror;
      float dMirror=d-camD*(1.-u)+jitter*1.88;
      float spread=.135+.215*(1.-water)+.013*min(31.,dist);
      float stroke=(.55+.89*water)*(.39+rough.w)*(1.+(rock.z-.5)*(1.-.46*roadWet));
      float warm=lobe((xMirror+3.03*u)/spread)*lobe(pulse(dMirror,48.*u)/(1.45+u*3.8));
      float cool=lobe((xMirror-3.03*u)/spread)*lobe(pulse(dMirror-24.*u,48.*u)/(1.45+u*3.8));
      float sheen=(.54+.46*smoothstep(1.,7.,dist))*(1.-smoothstep(18.,64.,dist));
      // Hot cores sit in a broader amber / LED reflection on the film.
      float amber=lobe((xMirror+3.03*u)/(spread*.40))*lobe(pulse(dMirror,48.*u)/2.04);
      float led=lobe((xMirror-3.03*u)/(spread*.40))*lobe(pulse(dMirror-24.*u,48.*u)/2.04);
      vec3 spec=warm*vec3(.32,.16,.042)+cool*vec3(.089,.193,.35)
                +amber*vec3(.48,.307,.141)+led*vec3(.23,.35,.47);
      spec+=vec3(.011,.018,.037)*water;
      // Elevated road has lamp reflections but no mirrored facade layer.
      if(c1Fx>.5&&level>1.5){
        float streak=1.0+.46*(rough.b-.5);
        float wash=lobe((xMirror+3.03*u)/(spread*.65))*lobe(pulse(dMirror,48.*u)/(2.9+u*5.6));
        float coldWash=lobe((xMirror-3.03*u)/(spread*.65))*lobe(pulse(dMirror-24.*u,48.*u)/(2.9+u*5.6));
        spec+=streak*(wash*vec3(.23,.12,.04)+coldWash*vec3(.064,.14,.26))*water;
        sheen*=1.24;
      }
      vec3 lampFilm=wetFilm(spec*stroke*sheen,1.-paint,water,rough.g,nearPart);
      color+=lampFilm*wetFlashGain(lampFilm,roadWet*(1.-paint))*roadWet*(1.-paint*.58);
      color+=vec3(.091,.059,.033)*lobe((abs(xMirror)-3.6*u)/spread)*tunnel*stroke*sheen;
    }
    float back=-car.y-mix(1.78,2.30,taxi);
    float red=abs(abs(car.x-mix(.54,.73,taxi))-.104*(1.-taxi));
    float tail=lobe(red*8.)*lobe(back*1.8);
    float trace=smoothstep(.08,.25,back)*(1.-smoothstep(.28,5.6,back))*lobe((red+.063*(rough.g-.5))/(.073+.054*taxi+.049*abs(back)));
    color+=vec3(.54,.006,.012)*(.52+.85*braking)*powder*(tail+.97*trace*roadWet*(.44+.64*water));
    if(c1Fx>1.5&&level>1.5){
      float trail=smoothstep(.1,.8,back)*(1.-smoothstep(1.4,11.,back));
      color+=vec3(.19,.006,.014)*(.55+.45*braking)*trail*lobe(red/(.10+.046*abs(back)))*roadWet*water;
    }
    color*=.48+.52*shadow;
    if(incoming&&tunnel<.5&&dist<175.){
      color+=headlights(d,roadWet,water,rock,rough,paint,xa)*(1.-smoothstep(128.,175.,dist));
    }
    // Recessed reflective studs beside the paint. Their projected width
    // stays visible in the middle distance without drawing separate meshes.
    float stud=band(lateral-3.84,.052+xa*.42,xa)*band(pulse(d-3.,8.),.095+da*.29,da);
    float pearl=band(lateral-.165,.034,xa)*band(pulse(d+1.,20.),.081,da);
    color+=(vec3(1.54,.64,.086)*stud+vec3(.64,.89,1.1)*pearl)*(1.-smoothstep(35.,82.,dist));
    gl_FragColor=vec4(haze(color,dist,tunnel),1.);
    #include <colorspace_fragment>
  }`;

// Material numbers for each strip of the bridge cross-section.
const CONCRETE=0,CAP=1,BEAM=2,STEEL=3,TRIM=4,SCREEN=5,TILE=6,SOFFIT=7,
      LED=8,SODIUM=9,AMBER=10,REDFACE=11,MINT=12,HAZARD=13,CHEVRON=14,MEDIAN=15;
const structure=common+medianLight+`
  void main(){
    float d=v.x,y=v.y,k=v.z,tunnel=v.w;
    float dist=distance(cameraPosition,w);
    float detail=1.-smoothstep(17.,80.,dist);
    float aa=.012+min(.23,dist*.0015);
    #if __VERSION__ >= 300 || defined(GL_OES_standard_derivatives)
      aa=clamp(.52*fwidth(d),.006,.37);
    #endif
    vec3 c=vec3(.0);
    if(k>15.5){c=k<16.5?vec3(.42,.052,.026):vec3(.035,.152,.43);}
    else if(k>14.5){
      float seam=band(pulse(d,4.),.016,aa);
      float cap=smoothstep(.55,.59,y);
      float fleck=texture2D(grain,vec2(.048*d,.063*y)).r;
      c=(vec3(.043,.056,.084)+lightAt(d,4.7,0.)*.52)*(.71+.34*fleck+.7*cap);
      c*=.51+.49*smoothstep(.03,.56,y)-.24*seam;
      c+=grazingLight(d,y)*(1.-smoothstep(46.,142.,dist));
    }else if(k<7.5){
      vec4 n=texture2D(grain,vec2(d*.0625,y*.051));
      vec4 grime=texture2D(grain,vec2(d*.015625,y*.002));
      vec3 lux=lightAt(d,0.,tunnel);
      vec2 car=carAxes();
      float beam=smoothstep(2.,7.,car.y)*(1.-smoothstep(9.,33.,car.y))*lobe(car.x/(1.+.157*max(0.,car.y)));
      float rear=lobe((car.y+2.)*.65)*lobe(car.x*.59);
      vec3 spill=vec3(.18,.23,.31)*beam*band(y-.68,1.,1.)+vec3(.35,.01,.02)*rear*(.48+braking);
      vec3 lit=vec3(.036,.046,.082)+lux*1.65+spill;
      float wear=.96+.25*(n.g-.5)+.34*(grime.r-.5);
      float joint=band(pulse(d,4.),.019,aa)*detail;
      if(k<.5){
        c=lit*(.48+.38*smoothstep(.04,.63,y))*(1.-.62*joint);
        c*=1.-.54*band(y-.132,.038,.015)-.24*band(y-.66,.009,.012);
        float bolt=band(pulse(d-.27,2.),.026,aa)*band(y-.49,.026,.012);
        c+=vec3(.086,.094,.127)*bolt*detail;
      }else if(k<1.5)c=lit*1.34;
      else if(k<2.5)c=lit*.23;
      else if(k<3.5)c=lit*.79+lux*.84;
      else if(k<4.5)c=lit*1.68+vec3(.031,.04,.063);
      else if(k<5.5){
        float rib=band(pulse(y,.48),.026,.015);
        float mesh=band(pulse(y,.048),.008,.009)*detail;
        c=lit*vec3(.43,.59,.64)*(.99-.38*mesh-.43*rib);
        c+=vec3(.012,.025,.037)*grime.b;
      }else if(k<6.5){
        float grout=max(band(pulse(d,.57),.009,aa),band(pulse(y,.31),.007,.009));
        float banding=band(y-1.37,.153,.015);
        c=lit*vec3(1.,.92,.76)*(1.04-.43*grout*detail);
        c=mix(c,vec3(.014,.088,.088),banding*.85);
        c*=.76+.24*smoothstep(1.3,3.6,y);
        c+=vec3(.32,.198,.092)*lobe(pulse(d,8.)*.61)*smoothstep(2.7,5.8,y);
      }else{
        c=lit*vec3(.28,.245,.21)*(1.-.71*joint);
        c+=vec3(.046,.028,.015)*lobe(pulse(d,8.)*.58);
      }
      c*=wear;
    }else if(k<8.5)c=vec3(2.65,3.22,3.8);
    else if(k<9.5)c=vec3(3.5,2.35,1.15);
    else if(k<10.5)c=vec3(1.83,.39,.016);
    else if(k<11.5)c=vec3(.62,.012,.016);
    else if(k<12.5)c=vec3(.045,1.54,.95);
    else if(k<13.5)c=mix(vec3(.012,.015,.017),vec3(.88,.38,.022),step(.5,fract(y*2.4)));
    else c=mix(vec3(.87,.8,.70),vec3(.93,.043,.008),band(pulse(d+abs(y-1.57),.84),.23,aa));
    gl_FragColor=vec4(haze(c,dist,tunnel),1.);
    #include <colorspace_fragment>
  }`;
const flareVertex=`
  attribute vec4 track;
  varying vec3 tint;
  varying vec2 q;
  uniform float density;
  void main(){
    vec4 p=viewMatrix*vec4(position,1.);
    q=track.xy;
    p.xy+=q*track.z;
    p.z+=min(.53,track.z*.39);
    float k=track.w,t=density*p.z;
    tint=(k<.5?vec3(.31,.54,1.):k<1.5?vec3(1.,.58,.21):k<2.5?vec3(1.,.25,.012):vec3(.09,1.,.68))*exp(-t*t);
    gl_Position=projectionMatrix*p;
  }`;
const flareFragment=`
  varying vec3 tint;
  varying vec2 q;
  void main(){
    float r2=dot(q,q);
    float mask=1.-smoothstep(.23,1.,r2);
    float core=.67/(1.+r2*219.)+.102/(1.+r2*11.);
    float streak=.168/(1.+2200.*q.y*q.y+11.*q.x*q.x);
    gl_FragColor=vec4(tint*mask*(core+streak),1.);
  }`;

// Quads share immutable topology. Refill a slot only when the car crosses
// its boundary. All other updates change just the shared shader uniforms.
function topology(capacity){
  const a=new Uint16Array(capacity*6);
  for(let i=0,j=0;i<capacity*4;i+=4){
    a[j++]=i;a[j++]=i+1;a[j++]=i+2;a[j++]=i;a[j++]=i+2;a[j++]=i+3;
  }
  return new T.BufferAttribute(a,1);
}
function batch(parent,mat,indices,name){
  const data=new T.InterleavedBuffer(new Float32Array(indices.count/6*4*7),7).setUsage(T.DynamicDrawUsage);
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.InterleavedBufferAttribute(data,3,0));
  g.setAttribute('track',new T.InterleavedBufferAttribute(data,4,3));
  g.setIndex(indices);g.boundingSphere=new T.Sphere(new T.Vector3(),61);
  const m=new T.Mesh(g,mat);m.name=name;parent.add(m);
  let i=0;const f=data.array;
  return {
    push(x,y,z,u,v,k,l){f[i++]=x;f[i++]=y;f[i++]=z;f[i++]=u;f[i++]=v;f[i++]=k;f[i++]=l},
    finish(center,extended){
      if(i>f.length || i%28)throw Error('C1 '+name+' quad capacity');
      g.setDrawRange(0,i/28*6);m.visible=i>0;
      g.boundingSphere.center.set(center.x,center.y,center.z);
      g.boundingSphere.radius=extended?440:61;
      data.clearUpdateRanges();if(i)data.addUpdateRange(0,i);
      data.needsUpdate=true;i=0;
    }
  };
}
function fill(slot,start){
  const {road,wall,glow}=slot;
  // Wrap pattern coordinates only at a common multiple of their periods,
  // preserving mm-scale precision even after many laps.
  const phase=((start%9600)+9600)%9600;
  const frames=[];
  for(let i=0;i<=length;i+=2){
    const p=loopAt(start+i);
    frames.push({p,s:Math.sin(p.a),c:Math.cos(p.a),d:phase+i,t:p.tunnel?1:0});
  }
  let a,b;
  function point(frame,x,y,k,z=0){
    const {p,s,c,d,t}=frame;
    if(x< -4.45&&x> -6.25&&frame.extra&&y>=-.7&&y<8.6&&k<16)x-=frame.extra;
    wall.push(p.x+x*c+z*s,p.y+y+z*p.grade,p.z+x*s-z*c,d+z,y,k,t);
  }
  function strip(x,y,u,v,k){
    point(a,x,y,k);point(a,u,v,k);point(b,u,v,k);point(b,x,y,k);
  }
  function surface(f,x){
    const {p,s,c,d,t}=f;
    road.push(p.x+c*x,p.y,p.z+s*x,x,d,t-(f.extra||0),p.curve);
  }
  function beam(x,y,u,v,width,depth,k){
    const nx=-(v-y),ny=u-x,r=width*.5/Math.hypot(nx,ny);
    const dx=nx*r,dy=ny*r,h=depth*.5;
    function cap(z){
      point(a,x-dx,y-dy,k,z);point(a,x+dx,y+dy,k,z);
      point(a,u+dx,v+dy,k,z);point(a,u-dx,v-dy,k,z);
    }
    cap(-h);cap(h);
    for(const side of [-1,1]){
      const X=x+dx*side,Y=y+dy*side,U=u+dx*side,V=v+dy*side;
      point(a,X,Y,k,-h);point(a,U,V,k,-h);point(a,U,V,k,h);point(a,X,Y,k,h);
    }
    point(a,u-dx,v-dy,k,-h);point(a,u+dx,v+dy,k,-h);
    point(a,u+dx,v+dy,k,h);point(a,u-dx,v-dy,k,h);
  }
  function face(x,y,u,v,k,z=-.071){
    point(a,x,y,k,z);point(a,x,v,k,z);point(a,u,v,k,z);point(a,u,y,k,z);
  }
  function panel(x,y,w,h,k){
    point(a,x,y,k,-w/2);point(a,x,y+h,k,-w/2);
    point(a,x,y+h,k,w/2);point(a,x,y,k,w/2);
  }
  function spot(x,y,r,k){
    const {p,c,s}=a;
    const X=p.x+x*c,Y=p.y+y,Z=p.z+x*s;
    glow.push(X,Y,Z,-1,-1,r,k);glow.push(X,Y,Z,1,-1,r,k);
    glow.push(X,Y,Z,1,1,r,k);glow.push(X,Y,Z,-1,1,r,k);
  }
  // The C1 reference stays on the main deck in both modes. Clip the
  // ramp to the open left edge until the two rails separate.
  function exitDeck(d){
    const main=a,next=b
    function ramp(k,f){
      const p=exitAt(k)
      return {p,c:Math.cos(p.a),s:Math.sin(p.a),t:0,d:f.d}
    }
    a=ramp(d,a);b=ramp(d+2,b)
    function inner(e,f,k){
      if(k>=branchStart+104)return surface(e,4.71)
      road.push(f.p.x-f.c*4.71,f.p.y,f.p.z-f.s*4.71,-laneSplit(k)-4.71,f.d,0,e.p.curve)
    }
    surface(a,-4.71);inner(a,main,d);inner(b,next,d+2);surface(b,-4.71)
    strip(-4.85,-.42,4.85,-.42,BEAM)
    for(const side of [-1,1]){
      if(side>0&&d<branchStart+104)continue
      const x=side*4.7,h=d>=branchEnd-32?.18:.78
      strip(x,-.45,x,h,CONCRETE)
      strip(x,h,x+.26*side,h,TRIM)
      if(d<branchEnd-32){
        strip(x,.86,x,1.01,STEEL)
        if(d%4===0)beam(x,h,x,1.04,.116,.12,CAP)
        if(d%8===0)face(x-.076,.69,x+.076,.81,side>0?AMBER:LED)
      }
    }
    if(d%48===0&&d<branchEnd-60){
      beam(-4.82,.1,-4.82,7.3,.14,.14,STEEL)
      beam(-4.82,7.3,-2.84,7.63,.13,.2,TRIM)
      beam(-3.7,7.48,-2.8,7.58,.09,.23,LED)
      spot(-3.2,7.5,2.3,0)
    }
    a=main;b=next
  }
  // Expansion joints, a shadowed box girder and flared pier heads.
  function flyover(d,mid,span,dir){
    const f=k=>{
      const t=(k-mid)/span
      return [4+dir*25*t+7*t*t,10.9+2.1*t]
    }
    const [x,y]=f(d),[u,v]=f(d+2)
    function rib(i,h,j,l,m){
      point(a,x+i,y+h,m);point(a,x+j,y+l,m)
      point(b,u+j,v+l,m);point(b,u+i,v+h,m)
    }
    rib(-5.6,0,5.6,0,SOFFIT)
    for(const sign of [-1,1]){
      rib(sign*5.6,0,sign*5.6,1.94,CONCRETE)
      rib(sign*5.6,1.94,sign*5.6,2.07,TRIM)
      for(const k of [1.2,4.1]){
        rib(sign*k,0,sign*k,-1.15,BEAM)
        rib(sign*k,-1.15,sign*(k+.53),-1.15,STEEL)
      }
    }
    if(d%40===0){
      const support=x<4?-11:21
      beam(support,-21,support,y-2.2,2.05,2.35,CONCRETE)
      beam(support,y-3.7,support+3,y-1.85,1.45,2.4,CAP)
      beam(support,y-3.7,support-3,y-1.85,1.45,2.4,CAP)
      beam(Math.min(support-4,x-5),y-1.79,Math.max(support+4,x+5),y-1.79,1.25,2.53,CONCRETE)
    }
  }
  // Translate the opposite batch without changing lane coordinates in
  // the pavement shader. Adjacent slots share the same boundary frame.
  function lowerFrame(f,k){
    const {dx,drop}=section(k),p=f.p;
    return {...f,p:{...p,x:p.x+dx*f.c,z:p.z+dx*f.s,y:p.y-drop}};
  }
  function oppositeDeck(chain,tunnel,portal,bend,split,gap){
    const mid=OPPOSITE/2,fence=OPPOSITE+4.7;
    // One asphalt batch. Track x stays in the player's frame; the shader
    // folds it about the second centre and reverses the direction arrows.
    surface(a,mid+.10);surface(a,OPPOSITE+4.71);
    surface(b,OPPOSITE+4.71);surface(b,mid+.10);
    const mouth=false;
    if(!tunnel){
      strip(mid-.12,-.67,fence+.45,-.67,BEAM);
      if(chain%40===0){
        beam(mid,-1.46,fence+.2,-1.46,1.58,2.3,CONCRETE);
        beam(OPPOSITE,-2.16,OPPOSITE,-30,2.28,2.13,BEAM);
      }
    }
    // Tapered concrete median with a wet coping and inset reflectors.
    strip(mid-.23,-.03,mid-.20,.17,MEDIAN);
    strip(mid-.20,.17,mid-.113,.61,MEDIAN);
    strip(mid-.113,.61,mid+.113,.61,MEDIAN);
    strip(mid+.113,.61,mid+.23,-.03,MEDIAN);
    if(gap){
      strip(mid-.12,.61,mid-.12,1.74,CONCRETE);
      strip(mid-.12,1.74,mid+.12,1.74,CAP);
      strip(mid+.12,1.74,mid+.12,.61,CONCRETE);
      strip(fence+.26,.8,fence+.26,3.6,CONCRETE);
      strip(fence+.26,3.6,fence+.56,3.6,TRIM);
    }
    if(chain%8===0&&!tunnel&&!gap&&!split){
      beam(mid,.61,mid,.754,.14,.115,STEEL);
      face(mid-.064,.641,mid+.064,.735,AMBER,-.068);
      spot(mid,.692,.39,2);
    }
    strip(fence-.04,-.04,fence+.13,.80,CONCRETE);
    strip(fence+.13,.80,fence+.43,.80,CAP);
    strip(fence+.43,.80,fence+.43,-.69,BEAM);
    if(tunnel||mouth){
      // A second bore. The wall between the bores occludes the lamps.
      strip(mid+.19,.55,mid+.19,4.54,TILE);
      strip(mid+.19,4.54,OPPOSITE-3.25,6.24,SOFFIT);
      strip(OPPOSITE-3.25,6.24,OPPOSITE+3.25,6.24,SOFFIT);
      strip(OPPOSITE+3.25,6.24,fence,4.54,SOFFIT);
      strip(fence,4.54,fence,.77,TILE);
      if(chain%8===0){
        for(const sign of [-1,1]){
          const X=OPPOSITE+sign*3.84;
          beam(X,5.25,X-sign*.27,5.52,.105,2.13,SODIUM);
          spot(X,5.2,1.8,1);
        }
      }
      if(mouth&&chain===OPPOSITE_PORTAL-2)face(mid+.14,-.15,fence+.19,6.4,BEAM,1.99);
    }else{
      strip(fence+.078,1.02,fence+.078,1.155,STEEL);
      strip(fence+.078,1.155,fence+.211,1.155,TRIM);
      if(chain%4===0)beam(fence+.15,.79,fence+.15,1.035,.11,.11,STEEL);
      if(chain%8===0)face(fence-.01,.84,fence+.13,.97,REDFACE);
      if(!split&&chain%48===0){
        beam(fence+.16,.79,fence+.16,7.51,.132,.147,STEEL);
        beam(fence+.16,7.5,fence-.43,8,.13,.12,STEEL);
        beam(fence-.43,8,fence-1.78,8.14,.116,.12,TRIM);
        beam(fence-1.13,7.988,fence-2.02,7.988,.13,.53,SODIUM);
        spot(fence-1.58,7.91,3.11,1);
      }
      if(!split&&(chain%48===24||chain%48===-24)){
        beam(mid,.61,mid,1.47,.21,.23,STEEL);
        beam(mid,1.45,mid,7.52,.126,.136,STEEL);
        for(const sign of [-1,1]){
          beam(mid,7.49,mid+.61*sign,7.98,.115,.125,STEEL);
          beam(mid+.61*sign,7.98,mid+1.81*sign,8.14,.099,.118,TRIM);
          beam(mid+1.28*sign,8,mid+2.18*sign,8,.108,.47,LED);
          spot(mid+1.73*sign,7.93,2.76,0);
        }
      }
      if(bend&&a.p.curve<0&&chain%8===4){
        beam(fence,.78,fence,1.92,.078,.09,STEEL);
        panel(fence-.045,1.22,2.53,.68,CHEVRON);
      }
    }
    if(portal||(mouth&&chain===OPPOSITE_PORTAL-28)){
      beam(mid-.22,6.83,fence+.95,6.83,1.22,1.35,CAP);
      beam(mid-.22,7.53,fence+1.08,7.53,.21,1.61,STEEL);
      beam(fence+.48,-.34,fence+.48,6.3,.955,1.31,CAP);
      face(fence-.02,.8,fence+.35,3.1,HAZARD,-.69);
      if(mouth)beam(mid,.25,mid,6.34,.35,1.06,CAP);
    }
  }
  for(let i=0;i<length;i+=2){
    a=frames[i/2];b=frames[i/2+1];
    const chain=start+i;

    const d=cycle(chain),branch=d>=branchStart&&d<branchEnd+48
    if(branch)exitDeck(d)
    a.extra=auxiliary(d);b.extra=auxiliary(d+2)
    surface(a,-4.71);surface(a,4.71);surface(b,4.71);surface(b,-4.71);
    if(a.extra||b.extra){
      function edge(f){
        const x=-4.71-f.extra
        road.push(f.p.x+x*f.c,f.p.y,f.p.z+x*f.s,-4.71,f.d,0,f.p.curve)
      }
      edge(a);surface(a,-4.71);surface(b,-4.71);edge(b)
      const x=-3.61-a.extra,u=-3.61-b.extra
      point(a,x,.016,CAP);point(a,x-.16,.016,CAP)
      point(b,u-.16,.016,CAP);point(b,u,.016,CAP)
      if(d>=10800&&d<11224){
        if(d%16<8){
          strip(-2.2,.017,-1.35,.017,17)
          strip(-5.7,.017,-4.85,.017,16)
        }
      }
    }
    for(const [mid,span,dir] of [[4460,146,1],[11210,164,1],[15400,180,-1],[17860,136,1]]){
      if(d>=mid-span&&d<mid+span)flyover(d,mid,span,dir)
    }
    if(cut(d)){
      for(const x of [!shibaTour&&d>=12940&&d<13300?-28.9:-5.36,14.95]){
        if(!shibaTour&&x<0&&d>=13300&&d<13560)continue
        strip(x,-1,x,6.68,CONCRETE)
        strip(x,6.68,x+.28,6.68,TRIM)
        strip(x,6.72,x,7.58,SCREEN)
        if(d%8===0)beam(x,0,x,7.6,.2,.25,STEEL)
      }
      for(const bridge of [12360,12520,12760,12880,13500,13648]){
        if(d>=bridge-9&&d<bridge+9){
          strip(-6,7.65,16,7.65,SOFFIT)
          if(d===bridge-8||d===bridge+8){
            beam(-6,8.04,16,8.04,.78,.44,STEEL)
            beam(-6,8.89,16,8.89,.15,.12,TRIM)
            for(let x=-6;x<=16;x+=2)beam(x,8.38,x,8.9,.09,.09,TRIM)
          }
        }
      }
    }
    const tunnel=a.t===1;
    const portal=a.t!==(i?frames[i/2-1].t:Number(at(start-2).tunnel));
    const bend=Math.abs(a.p.curve)>.005;
    const twin=hasOpposite(chain);
    const split=splitDeck(d),gap=d>=KASUMI_OPEN&&d<CHIYODA_START;
    if(twin){
      const upperA=a,upperB=b;
      if(split){a=lowerFrame(a,d);b=lowerFrame(b,d+2)}
      oppositeDeck(chain,tunnel,portal,bend,split,gap);
      a=upperA;b=upperB;
    }
    if(portal){
      // Concrete portal, black/yellow reveal and a row of recessed lamps.
      beam(-5.74,6.83,5.74,6.83,1.22,1.35,CAP);
      beam(-5.86,7.53,5.86,7.53,.21,1.61,STEEL);
      face(-4.68,6.26,4.68,6.49,BEAM,-.688);
      for(let r=-3;r<=3;r++){
        face(r*1.4-.19,6.30,r*1.4+.19,6.43,SODIUM,-.698);
        spot(r*1.4,6.35,.63,1);
      }
    }
    if(tunnel){
      strip(-3.25,6.24,3.25,6.24,SOFFIT);
      if(chain%16===0)beam(-3.29,6.168,3.29,6.168,.132,.21,BEAM);
    }else{
      strip(-5.13,-.67,5.13,-.67,BEAM);
      if(chain%40===0){
        beam(-4.96,-1.46,4.96,-1.46,1.58,2.3,CONCRETE);
        if(split&&d>=8760&&d<=9160){
          // Cantilever from the outside of both carriageways.
          beam(-6.32,-1.46,-4.68,-1.46,1.58,2.3,CONCRETE);
          beam(-6.32,-1.46,-6.32,-30,1.9,2.13,BEAM);
        }else beam(0,-2.16,0,-30,2.28,2.13,BEAM);
      }
    }
    for(const side of [-1,1]){
      const S=side;
      if(S>0&&twin&&!tunnel&&!portal&&!split)continue;
      if(branch&&S<0&&d<branchStart+104)continue
      if(branch&&S<0&&d===branchStart+104){
        beam(-4.99,.02,-4.99,1.44,.58,.64,HAZARD)
        face(-5.22,1.45,-4.76,1.91,AMBER,-.34)
        spot(-4.94,1.68,1.81,2)
      }
      // Cast concrete parapet with angled toe, reveal, metal cap and rail.
      strip(S*4.67,-.025,S*4.74,.21,CONCRETE);
      strip(S*4.74,.21,S*4.84,.79,CONCRETE);
      strip(S*4.84,.79,S*5.14,.79,CAP);
      strip(S*5.14,.79,S*5.14,-.68,BEAM);
      strip(S*4.815,.935,S*4.815,1.067,STEEL);
      strip(S*4.815,1.067,S*4.966,1.067,TRIM);
      if(!tunnel&&!cut(d)){
        strip(S*4.73,.48,S*4.59,.59,STEEL)
        strip(S*4.59,.59,S*4.73,.68,TRIM)
        strip(S*4.73,.68,S*4.59,.76,STEEL)
        strip(S*4.59,.76,S*4.73,.82,TRIM)
      }
      if(chain%4===0)beam(S*4.94,.79,S*4.94,1.068,.101,.115,STEEL);
      if(chain%8===0){
        face(S*4.788,.795,S*4.957,.94,BEAM);
        face(S*4.81,.811,S*4.934,.92,S<0?LED:AMBER,-.08);
        spot(S*4.83,.86,.42,S<0?0:2);
      }
      if(portal){
        beam(S*5.26,-.37,S*5.26,6.24,1.01,1.35,CAP);
        face(S*4.76,.84,S*5.075,3.05,HAZARD,-.683);
        beam(S*4.83,4.67,S*3.22,6.31,.32,1.31,CAP);
      }
      if(tunnel){
        // Ceramic lining, coved ceiling, cable trays, twin lighting rows.
        strip(S*4.975,.785,S*4.975,4.57,TILE);
        strip(S*4.975,4.57,S*3.25,6.24,SOFFIT);
        strip(S*4.957,4.42,S*4.79,4.48,TRIM);
        strip(S*4.79,4.48,S*4.79,4.62,BEAM);
        strip(S*4.175,5.21,S*3.75,5.63,BEAM);
        strip(S*2.36,6.24,S*2.36,6.046,BEAM);
        strip(S*2.36,6.046,S*2.22,6.046,STEEL);
        if(chain%8===0){
          beam(S*4.132,5.126,S*3.742,5.517,.129,2.36,STEEL);
          beam(S*4.05,5.104,S*3.726,5.429,.08,2.14,SODIUM);
          spot(S*3.85,5.25,2.19,1);
        }
        if(chain%64===0){
          panel(S*4.92,1.12,1.6,1.42,BEAM);
          panel(S*4.90,1.17,1.48,1.28,REDFACE);
          panel(S*4.87,2.59,.89,.255,MINT);
          spot(S*4.8,2.68,.83,3);
        }
      }else{
        if(gap&&S<0){
          strip(-5.08,.79,-5.08,4.7,CONCRETE);
          strip(-5.08,4.7,-5.44,4.7,TRIM);
          strip(-5.19,4.7,-5.19,5.38,SCREEN);
          if(d%4===0)beam(-5.14,4.7,-5.14,5.42,.085,.095,STEEL);
        }
        const screened=split?S<0&&leftScreen(d):!gap&&!cut(d)&&!branch&&!(S>0&&towerWindow(chain))&&(Math.floor(chain/80)+(S<0?2:0))%5===1;
        if(screened){
          strip(S*5.01,.79,S*5.01,3.44,SCREEN);
          strip(S*5.01,3.44,S*4.79,3.99,SCREEN);
          strip(S*4.79,3.99,S*4.68,4.01,TRIM);
          if(chain%4===0){
            beam(S*4.96,1.04,S*4.96,3.46,.127,.14,STEEL);
            beam(S*4.96,3.46,S*4.74,4.0,.116,.14,STEEL);
          }
        }
        if(!(branch&&d>branchEnd-80)&&(chain%48===(S<0?0:24) || (S>0 && chain%48===-24))){
          const pole=S*4.83;
          beam(pole,.79,pole,1.39,.245,.24,STEEL);
          beam(pole,1.37,pole,7.45,.13,.135,STEEL);
          beam(pole,7.42,S*4.38,7.97,.117,.123,STEEL);
          beam(S*4.38,7.97,S*3.05,8.18,.097,.118,TRIM);
          beam(S*3.59,8.135,S*2.59,8.135,.198,.57,STEEL);
          beam(S*3.53,8.006,S*2.657,8.006,.11,.47,S<0?SODIUM:LED);
          spot(S*3.08,7.944,3.32,S<0?1:0);
        }
      }
      if(bend&&Math.sign(a.p.curve)===-S&&chain%8===4){
        beam(S*4.734,.784,S*4.734,1.92,.078,.089,STEEL);
        panel(S*4.655,1.228,2.53,.684,CHEVRON);
      }
    }
  }
  const c=frames[length/4].p;
  const extended=cycle(start)+length>=branchStart&&cycle(start)<branchEnd+48;
  road.finish(c,extended);wall.finish(c,extended);glow.finish(c,extended);
  slot.start=start;slot.branchStart=branchStart;
}
export function makeDeck(scene){
  const group=new T.Group();group.name='首都高 • 高架とトンネル';scene.add(group);
  const uniforms={
    grain:{value:grainTexture()},hero:{value:new T.Vector3()},mist:{value:new T.Color(0x3d385e)},
    density:{value:.0037},taxi:{value:0},rain:{value:0},timer:{value:0},braking:{value:0},level:{value:1},c1Fx:{value:0}
  };
  const lights=makeHeadlights(group,uniforms);
  const opaque=fragmentShader=>new T.ShaderMaterial({uniforms,vertexShader,fragmentShader,
    side:T.DoubleSide,extensions:{derivatives:true}});
  const road=opaque(paving),wall=opaque(structure);
  const glow=new T.ShaderMaterial({uniforms,vertexShader:flareVertex,fragmentShader:flareFragment,
    depthWrite:false,transparent:true,blending:T.AdditiveBlending});
  const ix=topology(168),iw=topology(3328),ig=topology(176);
  const cache=Array.from({length:slots},()=>({
    road:batch(group,road,ix,'C1 • asphalt'),
    wall:batch(group,wall,iw,'C1 • structure'),
    glow:batch(group,glow,ig,'C1 • optics')
  }));
  function update(s){
    const d=s.highway.d,car=s.car||at(d,s.highway.side||0);
    lights(s);
    uniforms.hero.value.set(car.x,car.z,car.a);
    uniforms.timer.value=s.reduce?0:(s.clock||0);
    uniforms.braking.value=s.brake?1:0;
    uniforms.rain.value=s.rain?1:0;
    uniforms.taxi.value=s.virtualC1?0:(s.taxi?1:0);
    uniforms.c1Fx.value=s.virtualC1?(s.c1Fx||0):0;
    uniforms.level.value=s.qualityLevel??1;
    if(scene.fog){
      uniforms.mist.value.copy(scene.fog.color);
      uniforms.density.value=scene.fog.density??.0037;
    }
    const first=Math.floor(d/length)-1;
    for(let k=first;k<first+slots;k++){
      const g=cache[(k%slots+slots)%slots];
      if(g.start!==k*length||g.branchStart!==branchStart)fill(g,k*length);
    }
  }
  update.prepareEntry=function*(){
    for(let k=-1;k<slots-1;k++){
      fill(cache[(k+slots)%slots],k*length);
      yield;
    }
  };
  return update;
}
