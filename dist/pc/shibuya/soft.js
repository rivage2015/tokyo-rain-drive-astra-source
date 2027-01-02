import {rampGroundAt} from './ramp-fit.js';
import {tamagawaAt} from './tamagawa-profile.js';
import {fullRoadAt} from './full-road-field.js';
import {naturalAt} from './natural-junctions.js';
import {designAt,fixStreetEdge} from './street-design.js?v=natural93';
import {visualEdge} from './road-visual-boundary.js';
import {wetGain,wetReflection,wetCityCut} from './wet-contrast.js'
import {softRain,westLamps} from './rain-light.js'
import {softClouds} from './rain-sky.js'
import {nearDeck,underDeck} from './viaduct-cover.js';
import {WetLights} from './wet-soft.js';
import {motorway,headlamps} from './c1-soft.js?v=c1-build107';
// Perspective-correct triangle renderer for browsers without a WebGL context.
import * as T from './three.js';
import {ground,width as mapW,height as mapH} from './geo.js';
import {paintGrid} from './terrain.js';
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
// A continuous strip-light map for the inspection bay. Coordinates are
// orthographic so specular lines do not break at the equirectangular poles.
let studioLight;
function softBoxes(){
 if(studioLight)return studioLight;
 const w=512,h=256,data=new Uint8ClampedArray(w*h*4);
 for(let i=0;i<w;i++){
   const x=i*2/w-1;
   for(let j=0;j<h;j++){
     const y=j*2/h-1,idx=(j*w+i)*4;
     const roof=y-.074*x,side=abs(x+.05*y);
     const broad=clamp01((roof-.34)*1.9);
     const ribbon=clamp01(min((roof-.62)*32,(.75-roof)*24));
     const bank=clamp01(min((side-.78)*15,(.94-side)*38,(y+.10)*5));
     const rim=clamp01(1-abs(y+.11-.12*x)*46);
     const lower=clamp01((-y-.27)*3.1);
     const core=clamp01(1-abs(roof-.905)*21);
     const warm=clamp01(.48+1.9*x);
     const key=119*ribbon+198*core+41*rim+18*lower;
     data[idx]=4+broad*48+key*(.77+.22*warm)+bank*(77+158*warm);
     data[idx+1]=7+broad*61+key*.92+bank*(150+46*warm);
     data[idx+2]=14+broad*82+key+bank*(238-126*warm);
   }
 }
 return studioLight={w,h,data,flip:false};
}
const vtx=()=>({x:0,y:0,z:0,u:0,v:0,px:0,py:0,iz:0,r:0,g:0,b:0});
export function software(canvas,scene,{studio=false,finePanels=false}={}){
 // The inspection car has very thin triangles around the wheel arches.
 // Keep the road and the regular garage at their original culling threshold.
 const minArea=(studio && finePanels) ? .0001 : .205;
 const ctx=canvas.getContext('2d',{alpha:false,willReadFrequently:!studio}),field=studio?null:paintGrid();
 const rain=softRain(),collect=westLamps(scene)
 let w,h,cx,cy,f,rgba,im,depth,time=0;
 const mv=new T.Matrix4(),inst=new T.Matrix4(),combined=new T.Matrix4(),pool=[],k0=vtx(),k1=vtx();
 function resize(W,H,q){
  const ratio=studio?min(q,Math.sqrt((q>2?2700000:910000)/(W*H)))
    : Math.min(1.22,Math.sqrt(640000/(W*H)))*max(.54,q);
  w=canvas.width=Math.round(W*ratio);h=canvas.height=Math.round(H*ratio);cx=w/2;cy=h/2;
  im=ctx.createImageData(w,h);rgba=im.data;depth=new Float32Array(w*h);if(!studio)terrainZ=new Float32Array(w*h);
 }
 function screen(v){
   v.iz=1/v.z;v.px=cx+v.x*v.iz*f;v.py=cy-v.y*v.iz*f;
 }
 function clip(a,b,out){
   const t=(.27-a.z)/(b.z-a.z);out.x=a.x+t*(b.x-a.x);out.y=a.y+t*(b.y-a.y);out.z=.27;out.u=a.u+t*(b.u-a.u);out.v=a.v+t*(b.v-a.v);
   if(lit){out.r=a.r+t*(b.r-a.r);out.g=a.g+t*(b.g-a.g);out.b=a.b+t*(b.b-a.b)}
   screen(out)
 }
 let rr,gg,bb,map,alpha,add,solid,oneSided,lit,reflection,level=0;
 const probe=studio?softBoxes():texture(lightProbe);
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
     if(studio){
       v.u=.5+.493*wx;v.v=.5+.493*wy;
       const key=clamp01(.39+.68*ny+.12*nx-.105*nz);
       const fill=clamp01(.41-.33*nx+.28*ny+.22*nz);
       const f=glass?.71:.39+.54*key+.20*fill;
       const spec=fres*72+17*clamp01((wy-.70)*3);
       v.r=R*(f+.024)+spec*.85;v.g=G*(f*.97+.023*key)+spec*.92;v.b=B*f+spec;
     }else{
       v.u=.5+Math.atan2(wx,wz)*.159155+.006*(m[12]+v.x*m[0]+v.y*m[4]-v.z*m[8])+.004*(m[14]+v.x*m[2]+v.y*m[6]-v.z*m[10]);
       v.v=min(.99,max(.01,.485+.49*wy));
       const f=glass?.79:sqrt(max(.14,.48+.43*ny+.14*nx-.11*nz));
       const spec=max(0,wy-.88)*195+fres*64;
       v.r=R*f+spec*.73;v.g=G*f+spec*.84;v.b=B*f+spec;
     }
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
   if((oneSided&&area>=0)||abs(area)<minArea)return;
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
   const ua=(reflection&&!studio?a.u+Math.round(c.u-a.u):a.u)*da,ub=(reflection&&!studio?b.u+Math.round(c.u-b.u):b.u)*db;
   const dx=(da-dc)*ix+(db-dc)*jx,dy=(da-dc)*iy+(db-dc)*jy;
   const ux=(ua-uc)*ix+(ub-uc)*jx,uy=(ua-uc)*iy+(ub-uc)*jy;
   const vx=(va-vc)*ix+(vb-vc)*jx,vy=(va-vc)*iy+(vb-vc)*jy;
   const rdx=lit?(a.r-c.r)*ix+(b.r-c.r)*jx:0,rdy=lit?(a.r-c.r)*iy+(b.r-c.r)*jy:0;
   const gdx=lit?(a.g-c.g)*ix+(b.g-c.g)*jx:0,gdy=lit?(a.g-c.g)*iy+(b.g-c.g)*jy:0;
   const bdx=lit?(a.b-c.b)*ix+(b.b-c.b)*jx:0,bdy=lit?(a.b-c.b)*iy+(b.b-c.b)*jy:0;
   const use=map&&!(a.u===b.u&&a.u===c.u&&a.v===b.v&&a.v===c.v);
   const fillA=alpha,off=oneSided?.000001:0;
   for(let y=top;y<=bot;y++){
     const P=ax+s0*(y-ay),Q=y<by?ax+s1*(y-ay):bx+s2*(y-by);
     const l=max(0,ceil(min(P,Q)-.00001)),r=min(w-1,floor(max(P,Q)+.00001));
     let u=uc+ux*(l-ex)+uy*(y-ey),v=vc+vx*(l-ex)+vy*(y-ey),z=dc+dx*(l-ex)+dy*(y-ey);
     for(let k=y*w+l,end=y*w+r;k<=end;k++,u+=ux,v+=vx,z+=dx){
       if(z+off<depth[k])continue;
       let R=rr,G=gg,B=bb,A=fillA;
       if(lit){
         const dxP=k-y*w-ex,dyP=y-ey;
         R=c.r+rdx*dxP+rdy*dyP;G=c.g+gdx*dxP+gdy*dyP;B=c.b+bdx*dxP+bdy*dyP;
       }
       if(use){
        let inv=1/z,s=u*inv,t=v*inv;
        if(map.flip)t=1-t;
        const x1=min(map.w-1,((s-floor(s))*map.w)|0),y1=min(map.h-1,((t-floor(t))*map.h)|0);
        let q=(y1*map.w+x1)*4;const tex=map.data;
        if(reflection){
         if(studio){
           R+=tex[q]*reflection*(1-R*.0023);G+=tex[q+1]*reflection*(1-G*.0023);B+=tex[q+2]*reflection*(1-B*.0023);
         }else{
           R+=tex[q]*reflection*(1-R*.0031);G+=tex[q+1]*reflection*(1-G*.0031);B+=tex[q+2]*reflection*(1-B*.0031);
         }
        }else{
         R*=tex[q]/255;G*=tex[q+1]/255;B*=tex[q+2]/255;A*=tex[q+3]/255;
        }
       }
       if(A<.025)continue;
       const mist=min(.94,.000055/(z*z));R+=((dusk?27:63)-R)*mist;G+=((dusk?41:60)-G)*mist;B+=((dusk?72:93)-B)*mist;
       let m=k*4;
       if(solid&&A>.92){depth[k]=z;rgba[m]=R;rgba[m+1]=G;rgba[m+2]=B}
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
   const finish=role==='glass' ? (studio?.83:level>1?.65:.51) : role==='paint' ? (studio?.61:level>1?.49:.38) : 0;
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
     lit=!!(reflection||(normals&&m.isMeshPhongMaterial&&dz<14)||
      ((studio||level>1)&&normals&&(role==='wheel'||role==='trim'&&m.userData.elise)&&dz<10));
     if(lit)norm.getNormalMatrix(o.isInstancedMesh?combined:mv);
     const red=m.color.r*(icolor?icolor[3*a]:1),green=m.color.g*(icolor?icolor[3*a+1]:1),blue=m.color.b*(icolor?icolor[3*a+2]:1);
     for(let i=0;i<n;i++){
       let v=pool[i],x=pos[i*3],y=pos[i*3+1],z=pos[i*3+2];
       v.z=-(M[2]*x+M[6]*y+M[10]*z+M[14]);v.x=M[0]*x+M[4]*y+M[8]*z+M[12];v.y=M[1]*x+M[5]*y+M[9]*z+M[13];
       v.u=uv?uv[i*2]:0;v.v=uv?uv[i*2+1]:0;
       if(lit)lightVertex(v,norm.elements,normals,3*i,cam,role,color(red*(col?col[3*i]:1)),color(green*(col?col[3*i+1]:1)),color(blue*(col?col[3*i+2]:1)));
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
 // Rasterise the exact 2 m DEM mesh into inverse depth. Opaque city geometry
 // can then depth-test against slopes before the wet-road pass. These triangles
 // use the same BL–TR diagonal as geo.ground and the WebGL renderer.
 const span=145,terrainVerts=studio?null:Array.from({length:span*span},vtx);
 let terrainZ,rampVertices=null,rampGeometry=null;
 function fillSlope(A,B,C){
   if(A.py>B.py){const t=A;A=B;B=t}
   if(A.py>C.py){const t=A;A=C;C=t}
   if(B.py>C.py){const t=B;B=C;C=t}
   const ax=A.px,ay=A.py,bx=B.px,by=B.py,ex=C.px,ey=C.py;
   if(ay>h-1||ey<0||min(ax,bx,ex)>=w||max(ax,bx,ex)<0)return;
   const area=(bx-ax)*(ey-ay)-(by-ay)*(ex-ax);
   if(abs(area)<.00001)return;
   const sx=((B.iz-A.iz)*(ey-ay)-(C.iz-A.iz)*(by-ay))/area,
         sy=((C.iz-A.iz)*(bx-ax)-(B.iz-A.iz)*(ex-ax))/area;
   const s0=(ex-ax)/(ey-ay),s1=(bx-ax)/(by-ay||1),s2=(ex-bx)/(ey-by||1);
   const y0=max(0,ceil(ay-.00001)),y1=min(h-1,floor(ey+.00001));
   for(let y=y0;y<=y1;y++){
     const P=ax+s0*(y-ay),Q=y<by?ax+s1*(y-ay):bx+s2*(y-by);
     const x0=max(0,ceil(min(P,Q)-.00001)),x1=min(w-1,floor(max(P,Q)+.00001));
     let d=A.iz+(y-ay)*sy+(x0-ax)*sx;
     for(let i=y*w+x0,end=y*w+x1;i<=end;i++,d+=sx)if(d>terrainZ[i])terrainZ[i]=d;
   }
 }
 // Test traffic against the median and tunnel lining with the same
 // inverse-depth rasterizer used by city terrain.
 function barrier(a,b,c,d){
   const vertex=p=>({px:p.x,py:p.y,iz:1/max(.16,p.depth)});
   const A=vertex(a),B=vertex(b),C=vertex(c),D=vertex(d);
   fillSlope(A,B,C);fillSlope(A,C,D)
 }
 function terrainFace(a,b,c){
   const n=(a.z<.27)+(b.z<.27)+(c.z<.27);
   if(n===3)return;
   if(!n){fillSlope(a,b,c);return}
   if(n===1){
     if(b.z<.27){let t=a;a=b;b=c;c=t}else if(c.z<.27){let t=c;c=b;b=a;a=t}
     clip(a,b,k0);clip(a,c,k1);fillSlope(k0,b,c);fillSlope(k0,c,k1);
   }else{
     if(b.z>=.27){let t=a;a=b;b=c;c=t}else if(c.z>=.27){let t=c;c=b;b=a;a=t}
     clip(b,a,k0);clip(c,a,k1);fillSlope(a,k0,k1);
   }
 }
 function terrain(cam){
   const M=cam.matrixWorldInverse.elements;
   const ox=(floor(cam.position.x*.5)-72)*2,oz=(floor(cam.position.z*.5)-72)*2;
   terrainZ.fill(0);
   for(let j=0;j<span;j++){
     const z=oz+j*2;
     for(let i=0;i<span;i++){
       const x=ox+i*2,y=ground(x,z),k=j*span+i,v=terrainVerts[k];
       v.z=-(M[2]*x+M[6]*y+M[10]*z+M[14]);
       v.x=M[0]*x+M[4]*y+M[8]*z+M[12];
       v.y=M[1]*x+M[5]*y+M[9]*z+M[13];
       if(v.z>=.27)screen(v);
       if(i&&j&&v.z> -10&&abs(v.x)<max(0,v.z+8)*(cx/f)+9){
         const b=terrainVerts[k-1],c=terrainVerts[k-span];
         terrainFace(terrainVerts[k-span-1],b,c);
         terrainFace(v,c,b);
       }
     }
   }
   // Raster the small raised asphalt mesh into the same inverse-depth
   // road plane, so it receives the original wet reflection & lane paint.
   if(!rampGeometry){
     const ramp=scene.getObjectByName('ランプ連続アスファルト');
     if(ramp){rampGeometry=ramp.geometry;rampVertices=Array.from({length:rampGeometry.getAttribute('position').count},vtx)}
   }
   if(rampGeometry&&cam.position.x>-910&&cam.position.x<-270&&cam.position.z>400&&cam.position.z<900){
     const a=rampGeometry.getAttribute('position'),idx=rampGeometry.index.array;
     for(let i=0;i<a.count;i++){
       const x=a.getX(i),y=a.getY(i),z=a.getZ(i),v=rampVertices[i];
       v.z=-(M[2]*x+M[6]*y+M[10]*z+M[14]);v.x=M[0]*x+M[4]*y+M[8]*z+M[12];v.y=M[1]*x+M[5]*y+M[9]*z+M[13];
       if(v.z>=.27)screen(v);
     }
     for(let i=0;i<idx.length;i+=3)terrainFace(rampVertices[idx[i]],rampVertices[idx[i+1]],rampVertices[idx[i+2]]);
   }
   depth.set(terrainZ);
 }
 // Fixed aggregate and wetness pattern, locked to map coordinates.
 let seed=317;
 const noise=Float32Array.from({length:65536},()=>((seed=seed*48271%2147483647)/2147483647)-.5);
 // The WebGL pass uses a second camera. Here we reuse already visible body
 // samples for a soft, low-frequency satin reflection under the turntable.
 let sheen,dusk=false;
 const glints=studio?null:new WetLights(noise);
 function studioFloor(cam){
   const mw=cam.matrixWorld.elements,ey=mw[13]-499.999,dy=mw[5]/f;
   const stride=4,sw=ceil(w/stride),sh=ceil(h/stride),sz=sw*sh*4;
   if(sheen?.length!==sz)sheen=new Float32Array(sz);
   else sheen.fill(0);
   const y0=max(0,floor(cy-f*.3));
   let first=h;
   for(let y=y0;y<h;y+=2){
     const d0=(cy-y)*dy-mw[9];
     for(let x=0,k=y*w;x<w;x+=2,k+=2){
       const z=depth[k];if(!z)continue;
       const d=1/z;if(d<3.6||d>9.4)continue;
       const height=ey+d0*d;if(height<.005||height>1.14)continue;
       const q=1/(d+2*mw[9]*height);
       const Y=cy-((cy-y)*d-2*f*mw[5]*height)*q;
       if(Y>=h||Y<=0)continue;
       const X=cx+(x-cx)*d*q;
       if(X<0||X>=w)continue;
       first=min(first,Y);
       const idx=4*((Y>>2)*sw+(X>>2));
       const mix=.28/(1.08+height*2);
       sheen[idx]+=rgba[k*4]*mix;sheen[idx+1]+=rgba[k*4+1]*mix;
       sheen[idx+2]+=rgba[k*4+2]*mix;sheen[idx+3]++;
     }
   }
   if(first===h)return;
   // Two one-dimensional box filters attenuate detail vertically.
   const tmp=new Float32Array(3*max(sw,sh));
   for(let i=0;i<sz;i+=4){
     const q=1/max(2,sheen[i+3]);
     sheen[i]*=q;sheen[i+1]*=q;sheen[i+2]*=q;
   }
   function blur(major,len,advance,step,radius){
     const inv=1/(radius*2+1);
     for(let j=0,base=0;j<major;j++,base+=advance){
       let R=0,G=0,B=0;
       for(let k=0;k<len+radius;k++){
         if(k<len){const i=base+k*step;R+=sheen[i];G+=sheen[i+1];B+=sheen[i+2]}
         if(k>2*radius){const i=base+(k-2*radius-1)*step;R-=sheen[i];G-=sheen[i+1];B-=sheen[i+2]}
         if(k>=radius){
           const z=(k-radius)*3;tmp[z]=R*inv;tmp[z+1]=G*inv;tmp[z+2]=B*inv;
         }
       }
       for(let k=0,i=base;k<len;k++,i+=step){sheen[i]=tmp[k*3];sheen[i+1]=tmp[k*3+1];sheen[i+2]=tmp[k*3+2]}
     }
   }
   blur(sh,sw,sw*4,4,2);blur(sw,sh,4,sw*4,4);
   for(let y=max(0,floor(first)-14);y<h;y++){
     const d0=(cy-y)*dy-mw[9],z=-d0/ey;
     for(let x=0,k=y*w;x<w;x++,k++){
       if(abs(depth[k]-z)>.0001)continue;
       const idx=4*((y>>2)*sw+(x>>2)),m=k*4;
       rgba[m]+=sheen[idx];rgba[m+1]+=sheen[idx+1];rgba[m+2]+=sheen[idx+2];
     }
   }
 }
 let lights;
 // Depth-tested forward scatter around visible street lights and signal bulbs.
 // These use the traffic system's current colours, including the signal phase.
 const blinkers=[];
 function halos(cam,s){
   const a=!s.highway&&(level>1||dusk&&level>0)&&(lights??=scene.getObjectByName('Rain • lamp haze')?.geometry.attributes);
   const m=cam.matrixWorldInverse.elements;
   function emit(x,y,z,r,R,G,B,intensity){
     const d=-(m[2]*x+m[6]*y+m[10]*z+m[14]);
     if(d<1.7||d>=114)return;
     const q=f/d,X=cx+(m[0]*x+m[4]*y+m[8]*z+m[12])*q,Y=cy-(m[1]*x+m[5]*y+m[9]*z+m[13])*q;
     if(X<1||X>=w-1||Y<1||Y>=h-1||depth[(Y|0)*w+(X|0)]>1/(d-.24))return;
     const radius=min(.14*h,r*q*(dusk?1.12:1)),inv=1/radius;
     const i0=max(0,ceil(X-radius)),i1=min(w-1,floor(X+radius));
     const j0=max(0,ceil(Y-radius)),j1=min(h-1,floor(Y+radius));
     const strength=intensity*min(1,(114-d)*.016)*(s.rain?1:.74);
     for(let j=j0;j<=j1;j++){
       const dy=(j-Y)*inv,sy=dy*dy,bar=max(0,1-abs(dy)*31);
       for(let i=i0,k=(j*w+i0)*4;i<=i1;i++,k+=4){
         const dx=(i-X)*inv,rad=dx*dx+sy;if(rad>1)continue;
         const glow=(1-rad)*(1-rad),soft=strength*glow*(.44/(1+12*rad)+.12*bar);
         rgba[k]+=R*soft;rgba[k+1]+=G*soft;rgba[k+2]+=B*soft;
       }
     }
   }
   if(a?.radius){
     const p=a.position.array,c=a.color.array,r=a.radius.array;
     for(let i=0,j=0;i<r.length;i+=4,j+=12){
       emit(p[j],p[j+1],p[j+2],r[i],color(c[j]),color(c[j+1]),color(c[j+2]),.71);
     }
   }
   if(s.highway)headlamps(s,cam,emit);
   // world.js updates both player and traffic lamps before rendering.
   // The CPU renderer skips the WebGL sprites, so scatter the light here.
   for(const o of blinkers){
     const t=o.matrixWorld.elements,lights=o.userData.signalLights;
     for(const [x,y,z] of [lights.front,lights.rear]){
       emit(t[0]*x+t[4]*y+t[8]*z+t[12],t[1]*x+t[5]*y+t[9]*z+t[13],
            t[2]*x+t[6]*y+t[10]*z+t[14],.46,255,129,10,1.12*(o.userData.ghostOpacity??1));
     }
   }
   if(s.taxi&&!s.fokus&&s.car?.obj?.visible){
     const t=s.car.obj.matrixWorld.elements;
     const glow=(x,y,z,...args)=>emit(t[0]*x+t[4]*y+t[8]*z+t[12],t[1]*x+t[5]*y+t[9]*z+t[13],
              t[2]*x+t[6]*y+t[10]*z+t[14],...args);
     for(const x of [-.654,.654])glow(x,.68,2.368,.45,255,29,11,s.brake?1.18:.27);
     glow(0,1.84,.205,.72,255,157,44,.21);
   }else if((s.fokus||s.car?.kind===4)&&s.car?.obj?.visible){
     const t=s.car.obj.matrixWorld.elements;
     for(const side of [-1,1])for(const x of [.427*side,.624*side]){
       const y=.695,z=1.915;
       emit(t[0]*x+t[4]*y+t[8]*z+t[12],t[1]*x+t[5]*y+t[9]*z+t[13],
            t[2]*x+t[6]*y+t[10]*z+t[14],.29,255,30,14,s.brake?1.16:.26);
     }
   }
 }
 function surface(cam,s){
   // Inverse projection supplies a world-locked road mask even on hills. Work
   // from the bottom up to keep the storefronts intact for screen reflections.
   const m=cam.matrixWorld.elements,px=m[12],pz=m[14],height=max(.57,m[13]-ground(px,pz));
   const A=m[0]/f,B=m[2]/f,F=f*2*height;
   const car=s.car,dirX=car?Math.sin(car.a):0,dirZ=car?-Math.cos(car.a):0;
   const rain=s.rain?1:.29;
   const flashX=car?.obj?.visible&&car.obj.userData.signalLights?.rear[0];
   const water=glints.water,spanY=max(1,(h*.004)|0);
   const strength=s.sight?1:glints.strength;
   const mirror=dusk&&level>0&&strength>0;
   const calm=dusk?wetReflection.film:0;
   const scatter=1-calm*wetReflection.distortion,peakCut=calm*wetReflection.peak;
   if(mirror)glints.build(w,h,f,m,height,rgba,depth,strength);
   for(let y=h-1;y>=0;y--){
     const C=(cy-y)/f*m[4]-m[8]-cx*A,D=(cy-y)/f*m[6]-m[10]-cx*B;
     for(let i=y*w,x=0;x<w;i++,x++){
       const iz=terrainZ[i];
       if(!iz||iz!==depth[i])continue;
       const d=1/iz,wx=px+(x*A+C)*d,wz=pz+(x*B+D)*d;
       const gx=max(0,min(mapW-1.01,wx*2+2047.5)),gz=max(0,min(mapH-1.01,wz*2+2047.5));
       const ix=gx|0,jz=gz|0,U=gx-ix,V=gz-jz,a0=(ix+jz*mapW)*4,a1=a0+mapW*4;
       const tl=(1-U)*(1-V),tr=U*(1-V),bl=(1-U)*V,br=U*V;
       const physicalEdge=(field[a0]*tl+field[a0+4]*tr+field[a1]*bl+field[a1+4]*br-128)*.0625;
       const design=designAt(wx,wz,visualEdge(wx,wz,physicalEdge));
       const natural=naturalAt(wx,wz,design.edge);const full=fullRoadAt(wx,wz,natural.edge);const tama=tamagawaAt(wx,wz,full.edge);const ramp=rampGroundAt(wx,wz,fixStreetEdge(wx,wz,tama.edge));const edge=ramp.edge;
       const k=i*4,grain=noise[((wx*61|0)+(wz*60|0)*337)&65535];
       const ripple=water[((wx*27|0)&255)+(((wz*27|0)&255)<<8)];

       let R,G,Bb;
       if(edge>0){
         // Blur along reflected light, preserving the lettering and larger shapes.
         const basin=water[((wx*9|0)&255)+(((wz*9|0)&255)<<8)];
         const pool=basin*(1-calm);
         const wiggle=(1-pool)*(.55+min(1,d*.065))*(dusk?.74:1)*scatter;
         const row=y-F*iz+(grain*.96+ripple*4.6)*wiggle,sy=max(0,min(y-1,floor(row)));
         const sx=max(0,min(w-1,x+floor(.5+(grain*.76+ripple*2.1)*wiggle)));
         const up=(sy*w+sx)*4,up2=(max(0,sy-2*spanY)*w+sx)*4;

         const wave=noise[(floor(wx*4.7)+floor(wz*12)*239)&65535];
         const border=dusk&&row<0?clamp01(1+row/(h*.18)):1;
         const amount=border*(.34+.16*min(1,d*.04))*rain*((dusk?.77:.94)+(grain*.084+ripple*.12)*scatter+pool*.54);
         const shade=(dusk?8:13)+grain*5+ripple*4-basin*4;
         R=shade+(rgba[up]*.62+rgba[up2]*.38)*amount;
         G=shade+4+(rgba[up+1]*.62+rgba[up2+1]*.38)*amount;
         Bb=shade+12+(rgba[up+2]*.62+rgba[up2+2]*.38)*amount;
         if(level===3&&s.rain){
           const wet=clamp01(.38+1.46*pool+.35*ripple);
           // A longer streak on uneven blacktop, sharper image in puddles.
           const span=spanY*(13-8*wet)*(1+grain*.95);
           const up3=(max(0,sy-(span|0))*w+sx)*4;
           const up4=(max(0,min(y-1,sy+(span|0)))*w+sx)*4;
           const glow=.23-.14*wet;
           const keep=.57+.31*wet,base=6+grain*7+ripple*3;
           R=R*keep+base+(rgba[up3]+rgba[up4])*glow*amount;
           G=G*keep+base+(rgba[up3+1]+rgba[up4+1])*glow*amount;
           Bb=Bb*keep+base+(rgba[up3+2]+rgba[up4+2])*glow*amount;
           const luminance=(R+G+Bb)*.333;
           R+=(R-luminance)*.17;G+=(G-luminance)*.09;Bb+=(Bb-luminance)*.16;
         }
         if(dusk){
           const high=max(R,G,Bb),gain=wetGain(high,pool,wave*scatter,d)*(1-peakCut*clamp01((high-47)/102))
           R*=gain;G*=gain;Bb*=gain
         }
         if(mirror&&d<96){
           glints.sample(x+(.65*grain+1.15*ripple)*wiggle,y);
           const t=(.94+pool*.37+(wave*.23+grain*.09)*scatter)*clamp01((96-d)*.027)*(1-peakCut);
           R+=t*glints.r*(1-R/255);G+=t*glints.g*(1-G/255);Bb+=t*glints.b*(1-Bb/255);
         }
         if(dusk){
           const r0=max(0,R-shade),g0=max(0,G-shade-4),b0=max(0,Bb-shade-12);
           const cut=wetCityCut(r0,g0,b0);
           R-=cut*r0;G-=cut*g0;Bb-=cut*b0;
         }
         if(car&&d<38){
           const dx=wx-car.x,dz=wz-car.z,fw=dx*dirX+dz*dirZ,side=abs(dx*dirZ-dz*dirX);
           if(level>1&&fw>1.58&&fw<31){
             const axis=side-((s.taxi&&!s.fokus)? .643 : (s.fokus||car.kind===4)? .604 : .74);
             const width=.34+.106*fw;
             const hot=clamp01(1-abs(axis)/width);
             const scatter=clamp01(1-abs(axis)/(width*2.8));
             const curve=min(1,(fw-1.58)*.69,(31-fw)*.066);
             const beam=curve*(.38*hot*hot+.72*scatter*scatter)*(.94+grain*.20+ripple*.12);
             R+=73*beam;G+=88*beam;Bb+=107*beam;
           }else if(fw>1.6&&fw<24){
             const beam=min(1,(fw-1.6)*.44,(24-fw)*.057)*clamp01(2-abs(side-.72)/(.6+.117*fw))*(.92+grain*.13);
             R+=45*beam;G+=59*beam;Bb+=67*beam;
           }
           if(fw< -1.75&&fw>-9){
             const lamps=s.taxi&&!s.fokus?abs(side-.601):(s.fokus||car.kind===4)?abs(abs(side-.525)-.099):abs(side-.72);
             const streak=level===3&&s.rain?.4*clamp01(1-lamps*4.9)*(.88+grain*.5):0;
             const tail=clamp01(1-abs(fw+2.48)*.17)*(clamp01(1-lamps*1.72)+streak);
             if(dusk){
               const distance=-fw-1.75,axis=lamps+.055*wave;
               const taper=clamp01(distance*1.5)*clamp01((6.4-distance)*.23);
               const hot=taper*(.86+wave*.39+grain*.19+pool*.51)/(1+axis*axis*69);
               R+=(.42*tail+1.1*hot)*(s.brake?147:88);G+=hot*12;Bb+=hot*9+tail*6;
               if(flashX){
                 const x=dz*dirX-dx*dirZ-flashX+.05*wave;
                 const spill=taper*(1+.35*grain+.51*wave)/(1+x*x*63);
                 R+=spill*132;G+=spill*106;
               }
             }else{R+=tail*(s.brake?121:74);Bb+=tail*9}
           }
         }
         if(d<103){
           const flags=field[a0+3]*tl+field[a0+7]*tr+field[a1+3]*bl+field[a1+7]*br;
           let side=1e5;
           if(flags>112&&physicalEdge>.9)side=abs(field[a0+2]*tl+field[a0+6]*tr+field[a1+2]*bl+field[a1+6]*br-128)/24;
           const fuzz=min(.156,.019+.0014*d);
           let gold=.106-side;let white=max(natural.guide,.072-abs(edge-.49),flags>225?.086-abs(side-3.32):-1);
           if(design.weight>0){const w=design.weight;const sd=v=>max(-fuzz,min(fuzz,v));gold=(1-w)*sd(gold)+w*sd(design.yellow);white=max(natural.guide,.072-abs(edge-.49),(1-w)*sd(flags>225?.086-abs(side-3.32):-1)+w*sd(design.white));R=R*(1-.52*design.median)+18*design.median;G=G*(1-.52*design.median)+23*design.median;Bb=Bb*(1-.52*design.median)+25*design.median;R+=38*design.bus;G+=9*design.bus;Bb+=4*design.bus}
           if(full.gate>0){const w=full.gate,sd=v=>max(-fuzz,min(fuzz,v));gold=(1-w)*sd(gold)+w*sd(full.yellow);white=max(.072-abs(edge-.49),(1-w)*sd(natural.guide)-w*fuzz,(1-w)*sd(white)+w*sd(full.white));}
           if(tama.gate>0&&ramp.gate<1){const u=clamp01((tama.gate-.001)/.179),w=u*u*(3-2*u)*(1-ramp.gate),sd=v=>max(-fuzz,min(fuzz,v));gold=(1-w)*sd(gold)-w*fuzz;white=(1-w)*sd(white)+w*sd(tama.white);const red=tama.red*(1-ramp.gate),med=tama.median*(1-ramp.gate);R+=37*red;G+=9*red;Bb+=4*red;R=R*(1-med)+29*med;G=G*(1-med)+33*med;Bb=Bb*(1-med)+37*med;}
           // Keep the Shinsen buffer aligned with the WebGL road.
           if(tama.gate<.001&&ramp.gate<1&&wx< -636&&wx> -770&&wz>660&&wz<760&&edge>1){
             const along=(wx+694)*.942-(wz-702)*.335;
             const across=(wx+694)*.335+(wz-702)*.942;
             const east=across<12,offset=east?across+.35-.011*along:21.15+.009*along-across;
             const fade=clamp01(min((along+70)/13,(56-along)/14,(edge-1)/.6));
             const u=abs(offset-3.12),arrow=(east?along:-along)+u;
             const rails=.085-abs(u-.83),v=.205-abs(arrow-3.6*Math.round(arrow/3.6));
             const broken=abs(along-8*Math.floor(along/8)-4)<1.68?.088-abs(offset+1.61):-1;
             white=max(white,min(max(rails,min(v,.83-u),broken),(fade*2-1)*fuzz));
             if(east&&abs(offset+3.24)<1.52)R+=fade*(27+grain*5);
           }
           if(ramp.gate>0){const w=ramp.gate,sd=v=>max(-fuzz,min(fuzz,v));gold=(1-w)*sd(gold)-w*fuzz;white=(1-w)*sd(white)+w*sd(ramp.white);}
           if(edge<.2){R*=.67;G*=.67;Bb*=.67}
           else if(level>0&&side<4.97&&d<27){
             const t=abs(abs(abs(side-3.32)-1.66)-.75);
             if(t<.31){const dim=1-(.31-t)*.30;R*=dim;G*=dim;Bb*=dim}
           }
           if(max(white,gold)>-fuzz){
             const w0=clamp01(.5+.5*max(white,gold)/fuzz)*(.79+.14*grain+.11*ripple-(d<18&&grain+ripple<-.59?.24:0))*min(1,(103-d)/60);
             R+=(gold>white?247-R:185-R)*w0;
             G+=(gold>white?160-G:199-G)*w0;
             Bb+=(gold>white?49-Bb:213-Bb)*w0;
           }
         }
       }else{
         const flags=field[a0+1]>128||design.weight>.45;
         const grain2=grain*6+ripple*4;
         const X=(wx*.946+wz*.324)*1.66,Y=(wz*.946-wx*.324)*3.33;
         const tx=X+(floor(Y)&1)*.5;
         const seam=(d<24&&(abs(tx-Math.round(tx))<.04||abs(Y-Math.round(Y))<.04))?13:0;
         const tone=noise[(floor(tx)+floor(Y)*331)&65535];
         const joint=d<18&&abs((wx+wz)*1.17-Math.round((wx+wz)*1.17))<.027;
         R=(edge>-.175?(joint?78:99):flags?64:38)+grain2-seam+tone*10;
         G=R+5;Bb=R+21;
         if(flags&&abs(edge+.97)<.135){
           const rib=d<13&&abs((edge+.97)*12.6-Math.round((edge+.97)*12.6))<.17;
           R=135+grain2+(rib?11:0)-(joint?23:0);G=R-37;Bb=R-90;
         }
       }
       const mist=min(.988,d*d*.000064);
       rgba[k]=R+((dusk?27:63)-R)*mist;rgba[k+1]=G+((dusk?41:60)-G)*mist;rgba[k+2]=Bb+((dusk?72:93)-Bb)*mist;
     }
   }
 }
 function render(cam,s,root=scene){
  const started=performance.now();
  const dt=Math.max(0,s.clock-time)
  if(s.rain)rain.lamps.begin(cam)
  f=h*.5*cam.projectionMatrix.elements[5];time=s.clock;level=s.qualityLevel??1;dusk=!!s.rain&&!studio&&!s.highway;
  if(studio){
    cx=.5*w*(1-cam.projectionMatrix.elements[8]);
    cy=.5*h*(1+cam.projectionMatrix.elements[9]);
  }
  root.updateMatrixWorld();root.onBeforeRender(null,root,cam,null);
  if(s.highway&&!studio){
    terrainZ.fill(0);motorway(ctx,cam,s,w,h,rgba,barrier,s.rain?rain.lamps:null);
    depth.set(terrainZ);
  }else{
  if(studio)depth.fill(0);else terrain(cam);
  const horizon=cy+f*Math.tan(cam.rotation.x);
  for(let y=0;y<h;y++){
   let q=clamp01((horizon-y)/h*2);
   const sky=y<horizon;
   const deep=dusk||level===3?1-(1-q)*(1-q):q;
   const R=sky?(dusk?32-29*deep:58-47*deep):20,G=sky?(dusk?44-37*deep:54-37*deep):24,B=sky?(dusk?79-57*deep:92-52*deep):35;
   for(let i=y*w*4,j=i+w*4;i<j;i+=4){rgba[i]=R;rgba[i+1]=G;rgba[i+2]=B;rgba[i+3]=255}
  }
  if(dusk)softClouds(cam,s,w,h,horizon,rgba);
  }
  const after=[],opaque=[];
  blinkers.length=0;
  root.traverseVisible(o=>{
    if(o.userData.signalLights)blinkers.push(o);
    if(!o.isMesh||o.material.isShaderMaterial||o.userData.rampAsphalt||(s.highway&&o.userData.rampUnderfill))return;
    if(o.material.transparent){after.push(o);return}
    const g=o.geometry;
    if(!g.boundingSphere)g.computeBoundingSphere();
    const c=g.boundingSphere.center,m=o.matrixWorld.elements;
    const dx=m[0]*c.x+m[4]*c.y+m[8]*c.z+m[12]-cam.position.x;
    const dz=m[2]*c.x+m[6]*c.y+m[10]*c.z+m[14]-cam.position.z;
    o.userData.sortCPU=o.isInstancedMesh?0:dx*dx+dz*dz;
    opaque.push(o);
  });
  opaque.sort((a,b)=>a.userData.sortCPU-b.userData.sortCPU);
  for(const o of opaque)draw(o,cam);
  if(!studio&&!s.highway)surface(cam,s);
  for(const o of after)draw(o,cam);
  if(studio)studioFloor(cam);
  else if(blinkers.length||s.highway||s.taxi||s.car?.kind===4||level>1||dusk&&level>0)halos(cam,s);
  let visibleRain=0;
  if(s.rain){
   if(!s.highway)collect(rain.lamps,false);
   const covered=!s.highway&&nearDeck(cam.position.x,cam.position.z);
   visibleRain=rain.paint(cam,w,h,rgba,s.clock,dt,1,false,true,covered?underDeck:null,depth);
  }
  ctx.putImageData(im,0,0);
  if(dusk&&!s.sight&&level>0&&abs(s.car?.speed||0)>.06)glints.adapt(performance.now()-started);
  return visibleRain;
 }
 return {resize,render};
}
function clamp01(x){return Math.min(1,Math.max(0,x))}
