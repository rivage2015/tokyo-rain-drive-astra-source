import {pairedSpans,pairSample} from './road-marking-pairs.js';
import {exitLink} from './shibuya/ramp-link.js?v=78';
import {pcGuide} from './road-guide.js'
import {northInk} from './north-lines.js?v=33-road1'
import {stores,storefrontIndex,paintStore} from './storefront.js';
import {clipMouth,lowRoad,rampLens} from './hibiya-cut.js'
import {shibaLens} from './shiba-underpass.js'
import {bodyMotion,poseBody} from './body-motion.js?v=sport65'
import {skyWash,streetGlass,linkOfficeLights,officeReflection} from './building-light.js';
import {greetingArms} from './akiba-wave.js'
import {crossesMoat} from './moat-bank.js';
import {underTower} from './tower-cover.js'
import {tourPaint,approach,stationSingle,northLayout} from './tour-paint.js'
import {northExit} from './station-approach.js'
import {wetGain,wetReflection,wetCityCut,tuneStreet} from './wet-contrast.js'
import {softRain} from './rain-light.js'
import {softClouds} from './rain-sky.js'
import {surface} from './yuraku-through.js'
import {ledFace} from './led-head.js';
import {driveLens} from './drive-lens.js?v=sport65';
import {fixtures,colors as signalColors} from './junctions.js';
import {displayedSignal} from './turn-signals.js';
import {setSignals} from './signal-lamps.js';
import {kasumigaseki,officeWing} from './kasumi-office.js';
import {levelAt,lowEdge,grassHeight} from './moat-level.js'
import {evening} from './evening.js?v=ped65'
import {shiba,towerMesh} from './shiba-steel.js'
import {inBuilding} from './district.js?v=club2'
import {frameGinza} from './ginza-tour.js';
import {ginzaLighting} from './ginza-street.js';
import {grove} from './gaien-grove.js';
import {avenueTrees} from './route-blocks.js';
import {gaien,treeArt,ginzaKatsura,streetTreeKind,glazing,banks,masonry} from './garden-night.js';
import {tokyoInFrame} from './tokyo-frame.js';
import {transferScene} from './station-change.js';
import {WetLights} from './wet-soft.js';
import {traceRibbon} from './tokyo-ribbon.js';
import {darumaClear} from './daruma.js'
import {plazaPlate,sightCam,rasterDistrict,keepClear,nearBridge,protectView} from './district.js?v=club2';
// CPU renderer for the Tokyo free-drive mode. World and vehicle geometry
// share one inverse-depth buffer. No WebGL, remote assets, or Shibuya DEM.
import * as T from './three.js';
import {ground} from './altitude.js';
import {distantCar} from './cars.js';
import {makeCab} from './cab.js';
const {PI,cos,sin,atan,hypot,round}=Math,TAU=PI*2;
const clamp01=x=>min(1,max(0,x)),mix=(a,b,t)=>a+(b-a)*t;
const rand=n=>{let u=Math.imul(n^0x1abd03,0x7feb352d);u=Math.imul(u^u>>>16,0x846ca68b);return ((u^u>>>16)>>>0)/4294967296};
// One bit per bay in the software skyline. Bake the same 42% occupancy
// once, joining scattered lights within each four-bay block. No texture.
const skylineLights=new Uint32Array(2048);
// Pixel-sized equivalent of the atlas glint. Index from the building's
// left edge so the reflection stays on the glass while the camera turns.
const skylineSheen=new Int8Array([
 0,0,0,0,0,-1,-2,-4,-5,-4,0,19,6,13,12,11,
 10,9,8,6,4,3,2,1,0,0,0,0,0,0,0,0
]);
{
 const linked=[0,1,2,3,4,3,6,7,8,6,12,7,12,14,14,15];
 for(let key=0;key<skylineLights.length;key++){
   let mask=0;
   for(let bay=0;bay<32;bay+=4){
     let group=0;
     for(let k=0;k<4;k++)if(rand(key+(bay+k)*19)>.58)group|=1<<k;
     mask|=linked[group]<<bay;
   }
   skylineLights[key]=mask;
 }
}
import {lightProbe} from './finish.js';
const {min,max,floor,ceil,sqrt,abs}=Math;
const gamma=new Float32Array(4096);
for(let i=0;i<4096;i++)gamma[i]=Math.round(255*Math.min(1,(i<13?12.92*i/4095:1.055*(i/4095)**(1/2.4)-.055)));
function color(x){return gamma[max(0,min(4095,Math.round(x*4095)))]}
const cache=new WeakMap;
function texture(t){
 if(!t)return null;
 let r=cache.get(t);if(!r||r.ver!==t.version){
   const i=t.image,w=i.width,h=i.height,buf=ArrayBuffer.isView(i.data)?i.data:i.getContext('2d').getImageData(0,0,w,h).data;
   r={w,h,data:buf,flip:t.flipY,ver:t.version};cache.set(t,r)
 }
 return r
}
const vtx=()=>({x:0,y:0,z:0,u:0,v:0,px:0,py:0,iz:0,r:0,g:0,b:0});
export function makeTokyoSoft(canvas,net){
 const lens=driveLens(),suspend=bodyMotion();
 const expressLink=exitLink(true);expressLink.updateMatrixWorld(true);
 let tilt;
 const ctx=canvas.getContext('2d',{alpha:false}),cam=new T.PerspectiveCamera(59,1,.09,308);
 let w,h,cx,cy,f,rgba,im,depth,roadID,U,V;
 const mv=new T.Matrix4(),inst=new T.Matrix4(),combined=new T.Matrix4(),pool=[],k0=vtx(),k1=vtx();
 let cab,previousModel;
 const drawJunctions=fixtures(net),eveningCity=evening(net),traffic=new WeakMap(),noise=Float32Array.from({length:65536},(_,i)=>rand(i)-.5);
 const faces=new Map();
 const glints=new WetLights(noise),rain=softRain();
 let dusk=false;
 let lastCar=null,baseW,baseH,baseScale,slow=0,nextScale=0,bad=0,good=0;
 let cachedPortrait=null,stationarySince=0;
 // Adapt only after actual moving renders stall. Exclude initial shader/atlas
 // setup, paused tabs and stationary presentation frames from the sample.
 function allocate(stage){
  slow=nextScale=stage;
  const W=baseW,H=baseH,ratio=min(baseScale,sqrt([580000,161000,79900][stage]/(W*H)));
  w=canvas.width=max(2,round(W*ratio));h=canvas.height=max(2,round(H*ratio));cx=w/2;cy=h/2;
  im=ctx.createImageData(w,h);rgba=im.data;depth=new Float32Array(w*h);
  roadID=new Uint16Array(w*h);U=new Float32Array(w*h);V=new Float32Array(w*h);
  cam.aspect=w/h;staticFrame=null;bad=good=0;
  if(!stage)lastCar=null;
 }
 function resize(W,H,q=1){
  baseW=W;baseH=H;baseScale=q;lastCar=null;allocate(0);
 }
 // The same material sampling and indexed mesh pipeline as the main game's CPU car.
 function screen(v){
   v.iz=1/v.z;v.px=cx+v.x*v.iz*f;v.py=cy-v.y*v.iz*f;
 }
 function clip(a,b,out){
   const t=(.27-a.z)/(b.z-a.z);out.x=a.x+t*(b.x-a.x);out.y=a.y+t*(b.y-a.y);out.z=.27;out.u=a.u+t*(b.u-a.u);out.v=a.v+t*(b.v-a.v);
   if(lit){out.r=a.r+t*(b.r-a.r);out.g=a.g+t*(b.g-a.g);out.b=a.b+t*(b.b-a.b)}
   screen(out)
 }
 let rr,gg,bb,map,alpha,add,solid,oneSided,lit,reflection,level=0;
 const probe=texture(lightProbe);
 const norm=new T.Matrix3();
 // Gouraud interpolation for the nearest actors. Use the same skyline as
 // WebGL, sampled from the interpolated view reflection on enamel and glass.
 function lightVertex(v,N,n,j,cam,role,R,G,B){
   const a=n[j],b=n[j+1],c=n[j+2];
   let x=N[0]*a+N[3]*b+N[6]*c,y=N[1]*a+N[4]*b+N[7]*c,z=N[2]*a+N[5]*b+N[8]*c;
   const view=1/sqrt(.00001+v.x*v.x+v.y*v.y+v.z*v.z);
   const vx=-v.x*view,vy=-v.y*view,vz=v.z*view;
   let t=1/sqrt(.00001+x*x+y*y+z*z);
   if(vx*x+vy*y+vz*z<0)t=-t;
   x*=t;y*=t;z*=t;
   const m=cam.matrixWorld.elements;
   const dot=x*vx+y*vy+z*vz,edge=1-dot,fres=edge*edge*edge;
   const nx=x*m[0]+y*m[4]+z*m[8],ny=x*m[1]+y*m[5]+z*m[9],nz=x*m[2]+y*m[6]+z*m[10];
   if(reflection){
     const rx=2*dot*x-vx,ry=2*dot*y-vy,rz=2*dot*z-vz;
     const wx=rx*m[0]+ry*m[4]+rz*m[8],wy=rx*m[1]+ry*m[5]+rz*m[9],wz=rx*m[2]+ry*m[6]+rz*m[10];
     const glass=role==='glass';

       v.u=.5+Math.atan2(wx,wz)*.159155+.006*(m[12]+v.x*m[0]+v.y*m[4]-v.z*m[8])+.004*(m[14]+v.x*m[2]+v.y*m[6]-v.z*m[10]);
       v.v=min(.99,max(.01,.485+.49*wy));
       const f=glass?.79:sqrt(max(.14,.48+.43*ny+.14*nx-.11*nz));
       const spec=max(0,wy-.88)*195+fres*64;
       v.r=R*f+spec*.73;v.g=G*f+spec*.84;v.b=B*f+spec;
   }else if(role==='wheel'||role==='trim'){
     const shine=clamp01((R+G+B-152)/240);
     const key=clamp01(.51+.49*ny-.12*nz);
     const band=clamp01(1-abs(2*dot*y-vy-.64)*5);
     const sparkle=band*band*(6+shine*64)+fres*9;
     const l=.54+.53*key;
     v.r=R*l+sparkle*.82;v.g=G*l+sparkle*.94;v.b=B*l+sparkle;
   }else{
     const key=max(0,.46*nx+.87*ny+.18*nz),side=max(0,-.73*nx+.41*ny-.55*nz);
     const f=.765+.21*key+.09*ny;
     v.r=R*(f+.13*side)+side*12+fres*8;
     v.g=G*(f+.06*key)+fres*11;
     v.b=B*(f+.09+.1*side)+side*8+fres*16;
   }
 }
 function tri(a,b,c){
   const area=(b.px-a.px)*(c.py-a.py)-(b.py-a.py)*(c.px-a.px);
   if((oneSided&&area>=0)||abs(area)<(precisionActor?.00002:.205))return;
   if(a.py>b.py){const t=a;a=b;b=t}
   if(a.py>c.py){const t=a;a=c;c=t}
   if(b.py>c.py){const t=b;b=c;c=t}
   const ax=a.px,ay=a.py,bx=b.px,by=b.py,ex=c.px,ey=c.py;
   const top=max(0,ceil(ay)),bot=min(h-1,floor(ey));
   if(top>bot||min(ax,bx,ex)>=w||max(ax,bx,ex)<0)return;
   const ar=(bx-ax)*(ey-ay)-(by-ay)*(ex-ax);
   const s0=(ex-ax)/(ey-ay),s1=(bx-ax)/(by-ay||1),s2=(ex-bx)/(ey-by||1);
   const ix=(by-ey)/ar,jx=(ey-ay)/ar,iy=(ex-bx)/ar,jy=(ax-ex)/ar;
   const da=a.iz,db=b.iz,dc=c.iz,uc=c.u*dc,va=a.v*da,vb=b.v*db,vc=c.v*dc;
   const ua=(reflection?a.u+Math.round(c.u-a.u):a.u)*da,ub=(reflection?b.u+Math.round(c.u-b.u):b.u)*db;
   const dx=(da-dc)*ix+(db-dc)*jx,dy=(da-dc)*iy+(db-dc)*jy;
   const ux=(ua-uc)*ix+(ub-uc)*jx,uy=(ua-uc)*iy+(ub-uc)*jy;
   const vx=(va-vc)*ix+(vb-vc)*jx,vy=(va-vc)*iy+(vb-vc)*jy;
   const rdx=lit?(a.r-c.r)*ix+(b.r-c.r)*jx:0,rdy=lit?(a.r-c.r)*iy+(b.r-c.r)*jy:0;
   const gdx=lit?(a.g-c.g)*ix+(b.g-c.g)*jx:0,gdy=lit?(a.g-c.g)*iy+(b.g-c.g)*jy:0;
   const bdx=lit?(a.b-c.b)*ix+(b.b-c.b)*jx:0,bdy=lit?(a.b-c.b)*iy+(b.b-c.b)*jy:0;
   const use=map&&!(a.u===b.u&&a.u===c.u&&a.v===b.v&&a.v===c.v);
   // Cache the texture fields per triangle. A single canopy can switch
   // between thousands of leaf tiles, but never within one triangle.
   const tex=use?map.data:null,tw=use?map.w:0,th=use?map.h:0,flip=use&&map.flip;
   const sky=map?.sky,coverage=map?.moat?254:map?.granite&&dusk?253:255;
   if(coverage===253){slabTop=min(slabTop,top);slabBottom=max(slabBottom,bot)}
   // Café textures have binary coverage and inset UVs. Reject empty
   // texels before calculating any light or mist for the overlapping leaves.
   if(use&&map.cutout){
    for(let y=top;y<=bot;y++){
     const P=ax+s0*(y-ay),Q=y<by?ax+s1*(y-ay):bx+s2*(y-by);
     const l=max(0,ceil(min(P,Q)-.00001)),r=min(w-1,floor(max(P,Q)+.00001));
     let u=uc+ux*(l-ex)+uy*(y-ey),v=vc+vx*(l-ex)+vy*(y-ey),z=dc+dx*(l-ex)+dy*(y-ey);
     for(let k=y*w+l,end=y*w+r;k<=end;k++,u+=ux,v+=vx,z+=dx){
      if(z<depth[k])continue;
      const inv=1/z,q=(((v*inv*th)|0)*tw+((u*inv*tw)|0))*4;
      if(!tex[q+3])continue;
      const mist=min(.75,.0000035/(z*z)),m=k*4;
      const R=rr*(tex[q]/255),G=gg*(tex[q+1]/255),B=bb*(tex[q+2]/255);
      rgba[m]=R+((dusk?27:63)-R)*mist;
      rgba[m+1]=G+((dusk?41:60)-G)*mist;
      rgba[m+2]=B+((dusk?72:93)-B)*mist;
      rgba[m+3]=255;depth[k]=z;roadID[k]=0;
     }
    }
    return;
   }
   const fillA=alpha,off=oneSided?.000001:0;
   for(let y=top;y<=bot;y++){
     const P=ax+s0*(y-ay),Q=y<by?ax+s1*(y-ay):bx+s2*(y-by);
     const l=max(0,ceil(min(P,Q)-.00001)),r=min(w-1,floor(max(P,Q)+.00001));
     let u=uc+ux*(l-ex)+uy*(y-ey),v=vc+vx*(l-ex)+vy*(y-ey),z=dc+dx*(l-ex)+dy*(y-ey);
     for(let k=y*w+l,end=y*w+r;k<=end;k++,u+=ux,v+=vx,z+=dx){
       if(sourceRoad){
        const cur=roadID[k]
        let side=u/z
        // Use the terrain renderer's rounded caps where the map's short
        // connectors meet. A square apron cuts across the turning lane.
        if(sourceRoad.north&&(v<0||v>sourceRoad.len*z)){
         const d=v<0?v/z:v/z-sourceRoad.len
         side=(side<0?-1:1)*sqrt(side*side+d*d)
        }
        const edge=sourceRoad.half-abs(side);
        if(cur){
         // Preserve flyovers, but join adjacent road strips across small
         // height differences without a pavement seam in the junction.
         const gap=(z-depth[k])/(z*depth[k]);
         // On the steep Foot Town turn the two coplanar road ends project
         // more than 0.78 m apart in depth. Keep asphalt ahead of the apron.
         const entrance=(sourceRoad.towerTurn&&roads[cur].towerTurn)||(sourceRoad.north&&roads[cur].north)
         if(!entrance&&gap<-.78)continue;
         if(entrance||gap<.78){
          const prev=roads[cur],old=prev.half-abs(U[k]);
          const valid=v>=0&&v<=sourceRoad.len*z,wasValid=V[k]>=0&&V[k]<=prev.len;
          if(edge>0&&old>0&&prev.s.rank===sourceRoad.s.rank&&valid!==wasValid){
           if(wasValid)continue;
          }else if((old>0||edge<0)&&edge<=old)continue;
         }
        }else if(z<depth[k])continue;
        U[k]=side;V[k]=v/z;depth[k]=z;roadID[k]=sourceRoad.id;
        continue;
       }
       if(z+off<depth[k]||(gardenFloor&&roadID[k]))continue;
       let R=rr,G=gg,B=bb,A=fillA;
       if(lit){
         const dxP=k-y*w-ex,dyP=y-ey;
         R=c.r+rdx*dxP+rdy*dyP;G=c.g+gdx*dxP+gdy*dyP;B=c.b+bdx*dxP+bdy*dyP;
       }
       if(use){
        let inv=1/z,s=u*inv,t=v*inv;
        if(flip)t=1-t;
        const x1=min(tw-1,((s-floor(s))*tw)|0),y1=min(th-1,((t-floor(t))*th)|0);
        const q=(y1*tw+x1)*4;
        if(map.filter){
         const dx=x1<tw-1?4:0,dy=y1<th-1?tw*4:0;
         const fx=(s-floor(s))*tw-x1,fy=(t-floor(t))*th-y1;
         const aa=(1-fx)*(1-fy)/255,ab=fx*(1-fy)/255,ba=(1-fx)*fy/255,bb=fx*fy/255;
         R*=aa*tex[q]+ab*tex[q+dx]+ba*tex[q+dy]+bb*tex[q+dy+dx];
         G*=aa*tex[q+1]+ab*tex[q+dx+1]+ba*tex[q+dy+1]+bb*tex[q+dy+dx+1];
         B*=aa*tex[q+2]+ab*tex[q+dx+2]+ba*tex[q+dy+2]+bb*tex[q+dy+dx+2];
        }else if(reflection){
           R+=tex[q]*reflection*(1-R*.0031);G+=tex[q+1]*reflection*(1-G*.0031);B+=tex[q+2]*reflection*(1-B*.0031);
        }else{
         R*=tex[q]/255;G*=tex[q+1]/255;B*=tex[q+2]/255;A*=tex[q+3]/255;
        }
       }
       if(A<.025)continue;
       // Only the station tower atlas receives the extra veil beyond 155 m.
       const mist=sky?min(.92,.00000145/(z*z)+(dusk ? .075*clamp01((1/z-155)/235):0)):landmark?min(.75,.0000035/(z*z)):min(.973,.000029/(z*z));R+=((dusk?27:63)-R)*mist;G+=((dusk?41:60)-G)*mist;B+=((dusk?72:93)-B)*mist;
       let m=k*4;
       if(solid&&A>.92){rgba[m+3]=coverage;depth[k]=z;roadID[k]=0;rgba[m]=R;rgba[m+1]=G;rgba[m+2]=B}
       else {
        let a0=add?1:1-A;
        rgba[m]=rgba[m]*a0+A*R;rgba[m+1]=rgba[m+1]*a0+A*G;rgba[m+2]=rgba[m+2]*a0+A*B;
       }
     }
   }
 }
 function draw(o,cam){
   const m=o.material,g=o.geometry;
   if(!o.isMesh||!g||!m||m.isShaderMaterial||!m.visible)return;
   const pos=g.attributes.position.array,uv=g.attributes.uv?.array,col=g.attributes.color?.array,idx=g.index?.array;
   let count=o.isInstancedMesh?o.count:1;
   if(!g.boundingSphere)g.computeBoundingSphere();
   const bs=g.boundingSphere,ctr=bs.center,rad=bs.radius*1.2;
   mv.multiplyMatrices(cam.matrixWorldInverse,o.matrixWorld);
   const role=m.userData.surface,normals=g.attributes.normal?.array;
   const smooth=precisionActor&&col&&m.userData.smoothOri;
   const finish=role==='glass' ? (level>1?.65:.51) : role==='paint' ? (level>1?.49:.38) : 0;
   const base=texture(m.map);
   alpha=m.opacity;add=m.blending===T.AdditiveBlending;solid=m.depthWrite;oneSided=m.side===T.FrontSide;
   const n=pos.length/3,indices=idx?idx.length:n,icolor=o.instanceColor?.array;
   while(pool.length<n)pool.push(vtx());
   for(let a=0;a<count;a++){
     if(o.isInstancedMesh){o.getMatrixAt(a,inst);combined.multiplyMatrices(mv,inst)}
     const M=(o.isInstancedMesh?combined:mv).elements;
     const dz=-(M[2]*ctr.x+M[6]*ctr.y+M[10]*ctr.z+M[14]);
     if(dz<.22-rad||dz>139+rad||abs(M[0]*ctr.x+M[4]*ctr.y+M[8]*ctr.z+M[12])>max(0,dz)*max(cx,w-cx)/f+rad*1.57)continue;
     reflection=finish&&dz<24&&normals?finish:0;
     map=reflection?probe:base;
     lit=!!(smooth||reflection||(normals&&m.isMeshPhongMaterial&&dz<14)||
      ((level>1)&&normals&&(role==='wheel'||role==='trim'&&m.userData.cabPanel)&&dz<10));
     if(lit&&!smooth)norm.getNormalMatrix(o.isInstancedMesh?combined:mv);
     const red=m.color.r*(icolor?icolor[3*a]:1),green=m.color.g*(icolor?icolor[3*a+1]:1),blue=m.color.b*(icolor?icolor[3*a+2]:1);
     for(let i=0;i<n;i++){
       let v=pool[i],x=pos[i*3],y=pos[i*3+1],z=pos[i*3+2];
       v.z=-(M[2]*x+M[6]*y+M[10]*z+M[14]);v.x=M[0]*x+M[4]*y+M[8]*z+M[12];v.y=M[1]*x+M[5]*y+M[9]*z+M[13];
       v.u=uv?uv[i*2]:0;v.v=uv?uv[i*2+1]:0;
       if(smooth){v.r=color(col[3*i]);v.g=color(col[3*i+1]);v.b=color(col[3*i+2])}
       else if(lit)lightVertex(v,norm.elements,normals,3*i,cam,role,color(red*(col?col[3*i]:1)),color(green*(col?col[3*i+1]:1)),color(blue*(col?col[3*i+2]:1)));
       if(v.z>=.27)screen(v)
     }
     for(let i=0;i<indices;i+=3){
       const ix=idx?idx[i]:i;let a=pool[ix],b=pool[idx?idx[i+1]:i+1],c=pool[idx?idx[i+2]:i+2];
       const total=(a.z<.27)+(b.z<.27)+(c.z<.27);if(total===3)continue;
       if(!total&&(a.px<0&&b.px<0&&c.px<0||a.px>w&&b.px>w&&c.px>w||a.py<0&&b.py<0&&c.py<0||a.py>h&&b.py>h&&c.py>h))continue;
       if(!lit){rr=color(red*(col?col[3*ix]:1));gg=color(green*(col?col[3*ix+1]:1));bb=color(blue*(col?col[3*ix+2]:1))}
       if(!total)tri(a,b,c);
       else if(total===1){
          if(b.z<.27){let t=a;a=b;b=c;c=t}else if(c.z<.27){let t=c;c=b;b=a;a=t}
          clip(a,b,k0);clip(a,c,k1);tri(k0,b,c);tri(k0,c,k1)
       }else{
          if(b.z>=.27){let t=a;a=b;b=c;c=t}else if(c.z>=.27){let t=c;c=b;b=a;a=t}
          clip(b,a,k0);clip(c,a,k1);tri(a,k0,k1)
       }
     }
   }
 }
 // Procedural, prefiltered shop and office textures. The lower band is
 // retail, with separate illuminated signs and stock behind the glazing.
 function facade(id,small){
  const key=id*2+Number(small);if(faces.has(key))return faces.get(key);
  const c=document.createElement('canvas'),W=c.width=224,H=c.height=544,g=c.getContext('2d');
  const residential=id>15;let seed=411*id+9221;const r=()=>rand(++seed);
  const tones=['#34b4ef','#e85256','#ffae36','#0fc796','#ec469c','#869af7','#04aacc','#ee8b49'];
  const neon=stores[id]?.light??tones[id%8],wall=['#25334d','#483d47','#192c3b','#3d4756','#272d47'][id%5];
  const window=['#fce2af','#d7ecff','#97d0ee','#fff9e8'][id%4];
  const bar=(x,y,a,b,c)=>{g.fillStyle=c;g.fillRect(x,y,a,b)};
  const text=(x,y,size,width,label,col='#ffffff')=>{
   g.fillStyle=col;g.font='bold '+size+'px "Hiragino Sans", "Noto Sans CJK JP", sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(label,x,y,width);
  };
  const bays=id%2?8:11,dx=W/bays;
  bar(0,0,W,H,wall);
  if(id>=21)officeWing(g,0,0,W,468,id-21,12);
  else for(let y=4;y<470;y+=40){
   bar(0,y,W,27,'#091528');
   const bright=r()>.64;const tint=r()>.45?window:'#b6cdf1';
   const row=[];
   for(let i=0;i<bays;i++){
    const lit=r()>(bright?.28:.74);
    row.push({lit,alpha:lit?.24+.69*r():.09+.18*r(),desk:lit?dx*r():0});
   }
   if(!residential)linkOfficeLights(row,(id+floor(y/40))%2);
   for(let i=0;i<bays;i++){
    const x=i*dx,{lit,alpha,desk}=row[i];
    g.globalAlpha=alpha;bar(x+2,y+2,dx-3,22,lit?tint:'#698fb8');
    if(lit){bar(x+3,y+2,dx-6,2,'#fff6d2');bar(x+3,y+18,desk,7,'#41516b')}
    g.globalAlpha=1;
    glazing(g,x+2,y+2,dx-3,22,lit,id*9100+y*13+i);
    if(id%3===0)bar(x,y,2,39,'#79869d');
   }
   bar(0,y+27,W,2,'#5d6880');bar(0,y+37,W,3,'#182232');
   if(id%3===1){bar(0,y+17,W,12,'#0c1a3577');bar(0,y+17,W,1,'#aec4ed')}
  }
  if(!residential)officeReflection(g,W,480,id,{cols:bays,rows:12,inset:3.6,top:7,bottom:id%3===1?19:14});
  streetGlass(g,0,0,W,467,id);
  if(id<16){g.save();g.globalAlpha=.9;skyWash(g,W,468);g.restore()}
  if(id<21&&id%2===0){bar(5,2,3,444,neon);bar(W-6,2,2,444,neon)}
  let shop;
  bar(0,468,W,76,'#101929');
  if(!residential){
   const front=document.createElement('canvas');
   front.width=512;front.height=192;
   const ctx=front.getContext('2d');
   paintStore(ctx,id);
   shop={w:512,h:192,data:ctx.getImageData(0,0,512,192).data,filter:true};
   g.drawImage(front,0,467,W,77);
  }else{
   const n=id%4===1?2:1;
   for(let i=0;i<n;i++){
    const x=i*W/n,k=W/n,light='#e8bd81';
    const tone=g.createLinearGradient(x,482,x,542);
    tone.addColorStop(0,light);tone.addColorStop(.35,'#5c4942');tone.addColorStop(1,'#101527');
    bar(x+2,484,k-4,51,tone);
    bar(x,467,k,21,wall);bar(x,480,k,8,'#131f32');bar(x+k*.12,486,k*.76,1,light);
    for(let j=0;j<9;j++){
     const u=x+j*k/9;bar(u,489,4,41,'#132235');
     if(j<3||j>5){
      bar(u+4,491,k/9-3,37,'#0a1a2e99');
      for(let p=0;p<3;p++)bar(u+5,513+p*4,k/9-5,1,'#091325');
     }
    }
    bar(x+k*.395,495,k*.21,34,'#182841cc');bar(x+k*.494,495,2,33,'#dfcca3');
    bar(x,528,k,6,'#676367');bar(x,530,k,1,'#acb2b5');
    streetGlass(g,x+2,489,k-4,38,id+i,true);
    bar(x,468,3,66,'#19273d');bar(x,534,k,1,'#808194');bar(x,536,k,1,'#343c50');
   }
  }
  if(!residential&&id%3!==0){

   const x=id%2?16:W-33;bar(x-3,249,32,167,'#121525');bar(x,252,26,160,stores[id].board);
   const tx=stores[id].label;
   for(let i=0;i<tx.length;i++)text(x+13,273+i*30,22,21,tx[i]);
   bar(x+2,398,22,3,neon);
  }
  faces.set(id*2,{w:W,h:H,shop,data:g.getImageData(0,0,W,H).data});
  // Only the distant copy gets the wider edge. Leave the side lights,
  // projecting sign and ground-floor shop outside the painted strips.
  if(!residential){
   for(let y=31;y+8<=467;y+=40){
    const board=id%3!==0&&y+8>249&&y<416;
    const x=board&&id%2?45:8,end=board&&!(id%2)?W-36:W-8;
    bar(x,y,end-x,3,'#aac6e176');bar(x,y+3,end-x,5,'#060e20c9');
   }
  }
  const t=document.createElement('canvas');t.width=70;t.height=170;
  const a=t.getContext('2d');a.drawImage(c,0,0,70,170);
  faces.set(id*2+1,{w:70,h:170,data:a.getImageData(0,0,70,170).data});
  return faces.get(key);
 }
 async function prepareStores(){
  for(let id=0;id<stores.length;id++){
   facade(id,false); // Also caches the small facade used at a distance.
   await new Promise(resolve=>setTimeout(resolve,0));
  }
 }
 const verts=[vtx(),vtx(),vtx(),vtx()];
 let precisionActor=false,landmark=false,sourceRoad,roads=[null],blocks=[],lights=[],trees=[],lastX=1e8,lastZ=1e8;
 function project(v,x,y,z,u=0,t=0){
  const m=cam.matrixWorldInverse.elements;
  v.x=m[0]*x+m[4]*y+m[8]*z+m[12];v.y=m[1]*x+m[5]*y+m[9]*z+m[13];v.z=-(m[2]*x+m[6]*y+m[10]*z+m[14]);
  v.u=u;v.v=t;if(v.z>=.27)screen(v);return v
 }
 function face(a,b,c){
  const n=(a.z<.27)+(b.z<.27)+(c.z<.27);
  if(n===3)return;
  if(!n){tri(a,b,c);return}
  if(n===1){
   if(b.z<.27){let t=a;a=b;b=c;c=t}else if(c.z<.27){let t=c;c=b;b=a;a=t}
   clip(a,b,k0);clip(a,c,k1);tri(k0,b,c);tri(k0,c,k1);
  }else{
   if(b.z>=.27){let t=a;a=b;b=c;c=t}else if(c.z>=.27){let t=c;c=b;b=a;a=t}
   clip(b,a,k0);clip(c,a,k1);tri(a,k0,k1)
  }
 }
 function corner(v,p){
   return project(v,p[0],p[1],p[2],p[3],p[4])
 }
 function painted(v,col){
   v.r=col>>16;v.g=col>>8&255;v.b=col&255;
 }
 function quad(a,b,c,d,col=0xffffff,tex=null,opacity=1){
  rr=col>>16;gg=col>>8&255;bb=col&255;map=tex;alpha=opacity;
  const A=corner(verts[0],a),B=corner(verts[1],b),C=corner(verts[2],c),D=corner(verts[3],d);
  if(A.z>.27&&B.z>.27&&C.z>.27&&D.z>.27&&(
   min(A.px,B.px,C.px,D.px)>w||max(A.px,B.px,C.px,D.px)<0||
   min(A.py,B.py,C.py,D.py)>h||max(A.py,B.py,C.py,D.py)<0))return;
  // Same baked bronze as WebGL. Use the existing colour interpolator
  // only for district faces with baked vertex colours.
  if(landmark&&a[6]!=null){
    // Skip only wholly back-facing sections of a closed sweep. Wings,
    // collar plates and faces clipped by the near plane stay double-sided.
    const winding=a[5];
    if(A.z>.27&&B.z>.27&&C.z>.27&&D.z>.27){
      const x=C.px-A.px,y=C.py-A.py;
      const abc=(B.px-A.px)*y-(B.py-A.py)*x,acd=(D.py-A.py)*x-(D.px-A.px)*y;
      if(winding ? abc*winding<.205&&acd*winding<.205 : abs(abc)<.205&&abs(acd)<.205)return;
    }
    // Once subpixel, use the precomputed face colour instead.
    if(A.z>18){face(A,B,C);face(A,C,D);return}
    painted(A,a[6]);painted(B,b[6]);painted(C,c[6]);painted(D,d[6]);
    lit=true;face(A,B,C);face(A,C,D);lit=false;
  }else{face(A,B,C);face(A,C,D)}
 }
 function reset(){
  solid=true;lit=add=reflection=oneSided=false;alpha=1;map=null;sourceRoad=null;
 }
 function apronAt(id,half){
  const links=net.links(id);
  if(links.length<3)return 0;
  for(const l of links){const e=net.edge(l.id);if(e.rank>0&&!e.tunnel)half=max(half,e.width*.5)}
  return half
 }
 const gardenTiles=[],walls=[];
 let gardenFloor=false;
 // Resolve the tree once on a neighbourhood refresh, outside the frame loop.
 function plant(x,y,z,h,blackPine=false,moat=false,street,katsura=false){
  const pine=blackPine||gaien(x,z)
  const variant=rand(round(x*43+z))
  const id=pine?10+floor(variant*4):moat?14+floor(variant*2):streetTreeKind(street)??floor(variant*4)
  trees.push([x,y,z,h,(pine?.60:.39)*h,katsura?0:id])
 }
 let activePlan=null;
 function scenery(car){
  const plan=pcGuide;
  if(activePlan!==plan){activePlan=plan;lastX=NaN}
  const ox=round(car.x/48)*48,oz=round(car.z/48)*48;
  if(ox===lastX&&oz===lastZ)return;
  lastX=ox;lastZ=oz;roads=[null];blocks=[];lights=[];trees=[];
  // Local road bins keep setback tests independent of the size of the city.
  const bins=new Map(),index=(i,j)=>i+j*65536;
  const segments=net.near(ox,oz,236).slice().sort((a,b)=>b.rank-a.rank||a.id-b.id);
  surface(net,segments);
  const pairLists=new Map();
  if(ox>5200&&ox<7100&&oz> -3350&&oz< -450){
    for(const pair of pairedSpans(segments,plan,id=>apronAt(id,0)))for(const id of pair.ids){
     if(!pairLists.has(id))pairLists.set(id,[]);pairLists.get(id).push(pair);
    }
  }
  for(const original of segments){
   const s=plan?plan.pave(northExit(original)):northExit(original);
   const len=hypot(s.X-s.x,s.Z-s.z);if(len<.02)continue;
   const dx=(s.X-s.x)/len,dz=(s.Z-s.z)/len,half=max(1.55,s.width*.5);
   const point=(r,t,h=0)=>[s.x+dx*t-dz*r,mix(s.y,s.Y,clamp01(t/len))+h,s.z+dz*t+dx*r,r,t];
   const apron=s.bridge||s.tunnel?.5:3.4;
   const layout=plan?.layout(s.id)??tourPaint(s.id);
   const ext=northLayout(layout)?half+apron:s.apron!=null ? .6 : half*.87+.74,rad=half+apron;
   const p={id:roads.length,phase:plan?.phase[s.id],triple:plan?.three.has(s.id),towerTurn:[1544,8708,8710,8711].includes(s.id),s,dx,dz,len,point,half,layout,north:northLayout(layout),split:half>5.25&&!stationSingle(s),
    crossA:layout?.[0]??s.apron??apronAt(s.i,half),crossB:layout?.[1]??s.exit??apronAt(s.j,half),
    corners:[point(-rad,-ext),point(rad,-ext),point(rad,len+ext),point(-rad,len+ext)]};
   p.pairs=pairLists.get(s.id);
   p.clipped=clipMouth(p.corners);
   roads.push(p);
   for(let i=floor((min(s.x,s.X)-half-6)/24);i<=floor((max(s.x,s.X)+half+6)/24);i++)
    for(let j=floor((min(s.z,s.Z)-half-6)/24);j<=floor((max(s.z,s.Z)+half+6)/24);j++){
     const id=index(i,j);if(!bins.has(id))bins.set(id,[]);bins.get(id).push(p);
    }
  }
  gardenTiles.length=walls.length=0;
  const nearGarden=ox>3950&&ox<5990&&oz< -1580&&oz> -4050;
  for(let i=floor((ox-210)/112);i<=floor((ox+210)/112);i++)for(let j=floor((oz-210)/112);j<=floor((oz+210)/112);j++){
   for(const [x,z,h] of avenueTrees(i*112,j*112))if(!darumaClear(x,z)&&!protectView(x,z))plant(x,ground(x,z),z,h);
  }
  if(nearGarden){
    for(const [x,z] of grove){
      if(abs(x-ox)>155||abs(z-oz)>155||protectView(x,z))continue;
      if(abs((z+2415)*.966-(x-6109)*.258)<41&&x>5460)continue;
      plant(x,ground(x,z),z,5.1+rand(x*113+z*37)*3.4,true);
    }
    banks(net,ox-120,oz-120,240,(a,b)=>{
      const y=grassHeight(...a,ground(...a)),Y=grassHeight(...b,ground(...b));
      const floor=lowEdge(...a)||lowEdge(...b)||min(y,Y)-1.35
      walls.push([[a[0],floor-.5,a[1],0,.999],[b[0],floor-.5,b[1],.999,.999],
                  [b[0],Y+1,b[1],.999,0],[a[0],y+1,a[1],0,0]]);
    });
    // Subdivide only shore cells. Flat pools stay level under bridges.
    function tile(x,z,u,type){
      const q=levelAt(x+u*.5,z+u*.5)
      if(u>4&&(q!==levelAt(x,z)||q!==levelAt(x+u,z)||q!==levelAt(x+u,z+u)||q!==levelAt(x,z+u))){
        for(const a of [0,u*.5])for(const b of [0,u*.5])tile(x+a,z+b,u*.5,type)
        return
      }
      const pt=(a,b)=>[a,q||grassHeight(a,b,ground(a,b)-.18),b,a/14,b/14]
      gardenTiles.push([pt(x,z),pt(x+u,z),pt(x+u,z+u),pt(x,z+u),q?0:type||2])
    }
    for(let X=ox-120;X<ox+120;X+=16)for(let Z=oz-120;Z<oz+120;Z+=16){
      if(X<4100||X>5840||Z> -1710||Z< -3900)continue;
      const type=net.land(X+8,Z+8);
      if(type===1&&!gaien(X,Z)&&!levelAt(X,Z)&&!levelAt(X+16,Z+16)&&!levelAt(X+16,Z)&&!levelAt(X,Z+16))continue;
      tile(X,Z,16,type);
      if(type!==2)continue;
      const k=X*31117+Z,x=X+3+10*rand(k),z=Z+3+10*rand(k+11);
      if(gaien(x,z)||rand(k+14)>.71||!net.land(x,z)||protectView(x,z)||keepClear(x,z))continue;
      const near=net.nearest(x,z,22);
      if(!near||near.d>near.seg.width*.5+5)plant(x,grassHeight(x,z,ground(x,z)),z,5.6+rand(k+35)*3.1,false,true);
    }
  }
  const houses=new Map();
  function clear(x,z,own){
   const bin=bins.get(index(floor(x/24),floor(z/24)));if(!bin)return true;
   for(const other of bin){
    if(other===own)continue;
    const {s,dx,dz,len,half}=other,t=max(0,min(len,(x-s.x)*dx+(z-s.z)*dz));
    const a=x-s.x-dx*t,b=z-s.z-dz*t;
    if(a*a+b*b<(half+1.26)**2)return false;
   }
   return true;
  }
  for(let i=1;i<roads.length;i++){
   const p=roads[i],{s,len,dx,dz,half,point}=p;
   if(s.bridge||s.tunnel)continue;
   const plan=ginzaLighting(s.id);
   if(plan?.side)lights.push({point,t:len*.5,side:plan.side,r:plan.side*(half+.66),junction:false});
   const n=max(1,round(len/(s.rank>2?17:12))),step=len/n;
   for(let j=0;j<n;j++)for(const side of [-1,1]){
    const seed=s.id*211+j*2+side,center=(j+.5)*step;
    const left=half+1.74+rand(seed+188)*1.6,dist=side*left;
    const [x,Y,z]=point(dist,center);
    if(abs(x-ox)>198||abs(z-oz)>198||protectView(x,z))continue;
    if(!plan&&!darumaClear(x,z)&&s.rank>=1&&rand(seed+442)>.60&&clear(x,z,p)){
     lights.push({point,t:center,side,r:side*(half+.65),junction:p.crossA&&j===0&&s.rank>=2});
    }
    if(s.rank>=1&&rand(seed+442)<.201&&clear(x,z,p)){
     const site=ginzaKatsura(s.id,side,center,true);
     const [tx,ty,tz]=point(side*(half+1.04),site??center);
     if(!(tz< -3980&&tx>5970)&&!gaien(tx,tz)&&(!nearGarden||net.land(tx,tz)))plant(tx,ty,tz,4.4+rand(seed-77)*2,false,false,s.name,site!=null);
    }
    if(keepClear(x,z)||gaien(x,z)||(nearGarden&&net.land(x,z)!==1))continue;
    const north=(z+2415)*.966-(x-6109)*.258,along=(x-6109)*.966+(z+2415)*.258;
    // Keep the Marunouchi plaza, Gyoko-dori median, and tower grounds open.
    if((along> -148&&along<40&&abs(north)<149)||(along> -285&&along<1&&abs(north)<36))continue;
    if((x-4247)**2+(z-113)**2<127**2||(abs(x-4286)<91&&z>113&&z<450)){
     if(clear(x,z,p)&&rand(seed+414)>.2)plant(x,Y,z,5+rand(seed+84)*5);
     continue;
    }
    const width=min(max(step,7),21)*.97,b=side*(left+8+rand(seed+79)*6);
    const test=(u,r)=>clear(x+dx*u-dz*(r-dist),z+dz*u+dx*(r-dist),p);
    if(!test(0,dist)||!test(-width*.5,dist)||!test(width*.5,dist))continue;
    let overlap=false;
    const ci=floor(x/16),cj=floor(z/16);
    for(let m=ci-1;m<=ci+1;m++)for(let k=cj-1;k<=cj+1;k++){
     for(const other of houses.get(index(m,k))||[]){
      if((x-other.x)**2+(z-other.z)**2<(.41*(width+other.width))**2)overlap=true;
     }
    }
    if(overlap)continue;
    const id=index(ci,cj);if(!houses.has(id))houses.set(id,[]);houses.get(id).push({x,z,width});
    // Stop the side walls before any cross street or elevated deck.
    let back=dist;
    for(let r=dist+side*1.5;abs(r)<=abs(b);r+=side*1.5){
     if(!test(0,r)||!test(-width*.5,r)||!test(width*.5,r)||!test(width*.25,r)||!test(-width*.25,r))break;
     back=r;
    }
    if(back===dist)continue;
    const [mx,,mz]=point((dist+back)*.5,center);
    if(crossesMoat(mx,mz,dx,dz,width*.5,abs(back-dist)*.5))continue;
    const floors=3+floor((s.rank>2?14:7)*rand(seed*31));
    // The placement seed overlaps across the street at the next bay.
    // Give only the facade its own stable address, keeping footprints intact.
    const high=3.5*floors+2;
    const style=rand(s.id*65536+2*j+(side>0?1:0));
    const idTex=kasumigaseki(x,z)?21+floor(style*5):
      s.rank<2&&rand(seed+82)<.73?16+floor(style*5):storefrontIndex(s.id,j,side);
    const q=width*.5;
    const corners=[[dist,-q*side],[dist,q*side],[back,q*side],[back,-q*side]].map(([r,t])=>point(r,center+t));
    blocks.push({x,z,Y,high,corners,idTex,width});
   }
  }
 }

 const art=new Map();
 function gardenTexture(i){
   if(art.has(i))return art.get(i);
   const c=document.createElement('canvas'),W=c.width=i>=10?384:i===9?256:i===6?224:i>6?96:152,H=c.height=i>=9?W:i===6?76:i>6?96:232,g=c.getContext('2d');
   if(i===6)masonry(g,0,0,W,H);
   else if(i>=10||i<6)treeArt(g,0,0,W,H,i>=14?(i-14)*2:i>=10?i-6:i,i<4);
   else if(i===9){
     g.fillStyle='#223f35';g.fillRect(0,0,W,H);
     for(let j=0;j<3100;j++){
       const x=W*rand(j+32),y=H*rand(j+5031);
       g.fillStyle=j%2?'#9db56e14':'#0a142725';
       g.fillRect(x,y,6,3);
       g.fillStyle=j%3?'#617d523b':'#07162258';
       for(let k=0;k<4;k++)g.fillRect(x+k*1.7,y+rand(j+41*k)*3,1,1+rand(41+j+k)*2)
     }
   }
   else{
     g.fillStyle=['#101e32','#424552','#1e382f'][i-7];g.fillRect(0,0,W,H);
     for(let n=0;n<1600;n++){
       g.fillStyle=n%2?'#90bdd326':'#020f253b';
       g.fillRect(rand(n)*W,rand(n+4000)*H,i===7?6:1.2,i===9?2.6:.86)
     }
   }
   const t={w:W,h:H,moat:i===7,data:g.getImageData(0,0,W,H).data};
   if(i>=10){
     const small=document.createElement('canvas');small.width=small.height=96;
     const ctx=small.getContext('2d');ctx.imageSmoothingQuality='high';ctx.drawImage(c,0,0,96,96);
     t.far={w:96,h:96,data:ctx.getImageData(0,0,96,96).data}
   }
   art.set(i,t);return t
 }
 function streetTree(){return gardenTexture(0)}
 // Hand-drawn landmark surfaces with transparent eaves and illuminated windows.
 // Units in station-local space are metres, positive U towards the south end.
 const special=new Map();
 function graphic(id,W,H,paint){
  if(special.has(id))return special.get(id);
  const c=document.createElement('canvas');c.width=W;c.height=H;
  const g=c.getContext('2d'),fill=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(x,y,w,h)};
  const line=(a,b,c,d,width,color)=>{
   g.strokeStyle=color;g.lineWidth=width;g.beginPath();g.moveTo(a,b);g.lineTo(c,d);g.stroke()
  };
  const disc=(x,y,r,col)=>{g.fillStyle=col;g.beginPath();g.arc(x,y,r,0,TAU);g.fill()};
  const mist=(x,y,r,col)=>{
   const p=g.createRadialGradient(x,y,0,x,y,r);p.addColorStop(0,col+'99');p.addColorStop(1,col+'00');fill(x-r,y-r,r*2,r*2,p)
  };
  paint(g,fill,line,disc,mist);
  const tex={w:W,h:H,data:g.getImageData(0,0,W,H).data};
  special.set(id,tex);return tex;
 }
 function holidayTree(){
  return graphic('winter',152,232,(g,bar,line,dot,shine)=>{
   const tree=streetTree(),im=g.createImageData(152,232);im.data.set(tree.data);g.putImageData(im,0,0);
   for(let i=0;i<209;i++){
    const angle=TAU*rand(391+i),r=sqrt(rand(991+i));
    const x=76+cos(angle)*r*61,y=81+sin(angle)*r*59;
    dot(x,y,1.23+rand(i)*.87,i%4?'#ffdf8a':'#fffcef');shine(x,y,5,'#ffae4a');
   }
   for(let j=150;j<230;j+=9){dot(76,5+j,1.62,'#ffe19e');shine(76,5+j,5,'#ffa64e')}
  });
 }
 let mirror;
 function station(){
  return graphic('station',1872,312,(g,bar,line,dot,shine)=>{
   const stone='#ffe5b2',cream='#fffae3',copper='#723723',ink='#111a30';
   // Bake light falloff into the station texture once, including the
   // overlapping beams on the piers and the cooler light on wet slate.
   function wash(x,y,w,h,tint,gain=1){
    g.save();g.translate(x,y);g.scale(w,h);g.globalCompositeOperation='screen';g.globalAlpha=gain;
    const p=g.createRadialGradient(0,0,0,0,0,1);
    p.addColorStop(0,tint);p.addColorStop(.32,tint+'93');p.addColorStop(1,tint+'00');
    bar(-1,-1,2,2,p);g.restore();
   }
   function uplight(x,y,h){
    g.save();g.beginPath();g.moveTo(x-4,y);g.lineTo(x-24,y-h);g.lineTo(x+24,y-h);g.lineTo(x+4,y);g.closePath();g.clip();
    wash(x,y,22,h*1.16,'#ff923e',.63);g.restore();
    wash(x,y,19,16,'#ffe5a0',.9);bar(x-4,y-1,8,3,cream);
   }
   const brick=(x,y,w,h)=>{
    const grad=g.createLinearGradient(0,y,0,y+h);
    grad.addColorStop(0,'#912720');grad.addColorStop(.18,'#d83f20');grad.addColorStop(.61,'#7d211e');grad.addColorStop(1,'#c94327');
    bar(x,y,w,h,grad);
    for(let j=y;j<y+h;j+=4)bar(x,j,w,.7,'#7834207d');
   };
   const window=(x,y,w,h,lit,arch)=>{
    if(arch){dot(x,y,w*.71,stone);dot(x,y,w*.52,ink)}
    bar(x-w*.5-2,y,w+4,h+1,stone);bar(x-w*.5,y,w,h,ink);
    const glow=lit?'#ffe496':'#41475a';
    bar(x-w*.5+2,y+2,w-4,h-4,glow);
    bar(x-w*.5+2,y+3,w-4,3,lit?cream:'#939591');
    bar(x-1,y,2,h,ink);bar(x-w*.5,y+h*.4,w,1.6,ink);bar(x-w*.5-4,y+h,w+8,3,stone);
   };
   bar(0,139,1872,31,ink);bar(0,137,1872,4,'#8e8381');
   for(let x=0;x<1872;x+=15)line(x,139,x-3,168,2,'#475066');
   brick(0,169,1872,143);
   for(let j=0;j<60;j++){
    const x=(j+.5)*31.2;
    if(j%3===1){bar(x-8,134,16,18,ink);window(x,134,8,12,true,true)}
    for(let k=0;k<3;k++)window(x,182+k*44,k===2?18:13,k===2?34:26,rand(j*87+k)>.28,k===2);
    if(j%2===0){
     bar(x-17,171,4,139,stone);bar(x-12,170,1,138,copper);
     uplight(x-15,302,110);uplight(x-15,214,45);wash(x-15,168,44,12,'#ffb96e',.8);
    }
   }
   for(const y of [165,171,216,258,304])bar(0,y,1872,y===165?6:3,stone);
   bar(0,165,1872,2,cream);
   const dome=x=>{
    const p=g.createLinearGradient(x-91,0,x+91,0);p.addColorStop(0,'#233357');p.addColorStop(.36,'#7295bb');p.addColorStop(.7,'#2a4675');p.addColorStop(1,'#161a2b');
    g.fillStyle=p;g.beginPath();g.moveTo(x-93,137);g.bezierCurveTo(x-87,66,x-64,49,x,34);
    g.bezierCurveTo(x+64,49,x+87,66,x+93,137);g.fill();
    g.strokeStyle=cream;g.lineWidth=3;g.stroke();
    g.save();g.clip();
    wash(x,45,119,40,'#94ceff',.6);
    for(let j=-3;j<=3;j++)wash(x+j*26,125,22,61,'#ffb970',.77);
    g.restore();
    for(let k=-4;k<=4;k++){
     g.strokeStyle='#ffdead';g.lineWidth=2.5;g.beginPath();g.moveTo(x+k*4,42);
     g.quadraticCurveTo(x+k*22,70,x+k*22,135);g.stroke();
    }
    bar(x-17,27,34,17,stone);bar(x-22,24,44,5,ink);
    dot(x,23,11,ink);line(x,19,x,2,3,stone);
    bar(x-12,31,24,10,cream);wash(x,34,32,28,'#ffd681',.93);
    brick(x-103,128,206,182);
    for(let j=-2;j<=2;j++){
     const u=x+j*39;
     window(u,144,17,31,j!==1,true);window(u,195,19,33,true,true);window(u,258,25,47,true,true);
     for(const k of [-1,1])bar(u+k*17,136,3,165,stone);
     uplight(u-17,301,122);uplight(u-17,182,55);
     wash(u,126,38,18,'#ffca82',.96);
    }
    for(const y of [124,131,179,232,238,302])bar(x-109,y,218,y===124?6:4,stone);
    bar(x-70,251,140,7,ink);bar(x-72,250,144,3,cream);
    bar(x-109,124,218,3,cream);
   };
   dome(249);dome(1623);
   const x=936;
   for(const s of [-1,1]){
    const u=x+s*94;
    for(const t of [u,x+s*270]){
     brick(t-19,166,38,144);
     for(let j=177;j<308;j+=8)for(const k of [-1,1])bar(t+k*14-5,j,10,1.5,stone);
     for(const j of [174,216,265])window(t,j,12,30,j!==216,false);
     bar(t-19,133,38,32,'#c59272');
     for(let i=-1;i<=1;i++)window(t+12*i,139,6,18,true,false);
     bar(t-22,128,44,6,ink);line(t,110,t,130,1.6,ink);
     for(const j of [164,208,255])bar(t-20,j,40,3,stone);
     wash(t,302,30,55,'#ffa039',.86);
    }
   }
   brick(x-36,161,72,149);
   bar(x-36,126,72,36,ink);
   dot(x,153,26,ink);dot(x,153,23,'#af3b1f');
   dot(x,155,12,stone);dot(x,155,9,copper);dot(x,155,7,cream);
   for(const k of [-1,1]){
    const t=x+k*27;
    bar(t-5,162,10,87,stone);bar(t-2,137,4,9,cream);
    line(t,110,t,129,1.6,ink);uplight(t,233,68);
   }
   for(let i=-1;i<=1;i++){
    window(x+i*12,182,9,42,true,false);window(x+i*12,266,9,40,false,false);
   }
   for(const j of [168,175,227,245,254])bar(x-34,j,68,4,stone);
   bar(x-35,248,70,7,ink);
   for(const s of [-1,1]){
    bar(x+s*24-4,257,8,51,copper);
    for(const j of [258,263,302])bar(x+s*24-5,j,10,3,stone);
    wash(x+s*24,259,16,18,'#ffb342',.85);
   }
   wash(x,160,38,56,'#ffbc54',.72);
   bar(0,307,1872,5,'#342734');
   // A filtered, low-resolution copy softens the reflected masonry, so the
   // ripples do not alias with tiny mullions as the camera moves.
   mirror=graphic('stationGlass',468,78,p=>{
    p.imageSmoothingQuality='high';
    p.drawImage(g.canvas,0,0,468,78);
    p.globalAlpha=.16;
    p.drawImage(g.canvas,0,-2,468,78);p.drawImage(g.canvas,0,2,468,78);
   });
  });
 }
 const nearTower=[],farTower=[];
 function landmarks(eye){
  const X=eye.x-6109,Z=eye.z+2415;
  const forward=.966*X+.258*Z,lateral=-.258*X+.966*Z;
  if(abs(lateral)<345&&abs(forward)<480){
   landmark=true;
   // Retain the low-resolution impression for wet-road reflections only.
   // Solid station and pavement are drawn from the shared district mesh.
   station();
   landmark=false;
  }
  const tx=shiba.x-eye.x,tz=shiba.z-eye.z,d=hypot(tx,tz);
  if(d<3200){
   const m=cam.matrixWorldInverse.elements;
   if(-(tx*m[2]+tz*m[10])+max(0,-m[6]*333)>-75&&abs(tx*m[0]+tz*m[8])<cx/f*hypot(d,333)+75){
    const mesh=d<255?nearTower:farTower;
    if(!mesh.length)towerMesh((a,b,c,d,t)=>mesh.push([a,b,c,d,t]),mesh===nearTower);
    landmark=true;
    for(const [a,b,c,d,t] of mesh)quad(a,b,c,d,t);
    halos.push([shiba.x,shiba.y+330,shiba.z,9,255,41,28,.88]);landmark=false;
   }
  }
 }
 const halos=[];
 function backdrop(angle,s){
  const horizon=cy+f*Math.tan(cam.rotation.x);
  for(let y=0;y<h;y++){
   const sky=y<horizon,t=clamp01((horizon-y)*1.8/h);
   const b=(1-t)*(1-t),R=sky?(dusk?2+31*b:7+67*b):36,G=sky?(dusk?7+39*b:14+51*b):41,B=sky?(dusk?21+60*b:34+69*b):59;
   for(let j=y*w*4,end=j+w*4;j<end;j+=4){rgba[j]=R;rgba[j+1]=G;rgba[j+2]=B;rgba[j+3]=255}
  }
  softClouds(cam,s,w,h,horizon,rgba);
  // Distant office silhouettes continue around the entire horizon.
  const step=TAU/136;
  const plaza=clamp01((465-hypot(cam.position.x-6020,cam.position.z+2440))/230);
  const stationBearing=Math.atan2(6350-cam.position.x,cam.position.z+2330);
  const garden=clamp01((990-hypot(cam.position.x-5140,cam.position.z+2340))/380);
  const bearing=Math.atan2(4710-cam.position.x,cam.position.z+2570);
  for(let i=-31;i<=31;i++){
   const j=floor(angle/step)+i,a=j*step-angle;
   if(abs(a)>1.48)continue;
   const x=cx+f*Math.tan(a),width=f*step/(cos(a)**2)*1.24,id=(j%136+136)%136;
   if(x>=w||x+width<0)continue;
   const open=garden*clamp01((cos(j*step-bearing)-.17)*2.7);
   const city=plaza*clamp01((cos(j*step-stationBearing)-.35)*2.4);
   const haze=dusk ? plaza*.11 : 0;
   const height=(.082+.28*rand(id))*f*(1-garden*.42-open*.45)*(1-city*.69);
   if(open>.64&&rand(id+180)<.64)continue;
   const left=ceil(x),x1=max(0,left),x2=min(w,ceil(x+width)),y0=max(0,floor(horizon-height)),y1=min(h,floor(horizon+.004*f));
   const r=18+floor(21*rand(id+501))*(1-city*.55);
   const lamp=id%3===0?51:38,trimX=id%3===1?x1+2:-1;
   const start=id*7,lean=id%2?1:-1;
   // Lighting and haze are constant across a scanline.
   for(let y=y0;y<y1;y++){
    const row=y-y0,air=dusk?clamp01(row/height):0;
    const storey=floor(row/6),floorKey=id+storey*107,phase=row%6;
    const lights=phase<3?skylineLights[floorKey&(skylineLights.length-1)]:0;
    const shift=start+lean*storey;
    // Fold the slab profile into the existing scanline colour. Keep the
    // same window mask and attenuate the contrast with the skyline haze.
    const visibility=(1-open*.68)*(1-.48*air);
    const wall=r+(phase===3?8:phase===4?-6:phase===5?-2:0)*visibility;
    const red=wall-air*4,green=wall+9+air*6,blue=wall+38+air*16;
    for(let u=x1,k=(y*w+u)*4;u<x2;u++,k+=4){
     const col=u-left;
     const trim=row===2||u===trimX;
     const pane=phase<3&&col%5<4?
      ((lights&(1<<floor(col/5))?lamp:0)+(trim?0:skylineSheen[(col+shift)&31]))*visibility:0;
     rgba[k]=red+pane+(trim?23:0);rgba[k+1]=green+pane+(trim?39:0);rgba[k+2]=blue+pane+(trim?68:0);
     if(haze){rgba[k]+=(27-rgba[k])*haze;rgba[k+1]+=(41-rgba[k+1])*haze;rgba[k+2]+=(72-rgba[k+2])*haze}
    }
   }
  }
  if(garden>0){
   // Mist-softened woodland behind the open forecourt, fixed to the horizon.
   for(let u=0;u<w;u++){
    const a=angle+Math.atan((u-cx)/f),k=sin(a)*410+cos(a)*243;
    const d=garden*clamp01((cos(a-bearing)+.52)*1.2);
    const top=floor(horizon-f*d*(.022+.007*sin(k*.17)+.004*sin(k)+.003*rand(floor(k*4))));
    for(let y=max(0,top);y<min(h,horizon+f*.035*d);y++){
      const i=4*(w*y+u),n=rand(floor(k)+floor(y/3))*7;
      rgba[i]=19+n;rgba[i+1]=34+n;rgba[i+2]=45+n;
    }
   }
  }
 }
 const wave=greetingArms()
 const localLandmarks=rasterDistrict(net,quad);
 function scene(s){
  reset();halos.length=0;rain.lamps.begin(cam);
  const enclosed=s.road?.tunnel&&s.road.id!==1503&&!lowRoad(s.road.id);
  for(let i=1;i<roads.length;i++){
   sourceRoad=roads[i];
   if(sourceRoad.s.tunnel&&sourceRoad.s.id!==1503&&!s.road?.tunnel&&sourceRoad.s.id!==s.road?.id)continue;
   if(enclosed&&!sourceRoad.s.tunnel&&min(sourceRoad.s.y,sourceRoad.s.Y)>s.car.y+2.5)continue;
   if(sourceRoad.clipped){for(const part of sourceRoad.clipped)quad(...part)}
   else quad(...sourceRoad.corners);
  }
  sourceRoad=null;
  const M=cam.matrixWorldInverse.elements,eye=cam.position,X=eye.x,Z=eye.z;
  if(!enclosed){landmarks(eye);landmark=true;localLandmarks(eye,halos,cam,s.clock,s.visit?.slide,s.trainFront,s.sobu,s.reduce,f,level,s.visit?.show);landmark=false;precisionActor=true;wave(s,m=>draw(m,cam));precisionActor=false;reset()}
  if(!s.road?.tunnel&&gardenTiles.length){
   gardenFloor=true;
   for(const [a,b,c,d,t] of gardenTiles)quad(a,b,c,d,0xffffff,gardenTexture(t+7));
   gardenFloor=false;
   for(const wall of walls)quad(...wall,wall[0][0]<4560?0x88c475:0xffffff,gardenTexture(6));
  }
  const seen=[];
  for(const p of blocks){
   const dz=-(M[2]*p.x+M[6]*p.Y+M[10]*p.z+M[14]),x=M[0]*p.x+M[4]*p.Y+M[8]*p.z+M[12];
   if(dz< -16||dz>182||abs(x)>max(0,dz+14)*cx/f+18||(enclosed&&p.Y>s.car.y+1.4))continue;
   p.dist=dz;seen.push(p);
  }
  seen.sort((a,b)=>a.dist-b.dist);
  for(const {corners:P,Y,high,idTex,dist} of seen){
   const y0=Y-.64,y1=Y+high;
   for(let j=0;j<4;j++){
    const a=P[j],b=P[(j+1)&3];
    if((b[0]-a[0])*(Z-a[2])-(b[2]-a[2])*(X-a[0])>-.04)continue;
    // Keep the ground-floor shop the same physical height on low-rise blocks.
    const v=.999-min(.998,(high+.67)/42);
    const tex=facade(idTex,dist>58);
    const base=min(y0,a[1]-.26,b[1]-.26);
    const tint=j===0?0xeaf1ff:j===2?0x798699:0x919fc6;
    // Split at the same UV as the baked ground floor. Only close shop
    // fronts need a second quad and filtered text at the original density.
    let bottom=base,uv=.999;
    if(tex.shop&&j===0&&dist<(level>0?28:14)){
     uv=467/544;
     bottom=base+(y1-base)*(.999-uv)/(.999-v);
     quad([a[0],base,a[2],.999,.999],[b[0],base,b[2],.001,.999],
       [b[0],bottom,b[2],.001,.001],[a[0],bottom,a[2],.999,.001],tint,tex.shop);
    }
    quad([a[0],bottom,a[2],.999,uv],[b[0],bottom,b[2],.001,uv],
      [b[0],y1,b[2],.001,v],[a[0],y1,a[2],.999,v],tint,tex);
    if(dist<64&&j===0){
     const u=.11,neon=idTex<21&&idTex%3!==0;
     if(neon){
      const color=stores[idTex]?.color??0x69a5f7;
      halos.push([mix(a[0],b[0],u),Y+3.8,mix(a[2],b[2],u),2.68,color>>16,color>>8&255,color&255,.24]);
     }
     if(high>23)halos.push([a[0],y1,a[2],1.55,255,19,35,.93]);
    }
   }
  }
  for(let i=1;i<roads.length;i++){
   const {s:p,half,len,point:q}=roads[i];
   if(p.id===1503||lowRoad(p.id)||(!p.bridge&&!p.tunnel))continue;
   if(p.bridge&&nearBridge(p.x,p.z))continue;
   if(p.tunnel&&!s.road?.tunnel)continue;
   if(p.bridge&&s.road?.tunnel&&p.y>s.car.y+2)continue;
   for(const side of [-1,1]){
    const x=(half+.25)*side;
    const strip=(lo,hi,col,offset=0)=>{
     const u=x-side*offset;
     quad(q(u,0,lo),q(u,len,lo),q(u,len,hi),q(u,0,hi),col);
    };
    strip(-.65,.77,0x505a6b);strip(.78,.896,0xc4dded);strip(1,1.13,0x8594ad);
    if(p.tunnel){
     strip(.8,5.5,0x8f8274,-.012);strip(1.7,1.99,0x154c6a,.012);strip(4.38,4.5,0xffda90,.012);
     for(let h=1.35;h<4.4;h+=.62)strip(h,h+.014,0x655755,.003);
     for(let t=4;t<len;t+=10){
      const u=x*.8,b=min(len,t+3.6);
      quad(q(u-.14,t,5.25),q(u+.14,t,5.25),q(u+.14,b,5.25),q(u-.14,b,5.25),0xffdd96);
     }
     for(let t=4;t<len;t+=10){const a=q(x*.8,t,5.16);halos.push([a[0],a[1],a[2],1.85,255,191,107,.85])}
    }
   }
   if(p.tunnel)quad(q(-half-.6,-1,5.4),q(half+.6,-1,5.4),q(half+.6,len+1,5.4),q(-half-.6,len+1,5.4),0x333141);
  }
  for(const [x,y,z,height,width,textureId] of trees){
   if((x-X)**2+(z-Z)**2>100**2||enclosed)continue;
   const foliage=gardenTexture(textureId);
   const u=cam.matrixWorld.elements[0]*width,v=cam.matrixWorld.elements[2]*width;
   quad([x-u,y-.15,z-v,0,.999],[x+u,y-.15,z+v,.999,.999],
        [x+u,y+height,z+v,.999,.001],[x-u,y+height,z-v,.001,.001],0xffffff,foliage.far&&(x-X)**2+(z-Z)**2>38**2?foliage.far:foliage);
  }
  for(const {point:q,t,side,r,junction} of lights){
   const [x,y,z]=q(r,t);
   if((x-X)**2+(z-Z)**2>110**2||enclosed)continue;
   const height=junction?6.25:5.85;
   const g=junction?1.98:.84;
   const upright=(d,col)=>quad(q(r,t-d,0),q(r,t+d,0),q(r,t+d,height),q(r,t-d,height),col);
   upright(.075,0x5c7189);
   quad(q(r-.065,t,0),q(r+.065,t,0),q(r+.065,t,height),q(r-.065,t,height),0x485365);
   const arm=(a,b,u,v,col)=>quad(q(r-side*a,t,u),q(r-side*b,t,u),q(r-side*b,t,v),q(r-side*a,t,v),col);
   arm(0,g,height-.1,height,0x9ba9b9);
   arm(g-.48,g+.18,height-.17,height-.06,0xfff8cf);
   const light=q(r-side*(g-.15),t,height-.14);
   halos.push([light[0],light[1],light[2],2.42,255,218,156,.98]);
   if(s.rain)rain.lamps.offer(light[0],light[1],light[2],0xffda9c);
  }
  drawJunctions(s,(g,x,z,pole,center,state,floor,along)=>{
   const at=(r,h,t=0)=>[x-g.v*r-g.u*t,floor+h,z+g.u*r-g.v*t];
   const panel=(a,b,h,k,col,t=0)=>quad(at(a,h,t),at(b,h,t),at(b,k,t),at(a,k,t),col);
   const wide=abs(center-pole)>8.2,mast=wide?.13:.078;
   panel(pole-mast,pole+mast,-.35,5.83,0x526271);
   panel(pole-mast,pole-.16*mast,-.35,5.83,0x93a2ac,.025);
   quad(at(pole,0,-mast),at(pole,0,mast),at(pole,5.8,mast),at(pole,5.8,-mast),0x425260);
   panel(min(pole,center)-.52,max(pole,center)+.52,wide?5.52:5.57,wide?5.73:5.68,0x85929c);
   for(const side of [-1,1]){
    panel(center+side*.46-.034,center+side*.46+.034,5.5,5.68,0x455360,.08);
    panel(pole-mast-.02,pole+mast+.02,5.3+side*.26,5.37+side*.26,0xb8c1c7,.083)
   }
   panel(center-.64,center+.64,5.126,5.574,0x53616d,.09);
   const width=g.oneway?g.width:g.width*.5,a=-g.width*.5+.22,b=a+width-.44;
   const bar=g.setback-along,y=g.floor-floor+.062;
   const P=g.barPose
   const stripeAt=P?(r,t)=>[P.x-P.v*r-P.u*t,g.floor+.062,P.z+P.u*r-P.v*t]:(r,t)=>at(r,y,bar+t)
   quad(stripeAt(a,-.18),stripeAt(b,-.18),stripeAt(b,.18),stripeAt(a,.18),0xb5b8bd);
   if((eye.x-x)*g.u+(eye.z-z)*g.v>=0)return;
   const far=(eye.x-x)**2+(eye.z-z)**2>15**2;
   const corner=(u,v)=>[...at(center+(u-.5)*1.26,5.35+(v-.5)*.42,.181),u,v];
   quad(corner(.001,.001),corner(.999,.001),corner(.999,.999),corner(.001,.999),0xffffff,ledFace(state,far));
   for(let i=0;i<3;i++){
    const r=center+.42-.42*i,col=signalColors[i];
    if((eye.x-x)**2+(eye.z-z)**2<52**2)
     quad(at(r-.17,5.526,.19),at(r+.17,5.526,.19),at(r+.17,5.526,.305),at(r-.17,5.526,.305),0x24303a);
    if(state===i)halos.push([...at(r,5.35,.21),far?1.07:.66,col>>16,col>>8&255,col&255,far?.68:.30]);
   }
  });
 }
 function halo(x,y,z,r,R,G,B,intensity){
  const p=project(verts[0],x,y,z),X=p.px,Y=p.py;
  if(p.z<.9||X<0||Y<0||X>=w||Y>=h||depth[(Y|0)*w+(X|0)]>1/(p.z-.36))return;
  const signal=dusk&&G>1.5*R&&G>B;
  const radius=min(h*.16,max(2,r*f*p.iz*(signal?1.34:dusk?1.10:1))),inv=1/radius;
  const x1=max(0,ceil(X-radius)),x2=min(w-1,floor(X+radius));
  for(let j=max(0,ceil(Y-radius));j<=min(h-1,floor(Y+radius));j++){
   const dy=(j-Y)*inv,yy=dy*dy,bloom=max(0,1-abs(j-Y)*.79);
   for(let i=x1,k=(j*w+x1)*4;i<=x2;i++,k+=4){
    const dx=(i-X)*inv,rad=dx*dx+yy;if(rad>1)continue;
    const g=(1-rad)*(1-rad)*intensity*((signal?1.29:.79)/(1+23*rad)+.206*bloom+(dusk?.029:0));
    rgba[k]+=g*R;rgba[k+1]+=g*G;rgba[k+2]+=g*B;
   }
  }
 }
 function moatLight(){
   if(!walls.length)return
   const horizon=cy+f*Math.tan(cam.rotation.x)
   // Approximate reflected skyline above the far bank. Distort in scanlines.
   for(let x=0;x<w;x++){
     let bank=-1
     for(let y=max(0,floor(horizon));y<h;y++){
       const i=4*(y*w+x)
       if(rgba[i+3]!==254)continue
       if(bank<0)bank=y
       rgba[i+3]=255
       const k=noise[(y*479+(x>>3))&65535],r=noise[(y*43+x)&65535]
       const row=round(bank-(y-bank)*.96+6*k+2*r-3)
       if(row<0)break
       const j=4*(row*w+min(w-1,max(0,x+round(k*7))))
       for(let c=0;c<3;c++)rgba[i+c]=rgba[i+c]*.52+rgba[j+c]*(.44+.23*k+.22*r)
     }
   }
 }
 // PC. Texture coordinates stay on the road even across segment boundaries.
 // Reuse the seeded noise table. Smooth each band before minifying it.
 function stoneAt(x,z){
   const i=floor(x),j=floor(z),u=x-i,v=z-j,k=(i+j*367)&65535;
   const a=noise[k],b=noise[(k+367)&65535];
   return (a+(noise[(k+1)&65535]-a)*u)*(1-v)+(b+(noise[(k+368)&65535]-b)*u)*v;
 }
 function streets(s,signal){
  const M=cam.matrixWorld.elements,car=s.car,X=car.x,Z=car.z,dx=sin(car.a),dz=-cos(car.a);
  const wet=dusk?.84:.29;
  const dist=max(.6,M[13]-car.y),span=2*f*dist;
  const ex=M[0]/f,ez=M[2]/f;
  const strength=s.sight?1:glints.strength;
  const sheen=dusk&&level>0&&slow<2&&strength>0,water=glints.water;
  // The CPU renderer has no impact rings. Only damp reflected road detail.
  const pc=level===3&&dusk;
  const tuned=tuneStreet(s),calm=tuned?wetReflection.film:0;
  const scatter=1-calm*wetReflection.distortion,peakCut=calm*wetReflection.peak;
  if(sheen)glints.build(w,h,f,M,dist,rgba,depth,strength);
  // Widen the vertical footprint near the camera. At low quality use
  // the same two reads as dry asphalt, separated by the roughness span.
  const fineReflections=dusk&&level>0&&w*h>161000;
  for(let y=h-1;y>=0;y--){
   const blur=max(3,round(h*.012+max(0,y-cy)*.045));
   const ax=(cy-y)/f*M[4]-M[8]-cx*ex,az=(cy-y)/f*M[6]-M[10]-cx*ez;
   for(let i=y*w,x=0;x<w;x++,i++){
    const id=roadID[i];if(!id)continue;
    const q=1/depth[i],k=i*4,p=roads[id],wx=M[12]+q*(x*ex+ax),wz=M[14]+q*(x*ez+az);
    const u=abs(U[i]),v=V[i],originalEdge=p.half-u;
    const pair=p.pairs?pairSample(p.pairs,wx,wz):null;
    const edge=pair?mix(originalEdge,max(originalEdge,1.62),pair.gate):originalEdge;
    const grain=noise[((floor(wx*57)+floor(wz*55)*251)&65535)];
    const ripple=noise[((floor(wx*14)+floor(wz*17)*179)&65535)];
    let R,G,B;
    if(edge<0){
     const joint=abs(wx*2-round(wx*2))<.036||abs(wz*2-round(wz*2))<.036;
     const paving=noise[(floor(wx*2)+floor(wz*2)*911)&65535]*11;
     const light=edge>-.21?92:abs(edge+.95)<.137?125:47;
     R=light+paving+grain*10-(joint&&q<19?14:0);G=R+(light===125?-25:5);B=R+(light===125?-81:16);
    }else{
     let pool=water[((floor(wx*9))&255)+((floor(wz*9)&255)<<8)]*(1-calm);
     let wave=noise[(floor(U[i]*3.4)+floor(v*13)*239)&65535];
     const wetRoad=dusk&&!p.s.tunnel;
     const asphalt=pc&&wetRoad;
     let crust=0,patch=0,flake=0,luster=1,warp=0,paintMix=1;
     if(asphalt){
       // Ground footprint grows faster along the sightline. Reduce high
       // frequencies before the aggregate becomes smaller than a pixel.
       const foot=q/f,footprint=foot*(.63+.37*q/dist);
       const micro=clamp01(1.22-18*footprint),middle=clamp01(1.21-4.3*footprint);
       const near=clamp01(1.22-1.65*footprint);
       const bed=stoneAt(.83*wx+.49*wz,.83*wz-.49*wx);
       const chips=stoneAt(wx*3.7-wz*2.2,wx*2.2+wz*3.7)*near;
       const grit=middle>0?stoneAt(19*wx+12*wz,19*wz-12*wx)*middle:0;
       const fine=micro>0?stoneAt(wx*69-wz*32,wz*69+wx*32)*micro:0;
       const track=abs((u%max(1,p.split?p.half*.5:p.half))-.5*(p.split?p.half*.5:p.half));
       const wheel=clamp01(1-abs(track-.755+.064*bed)*3.6)*clamp01(edge*1.6)*clamp01(p.half-1.4);
       patch=.72*bed+.36*chips;
       const film=clamp01((patch-.14)*3.7+.26*clamp01(1-edge*2)-.19*wheel);
       pool=.46*patch+.04*wheel;
       flake=grit+.91*fine;
       crust=(1-.62*film)*(1.06*flake+.51*chips);
       wave=chips+.52*grit;
       warp=(.17*chips+.35*grit+.38*fine+.066*bed)*(1-.72*film);
       luster=max(.16,1+.66*patch+crust+.55*crust*crust+.08*wheel);
       paintMix=clamp01(.79+.09*bed+.14*chips+.12*flake);
     }
     const r=asphalt?h*.127*warp:dusk?(wetRoad?(grain*.42+wave*1.68+ripple*1.05)*scatter:grain*.75+wave*2.5+ripple*1.48)
                    *min(2,q*.22)*(.78-.85*pool):(grain*1.92+ripple*2.8)*min(2,q*.23);
     const row=y-span/q+r,sy=max(0,min(y-1,round(row))),sx=max(0,min(w-1,x+round(r*(asphalt?.16:.52))));
     const spread=asphalt?round(blur*(1.56-.72*pool)):wetRoad?blur:4;
     const top=(sy*w+sx)*4,top2=(max(0,sy-spread)*w+sx)*4;
     // Avoid stretching the topmost row of shops down to the bumper.
     const border=dusk&&row<0?clamp01(1+row/(h*.18)):1;
     const amount=border*(.4+.21*min(1,q*.06))*wet*(dusk?.77+(.13*grain+.13*wave)*scatter+.56*pool:.95+.22*grain+.21*ripple);
     const base=asphalt?13+3*patch+3*flake:dusk?8+grain*5+ripple*2:13+grain*6+ripple*3;
     if(fineReflections&&wetRoad){
       const above=(max(0,sy-2*spread)*w+sx)*4;
       const below=(min(y-1,sy+spread)*w+sx)*4;
       R=base+(rgba[top]*.34+(rgba[top2]+rgba[above]+rgba[below])*.22)*amount;
       G=base+4+(rgba[top+1]*.34+(rgba[top2+1]+rgba[above+1]+rgba[below+1])*.22)*amount;
       B=base+11+(rgba[top+2]*.34+(rgba[top2+2]+rgba[above+2]+rgba[below+2])*.22)*amount;
     }else{
       R=base+(rgba[top]*.67+rgba[top2]*.33)*amount;
       G=base+4+(rgba[top+1]*.67+rgba[top2+1]*.33)*amount;
       B=base+11+(rgba[top+2]*.67+rgba[top2+2]*.33)*amount;
     }
     if(asphalt){
       // Low luminances are mostly dark bitumen. Distort the returning
       // light and leave a few smoother, deeper patches between the stones.
       const high=max(R-base,G-base-4,B-base-11);
       const lit=clamp01((high-4)*.038);
       const gain=(.38+.43*lit)*(.86+.37*pool)*luster;
       R=base+(R-base)*gain;G=base+3+(G-base-4)*gain;B=base+8+(B-base-11)*gain;
     }else if(wetRoad){
       const high=max(R,G,B),gain=wetGain(high,pool,wave*scatter,q)*(1-peakCut*clamp01((high-47)/102))
       R*=gain;G*=gain;B*=gain
     }
     if(sheen&&wetRoad&&q<96){
       glints.sample(asphalt?min(w-1,max(0,x+.116*r)):x+.42*r,asphalt?min(h-1,max(0,y+.36*r)):y);
       const t=asphalt?1.08*luster*clamp01((96-q)*.027):(.94+pool*.37+(wave*.23+grain*.09)*scatter)*clamp01((96-q)*.027)*(1-peakCut);
       R+=t*glints.r*(1-R/255);G+=t*glints.g*(1-G/255);B+=t*glints.b*(1-B/255);
     }
     // Same highlight split for the display-byte renderer (.057 linear ≈ 68 sRGB).
     if(asphalt){
       // Leave highlights in lit regions, without clipping their colour.
       const k=max(R,G,B),factor=k>145?(145+(k-145)/(1+(k-145)/98))/k:1;
       R*=factor;G*=factor;B*=factor;
     }else if(tuned&&wetRoad){
       const r0=max(0,R-base),g0=max(0,G-base-4),b0=max(0,B-base-11);
       const cut=wetCityCut(r0,g0,b0);
       R-=cut*r0;G-=cut*g0;B-=cut*b0;
     }
     if(q<49){
      const a=wx-X,b=wz-Z,fw=a*dx+b*dz,sx=abs(a*dz-b*dx);
      // Grazing-angle highlights break up on the outer wheel tracks.
      if(edge>0&&p.half>3.4){
       const t=abs(edge-1.85+.13*ripple),glint=(asphalt?.26:1)*wet*(.6+grain*.38+ripple*.38)/(1+13*t*t);
       R+=(dusk?17:35)*glint;G+=(dusk?19:31)*glint;B+=(dusk?24:37)*glint;
      }
      if(!s.sight&&fw>1.56&&fw<32){
       const beam=clamp01(min((fw-1.56)*.59,(32-fw)*.068))*clamp01(1-abs(sx-.63)/(.67+.155*fw))*(asphalt?(.73+.33*crust+.28*patch):1+.22*grain);
       R+=66*beam;G+=81*beam;B+=98*beam;
      }
      if(!s.sight&&fw< -1.82&&fw> -8){
       const tail=clamp01(1-abs(fw+2.41)*.17)*clamp01(1-abs(sx-.553)*1.9)*(1+.44*grain);
       if(dusk){
         const distance=-fw-1.82,axis=abs(sx-.61+.06*wave);
         const taper=clamp01(distance*1.52)*clamp01((6.19-distance)*.235);
         const hot=(asphalt?luster:1)*taper*(.86+wave*.39+grain*.19+pool*.51)/(1+axis*axis*69);
         R+=(.46*tail+1.1*hot)*(s.brake?154:93);G+=hot*12;B+=hot*9+tail*6;
         if(signal){
           const x=b*dx-a*dz-signal*.788+.05*wave;
           const spill=taper*(1+.35*grain+.51*wave)/(1+x*x*63);
           R+=spill*132;G+=spill*106;
         }
       }else{R+=tail*(s.brake?143:82);B+=tail*11}
      }
     }
     const paintGrain=asphalt?paintMix:.83+.18*grain+.08*ripple;
     const cross=min(p.crossA?v-p.crossA:1e4,p.crossB?p.len-v-p.crossB:1e4);
     if(p.north&&q<108){
      const t=northInk(wx,wz,activePlan?.north,level===3)*paintGrain*clamp01((108-q)/57)
      R+=(194-R)*t;G+=(206-G)*t;B+=(222-B)*t
     }else if(p.layout&&q<108&&v>=0&&v<p.len&&cross<=4.56){
      const first=!!p.crossA&&(!p.crossB||v-p.crossA<p.len-v-p.crossB)
      const stripe=cross>.15&&cross<3.08&&edge>.51?.235-abs((u*1.06)%1-.5):-1
      const bar=approach(p.s,first,U[i])?.22-abs(cross-4.01):-1
      const t=clamp01(.5+max(stripe,bar)/min(.24,.025+.003*q))*paintGrain*clamp01((108-q)/57)
      R+=(194-R)*t;G+=(206-G)*t;B+=(222-B)*t
     }else if(!p.layout?.[2]&&cross>.65&&v>0&&v<p.len&&q<108){
      const zebra=p.s.rank>1&&cross<3.6&&!p.s.bridge&&!p.s.tunnel;
      const gold=!p.s.oneway&&p.half>3.3?.089-u:-1;
      const stripe=zebra&&edge>.51?.235-abs(u-round(u)):-1;
      const run=p.phase;
      const lanes=run!=null?((v+run)%activePlan.period<activePlan.dash[0]?.076-(p.triple?abs(u-p.half*.28):p.s.oneway?(p.half>=5.86?min(u,abs(u-p.half*.5)):u):abs(u-p.half*.5)):-1):
        p.split&&(activePlan?v%activePlan.period<activePlan.dash[0]:v%9<4.7)?.076-abs(u-p.half*.48):-1;
      const margin=.082-abs(edge-.4);
      const pairLine=pair?.ink?(.069-abs(abs(pair.across)-.17)):-1;
      const white=max(pair?.gate>.5?-1:margin,stripe,pair?.gate>.5?-1:lanes,pairLine);

      const alpha=max(white,gold);
      if(alpha>-.13){
       const t=clamp01(.5+alpha/min(.24,.025+.003*q))*paintGrain*clamp01((108-q)/57);
       R+=((gold>white?239:194)-R)*t;G+=((gold>white?159:206)-G)*t;B+=((gold>white?61:222)-B)*t;
      }
     }
     if(!s.sight&&q<19&&s.view!==2&&s.view!==3){
      const a=wx-X,b=wz-Z,fw=a*dx+b*dz,sx=abs(a*dz-b*dx);
      const contact=1-.89*clamp01((1.22-sx)*2.5)*clamp01((2.43-abs(fw))*2.28);
      R*=contact;G*=contact;B*=contact;
     }
    }
    const fog=min(.987,q*q*.000033);
    rgba[k]=R+((dusk?27:63)-R)*fog;rgba[k+1]=G+((dusk?41:60)-G)*fog;rgba[k+2]=B+((dusk?72:93)-B)*fog;
   }
  }
 }
 // A temporary material tag in the opaque alpha channel avoids an extra
 // full-size buffer. Clear only rows touched by the plaza, even looking away.
 let slabTop=Infinity,slabBottom=-1
 function clearGranite(){
  for(let p=slabTop*w*4+3,end=(slabBottom+1)*w*4;p<end;p+=4)if(rgba[p]===253)rgba[p]=255
  slabTop=Infinity;slabBottom=-1
 }
 // Intersect the view ray with a mirrored Marunouchi facade. Keep the
 // reflection on plaza stone and wet roads, before the route and player.
 function stationReflection(s){
  const M=cam.matrixWorld.elements,X=M[12]-6109,Z=M[14]+2415;
  const d=-(X*.966+Z*.258),side=Z*.966-X*.258;
  if(!mirror||!s.rain||s.road?.tunnel||d<4||d>300||abs(side)>211)return;
  const fade=clamp01(min((d-4)*.08,(300-d)*.016,(211-abs(side))*.02));
  const du=(M[2]*.966-M[0]*.258)/f,dv=(M[0]*.966+M[2]*.258)/f;
  const tex=mirror,data=tex.data;
  const plate=plazaPlate(),baseY=ground(6109,-2415)-.04;
  const roadGain=.26*(tuneStreet(s)?wetReflection.building:1);
  for(let y=0;y<h;y++){
   const a=(cy-y)/f,vy=M[9]-a*M[5];
   if(vy<=0||vy*d>57)continue;
   const dx=M[4]*a-M[8],dz=M[6]*a-M[10];
   let u=dz*.966-dx*.258-cx*du,v=dx*.966+dz*.258-cx*dv;
   for(let i=y*w,end=i+w;i<end;i++,u+=du,v+=dv){
    if(v<=0||!depth[i])continue;
    const q=1/depth[i],road=roadID[i],floorY=M[13]-q*vy;
    if(!road){
     const k=4*i
     if(rgba[k+3]!==253)continue
     const A=side+q*u,B=d-q*v
     if(B<=10.5||B>=120)continue
     const hit=(d-10.5)/v,rise=(hit-q)*vy+floorY-baseY,at=side+hit*u
     const border=clamp01((134-abs(at))*.2)*clamp01((40-rise)*.2)*fade
     if(!border)continue
     const ripple=noise[(floor(A*.62)+floor(B*7)*457)&65535]
     const grain=noise[(floor(A*12)+floor(B*21)*177)&65535]
     const t=clamp01((abs(A*.19+B*.13-round(A*.19+B*.13))+abs(B*.38-A*.03-round(B*.38-A*.03))-.11)/.69)
     const pool=t*t*(3-2*t),warp=(1-.71*pool)*(.62+.09*rise)
     const x=floor((at+134+.47*ripple)*3),row=floor((rise+warp*(.92*ripple+.34*grain))*3)
     const j=4*(x+row*plate.w)
     const gain=x>=0&&x<plate.w&&row>=0&&row<plate.h&&plate.data[j+3]?border*(.35+.32*pool+.15*grain):0
     const mix=(1-gain)*(1-.22*border)
     rgba[k]=rgba[k]*mix+(gain?plate.data[j]*gain:0)
     rgba[k+1]=rgba[k+1]*mix+(gain?plate.data[j+1]*gain:0)
     rgba[k+2]=rgba[k+2]*(mix+.05*border)+(gain?plate.data[j+2]*gain:0)
     continue
    }
    if(floorY>4.8||roads[road].s.tunnel)continue;
    const t=d/v,rise=(t-q)*vy;
    if(rise<0||rise>52)continue;
    const at=side+t*u;if(abs(at)>134)continue;
    // Broken horizontal highlights stay anchored to the paving in world
    // space. Asphalt has a weaker return than polished granite.
    const A=u*q+side,B=v*q-d;
    const ripple=noise[(floor(A*.62)+floor(B*7)*457)&65535];
    const grain=noise[(floor(A*12)+floor(B*21)*177)&65535];
    const still=.22+.24*noise[(floor(A*.5)+floor(B*.6)*157)&65535];
    const x=round((at+134)*1.744+(1.8*ripple+.71*grain)*(1-still));
    const z=round(76-rise*1.795+(4+rise*.26)*(grain*.72+1.3*ripple)*(1-still));
    if(x<0||x>=tex.w||z<0||z>=tex.h)continue;
    const j=(z*tex.w+x)*4,k=i*4;
    const gain=(level===3?.78+.70*grain+.45*ripple:1)*fade*roadGain*(.70+.27*ripple+.16*grain)*data[j+3]/255
      *clamp01((136-abs(at))*.07)*clamp01((51-rise)*.04);
    rgba[k]+=gain*data[j]*(1-rgba[k]/255);
    rgba[k+1]+=gain*.86*data[j+1]*(1-rgba[k+1]/255);
    rgba[k+2]+=gain*.83*data[j+2]*(1-rgba[k+2]/255);
   }
  }
 }
 function navigation(s){
  if(s.autoDrive||!s.laneRoute)return;
  reset();solid=false;
  let last=null;
  traceRibbon(s,118,3.5,(x,y,z,nx,nz)=>{
    const p=r=>[x+nx*r,y+.107,z+nz*r];
    const row=[p(-.284),p(.284),p(-.12),p(.12)];
    if(last){
     quad(last[0],last[1],row[1],row[0],0xffeb91,null,.145);
     quad(last[2],last[3],row[3],row[2],0xffeb91,null,.43);
    }
    last=row;
  });
 }
 // Use the current pose even when reprojecting a cached car. The far-side
 // lamp would otherwise glow through the foreground car on low-power devices.
 function turnGlow(a,y,lights,emit){
  const u=sin(a.a),v=cos(a.a);
  const rear=(cam.position.z-a.z)*v-(cam.position.x-a.x)*u>0;
  const [x,h,z]=rear?lights.rear:lights.front;
  emit(a.x+v*x-u*z,y+h-z*(a.grade||0),a.z+u*x+v*z,.46,255,133,10,1.08);
 }
 const queueGlow=(...p)=>halos.push(p);
 function others(s){
  for(const a of s.traffic||[]){
   if(!a||a.visible===false||a===s.car||(a.x-s.car.x)**2+(a.z-s.car.z)**2>110**2)continue;
   if(abs(a.x-s.car.x)<2&&abs(a.z-s.car.z)<2)continue;
   if(!traffic.has(a))traffic.set(a,distantCar(a.color??0x94a6c1,min(3,a.kind||0)));
   const obj=traffic.get(a),y=(a.y??ground(a.x,a.z))+.023;
   const signal=displayedSignal(a,s.clock),lights=setSignals(obj,signal);
   obj.position.set(a.x,y,a.z);obj.rotation.set(atan(a.grade||0),-a.a,0,'YXZ');obj.updateMatrixWorld();
   if(lights){
    obj.traverseVisible(o=>{if(o.isMesh)draw(o,cam)});
    turnGlow(a,y,lights,queueGlow);
   }else draw(obj,cam);
   for(const j of [-1,1]){
    for(const dir of [-1,1]){
     const d=dir*2.17,x=a.x+d*sin(a.a)+j*.62*cos(a.a),z=a.z-d*cos(a.a)+j*.62*sin(a.a);
     halos.push([x,y+.68,z,.78,dir<0?255:176,dir<0?38:221,dir<0?20:255,j===signal?.28:.64]);
    }
   }
  }
 }
 // Reproject the last full-mesh frame around the car's current optical
 // centre when processing a new 3D mesh would hold up the software player.
 function reuseHero(record,center,scale){
  if(!record.tile){
   let x0=record.width,y0=Infinity,x1=0,y1=0;
   const {indices,pixels,width}=record;
   for(let j=0;j<indices.length;j++){
    const x=indices[j]%width,y=(indices[j]/width)|0;
    x0=min(x,x0);x1=max(x,x1);y0=min(y,y0);y1=max(y,y1);
   }
   if(y0===Infinity)return;
   const tile=document.createElement('canvas');
   tile.width=x1-x0+1;tile.height=y1-y0+1;
   const context=tile.getContext('2d'),sample=context.createImageData(tile.width,tile.height);
   for(let j=0;j<indices.length;j++){
    const i=indices[j],k=4*(((i/width|0)-y0)*tile.width+i%width-x0);
    sample.data[k]=pixels[j*3];sample.data[k+1]=pixels[j*3+1];sample.data[k+2]=pixels[j*3+2];sample.data[k+3]=255;
   }
   context.putImageData(sample,0,0);record.tile=tile;
   record.x0=x0;record.y0=y0;
  }
  const tile=record.tile,k=scale/record.scale;
  cachedPortrait=[tile,center.px+(record.x0-record.x)*k,center.py+(record.y0-record.y)*k,tile.width*k,tile.height*k];
 }
 let stage,towerStage;
 function hero(s,dt,angle,pitch,signal){
  if(previousModel!==s.fokus?.model){lastCar=null;previousModel=s.fokus?.model}
  if(s.towerRun&&s.changeTime!=null&&!s.visit&&s.towerScene){
   towerStage??=s.towerScene();towerStage.userData.stage(s);towerStage.traverseVisible(o=>{if(o.isMesh&&!o.material.transparent)draw(o,cam)});lastCar=null;return;
  }
  if(s.visit){
   stage??=transferScene();stage.userData.stage(s);
   stage.traverseVisible(o=>{if(o.isMesh&&!o.material.transparent)draw(o,cam)});
   lastCar=null;return;
  }
  if(s.view===2||s.view===3)return;
  const a=s.car;
  if(s.streetWalk){
   // Walking changes the eye relative to a stationary car on every frame.
   // Do not reuse the chase camera's screen-space vehicle snapshot.
   lastCar=null;
   const obj=s.fokus?.model??(cab??=makeCab());
   const guest=obj.getObjectByName('左後席｜乗客');
   if(guest)guest.visible=false;
   obj.position.set(a.x,a.y+.022,a.z);
   poseBody(obj,a,tilt);
   obj.userData.drive(0,0,true,dt);
   obj.userData.door(a.door||0);
   setSignals(obj,signal);
   obj.updateMatrixWorld();
   obj.traverseVisible(o=>{if(o.isMesh&&(!o.material.transparent||o.material.userData.surface==='glass'))draw(o,cam)});
   return;
  }
  // Save the last opaque silhouette for a steady chase shot. A moving
  // camera, steering input or lamp change triggers fresh mesh projection.
  const key=[round(tilt.pitch*600),round(tilt.roll*600),round((angle-a.a)*350),round(pitch*400),round((a.grade||0)*450),round(cam.fov*4),round(a.steer*20),s.view,+!!s.brake,signal,level].join('/');
  const center=project(verts[0],a.x,a.y+.5,a.z);
  const yaw=angle-a.a,relativePitch=pitch+atan(a.grade||0),scale=f*center.iz;
  if(slow&&lastCar&&abs(lastCar.bodyPitch-tilt.pitch)<.004&&abs(lastCar.bodyRoll-tilt.roll)<.004&&lastCar.signal===signal&&lastCar.brake===!!s.brake&&lastCar.view===s.view&&abs(lastCar.yaw-yaw)<.091&&
       abs(lastCar.relativePitch-relativePitch)<.054&&center.z>1){
   reuseHero(lastCar,center,scale);
  }else if(lastCar&&lastCar.width===w&&lastCar.height===h&&lastCar.key===key){
   const {pixels,indices,ds}=lastCar;
   for(let n=0;n<indices.length;n++){
    const i=indices[n];
    const j=i*4;
    depth[i]=ds[n];rgba[j]=pixels[n*3];rgba[j+1]=pixels[n*3+1];rgba[j+2]=pixels[n*3+2];
   }
  }else{
   const obj=s.fokus?.model??(cab??=makeCab());
   if(obj===cab)obj.getObjectByName('左後席｜乗客').visible=true;
   obj.position.set(a.x,a.y+.022,a.z);poseBody(obj,a,tilt);
   obj.userData.drive(a.speed||0,a.steer||0,s.brake,dt);
   obj.userData.door(0);
   const lights=setSignals(obj,signal);
   obj.updateMatrixWorld();
   const opaque=[],glass=[];
   obj.traverseVisible(o=>{
    if(!o.isMesh)return;
    if(!o.material.transparent)opaque.push(o);
    else if(o.material.userData.surface==='glass')glass.push(o);
   });
   // A separate local depth buffer keeps the cache independent of the street.
   const bg=depth;depth=actorDepth;depth.fill(0);
   for(const o of opaque)draw(o,cam);
   for(const o of glass)draw(o,cam);
   const indices=[],pixels=[],ds=[];
   for(let i=0;i<depth.length;i++){
    if(!depth[i])continue;
    const j=i*4;indices.push(i);pixels.push(rgba[j],rgba[j+1],rgba[j+2]);ds.push(depth[i]);
    bg[i]=depth[i];
   }
   depth=bg;
   lastCar={bodyPitch:tilt.pitch,bodyRoll:tilt.roll,key,signal,lights,brake:!!s.brake,width:w,height:h,x:center.px,y:center.py,scale,relativePitch,yaw,view:s.view,indices:Uint32Array.from(indices),pixels:Uint8Array.from(pixels),ds:Float32Array.from(ds)};
  }
  if(lastCar.lights)turnGlow(a,a.y+.022,lastCar.lights,halo);
  const sinYaw=sin(a.a),cosYaw=cos(a.a),dy=a.grade||0;
  for(const x of [-.654,.654]){
   const z=2.368;
   halo(a.x+cosYaw*x-sinYaw*z,a.y+.68-z*dy,a.z+sinYaw*x+cosYaw*z,.45,255,29,11,s.brake?1.18:.27);
  }
  // Amber spill behind the lamp. Keep the lettering readable at distance.
  halo(a.x-sinYaw*.205,a.y+1.75-.205*dy,a.z+cosYaw*.205,.72,255,157,44,.21);
 }
 // A small light-only image spreads window and neon highlights without
 // blurring the car, road markings, or route underlay.
 let bloom,blurContext,bloomFrame;
 function lightsOnly(){
  const bw=ceil(w/10),bh=ceil(h/10);
  if(!bloom||bloom.width!==bw||bloom.height!==bh){
   bloom=document.createElement('canvas');bloom.width=bw;bloom.height=bh;
   blurContext=bloom.getContext('2d');bloomFrame=blurContext.createImageData(bw,bh);
  }
  const data=bloomFrame.data;
  for(let y=0;y<bh;y++)for(let x=0;x<bw;x++){
   let red=0,green=0,blue=0;
   for(let v=1;v<=9;v+=2){
    const j=y*10+v;if(j>=h)break;
    for(let u=1;u<=9;u+=2){
     const i=x*10+u;if(i>=w)break;
     const k=4*(j*w+i),r=rgba[k],g=rgba[k+1],b=rgba[k+2];
     const a=max(0,max(r,g,b)-148)*.000094;
     red+=r*a;green+=g*a;blue+=b*a;
    }
   }
   const k=4*(y*bw+x);data[k]=red;data[k+1]=green;data[k+2]=blue;data[k+3]=255;
  }
  blurContext.putImageData(bloomFrame,0,0);
 }
 let actorDepth,staticFrame,staticRoute;
 function render(dt,s){
  if(!im)resize(canvas.clientWidth||canvas.width,canvas.clientHeight||canvas.height,1);
  const started=performance.now(),rolling=abs(s.car.speed||0)>.06;
  if(rolling)stationarySince=0;
  else if(!stationarySince)stationarySince=started;
  if(slow&&!rolling&&started-stationarySince>950)allocate(0);
  else if(rolling&&nextScale!==slow)allocate(nextScale);
  if(!actorDepth||actorDepth.length!==depth.length)actorDepth=new Float32Array(depth.length);
  eveningCity.tick(s,dt);
  level=s.qualityLevel??1;dusk=!!s.rain&&!s.road?.tunnel;
  const c=s.car,angle=(s.camA??c.a)+(s.orbit||0),portrait=w/h<.87,near=s.view===2||s.view===3;
  tilt=suspend(s,dt);
  const motion=lens(s,dt),inside=s.view===2,far=s.view===1,speed=min(70,motion.speed);
  const offset=inside?(s.fokus?-.33:.423):0,grade=atan(motion.grade*cos(angle-c.a));
  let back=near?(s.fokus?(inside?.06:-.95):(inside?-.18:-1.14)):
       (s.fokus?(far?10.4:6.14):(far?11.75:8.28))+(portrait?1.1:0)+speed*.044;
  let height=near?(s.fokus?(inside?.98:.83):(inside?1.25:1.06)):
       (s.fokus?(far?4.25:2.326):(far?4.6:2.95))+(portrait?.64:0)+speed*.026;
  height+=s.moatRise||0;
  if(s.reveal&&!near){
    height+=((portrait?1.83:1.53)-height)*s.reveal;
    back+=((portrait?6.35:4.72)-back)*s.reveal
  }
  if(c.z< -3980&&c.x>5970&&!near){back=Math.min(back,s.road?.width<7?4.5:7);height=Math.min(height,2.6)}
  const approach=shibaLens(c)||rampLens(c,s.road?.id)
  if(approach){height=min(height,5.75-2.47*approach);back=min(back,16-7*approach)}
  else if(s.road?.tunnel){height=min(height,3.28);back=min(back,9)}
  const pitch=(near?(inside?(s.fokus&&!portrait?.146:.026):.054):(far?.19:s.fokus?.128:.165)+(portrait?.029:0)+speed*.00112)+(s.pitch||0)-grade*.87;
  cam.position.set(c.x-sin(angle)*back+cos(c.a)*offset,c.y+height-back*Math.tan(grade),c.z+cos(angle)*back+sin(c.a)*offset);
  cam.rotation.set(-pitch,-angle,0,'YXZ');
  cam.fov=(near?(inside?75:70):far?68:55)+(portrait?12:0)+min(9,speed*.26)+(s.tourLens||0);
  if(s.sight)sightCam(cam,s);else if(s.towerRun&&s.changeTime!=null&&!s.visit&&s.towerCamera)s.towerCamera(cam,s);
  if(!s.sight&&s.ginzaFocus)frameGinza(cam,s.ginzaFocus);
  cam.updateProjectionMatrix();cam.updateMatrixWorld();f=h*.5*cam.projectionMatrix.elements[5];
  // A parked car with an unchanged camera can keep the rendered city
  // beneath the animated rain until the next control or navigation change.
  const signal=displayedSignal(c,s.clock);
  const key=!s.streetWalk&&!s.visit&&s.changeTime==null&&speed<.01&&!s.traffic?.length?[round(tilt.pitch*600),round(tilt.roll*600),floor(s.clock*4),s.sight?.key,s.zoom,s.reveal,s.tourLens,c.x,c.y,c.z,c.a,c.grade,c.steer,angle,pitch,s.view,s.brake,signal,s.rain,s.routeIndex,+s.autoDrive,level].join('/'):null;
  if(!key||key!==staticFrame||s.route!==staticRoute){
  cachedPortrait=null;depth.fill(0);roadID.fill(0);
  scenery(c);backdrop(s.streetWalk?-cam.rotation.y:angle,s);scene(s);others(s);eveningCity.paint(o=>draw(o,cam));
  for(const pt of halos)halo(...pt);
  streets(s,signal);if(s.expressLanding&&Math.hypot(c.x-4220.9,c.z-524.55)<180)expressLink.traverseVisible(o=>{if(o.isMesh)draw(o,cam)});moatLight();stationReflection(s);if(slabBottom>=0)clearGranite();if(!s.sight)navigation(s);if(!s.sight||s.visit||s.streetWalk)hero(s,dt,angle,pitch,signal)
  if(level>0&&slow<2)lightsOnly();
  staticFrame=key;staticRoute=s.route;
  }
  s.towerVisible=tokyoInFrame(cam,s,depth,w,h);
  if(s.rain&&!s.road?.tunnel&&!s.stationRoof&&!(cam.position.y<25.58&&underTower(cam.position.x,cam.position.z))){
   rain.paint(cam,w,h,rgba,s.clock,dt,1-.94*(s.railCover||0),!!key);
  }
  ctx.putImageData(im,0,0);
  if(key)rain.restore();
  if(level>0&&slow<2&&bloom){
   ctx.save();ctx.globalCompositeOperation='screen';ctx.globalAlpha=.75;
   ctx.drawImage(bloom,0,0,bloom.width*10,bloom.height*10);ctx.restore();
  }
  if(cachedPortrait)ctx.drawImage(...cachedPortrait);
  if(s.railShade){
   ctx.save();ctx.globalAlpha=s.railShade;
   const shade=ctx.createRadialGradient(w*.5,h*.5,0,w*.5,h*.5,Math.min(w,h)*.64);
   shade.addColorStop(0,'rgba(3,8,18,.09)');shade.addColorStop(1,'rgba(3,8,18,.29)');
   ctx.fillStyle=shade;ctx.fillRect(0,0,w,h);ctx.restore()
  }
  if(rolling){
   const cost=performance.now()-started;
   if(dusk&&!s.sight&&level>0)glints.adapt(cost);
   if(cost>125){bad+=cost>420?2:1;good=0}
   else{bad=max(0,bad-1);good=cost<(slow===2?29:16)?good+1:0}
   if(bad>=2&&slow<2)nextScale=slow+1;
   else if(good>=60&&slow)nextScale=slow-1;
  }
 }
 function inside(x,z,y){
  if(inBuilding(x,z,y))return true;
  for(const p of blocks){
   if(abs(p.x-x)>26||abs(p.z-z)>26||y>p.Y+p.high)continue;
   const [a,b,,d]=p.corners;
   const within=q=>{
    const u=q[0]-a[0],v=q[2]-a[2],dot=(x-a[0])*u+(z-a[2])*v;
    return dot>=0&&dot<=u*u+v*v;
   };
   if(within(b)&&within(d))return true;
  }
  return false;
 }
 return {resize,render,inside,cam,prepareStores};
}
