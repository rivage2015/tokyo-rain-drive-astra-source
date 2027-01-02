// Drawing-only repair for adjacent opposing carriageways. No graph, DEM or
// driving data is changed. Do not fill actual broad medians or join overpasses.
import {tourPaint} from './tour-paint.js';
const {abs,min,max,hypot,floor,ceil,round}=Math;
const clamp=(x,a,b)=>min(b,max(a,x));
const smooth=x=>{x=clamp(x,0,1);return x*x*(3-2*x)};
export function pairedSpans(segments,plan,joins){
 const roads=segments.filter(e=>e.rank>=2&&e.oneway&&e.name&&!e.bridge&&!e.tunnel).map(e=>plan?plan.pave(e):e);
 const result=[];
 for(let a=0;a<roads.length;a++){
  const A=roads[a],ax=A.X-A.x,az=A.Z-A.z,al=hypot(ax,az);
  if(al<.5)continue;
  const ux=ax/al,uz=az/al,nx=-uz,nz=ux;
  for(let b=a+1;b<roads.length;b++){
   const B=roads[b];if(A.name!==B.name||A.rank!==B.rank)continue;
   const bx=B.X-B.x,bz=B.Z-B.z,bl=hypot(bx,bz);if(bl<.5||((ax*bx+az*bz)/(al*bl))>-.992)continue;
   const t0=(B.x-A.x)*ux+(B.z-A.z)*uz,t1=(B.X-A.x)*ux+(B.Z-A.z)*uz;
   const lo=max(0,min(t0,t1)),hi=min(al,max(t0,t1));
   if(hi-lo<.7)continue;
   const lateral=t=>((B.x-A.x)*nx+(B.z-A.z)*nz)+(t-t0)/(t1-t0)*((B.X-B.x)*nx+(B.Z-B.z)*nz);
   const da=lateral(lo),db=lateral(hi),half=(A.width+B.width)*.5;
   if(da*db<=0||min(abs(da),abs(db))<half-2.75||max(abs(da),abs(db))>half+1.25)continue;
   const dmax=max(abs(da),abs(db));if(dmax<3)continue;
   // Midpoint of the two inner margins, compensating for unequal widths.
   const offset=t=>.5*(lateral(t)+Math.sign(da)*(A.width-B.width)*.5);
   const p=[A.x+ux*lo+nx*offset(lo),A.z+uz*lo+nz*offset(lo)];
   const q=[A.x+ux*hi+nx*offset(hi),A.z+uz*hi+nz*offset(hi)];
   const aa=plan?.layout(A.id)??tourPaint(A.id),bb=plan?.layout(B.id)??tourPaint(B.id);
   const gate= (e,layout,t,l)=>!layout?.[2]&&(!((layout?.[0]??e.apron??joins(e.i)))||t>(layout?.[0]??e.apron??joins(e.i))+4.55)&&(!((layout?.[1]??e.exit??joins(e.j)))||l-t>(layout?.[1]??e.exit??joins(e.j))+4.55);
   const ink=t=>gate(A,aa,t,al)&&gate(B,bb,clamp((t-t0)/(t1-t0),0,1)*bl,bl);
   result.push({ids:[A.id,B.id],p,q,width:clamp((dmax-half)*.5+1.05,1.0,1.75),ink,t0:lo,t1:hi,length:hypot(q[0]-p[0],q[1]-p[1])});
  }
 }
 return result;
}
export function paintPairedRoads(dst,row,ox,oz,segments,plan,joins){
 // Render only the current urban road scope, leave custom station drawings
 // and other regions to their existing surveyed solutions.
 dst.fill(0);
 if(ox+128<5400||ox>6900||oz+128< -3150||oz> -650)return;
 const spans=pairedSpans(segments,plan,joins);
 for(const s of spans){
  const {p,q,length:L,width:w}=s;if(L<.01)continue;
  let ux=(q[0]-p[0])/L,uz=(q[1]-p[1])/L;
  const flip=ux<0||(abs(ux)<.001&&uz<0)?-1:1;
  const xmin=max(0,ceil((min(p[0],q[0])-w-1-ox)*2)),xmax=min(row-1,floor((max(p[0],q[0])+w+1-ox)*2));
  const zmin=max(0,ceil((min(p[1],q[1])-w-1-oz)*2)),zmax=min(row-1,floor((max(p[1],q[1])+w+1-oz)*2));
  for(let z=zmin;z<=zmax;z++)for(let x=xmin;x<=xmax;x++){
   const dx=ox+x*.5-p[0],dz=oz+z*.5-p[1],along=dx*ux+dz*uz;
   if(along<-.65||along>L+.65)continue;
   const across=(dz*ux-dx*uz)*flip;
   const gate=smooth((w-abs(across))/.6)*smooth((along+.65)/.65)*smooth((L+.65-along)/.65);
   const g=round(gate*255),k=(z*row+x)*4;
   if(g<=dst[k+2])continue;
   const n=clamp(round(32768+across*4096),0,65535);
   dst[k]=n>>8;dst[k+1]=n&255;dst[k+2]=g;
   dst[k+3]=s.ink(s.t0+(s.t1-s.t0)*clamp(along/L,0,1))?g:0;
  }
 }
}

// Same compact geometry for the rare software fallback. The renderer bins
// spans by road ID so each pixel examines only its own local road.
export function pairSample(list,x,z){
 let gate=0,across=0,ink=0;
 if(list)for(const s of list){
  const ux=(s.q[0]-s.p[0])/s.length,uz=(s.q[1]-s.p[1])/s.length,dx=x-s.p[0],dz=z-s.p[1];
  const along=dx*ux+dz*uz,a=dz*ux-dx*uz;
  if(along<-.65||along>s.length+.65)continue;
  const g=smooth((s.width-abs(a))/.6)*smooth((along+.65)/.65)*smooth((s.length+.65-along)/.65);
  if(g>gate){gate=g;across=a;ink=s.ink(s.t0+(s.t1-s.t0)*clamp(along/s.length,0,1))?g:0}
 }
 return {gate,across,ink};
}
