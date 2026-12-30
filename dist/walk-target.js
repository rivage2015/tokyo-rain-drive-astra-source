// Convert a touch in the perspective view into a floor destination (metres).
// u and v are normalized screen coordinates, -1..1; positive v is upward.
// Sky/high facade taps choose the visible bearing rather than an infinite ray.
const {sin,cos,tan,atan2,hypot,min,max,PI}=Math;
const clamp=(n,a,b)=>max(a,min(b,n));
export function floorTarget({x,z,yaw,pitch,height,fov,aspect,u,v,floor=()=>0,maxDistance=24}){
 const k=tan(fov*PI/360),r=u*k*aspect,t=v*k;
 const forward=cos(pitch)-t*sin(pitch);
 const rise=sin(pitch)+t*cos(pitch);
 const dx=sin(yaw)*forward+cos(yaw)*r,dz=-cos(yaw)*forward+sin(yaw)*r;
 const length=hypot(dx,dz);
 if(length<1e-6||height<=0)return null;
 const X=dx/length,Z=dz/length,grade=rise/length,eye=floor(x,z)+height;
 // Bracket the *first* crossing, including non-flat pavement and ramps.
 const gap=d=>eye+d*grade-floor(x+X*d,z+Z*d);
 let a=0,b=0;
 const limit=grade<-.012?maxDistance:min(maxDistance,12);
 while(b<limit){
  b=min(limit,b+.4);
  if(gap(b)<=0){
   for(let i=0;i<12;i++){const mid=(a+b)/2;if(gap(mid)>0)a=mid;else b=mid}
   return {x:x+X*b,z:z+Z*b};
  }
  a=b;
 }
 return {x:x+X*limit,z:z+Z*limit};
}
export function walkToward(x,z,yaw,goal,dt,speed,tolerance=.07){
 const dx=goal.x-x,dz=goal.z-z,d=hypot(dx,dz);
 if(d<tolerance)return {yaw,x,z,arrived:true,turning:false};
 const target=atan2(dx,-dz),err=atan2(sin(target-yaw),cos(target-yaw));
 // Face the destination smoothly; don't slide sideways while turning.
 yaw+=clamp(err,-dt*3.4,dt*3.4);
 const turning=Math.abs(atan2(sin(target-yaw),cos(target-yaw)))>.075;
 const step=turning?0:min(d,speed*dt);
 return {yaw,x:x+dx/d*step,z:z+dz/d*step,arrived:false,turning};
}
export function isTap(drag,x,y){
 return !drag.moved&&hypot(x-drag.x,y-drag.y)<=drag.threshold;
}

// Look *towards* the swipe, normalized for the short side of the viewport.
// Incremental angles make reversing immediately responsive at pitch limits.
export const walkPitchLimit=1.05;
export function lookDelta(yaw,pitch,dx,dy,width,height){
 const scale=420/max(240,min(width||420,height||420));
 return {yaw:yaw+dx*.006*scale,pitch:clamp(pitch-dy*.0045*scale,-walkPitchLimit,walkPitchLimit)};
}
