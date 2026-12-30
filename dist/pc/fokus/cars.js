import * as T from '../three.js';
import {fitStrips} from '../signal-lamps.js';

// Coordinates are metres, facing -Z. Bodywork is lofted between transverse
// sections including open arches. Batches keep each traffic car at 5 draws.
const PI=Math.PI, {sin,cos,abs,sqrt,max,min}=Math;
const C=(hex,m=1)=>new T.Color(hex).multiplyScalar(m);
const mix=(a,b,t)=>a+(b-a)*t;
function sample(points,z){
  for(let j=1;j<points.length;j++)if(z<=points[j][0]){
    let [x,y]=points[j-1],[x2,y2]=points[j];
    const t=max(0,(z-x)/(x2-x)),dx=x2-x;
    const slope=k=>(points[k+1][1]-points[k][1])/(points[k+1][0]-points[k][0]);
    const tangent=k=>{
      if(k===0)return slope(0);
      if(k===points.length-1)return slope(k-1);
      const a=slope(k-1),b=slope(k);
      return a*b<=0?0:2*a*b/(a+b)
    };
    return mix(y,y2,t*t*(3-2*t))+dx*t*(1-t)*((1-t)*tangent(j-1)-t*tangent(j));
  }
  return points.at(-1)[1];
}
// Shape and normals are shared by every paint option. A separate weight
// records which vertices change with the enamel colour (but not the trim).
const coatWeights=new WeakMap();
function shadeColor(col,rate){
  const tint=col.clone().multiplyScalar(rate);
  if(col.enamel)tint.enamel=col.enamel*rate;
  return tint;
}
class Batch {
  constructor(){this.p=[];this.c=[];this.weights=[]}
  tri(a,b,c,h){
    this.p.push(...a,...b,...c);
    const col=h.isColor?h:C(h);
    for(let i=0;i<3;i++){this.c.push(col.r,col.g,col.b);this.weights.push(col.enamel||0)}
  }
  quad(a,b,c,d,h){
    this.tri(a,b,c,h);this.tri(c,d,a,h);
  }
  box(x,y,z,w,h,l,col){
    const X=w/2,Y=h/2,Z=l/2;
    const a=[x-X,y-Y,z-Z],b=[x+X,y-Y,z-Z],c=[x+X,y+Y,z-Z],d=[x-X,y+Y,z-Z],
      e=[x-X,y-Y,z+Z],f=[x+X,y-Y,z+Z],g=[x+X,y+Y,z+Z],k=[x-X,y+Y,z+Z];
    const base=col.isColor?col:C(col), shade=shadeColor(base,.67);
    this.quad(a,d,c,b,base);this.quad(e,f,g,k,base);
    this.quad(a,e,k,d,shade);this.quad(f,b,c,g,shade);
    this.quad(d,k,g,c,shadeColor(base,1.15));this.quad(a,b,f,e,shade);
  }
  // Flat strip spanning two points, width in the supplied direction.
  line(a,b,delta,col){
    this.quad(a,b,b.map((x,i)=>x+delta[i]),a.map((x,i)=>x+delta[i]),col)
  }
  mesh(material){
    // Join coincident vertices and average normals across the curved skin.
    // Creases, lamp edges and the rolled return below the sill remain sharp.
    const surface=material.userData.surface, smooth=surface==='paint'||surface==='glass';
    const p=[],c=[],weights=[],normals=[],idx=[],points=new Map(),g=new T.BufferGeometry();
    const v=new T.Vector3(),a=new T.Vector3(),b=new T.Vector3(),n=new T.Vector3();
    for(let j=0;j<this.p.length;j+=9){
      v.fromArray(this.p,j);
      a.fromArray(this.p,j+3).sub(v);b.fromArray(this.p,j+6).sub(v);
      n.crossVectors(a,b);
      if(n.lengthSq()<1e-20)continue;
      n.normalize();
      if(smooth){
        const facing=Math.abs(n.y)>.81?n.y:
          Math.abs(n.z)>.88?n.z*v.z:n.x*v.x+n.y*(v.y-.55)+n.z*v.z*.26;
        if(facing<0)n.negate();
      }
      for(let k=j;k<j+9;k+=3){
        const x=this.p[k],y=this.p[k+1],z=this.p[k+2];
        const key=Math.round(x*1e5)+','+Math.round(y*1e5)+','+Math.round(z*1e5);
        let list=points.get(key);
        if(!list)points.set(key,list=[]);
        let part=list.find(t=>!smooth||t.face.dot(n)>.52);
        if(!part){part={face:n.clone(),normal:new T.Vector3(),ids:[]};list.push(part)}
        part.normal.add(n);
        const r=this.c[k],green=this.c[k+1],blue=this.c[k+2];
        const weight=this.weights[k/3];
        let id=part.ids.find(i=>weights[i]===weight&&c[i*3]===r&&c[i*3+1]===green&&c[i*3+2]===blue);
        if(id===undefined){
          id=p.length/3;part.ids.push(id);p.push(x,y,z);c.push(r,green,blue);
          weights.push(weight);normals.push(0,0,0);
        }
        idx.push(id);
      }
    }
    for(const list of points.values())for(const part of list){
      if(part.normal.lengthSq()<.001)part.normal.copy(part.face);
      part.normal.normalize();
      for(const id of part.ids)part.normal.toArray(normals,id*3)
    }
    g.setAttribute('position',new T.Float32BufferAttribute(p,3));
    g.setAttribute('color',new T.Float32BufferAttribute(c,3));
    g.setAttribute('normal',new T.Float32BufferAttribute(normals,3));
    g.setIndex(idx);
    if(weights.some(w=>w))coatWeights.set(g,new Float32Array(weights));
    return new T.Mesh(g,material);
  }
}

function vertexMaterial(surface){
  const m=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
  m.userData.surface=surface;
  return m;
}
const coat=vertexMaterial('paint'),paneMaterial=vertexMaterial('glass'),
  plain=vertexMaterial('trim'),lights=vertexMaterial('lamp'),rim=vertexMaterial('wheel');
const models=new Map(),bodies=new Map();
const softMaps={};
function softTexture(style){
  if(softMaps[style])return softMaps[style];
  const size=96, data=new Uint8Array(size*size*4);
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
    const u=2*(x+.5)/size-1, v=2*(y+.5)/size-1;
    const r=style==='shadow'?Math.pow(abs(u)**5+abs(v)**5,.2):Math.hypot(u,v);
    const a=style==='shadow'?min(1,max(0,(1-r)*3))**1.45:
      Math.exp(-4.6*r*r)*.45+Math.exp(-20*r*r)*.55;
    data.set([255,255,255,Math.round(255*a)],4*(x+size*y));
  }
  const map=new T.DataTexture(data,size,size,T.RGBAFormat);
  map.magFilter=T.LinearFilter;map.minFilter=T.LinearFilter;map.needsUpdate=true;
  return softMaps[style]=map;
}
const contact=new T.MeshBasicMaterial({map:softTexture('shadow'),color:0x01040c,transparent:true,depthWrite:false,opacity:.92,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-2});
const roadPlane=new T.PlaneGeometry(1,1);
function pool(color){
  return new T.MeshBasicMaterial({map:softTexture('halo'),color,transparent:true,depthWrite:false,blending:T.AdditiveBlending});
}
function glow(color){
  return new T.SpriteMaterial({map:softTexture('halo'),color,transparent:true,depthWrite:false,blending:T.AdditiveBlending});
}
function floor(parent,x,z,w,l,mat){
  const m=new T.Mesh(roadPlane,mat);m.rotation.x=-PI/2;m.scale.set(w,l,1);
  m.position.set(x,.036,z);parent.add(m);return m;
}
function makeWheel(b,x,y,z,side,R,detail){
  const n=detail?24:10;
  const point=(a,r,d)=>[x+side*d,y+R*r*cos(a),z+R*r*sin(a)];
  function band(r1,d1,r2,d2,color){
    for(let i=0;i<n;i++){
      let t=i*PI*2/n,s=(i+1)*PI*2/n;
      b.quad(point(t,r1,d1),point(s,r1,d1),point(s,r2,d2),point(t,r2,d2),color);
    }
  }
  if(!detail){
    band(1,-.14,1,.115,0x10121e);
    band(1,.115,.72,.124,0x151623);
    band(.72,.124,.58,.124,0x7e8799);
    for(let i=0;i<n;i++){
      const a=i*PI*2/n;
      b.tri(point(a,.58,.124),point(a+PI*2/n,.58,.124),[x+side*.128,y,z],i%2===0?0x121629:0x3c455b);
    }
    return;
  }
  band(.95,-.14,1,-.11,0x181927);band(1,-.11,1,.095,0x0d1018);
  band(1,.095,.93,.124,0x242538);band(.93,.124,.765,.124,0x121421);
  band(.765,.124,.712,.126,detail?0xaeb9cb:0x667484);band(.712,.126,.66,.088,0x3b4050);
  band(.66,.088,.004,.088,0x0d1422);
  {
    band(.90,.125,.886,.125,0x373949);
    // Bead, raised sidewall dashes and brake rotor.
    band(.55,.089,.32,.09,0x525667);
    band(.766,.126,.742,.128,0xd1daea);
    band(.627,.092,.555,.092,0x687181);
    for(let j=0;j<n;j++){
      const t=j*2*PI/n;
      b.quad(point(t,.987,.106),point(t+.14,.987,.106),point(t+.102,.95,.119),point(t+.026,.95,.119),0x0e1219);
      b.quad(point(t,.845,.125),point(t+.113,.845,.125),point(t+.113,.799,.125),point(t,.799,.125),0x2b3041);
      b.quad(point(t,.531,.092),point(t+.054,.531,.092),point(t+.054,.505,.092),point(t,.505,.092),0x1a1e30);
    }
    for(let i=0;i<n;i++){
      let a=i/n*2*PI;
      if(i%5===0){
        b.quad(point(a-.116,.162,.137),point(a+.116,.162,.137),point(a+.175,.109,.137),point(a-.175,.109,.137),0xb4c2d3);
      }
    }
  }
  const cnt=10;
  for(let i=0;i<cnt;i++){
    const t=i*2*PI/cnt,s=t+(i%2?.162:-.116);
    b.quad(point(t-.24,.15,.131),point(t+.2,.15,.131),point(s+.075,.73,.116),point(s-.085,.73,.116),0x8893ac);
    b.quad(point(t+.2,.15,.131),point(s+.075,.73,.116),point(s+.075,.73,.09),point(t+.2,.15,.097),0x222a3c);
    b.quad(point(t-.24,.15,.132),point(t+.15,.15,.132),point(s+.032,.73,.117),point(s-.085,.73,.117),0x363a52);
  }
  band(.19,.134,.01,.134,0x1a1b2b);band(.1,.135,.01,.135,0xd4ac69);
}
// A single small shared enamel plate per model, lit along the top lip.
// No remote fonts or external paint maps are needed.
const plates=new Map();
function registration(k,L,y){
  if(typeof document==='undefined')return null;
  if(!plates.has(k)){
    const c=document.createElement('canvas');c.width=384;c.height=192;
    const g=c.getContext('2d'),commercial=k>=2;
    const bg=g.createLinearGradient(0,0,0,192);
    const tones=commercial?['#14322b','#246456','#0a332a']:['#8ea0a9','#f3f3e6','#b5c7d9'];
    tones.forEach((v,i)=>bg.addColorStop(i*.5,v));
    g.fillStyle=bg;g.fillRect(0,0,384,192);
    g.strokeStyle='#495565';g.lineWidth=6;g.strokeRect(3,3,378,186);
    g.strokeStyle='#dde6ef';g.lineWidth=2;g.strokeRect(8,8,368,176);
    const text=(str,x,y,h,w)=>{
      g.textAlign='center';g.textBaseline='middle';
      g.font='700 '+h+'px "Arial Narrow","Hiragino Sans","Noto Sans CJK JP",sans-serif';
      g.fillStyle=commercial?'#10231e':'#fcfff5';g.fillText(str,x+1,y+2,w);
      g.fillStyle=commercial?'#f0f4de':'#143730';g.fillText(str,x,y,w)
    };
    text(['品川 330','品川 530','品川 500','品川 400'][k],192,43,41,206);
    text(['み','さ','あ','い'][k],38,120,40,47);
    text(['08-43','10-09','23-17','45-21'][k],217,123,111,292);
    for(let x of [48,336]){
      g.fillStyle='#485163';g.beginPath();g.arc(x,38,12,0,2*PI);g.fill();
      g.fillStyle='#e0e6e7';g.beginPath();g.arc(x,37,8,0,2*PI);g.fill();
      g.fillStyle='#414653';g.fillRect(x-6,36,12,2)
    }
    const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=2;
    const m=new T.MeshBasicMaterial({map});m.userData.surface='plate';
    plates.set(k,m);
  }
  const plate=new T.Mesh(new T.PlaneGeometry(.416,.208),plates.get(k));
  plate.position.set(0,y,L+.041);return plate;
}
// Keep all traffic tiers aligned with the same body and light stations.
const halfLength=[2.296,2.016,2.29,2.3],halfWidth=[.988,.929,.94,.99];
const hoodHeight=[.84,.89,.874,1.01],bootHeight=[.995,1.017,.975,1.03];
function trafficSignals(root,k){
  const L=halfLength[k],W=halfWidth[k];
  fitStrips(root,'traffic'+k,glow,
    [W*.78,hoodHeight[k]-.238,-L-.054,.122,.053],
    [W*.776,bootHeight[k]-.174,L+.055,.136,.059]);
}
function build(k,d){
  const body=new Batch(),trim=new Batch(),front=new Batch(),rear=new Batch(),door=new Batch(),dtrim=new Batch();
  const glazing=d?new Batch():body,doorGlass=d?new Batch():body;
  const hero=k===0,hatch=k===1,taxi=k===2,van=k===3;
  const L=halfLength[k], W=halfWidth[k];
  const A=[-1.43,-1.275,-1.365,-1.49][k], B=[1.415,1.27,1.415,1.5][k], R=[.36,.337,.341,.357][k];
  const H=[1.38,1.54,1.53,2.105][k],z0=[-1.035,-1.21,-1.22,-2.16][k],
    z1=[-.315,-.51,-.535,-1.73][k],z2=[.529,1.24,.85,1.94][k],z3=[1.58,1.835,1.59,2.274][k];
  const h0=hoodHeight[k],h1=bootHeight[k];
  const profile=[[ -L,h0-.125],[-L+.215,h0-.059],[A,h0],[z0,h0+.043],[B,h1+.013],[L-.16,h1],[L,h1-.055]].sort((a,b)=>a[0]-b[0]);
  const width=[[-L,.838],[-L+.157,.926],[A,1],[-.9,.975],[.22,.965],[.93,.982],[B,1],[L-.192,.981],[L,.903]];
  const shade=a=>{const col=new T.Color(.67*a,.765*a,.91*a);col.enamel=a;return col};
  const glass=0x0b1e36,seal=0x101426,deep=0x050813,chrome=0x91a3b9;
  const fullW=z=>W*sample(width,z);
  const top=z=>sample(profile,z);
  const arch=R+.05, halfDoor=van?.025:hatch?.317:taxi?.16:.662;
  const startDoor=van?-.975:-.89;
  const cuts=new Set([...profile.map(r=>r[0]),...width.map(r=>r[0]),...(d?[z0,z1,z2,z3,-.3,.35,startDoor,halfDoor]:[])]);
  if(d)for(const z of [-L+.068,-L+.12,-L+.29,-L+.4,L-.349,L-.25,L-.09,L-.032])cuts.add(z);
  const arcSegments=d?16:6;
  if(d){
    // A stationary painted brake caliper behind the rotating split spokes.
    for(const axle of [A,B])for(const side of [-1,1]){
      const offset=axle===A?1:-1;
      trim.box(side*(W-.012),R,axle+.164*offset,.013,.158,.067,hero?0xc3372b:0x74778d);
      trim.box(side*(W-.004),R,axle+.164*offset,.004,.085,.015,0xcdd2dc);
    }
  }
  for(let axle of [A,B]){
    for(let i=0;i<=arcSegments;i++)cuts.add(axle+arch*cos(i*PI/arcSegments));
    cuts.add(axle-arch-.001);cuts.add(axle+arch+.001);
    for(let side of [-1,1]){
      const lip=(i,r,shift)=>{
        const q=i*PI/arcSegments,z=axle+r*cos(q);
        return [side*(fullW(z)+shift),R+r*sin(q),z];
      };
      for(let i=0;i<arcSegments;i++){
        trim.quad(lip(i,arch,.016),lip(i+1,arch,.016),lip(i+1,arch,-.359),lip(i,arch,-.359),deep);
        body.quad(lip(i,arch,.016),lip(i+1,arch,.016),lip(i+1,arch+.039,.007),lip(i,arch+.039,.007),hero?shade(.89):C(0x202535));
      }
      if(!d)makeWheel(trim,(W-.112)*side,R,axle,side,R,false);
    }
  }
  const zs=[...cuts].filter(z=>z>=-L&&z<=L).sort((a,b)=>a-b).filter((z,i,ar)=>!i||z-ar[i-1]>.00005);
  function section(z,side){
    const w=fullW(z)*side,h=top(z),dist=min(abs(z-A),abs(z-B));
    const ymin=dist<=arch+.000001?R+sqrt(max(0,arch*arch-dist*dist)):.158;
    const swell=max(0,1-dist/.785)**2*(hero?.082:.04);
    const shoulder=max(h-.102+swell,ymin+.012);
    const p=(a,y)=>[w*a,y,z];
    return [p(0,h+.007),p(.57,h-.003),p(.785,h-.006+swell*.62),p(.916,h-.032+swell),
      p(.987,shoulder+.035),p(1,shoulder),p(.977,mix(shoulder,ymin,.62)),p(1,mix(shoulder,ymin,.84)),p(.988,ymin)];
  }
  for(const side of [-1,1]){
    let prev;
    const stripe=side===1?0xff60ad:0x31cdf9;
    for(const z of zs){
      const curr=section(z,side);
      if(prev){
        const start=prev[0][2],mid=(z+start)*.5;
        const cabin=mid>startDoor&&mid<halfDoor;
        const onDoor=d&&side===1&&cabin;
        for(let i=0;i<curr.length-1;i++){
          if(d&&cabin&&i<2)continue;
          const surf=onDoor&&i>=2&&i<7?door:body;
          const tint=shade([.93,1,.98,1.04,.97,.636,.40,.17][i]);
          if(i===3||i===4)tint.add(C(stripe,i===3?.084:.066));
          if(i===5)tint.add(C(stripe,.038));
          surf.quad(prev[i],curr[i],curr[i+1],prev[i+1],tint);
        }
        if(d||taxi||van){
          const belt=onDoor?dtrim:trim;
          const v=(s,f)=>[s[5][0]*1.003,s[5][1]-f,s[5][2]];
          belt.quad(v(prev,0),v(curr,0),v(curr,.017),v(prev,.017),taxi?0xffd87e:van?0x0c4d89:0x293448);
          if(taxi||van)belt.quad(v(prev,.025),v(curr,.025),v(curr,.074),v(prev,.074),taxi?0xffa722:0x3de0ed);
        }
      }
      if(z===-L||z===L){
        const c=[0,.49,z];
        for(let i=0;i<curr.length-1;i++)body.tri(c,curr[i],curr[i+1],shade([.86,.86,.87,.84,.82,.71,.56,.32][i]));
        body.tri(c,curr.at(-1),[0,.158,z],shade(.5));
      }
      prev=curr;
    }
    const sill=side*W*.984;
    trim.box(sill,.174,.008,.078,.096,B-A-2*arch,0x101727);
    body.box(sill,.22,.008,.056,.031,B-A-2*arch,shade(.68));
    if(d){
      trim.box(side*W*1.026,.19,.008,.009,.012,B-A-2*arch-.035,stripe);
      for(let z of [startDoor,halfDoor]){
        const p=section(z,side);
        for(let i=3;i<7;i++)trim.line([p[i][0]*1.003,p[i][1],z],[p[i+1][0]*1.003,p[i+1][1],z],[0,0,.01],seal);
      }
      // Formed side skirt, a pair of fine swage lines and flank intake.
      const sillTrim=side===1?dtrim:trim;
      const flank=(z,y)=>[side*(fullW(z)*.99+.009),y,z];
      const hingeZ=startDoor+.032,rearZ=halfDoor-.028;
      if(hero){
        const points=[flank(hingeZ,.404),flank(.205,.323),flank(rearZ,.35),flank(rearZ,.54)];
        sillTrim.quad(points[0],points[1],points[2],points[3],shade(.335));
        sillTrim.line(points[0],points[3],[side*.001,.012,0],shade(.96));
        sillTrim.tri(flank(.368,.417),flank(.594,.34),flank(.617,.504),0x152130);
        sillTrim.line(flank(.43,.409),flank(.608,.459),[side*.002,.013,0],0x79849e);
      }
      const handle=side===1?dtrim:trim;
      handle.box(side*fullW(halfDoor-.167)*.996,top(halfDoor)-.168,halfDoor-.164,.021,.036,.187,seal);
      handle.box(side*fullW(halfDoor-.167)*1.007,top(halfDoor)-.167,halfDoor-.161,.017,.018,.147,chrome);
    }
  }
  trim.box(0,.19,0,W*1.526,.136,L*1.795,deep);
  if(d){
    const midDoor=(startDoor+halfDoor)*.5,span=halfDoor-startDoor;
    dtrim.box(W*.868,.506,midDoor,.104,.476,span*.981,seal);
    dtrim.box(W*.817,.722,midDoor,.105,.065,span*.978,0x35364b);
    dtrim.box(W*.81,.569,midDoor+.061,.086,.05,span*.521,0x555a6f);
    dtrim.box(W*.797,.669,midDoor-.183,.034,.038,.152,chrome);
    trim.box(0,.264,-.015,1.652,.15,1.94,deep);
    trim.box(0,.589,startDoor+.058,1.633,.572,.137,seal);
    trim.box(0,.609,halfDoor+.087,1.633,.641,.133,deep);
    for(const side of [-1,1]){
      trim.box(.423*side,.467,.01,.472,.232,.531,0x191a30);
      trim.box(.423*side,.726,.238,.451,.509,.191,0x161429);
      trim.box(.423*side,1.069,.253,.262,.176,.166,seal);
    }
  }
  // Cabin: crowned roof, sail pillars, tinted side glass and glazed rear liftback.
  const roofW=W*(hero?.69:van?.907:.755);
  const baseW=W*(van?.951:.865);
  const base=(side,z)=>[baseW*side,top(z)-.02,z];
  const ridge=(side,z)=>[roofW*side,H-.038,z];
  const grid=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t));
  for(let side of [-1,1]){
    const f=base(side,z0),u=ridge(side,z1),v=ridge(side,z2),r=base(side,z3);
    const doorZ=van?-1.023:z0+.156;
    const cut=base(side,halfDoor);
    const dc=ridge(side,hero?.392:halfDoor);
    const panel=d&&side===1?door:body,rails=d&&side===1?dtrim:trim;
    const a=base(side,z0+.089),b=ridge(side,z1+.069);
    body.quad(f,u,b,a,shade(1.1));
    const doorA=van?base(side,doorZ):a,doorB=van?ridge(side,doorZ):b;
    if(van)glazing.quad(a,b,doorB,doorA,glass);
    const glA=grid(doorA,doorB,.052),glB=grid(doorA,doorB,.948),glC=grid(cut,dc,.948),glD=grid(cut,dc,.052);
    const moving=d&&side===1?doorGlass:glazing;
    const sidePane=(x,t)=>{
      const p=grid(grid(glA,glB,t),grid(glD,glC,t),x);
      p[0]+=side*.017*sin(PI*x)*sin(PI*t);
      return p
    };
    if(d){
      for(let i=0;i<5;i++)for(let j=0;j<4;j++){
        const l=i/5,r=(i+1)/5,b=j/4,t=(j+1)/4;
        moving.quad(sidePane(l,b),sidePane(l,t),sidePane(r,t),sidePane(r,b),
          [0x112539,0x192c42,0x253752,0x142439][j]);
      }
      rails.line([glA[0]+side*.005,glA[1],glA[2]],[glD[0]+side*.005,glD[1],glD[2]],[0,.008,0],chrome);
    }else moving.quad(glA,glB,glC,glD,glass);
    panel.quad(doorA,glA,glD,cut,seal);panel.quad(glB,doorB,dc,glC,seal);
    panel.line(cut,dc,[0,0,-.034],seal);
    rails.line([cut[0]*1.004,cut[1],cut[2]],[dc[0]*1.004,dc[1],dc[2]],[0,0,-.044],seal);
    const ee=grid(cut,r,.087),ff=grid(dc,v,hero?.48:.136);
    body.quad(cut,dc,ff,ee,seal);
    if(!van){
      const last=grid(cut,r,hero?.647:.817),upper=grid(dc,v,hero?.886:.921);
      glazing.quad(ee,ff,upper,last,0x13273d);
      body.quad(last,upper,v,r,shade(.89));
      if(d)trim.line([last[0]*1.003,last[1],last[2]],[upper[0]*1.003,upper[1],upper[2]],[0,0,-.028],seal);
    }else{
      body.quad(ee,ff,v,r,shade(.75));
      trim.line(grid(ee,ff,.215),grid(r,v,.215),[.002*side,.11,0],0x1852a5);
    }
    if(d){
      // Crown the roof transversely, continuous with the two glass panels.
      const roof=(s,t)=>[side*s*roofW,H-.038*s*s+.018*sin(t*PI)*(1-s*s),mix(z1,z2,t)];
      for(let i=0;i<5;i++)for(let j=0;j<4;j++){
        const s=i/5,e=(i+1)/5,a=j/4,b=(j+1)/4;
        body.quad(roof(s,a),roof(s,b),roof(e,b),roof(e,a),
          hero?C(0x273750,1.05-.07*i):shade(1-.05*i));
      }
      trim.line(roof(.94,0),roof(.94,1),[side*.013,.002,0],seal);
    }else body.quad([0,H,z1],[0,H,z2],v,u,hero?0x1c2946:shade(.94));
    body.quad(u,v,[v[0]+side*.036,v[1]-.036,v[2]],[u[0]+side*.036,u[1]-.036,u[2]],shade(1.23));
    // Small corner mirrors and trim.
    const mz=van?-1.68:z0+.255,my=top(mz)+.06;
    rails.box(side*(baseW+.041),my-.034,mz,.20,.048,.07,seal);
    if(d){
      const pt=(i,x,y,z)=>{
        const a=i*PI/6;
        return [side*(W+.043+x*cos(a)),my+.012+y*sin(a),mz+z];
      };
      for(let i=0;i<12;i++){
        const j=i+1;
        panel.tri(pt(i,.111,.058,.027),pt(j,.111,.058,.027),pt(i,0,0,-.086),hero?0x182138:shade(.84));
        rails.quad(pt(i,.111,.058,.027),pt(j,.111,.058,.027),pt(j,.095,.046,.072),pt(i,.095,.046,.072),seal);
        rails.tri(pt(i,.095,.046,.072),pt(j,.095,.046,.072),pt(i,0,0,.073),i<6?0x536882:0x34475e);
      }
      rails.line(pt(0,.111,.058,.027),pt(0,.063,.058,-.026),[0,.007,0],0xffc56c);
    }else panel.box(side*(W+.052),my+.008,mz,.175,.095,.14,hero?0x182138:shade(.84));
  }
  for(let isRear of [false,true]){
    const a=isRear?z3:z0,b=isRear?z2:z1;
    const pane=(s,t)=>{
      const x=mix(baseW,roofW,t)*s,bulge=1-s*s;
      return [x,mix(top(a)-.02,H-.038,t)+mix(.035,.038,t)*bulge,
        mix(a,b,t)+(isRear?1:-1)*.051*bulge*sin(PI*t)];
    };
    const N=d?8:4, M=d?4:1;
    for(let i=0;i<N;i++){
      const s=i*2/N-1,t=(i+1)*2/N-1;
      for(let j=0;j<M;j++){
        let h=j/M,l=(j+1)/M;
        const cargo=isRear&&van;
        const tint=d?C([0x102135,0x1b344a,0x24415b,0x193248][j],1-.36*abs(s)):glass;
        (cargo?body:glazing).quad(pane(s,h),pane(t,h),pane(t,l),pane(s,l),cargo?shade(.617):tint);
      }
      const bead=(x,h)=>{
        const p=pane(x,h);p[1]+=.004;p[2]+=(isRear?1:-1)*.005;return p
      };
      trim.quad(bead(s,0),bead(t,0),bead(t,.032),bead(s,.032),seal);
      if(d){
        trim.quad(bead(s,.962),bead(t,.962),bead(t,1),bead(s,1),seal);
        for(const side of [-1,1])if(i===0)for(let j=0;j<4;j++){
          const lo=j*.25,hi=lo+.25;
          trim.quad(bead(side,lo),bead(side*.976,lo),bead(side*.976,hi),bead(side,hi),seal);
        }
        // Matte wiper blades at the windscreen base, recessed stop lamp.
        if(!isRear)trim.line(bead(s,.068+.035*s),bead(t,.068+.035*t),[0,.009,-.002],0x0b1019);
        if(isRear&&!van&&i>=3&&i<=4)rear.line(bead(s,.91),bead(t,.91),[0,.011,.008],0xf53943);
      }
      if(d&&isRear&&!van)for(let n=1;n<=8;n++){
        const k=n/10;
        let p=pane(s,k),q=pane(t,k);
        p[1]+=.005;q[1]+=.005;
        trim.line(p,q,[0,.0024,-.002],0x38516a);
      }
    }
  }
  if(taxi){
    trim.box(0,H+.029,0,.65,.08,.26,seal);front.box(0,H+.125,0,.605,.15,.239,0xffea87);
    trim.box(0,H+.133,.122,.39,.055,.006,0xef5523);
  }
  if(van){
    trim.box(0,H*.742,z3+.021,.014,H*.483,.056,seal);
    for(let i of [-1,1])trim.box(i*.44,H*.792,z3-.017,.72,.428,.102,0x172336);
  }
  // Rear fascia, light blades, diffusers and recessed registration.
  const Y=h1-.204;
  const rb=(c,x,y,w,h,t=.024,z=L+.011)=>c[0].box(x,y,z,w,h,t,c[1]);
  rb([trim,seal],0,Y,W*1.787,.202);
  rb([trim,deep],0,.27,W*1.716,.203,.073,L+.008);
  rb([trim,0x252e42],0,.157,W*1.796,.052,.146,L-.02);
  const yPlate=.514,plateShade=taxi||van?0x11604e:0xc5d3df;
  rb([trim,0x172135],0,yPlate,.464,.243);
  rb([trim,plateShade],0,yPlate,.416,.208,.012,L+.031);
  if(d){
    // The recessed plate surround and a tapered trunk rail continue down
    // into the diffuser. Bevels catch the sky at a low chase-camera angle.
    rb([trim,0x313a50],0,yPlate+.132,.459,.016,.054,L+.02);
    rb([trim,0xfff3df],0,yPlate+.122,.23,.008,.009,L+.044);
    rb([trim,seal],0,yPlate-.118,.553,.019,.056,L+.016);
    for(let i=-2;i<=2;i++){
      const x=i*.178;
      trim.box(x,.222,L+.018,.024,.144,.122,0x313a48);
      trim.box(x,.224,L+.081,.009,.139,.004,0x6a788c);
    }
    for(const s of [-1,1]){
      const pt=(x,y,d)=>[x*s*W,y,L+d];
      const shoulder=[
        [[.241,.657,.039],[.548,.657,.038],[.84,.637,.018],[.89,.607,.003]],
        [[.272,.618,.066],[.556,.625,.06],[.84,.59,.028],[.892,.572,.003]],
        [[.309,.436,.047],[.549,.439,.05],[.84,.448,.03],[.89,.432,.002]],
        [[.32,.382,.014],[.516,.37,.018],[.864,.366,.01],[.891,.321,.002]]];
      for(let row=1;row<shoulder.length;row++)for(let i=1;i<4;i++){
        const prev=shoulder[row-1],cur=shoulder[row];
        body.quad(pt(...prev[i-1]),pt(...cur[i-1]),pt(...cur[i]),pt(...prev[i]),
          shade([1,1.12,.68,.3][row]*(1-i*.09)));
      }
      for(let i=1;i<4;i++){
        const e=shoulder[i][0],a=shoulder[i-1][0];
        trim.quad(pt(...a),pt(...e),pt(.235,e[1],.014),pt(.235,a[1],.014),0x202635);
      }
      trim.line(pt(.27,.624,.067),pt(.306,.438,.049),[.007*s,0,0],0x8392a8);
      trim.line(pt(.28,.639,.061),pt(.774,.608,.04),[0,.007,.004],0xaec4d6);
      trim.line(pt(.015,Y+.096,.026),pt(.869,Y+.096,.026),[0,.012,.002],0x425468);
      trim.line(pt(.013,Y-.091,.026),pt(.838,Y-.091,.026),[0,.007,.007],0x7c8095);
      // The rear window grille line bridges the deck lid and fenders.
      const seam=z=>[s*fullW(z)*.716,top(z)+.008,z];
      trim.line(seam(z3),seam(L-.165),[.009*s,.002,0],0x303648);
      trim.line(seam(L-.165),seam(L),[.009*s,.002,0],0x303648);
      const hib=(z,t)=>[s*t*fullW(z),top(z)+.003,z];
      for(let i=1;i<zs.length;i++){
        const a=zs[i-1],b=zs[i];
        if(b>z0)break;
        const k=z=>.53+.152*((z+L)/(z0+L));
        trim.line(hib(a,k(a)),hib(b,k(b)),[s*.008,0,0],0x454960);
      }
      // Black trim extends down the leading and trailing wheel shoulders.
      for(const axle of [A,B]){
        const p=(t,d)=>[s*(fullW(axle+arch*cos(t))+d),R+arch*sin(t),axle+arch*cos(t)];
        for(let j=0;j<arcSegments;j++){
          const a=j*PI/arcSegments,b=(j+1)*PI/arcSegments;
          trim.line(p(a,.017),p(b,.017),[.003*s,.008,.001],0x262c3c);
        }
      }
    }
  }
  for(let side of [-1,1]){
    const fx=side*W;
    const strip=(target,coords,thickness,z,c)=>{
      for(let i=1;i<coords.length;i++){
        let p=coords[i-1],q=coords[i];
        target.line([p[0]*fx,p[1],z],[q[0]*fx,q[1],z],[0,thickness,0],c);
      }
    };
    const light=0xff192d;
    if(d){
      // Smoked bezels and light guides are geometrically separate from the
      // LEDs. The metallic return bends around each corner onto the quarter.
      const lens=(x,h,z)=>[fx*x,Y+h,L+z];
      const rimPath=[[.303,-.068],[.344,.057],[.82,.063],[.874,.086],[.886,-.018],[.749,-.069]];
      for(let i=0;i<rimPath.length;i++){
        const a=rimPath[i],b=rimPath[(i+1)%rimPath.length];
        trim.tri(lens(.583,0,.026),lens(...a,.026),lens(...b,.026),i%2?0x500d25:0x641428);
        trim.line(lens(...a,.027),lens(...b,.027),[.002*side,.006,.001],i===1?0xff8b96:0x9a3040)
      }
      for(const [z0,z1] of [[0,-.085],[-.085,-.19],[-.19,-.247]]){
        const edge=(z,y)=>[side*(fullW(L+z)+.003),Y+y*(1+z*2)-z*.18,L+z];
        trim.quad(edge(z0,-.018),edge(z0,.078),edge(z1,.078),edge(z1,-.018),0x5c1732);
        rear.line(edge(z0,.036),edge(z1,.036),[side*.004,.015,0],0xff2947);
      }
      strip(rear,[[.097,Y+.033],[.818,Y+.033],[.871,Y+.061]],.008,L+.036,0xffb3ae);
      strip(trim,[[.006,Y-.036],[.045,Y+.023],[.017,Y+.023]],.011,L+.041,0xb8d5ed);
      // Raised chrome emblem, no additional texture or draw.
      strip(trim,[[.008,Y-.026],[.03,Y+.011],[.012,Y+.011]],.006,L+.042,0x536481);
    }
    if(hero){
      strip(rear,[[.086,Y+.024],[.824,Y+.024],[.874,Y+.054]],.022,L+.028,light);
      for(let j=0;j<3;j++){
        const n=.332+j*.179;
        strip(rear,[[n,Y-.058],[n+.04,Y-.015],[n+.175,Y-.015]],.031,L+.03,0xff193a);
        if(d)strip(rear,[[n+.01,Y-.055],[n+.049,Y-.011],[n+.172,Y-.011]],.009,L+.031,0xffbbac);
      }
      if(d)strip(trim,[[.02,Y-.04],[.056,Y+.031]],.025,L+.04,0xe1deee);
    }else if(hatch){
      if(d){
        const points=[[.428,Y-.032],[.723,Y-.04],[.806,Y+.113],[.86,Y+.138]];
        strip(rear,points,.038,L+.04,0xfa2540);
        strip(rear,points,.011,L+.043,0xffa396);
        strip(rear,[[.465,Y+.017],[.688,Y+.01],[.757,Y+.11]],.019,L+.039,0xff323b);
        strip(trim,[[.73,Y-.064],[.867,Y-.06]],.021,L+.04,chrome);
      }else{
        rb([rear,light],fx*.741,Y,.232,.157,.017,L+.029);
        rb([rear,0xff9795],fx*.648,Y-.047,.358,.027,.012,L+.043);
      }
    }else{
      rb([rear,light],fx*.638,Y,.396,.129,.017,L+.028);
      rb([rear,0xffc888],fx*.774,Y+.033,.115,.045,.009,L+.044);
    }
    // reflectors, vents and a double-walled steel exhaust tip
    rb([rear,0xcf1028],fx*.747,.42,.184,.019,.012,L+.015);
    if(d){
      const rp=(x,y,z)=>[fx*x,y,L+z];
      trim.quad(rp(.586,.463,.059),rp(.637,.585,.058),rp(.837,.571,.034),rp(.81,.463,.041),deep);
      trim.line(rp(.638,.585,.059),rp(.836,.572,.035),[0,.008,0],0x525668);
      for(let i=0;i<3;i++)trim.line(rp(.606+.014*i,.481+i*.032,.061),rp(.806+.009*i,.481+i*.028,.045),[0,.009,.004],0x414758);
      strip(rear,[[.65,.421],[.839,.426]],.014,L+.057,0xc21b37);
      const ring=(a,r,z)=>[fx*.644+r*cos(a),.269+r*sin(a),z];
      for(let i=0;i<14;i++){
        const a=i*PI/7,b=(i+1)*PI/7;
        trim.quad(ring(a,.091,L-.002),ring(b,.091,L-.002),ring(b,.091,L+.086),ring(a,.091,L+.086),i<7?chrome:0x485164);
        trim.quad(ring(a,.091,L+.086),ring(b,.091,L+.086),ring(b,.071,L+.086),ring(a,.071,L+.086),i<7?0xdce7ee:chrome);
        trim.quad(ring(a,.071,L+.086),ring(b,.071,L+.086),ring(b,.071,L+.051),ring(a,.071,L+.051),i<7?0x242631:0x353947);
        trim.tri(ring(a,.071,L+.051),ring(b,.071,L+.051),ring(0,0,L+.051),deep);
      }
    }
    // Front valence, swept headlights, marker lights
    const fy=h0-.254;
    trim.box(fx*.624,fy,-L-.008,.465,.137,.03,seal);
    strip(front,[[.425,fy+.01],[.736,fy+.01],[.84,fy+.037]],.022,-L-.027,0xa7f6ff);
    for(let j=0;j<3;j++)front.box(fx*(.503+j*.117),fy-.027,-L-.028,.087,.044,.014,0xfffefa);
    trim.box(fx*.684,.336,-L-.009,.269,.191,.032,deep);
    if(d){
      // Three compact projector optics in a swept housing.
      for(let j=0;j<3;j++){
        const x=fx*(.503+j*.117),cy=fy-.026;
        const lens=(t,r,z)=>[x+r*cos(t),cy+.88*r*sin(t),-L-z];
        for(let i=0;i<10;i++){
          const a=i*PI/5,b=(i+1)*PI/5;
          trim.quad(lens(a,.044,.04),lens(b,.044,.04),lens(b,.034,.042),lens(a,.034,.042),i<5?0x8193aa:0x424b6d);
          front.tri(lens(a,.034,.042),lens(b,.034,.042),lens(0,0,.051),i<5?0xeafff8:0x88caff);
        }
      }
      strip(trim,[[.414,fy+.044],[.743,fy+.044],[.852,fy+.072]],.009,-L-.026,0x92acc5);
      for(let j=0;j<3;j++)trim.box(fx*.684,.275+.043*j,-L-.028,.246,.013,.012,0x393e53);
      front.box(fx*.708,.359,-L-.041,.103,.027,.01,0x98d8fb);
      trim.box(fx*.805,fy-.018,-L-.027,.044,.017,.011,0xff983d);
    }
  }
  if(d){
    // A tapered intake underneath the nose, with inset dark grille.
    const q=(x,y,z)=>[x,y,-L-z];
    trim.quad(q(-.446,.47,.014),q(.446,.47,.014),q(.566,.221,.014),q(-.566,.221,.014),deep);
    trim.line(q(-.443,h0-.254,.012),q(.443,h0-.254,.012),[0,.018,0],0x353948);
    for(const s of [-1,1]){
      trim.line(q(s*.434,.468,.019),q(s*.56,.225,.017),[s*.015,0,0],0x475061);
      trim.line(q(0,h0-.246,.023),q(.062*s,h0-.18,.024),[0,.013,.001],chrome);
      trim.line(q(s*.041,h0-.191,.025),q(s*.023,h0-.191,.025),[0,.011,0],0xc0eaff);
      front.line(q(.007*s,.195,.109),q(.44*s,.195,.109),[0,.008,.001],0x446486);
    }
  }
  trim.box(0,.353,-L-.004,.916,.26,.021,deep);
  if(d)for(let i=0;i<5;i++)trim.box(0,.252+i*.042,-L-.017,.831,.014,.023,0x26364e);
  trim.box(0,.157,-L-.038,W*1.75,.059,.142,0x11172a);
  if(hero){
    const wingY=h1+.136;
    for(let s of [-1,1]){
      trim.box(.576*s,h1+.051,L-.136,.042,.202,.106,seal);
      trim.box(W*.89*s,wingY+.008,L-.121,.041,.084,.241,0x1c2130);
      if(d)body.box(W*.892*s,wingY+.052,L-.121,.047,.01,.236,shade(.963));
    }
    trim.box(0,wingY,L-.136,W*1.798,.041,.174,seal);
    body.box(0,wingY+.023,L-.106,W*1.754,.012,.124,shade(.63));
    if(d)rear.box(0,wingY-.012,L-.045,.401,.014,.018,0xed1034);
  }else if(hatch){
    trim.box(0,H+.014,z2+.083,W*1.616,.074,.261,seal);
    rear.box(0,H+.015,z2+.216,.443,.032,.014,0xfc1641);
  }
  const fixed=[body.mesh(coat),trim.mesh(plain),front.mesh(lights)];
  if(d){
    fixed.push(glazing.mesh(paneMaterial));
    const plate=registration(k,L,yPlate);if(plate)fixed.push(plate);
  }
  const panelMeshes=d?[door.mesh(coat),dtrim.mesh(plain),doorGlass.mesh(paneMaterial)]:[];
  return {fixed,panelMeshes,running:rear.mesh(lights),W,L,R,A,B,Y,startDoor};
}
const wheels=new Map();
function wheelFor(r){
  if(!wheels.has(r)){
    let b=new Batch();makeWheel(b,0,0,0,1,r,true);
    wheels.set(r,b.mesh(rim));
  }
  return wheels.get(r).clone();
}

function colorVariant(model,paint){
  function recolor(mesh){
    const src=mesh.geometry,weights=coatWeights.get(src);
    if(!weights)return mesh;
    const g=new T.BufferGeometry();
    g.setIndex(src.index);
    for(const name in src.attributes)g.setAttribute(name,src.attributes[name]);
    const cols=src.attributes.color.clone(),data=cols.array;
    for(let i=0;i<weights.length;i++){
      const t=weights[i];
      data[i*3]+=t*.67*(paint.r-1);
      data[i*3+1]+=t*.765*(paint.g-1);
      data[i*3+2]+=t*.91*(paint.b-1);
    }
    g.setAttribute('color',cols);
    const result=mesh.clone();result.geometry=g;return result;
  }
  return {...model,fixed:model.fixed.map(recolor),panelMeshes:model.panelMeshes.map(recolor)};
}
function chassis(k,detail){
  const key=k*2+(detail?1:0);
  if(!bodies.has(key))bodies.set(key,build(k,detail));
  return bodies.get(key);
}
// Ginza needs only this shell on its approach to SIX.
export function prepareFastback(){chassis(0,true)}
// Build the eight shells once while the initial map loads. Passing a van
// or a taxi for the first time should not stall the active drive.
export function prepareCars(){
  for(let i=0;i<4;i++){chassis(i,true);chassis(i,false)}
}
/** 0 fastback, 1 rally hatch, 2 cab, 3 panel van. The pivot sits on the road. */
export function makeCar(color=0xe6eef6,kind=0,detail=true){
  const k=kind>=0&&kind<=3?kind|0:0;
  const key=[C(color).getHex(),k,!!detail].join('/');
  if(!models.has(key)){
    models.set(key,colorVariant(chassis(k,!!detail),C(color)));
    if(models.size>64)models.delete(models.keys().next().value);
  }
  const {fixed,panelMeshes,running,W,L,R,A,B,Y,startDoor}=models.get(key);
  const root=new T.Group();
  root.name=['Tide','Ame','City','Parcel'][k];
  for(let part of fixed)root.add(part.clone());
  const lamps=running.clone();
  lamps.material=lights.clone();root.add(lamps);
  floor(root,0,0,W*3.06,L*2.74,contact).renderOrder=1;
  const tires=[];
  let hinge,red,spill;
  if(detail){
    for(let side of [-1,1])for(let axle of [A,B]){
      const knuckle=new T.Group(),tire=wheelFor(R);
      knuckle.position.set(side*(W-.113),R,axle);
      tire.scale.x=side;knuckle.add(tire);root.add(knuckle);
      tires.push({tire,knuckle,front:axle===A});
    }
    hinge=new T.Group();
    hinge.position.set(W*.966,.42,startDoor);
    for(let panel of panelMeshes){
      const m=panel.clone();m.position.copy(hinge.position).multiplyScalar(-1);hinge.add(m);
    }
    root.add(hinge);
    red=glow(0xff0a2e);spill=pool(0xff073b);
    const head=glow(0x8dddff);head.opacity=.52;
    for(let side of [-1,1]){
      const glint=new T.Sprite(red);glint.position.set(side*.597*W,Y,L+.063);
      glint.scale.set(1.42,.623,1);root.add(glint);
      const glint2=new T.Sprite(head);glint2.position.set(side*.644*W,.625,-L-.086);
      glint2.scale.set(1.256,.745,1);root.add(glint2);
      floor(root,side*W*.657,L+.392,.87,2.136,spill).renderOrder=2;
    }
  }
  root.userData.door=(value=0)=>{
    if(hinge)hinge.rotation.y=Math.min(1,Math.max(0,value))*1.12;
  };
  let lastBrake=null;
  root.userData.drive=(speedMps=0,steer=0,braking=false,dt=0)=>{
    for(let i=0;i<tires.length;i++){
      const w=tires[i];
      w.tire.rotation.x=(w.tire.rotation.x-speedMps*dt/R)%(PI*2);
      if(w.front)w.knuckle.rotation.y=-steer*.45;
    }
    if(lastBrake!==!!braking){
      lamps.material.color.setRGB(braking?2.2:.34,braking?1.35:.24,braking?1.0:.28);
      if(red){red.opacity=braking?.96:.22;spill.opacity=braking?.62:.14;}
      lastBrake=!!braking;
    }
  };
  root.userData.drive();
  trafficSignals(root,k);
  return root;
}

// Far traffic: a single fully opaque skin. Closely matching axle centres,
// roof profile, paint tone, lamps and spoiler keep distance changes quiet.
const distanceCache=new Map(),noop=()=>{};
export function distantCar(color=0xe6eef6,kind=0){
  const k=kind>=0&&kind<=3?kind|0:0;
  const base=C(color),key=k+':'+base.getHex();
  if(!distanceCache.has(key)){
    const hero=k===0,hatch=k===1,taxi=k===2,van=k===3;
    const W=halfWidth[k],L=halfLength[k],H=[1.38,1.54,1.53,2.105][k];
    const A=[-1.43,-1.275,-1.365,-1.49][k],B=[1.415,1.27,1.415,1.5][k],R=[.36,.337,.341,.357][k];
    const z0=[-1.035,-1.21,-1.22,-2.16][k],z1=[-.315,-.51,-.535,-1.73][k],
          z2=[.529,1.24,.85,1.94][k],z3=[1.58,1.835,1.59,2.274][k];
    const h0=hoodHeight[k],h1=bootHeight[k],Y=h1-.204;
    const b=new Batch(),paint=t=>base.clone().multiply(new T.Color(.67,.765,.91)).multiplyScalar(t);
    const ink=0x111624,pane=0x15273d,rw=W*(hero?.69:van?.907:.755),bw=W*(van?.951:.865);
    const profile=[[-L,.84,h0-.125],[-L+.22,.96,h0-.06],[A,1,h0],[.12,.962,(h0+h1)*.5],[B,1,h1+.01],[L-.19,.981,h1],[L,.903,h1-.055]];
    let last;
    for(const [z,v,y] of profile){
      const w=W*v;
      const ring=[[-w*.97,.155,z],[-w,y-.096,z],[-w*.81,y,z],[w*.81,y,z],[w,y-.096,z],[w*.97,.155,z]];
      if(last)for(let j=0;j<5;j++)b.quad(last[j],ring[j],ring[j+1],last[j+1],paint([.53,.98,.94,1.01,.55][j]));
      if(z===-L||z===L){
        b.quad(ring[0],ring[1],ring[4],ring[5],paint(.64));
        b.quad(ring[1],ring[2],ring[3],ring[4],paint(.87));
      }
      last=ring
    }
    const bottom=(s,z,h)=>[s*bw,h,z],roof=(s,z)=>[s*rw,H-.016,z];
    b.quad(roof(-1,z1),roof(-1,z2),roof(1,z2),roof(1,z1),hero?0x22314a:paint(.91));
    for(const [z,top,h,c] of [[z0,z1,h0-.02,pane],[z3,z2,h1-.045,van?paint(.68):pane]]){
      b.quad(bottom(-1,z,h),bottom(1,z,h),roof(1,top),roof(-1,top),c)
    }
    for(const s of [-1,1]){
      const p=bottom(s,z0,h0-.02),q=roof(s,z1),r=roof(s,z2),t=bottom(s,z3,h1-.045);
      b.quad(p,q,r,t,pane);
      const edge=(a,b,d)=>[a[0]+.007*s,a[1],a[2]+d*(b[2]-a[2])];
      b.quad(edge(p,t,0),edge(q,r,0),edge(q,r,.072),edge(p,t,.047),paint(.96));
      b.quad(edge(t,p,0),edge(r,q,0),edge(r,q,van?.62:.086),edge(t,p,van?.68:.14),paint(.78));
      if(taxi||van)b.line([s*W,.746,-L+.16],[s*W,.824,L-.14],[0,.073,0],taxi?0xffb337:0x3977bf);
      for(const z of [A,B]){
        const point=(i,r,d)=>[s*(W+d),R+R*r*cos(i*PI/4),z+R*r*sin(i*PI/4)];
        for(let i=0;i<8;i++){
          b.tri(point(i,1,.006),point(i+1,1,.006),[s*(W+.006),R,z],0x101323);
          if(!(i%2))b.tri(point(i,.705,.014),point(i+1,.705,.014),[s*(W+.014),R,z],0x75839f);
          if(i>=2&&i<6)b.quad(point(i,1,.006),point(i+1,1,.006),point(i+1,1,-.19),point(i,1,-.19),0x0e101c);
        }
      }
    }
    const strip=(x1,x2,y,h,z,c)=>b.line([x1*W,y,z],[x2*W,y,z],[0,h,0],c);
    strip(-.884,.884,Y-.095,.19,L+.01,ink);
    strip(-.86,.86,.146,.173,L+.013,ink);
    strip(-.225,.225,.428,.166,L+.02,taxi||van?0x14483c:0xb0bdca);
    strip(-.53,.53,.18,.288,-L-.01,ink);
    for(const s of [-1,1]){
      strip(s*(hero?.085:.48),s*.836,Y-.029,hero?.078:.128,L+.028,0xff2340);
      strip(s*.424,s*.846,h0-.279,.081,-L-.024,0xc6f4ff);
    }
    if(hero){
      b.box(0,h1+.136,L-.136,1.79,.045,.18,ink);
      for(const x of [-.573,.573])b.line([x,h1,L-.13],[x,h1+.139,L-.13],[.045,0,0],ink);
    }else if(hatch)b.box(0,H+.014,z2+.083,W*1.616,.074,.261,ink);
    else if(taxi)b.box(0,H+.107,0,.605,.156,.238,0xffdb76);
    distanceCache.set(key,b.mesh(plain));
    if(distanceCache.size>44)distanceCache.delete(distanceCache.keys().next().value);
  }
  const m=distanceCache.get(key).clone();
  m.name='Traffic / distant';
  m.userData.drive=noop;m.userData.door=noop;
  trafficSignals(m,k);
  return m
}
export {contact,glow,pool,floor,sample};
