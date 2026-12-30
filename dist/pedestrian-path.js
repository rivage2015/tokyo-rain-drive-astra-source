// A road graph stores each divided carriageway separately. A strip that is
// outside one carriageway can still be an inner median, not a sidewalk.
// The check is performed once per candidate path, before spawning a walker.
import {inBuilding} from './district.js?v=club2';
import {ground} from './altitude.js';
import {pcGuide} from './road-guide.js';
const {hypot,abs,min,max,ceil}=Math;
const clamp=(x,a,b)=>max(a,min(b,x));
const spacing=.5,clearance=.55;
function project(e,x,z){
 const dx=e.X-e.x,dz=e.Z-e.z,len=hypot(dx,dz);
 if(len<.01)return null;
 const u=clamp(((x-e.x)*dx+(z-e.z)*dz)/(len*len),0,1);
 const px=e.x+dx*u,pz=e.z+dz*u;
 return {d:hypot(px-x,pz-z),px,pz,u,dx:dx/len,dz:dz/len,y:e.y+(e.Y-e.y)*u};
}
export function pedestrianPathValid(net,q){
 if(q.length<=24||q.e.bridge||q.e.tunnel)return false;
 const {u,v,x,z,length}=q;
 const mx=x+u*length*.5,mz=z+v*length*.5;
 const roads=net.near(mx,mz,length*.5+30).filter(e=>!e.bridge&&!e.tunnel).map(e=>pcGuide?.pave(e)||e);
 const n=max(1,ceil((length-16)/spacing));
 for(let k=0;k<=n;k++){
   const t=8+(length-16)*k/n,px=x+u*t,pz=z+v*t,y=ground(px,pz);
   if(!net.land(px,pz)||inBuilding(px,pz,-100))return false;
   const nearest=net.nearest(px,pz,24);
   if(nearest&&nearest.d<nearest.seg.width*.5+.47)return false;
   for(const e of roads){
     // Fast bounding precheck; handle every width, not just nearest axis.
     const radius=e.width*.5+7;
     if(px<min(e.x,e.X)-radius||px>max(e.x,e.X)+radius||
        pz<min(e.z,e.Z)-radius||pz>max(e.z,e.Z)+radius)continue;
     const a=project(e,px,pz);
     if(!a||abs(a.y-y)>2.5)continue;
     const edge=a.d-e.width*.5;
     if(edge<clearance)return false;
     // Outward normal points toward a second carriageway. Parallel roads
     // on both sides of a narrow strip identify an inner traffic island.
     // Wide pedestrian plazas and ordinary unpaired sidewalks remain.
     if(e.id!==q.e.id&&e.rank>=2&&edge<5.0&&a.u>.005&&a.u<.995&&
       abs(a.dx*u+a.dz*v)>.88&&
       (a.px-px)*v-(a.pz-pz)*u>0&&
       (e.name&&e.name===q.e.name||e.oneway&&q.e.oneway))return false;
   }
 }
 return true;
}
