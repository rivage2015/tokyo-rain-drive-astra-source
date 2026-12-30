// Arcade handling. Resolve contacts in travel space, never by zeroing a world
// axis or applying a backwards impulse. The driver can steer out at any time.
import {cells,isRoad,isBuilding,width} from './geo.js';
import {boundary} from './routes.js';
import {paintGrid} from './road-field.js';
import {steeringEnabled} from './manual-steering.js?v=362';

const {sin,cos,atan2,abs,min,max}=Math;
const wrap=a=>atan2(sin(a),cos(a));
const clip=(v,lo,hi)=>max(lo,min(v,hi));
let field;

// Bilinear sampling removes the half-metre steps in the polygon raster.
// Clearances are in metres, positive on the carriageway.
export function roadRoom(x,z){
 const bound=min(x-boundary.x0,boundary.x1-x,z-boundary.z0,boundary.z1-z);
 if(bound<=0)return bound;
 field??=paintGrid();
 const u=(x+1024)*2-.5,v=(z+1024)*2-.5,i=u|0,j=v|0;
 const a=(j*width+i)*4,b=a+width*4,du=u-i,dv=v-j;
 const top=field[a]+(field[a+4]-field[a])*du;
 const bottom=field[b]+(field[b+4]-field[b])*du;
 return min(bound,(top+(bottom-top)*dv-128)/16);
}

// The collision field only covers the passing and steering look-ahead.
// Cache a small tile instead of another 4096 x 4096 map. A building is a
// solid cell; roads, paths, squares and other open ground have equal weight.
const N=80, walls=new Uint8Array(N*N);
let x0=Infinity,z0=Infinity;
function loadWalls(i,j){
 x0=i-N/2;z0=j-N/2;
 walls.fill(0);
 for(let y=1;y<N-1;y++){
   let k=y*N+1,b=(z0+y)*width+x0+1;
   for(let x=1;x<N-1;x++,k++,b++){
     if(cells[b]!==4)walls[k]=min(127,walls[k-1]+8,walls[k-N]+8,walls[k-N-1]+11,walls[k-N+1]+11);
   }
 }
 for(let y=N-2;y>0;y--){
   let k=y*N+N-2;
   for(let x=N-2;x>0;x--,k--){
     walls[k]=min(walls[k],walls[k+1]+8,walls[k+N]+8,walls[k+N-1]+11,walls[k+N+1]+11);
   }
 }
}
export function room(x,z){
 let bound=min(x-boundary.x0,boundary.x1-x,z-boundary.z0,boundary.z1-z);
 if(bound<=0)return bound;
 // The custom cylindrical front of 109 projects beyond its mapped lot.
 if(abs(x-48.95)<15&&abs(z-4.94)<15)bound=min(bound,Math.hypot(x-48.95,z-4.94)-5.865);
 const u=(x+1024)*2-.5,v=(z+1024)*2-.5,i=u|0,j=v|0;
 if(i-x0<9||i-x0>=N-10||j-z0<9||j-z0>=N-10)loadWalls(i,j);
 const a=(j-z0)*N+(i-x0),b=a+N,du=u-i,dv=v-j;
 const top=walls[a]+(walls[a+1]-walls[a])*du;
 const bottom=walls[b]+(walls[b+1]-walls[b])*du;
 return min(bound,(top+(bottom-top)*dv-4)/16);
}

// Recovery still places the vehicle on a road.
export function parkingSpace(x,z,a){
 const dx=sin(a),dz=-cos(a);
 return roadRoom(x,z)>.83&&roadRoom(x+dx,z+dz)>.57&&roadRoom(x-dx,z-dz)>.57;
}
export function createGlide(){
 let bypass=null,side=0,avoidUntil=0,lastLine=0,lineUntil=0;
 let kerbContact=false,justPlaced=true,clearTime=0;
 function clear(){bypass=null;side=avoidUntil=lineUntil=clearTime=0;kerbContact=false;justPlaced=true}
 function passing(t){return t<avoidUntil}

 // Estimate a passing lane, with a stable choice of side even when two cars
 // are exactly lined up. Account for the cross-section of transverse cars.
 function pass(c,s,h,travel,dt){
   const fx=sin(h),fz=-cos(h),rx=-fz,rz=fx;
   const speed=abs(c.speed);
   let best=Infinity,focus=null,lateral=0,ahead=0,reach=0,gap=0,lead=0;
   const consider=b=>{
     if(b===c||b.away)return;
     const dx=b.x-c.x,dz=b.z-c.z;
     if(abs(dx)>18||abs(dz)>18)return;
     const along=dx*fx+dz*fz,x=dx*rx+dz*rz;
     if(along< -3.65||abs(x)>7)return;
     const cross=sin(b.a-h),parallel=cos(b.a-h);
     const closing=speed-(b.speed||0)*parallel;
     if(closing<-.2&&along>3.5)return;
     const half=1.05*abs(cross),end=2.66+1.03*abs(parallel);
     // In manual mode keep the driver’s line until contact is imminent.
     // Crossing traffic needs the full look-ahead in both modes.
     const look=(steeringEnabled(s)||abs(cross)>.55)?clip(3.75+max(0,closing)*.17,4.4,10.8):clip(1.85+closing*.13,2.7,4.8);
     if(along>end+look)return;
     // Let crossing traffic clear if it will be gone before our nose
     // arrives. Never follow a passing vehicle sideways across a junction.
     const across=cross*(b.speed||0);
     const offset=x+across*clip((along-end*.74)/max(1,closing),0,1.35);
     const lat=abs(across)>1.6?offset:x;
     const width=1.62+half;
     if(abs(lat)>width+(b===bypass ? .34 : 0))return;
     const score=max(along,0)+abs(lat)*.65-(b===bypass?4:0);
     if(score>=best)return;
     best=score;focus=b;lateral=lat;ahead=along;gap=width+.27;reach=end;lead=look;
   };
   for(const b of s.cars)consider(b);
   for(const b of s.traffic)consider(b);
   // A chase still registers the first touch, then releases the car.
   if(s.mission?.penalty>0)consider(s.target);
   if(!focus){if(!passing(s.clock))bypass=null;return 0}
   if(focus!==bypass||!passing(s.clock)){
     const space=dir=>{
       const d=lateral+dir*gap,r=clip(ahead,0,8);
       let free=6;
       for(const f of [.35,.68,1])free=min(free,room(c.x+fx*r*f+rx*d*min(1,f*1.7),c.z+fz*r*f+rz*d*min(1,f*1.7)));
       return min(free,1.6)-max(0,.65-free)*3-abs(d)*.83+dir*c.steer*.48;
     };
     side=space(1)>space(-1)?1:-1;bypass=focus;
   }
   avoidUntil=s.clock+.27;
   // A gentle sideways slide passes stationary and slow vehicles. Suppress
   // automatic lane centering until the rear bumper has also cleared them.
   const offset=lateral+side*gap;
   if(offset*side<=0)return 0;
   const amount=abs(offset)/max(.54,ahead-reach+.14);
   let step=min(abs(offset),travel*min(.91,amount*1.22),dt*10.8);
   if(s.nav?.engaged){
     const lane=s.nav.path[s.nav.start];
     const drift=((c.x-lane.x)*rx+(c.z-lane.z)*rz)*side;
     step*=clip((3.65-drift)*1.45,0,1);
   }
   return side*step;
 }

 // If the body is still turning to match a wall, keep the axles outside
 // the footprint while the camera eases onto the new bearing.
 function fits(x,z,a){
   const dx=1.12*sin(a),dz=-1.12*cos(a);
   return !isBuilding(x+dx,z+dz)&&!isBuilding(x-dx,z-dz)&&
      room(x+dx,z+dz)>0&&room(x-dx,z-dz)>0;
 }
 function alignBody(c){
   for(let i=1;i<=40;i++){
     const t=i*Math.PI/80;
     if(fits(c.x,c.z,c.a+t)){c.a=wrap(c.a+t);return}
     if(fits(c.x,c.z,c.a-t)){c.a=wrap(c.a-t);return}
   }
 }
 function move(c,s,dt){
   // A recovery or car switch can place a bumper against a tight corner.
   // Clear it along the intended heading without turning back into the wall.
   if(justPlaced&&abs(c.speed)>.001){
     justPlaced=false;
     if(!fits(c.x,c.z,c.a)){
       const dir=Math.sign(c.speed),dx=dir*sin(c.a),dz=-dir*cos(c.a);
       for(let i=1;i<=14;i++){
         const x=c.x+dx*.08*i,z=c.z+dz*.08*i;
         if(room(x,z)<=0||isBuilding(x,z)||isRoad(x,z)!==isRoad(c.x,c.z))break;
         if(fits(x,z,c.a)){c.x=x;c.z=z;break}
       }
     }
   }
   slideStep(c,s,dt);
   if(room(c.x,c.z)<1.75&&!fits(c.x,c.z,c.a))alignBody(c);
 }
 function slideStep(c,s,dt){
   const speed=abs(c.speed),step=speed*dt;
   if(step<1e-7)return;
   const reverse=c.speed<0?Math.PI:0,h=c.a-c.slip+reverse;
   const dx=sin(h),dz=-cos(h),x=c.x,z=c.z;
   const wasRoad=isRoad(x,z);
   let slide=pass(c,s,h,step,dt);
   // Do not let another vehicle shove us through a wall.
   for(let i=0;i<4&&slide;i++){
     if(room(x+dx*step-dz*slide,z+dz*step+dx*slide)>.55)break;
     slide=i===3?0:slide*.5;
   }
   // At 90 Hz the centre moves less than one 50 cm grid cell.
   // Check both side cells too when crossing a diagonal raster corner.
   const solid=(u,v)=>isBuilding(u,v)||isBuilding(u,z)||isBuilding(x,v);
   const at=(d,a)=>room(x+sin(a)*d,z-cos(a)*d);
   const near=room(x,z),look=clip(1+speed*.11,1.6,4.5);
   const guard=min(.67,max(.35,near-.055));
   const end=at(look,h),front=min(at(.72,h),at(1.42,h));
   // Wheels climb a kerb once when leaving the road. There is no
   // lateral correction at the kerb, or penalty for staying on a path.
   function advance(nx,nz){
     c.x=nx;c.z=nz;
     if(kerbContact){
       clearTime=isRoad(nx,nz)&&roadRoom(nx,nz)>1.25?clearTime+dt:0;
       if(clearTime>=.34)kerbContact=false;
     }else if(wasRoad&&!isRoad(nx,nz)){
       kerbContact=true;clearTime=0;
       c.speed*=.5;
     }
   }
   const nextX=x+dx*step-dz*slide,nextZ=z+dz*step+dx*slide;
   if(front>=guard&&end>=guard&&room(nextX,nextZ)>.56&&!solid(nextX,nextZ)){
     advance(nextX,nextZ);return;
   }
   // Search around the intended direction, preferring the shallowest
   // clear tangent. Sampling ahead avoids snagging on tiny corner changes.
   const previous=lineUntil>s.clock;
   const bias=previous?wrap(lastLine-h):0;
   // Nearly square hits have two plausible exits. Average over a few
   // metres so the half-metre raster doesn't choose the wrong bearing.
   let tangentBias=0;
   if(!previous&&end<.73&&near>1.05){
     let slope=0;
     for(let i=.5;i<=3.5;i+=.5){
       const u=x+dx*(near-.08),v=z+dz*(near-.08);
       slope+=i*(room(u-dz*i,v+dx*i)-room(u+dz*i,v-dx*i));
     }
     tangentBias=clip(slope*.25,-.32,.32);
   }
   let best=-Infinity,a=h;
   for(let i=0;i<=60;i++){
     const t=Math.ceil(i/2)*Math.PI/30*(i%2?1:-1),angle=h+t;
     const sx=sin(angle),sz=-cos(angle);
     const nx=x+sx*step,nz=z+sz*step;
     const space=room(nx,nz);
     if(space<=0||space<min(.15,near-.002)||solid(nx,nz))continue;
     const short=min(at(.72,angle),at(1.42,angle)),mid=at(look,angle),far=at(look+1.65,angle);
     const score=cos(t)*1.7+min(0,space-.58)*5+(previous ? .55*cos(t-bias) : 0)
       +min(short-.61,0)*3.8+min(mid-.72,0)*2.4+min(far-.44,0)*.72
       +min(mid,1.2)*.16+min(far,1.8)*.08+sin(t)*(c.steer*.12+tangentBias);
     if(score>best){best=score;a=angle}
     if(i>=30&&best>.26)break;
   }
   if(best===-Infinity){
     // A hard turn in the narrowest spaces may need a shorter step.
     for(let i=0;i<60;i++){
       const t=Math.ceil(i/2)*Math.PI/30*(i%2?1:-1),angle=h+t;
       const nx=x+sin(angle)*step*.4,nz=z-cos(angle)*step*.4;
       if(!solid(nx,nz)&&room(nx,nz)>0){advance(nx,nz);break}
     }
     return;
   }
   const change=wrap(a-h);
   lastLine=a;lineUntil=s.clock+.28;
   const pressure=clip((.93-min(front,end))/1.15,.16,1);
   let steer=change*pressure;
   if(at(step,h+steer)<.56||solid(x+sin(h+steer)*step,z-cos(h+steer)*step))steer=change;
   advance(x+sin(h+steer)*step,z-cos(h+steer)*step);
   // Ease the car and camera onto the new bearing without braking again.
   const correction=wrap(a-reverse-c.a);
   c.a=wrap(c.a+clip(correction*dt*12*pressure,-dt*5.8,dt*5.8));
   c.slip*=Math.exp(-10*dt);
 }
 return {clear,move,passing};
}
