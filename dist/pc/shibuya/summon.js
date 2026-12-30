// Parking for the pedestrian's last car. Work entirely in Shibuya's metre grid.
import {isBuilding,isRoad,ground} from './geo.js';
import {room} from './glide.js';
import {separation} from './drive-path.js?v=56';
import {boundary} from './routes.js';
const {sin,cos,atan2,PI,abs,min,max,hypot}=Math;

// Test the rotated footprint against the same 50 cm building cells as walking.
// Include the rounded facade of 109, which extends past its PLATEAU lot.
function fits(x,z,l,w,dx,dz,facade=5.92){
 const rx=abs(dx)*l+abs(dz)*w,rz=abs(dz)*l+abs(dx)*w;
 if(x-rx<boundary.x0||x+rx>boundary.x1||z-rz<boundary.z0||z+rz>boundary.z1)return false;
 const a=48.95-x,b=4.94-z;
 if(hypot(max(0,abs(a*dx+b*dz)-l),max(0,abs(b*dx-a*dz)-w))<facade)return false;
 const pad=.25*(abs(dx)+abs(dz));
 for(let u=Math.floor((x-rx)*2)*.5+.25;u<x+rx+.25;u+=.5){
   for(let v=Math.floor((z-rz)*2)*.5+.25;v<z+rz+.25;v+=.5){
     if(!isBuilding(u,v))continue;
     if(abs((u-x)*dx+(v-z)*dz)<l+pad&&abs((v-z)*dx-(u-x)*dz)<w+pad)return false;
   }
 }
 return true;
}
export function besidePlayer(s,car){
 let p=s.man;
 const eye=s.camA+s.orbit,baseY=ground(p.x,p.z);
 const others=[...s.cars,...s.traffic].filter(b=>b!==car&&!b.away&&hypot(b.x-p.x,b.z-p.z)<46);
 const l=car.kind===4?1.93:car.kind===1?2.07:2.26,w=car.kind===4?.91:.99;
 let result=null,best=Infinity;
 // The passenger stands beside the right-hand door. Prefer an unobstructed
 // camera, room to set off and a short step to the door over exact alignment.
 function consider(a,across,along){
   const dx=sin(a),dz=-cos(a);
   const x=p.x+across*dz+along*dx,z=p.z-across*dx+along*dz;
   if(room(x,z)<w-.21)return;
   const carYaw=atan2(x-p.x,p.z-z),distance=hypot(across,along);
   const range=hypot(across-1.68,along+.12);
   let score=range*.74+distance*.68+(1-cos(eye-a))*.61+abs(ground(x,z)-baseY)*2;
   if(score>=best||!fits(x,z,l,w,dx,dz))return;
   const pos={x,z,a,kind:car.kind};
   for(const b of others){
     const gap=separation(pos,b);
     if(gap<.12)return;
     if(gap<1.4)score+=1.4-gap;
     if(b.auto&&gap<3)score+=.65;
   }
   const doorX=x-dz*1.68+dx*.12,doorZ=z+dx*1.68+dz*.12;
   // The door animation walks this exact segment, even near a wall corner.
   if(range>.001&&!fits((doorX+p.x)/2,(doorZ+p.z)/2,range/2,0,
       (doorX-p.x)/range,(doorZ-p.z)/range,5.865))return;
   if(!isRoad(x,z))score+=.65;
   if(room(x+dx*(l+1.6),z+dz*(l+1.6))<.96)score+=1.4;
   if(score>=best)return;
   // Frame the flank of the car on the left and the player on the right.
   let camera=carYaw+.94,viewCost=Infinity;
   for(const offset of [.94,.68,1.25,.4,.1]){
     const angle=carYaw+offset;
     let length=0;
     for(let d=.75;d<5.5;d+=.4){
       const cx=p.x-cos(angle)*.86-sin(angle)*d,cz=p.z-sin(angle)*.86+cos(angle)*d;
       if(room(cx,cz)<.08)break;
       length=d;
     }
     const cost=max(0,4.6-length)*1.3+abs(offset-.94)*.65;
     if(cost<viewCost){viewCost=cost;camera=angle}
     if(cost===0)break
   }
   score+=viewCost;
   if(score<best){result={x,z,a,camera,face:carYaw};best=score}
 }
 for(let i=0;i<32;i++){
   const a=eye+i*PI/16;
   for(const d of [.45,-.12,1.05])consider(a,1.86,d);
   consider(a,2.32,.38);
 }
 // At a wall or corner it can be easier to approach the bumper at an angle.
 if(!result||best>4.3){
   for(let i=0;i<48;i++){
     const a=eye+i*PI/24;
     for(const side of [1.6,2.58,3.28,4.14]){
       for(const t of [0,1.48,-1.48,2.72,-2.72])if(hypot(side,t)<4.74)consider(a,side,t);
     }
     for(const t of [2.85,-2.85,3.72,-3.72,4.59,-4.59]){
       consider(a,0,t);consider(a,1.04,t)
     }
   }
 }
 if(result)return result;
 // No car will fit at this pedestrian-only point. Search adjacent walkable
 // cells first, so a narrow alley leads to its own mouth rather than through
 // a wall. Move the pair only far enough to be together and ready to board.
 const origin=p;
 function canStand(x,z){
   if(room(x,z)<.15||isBuilding(x,z))return false;
   for(const b of others){
     if(abs(b.x-x)>3.1||abs(b.z-z)>3.1)continue;
     const f=sin(b.a),g=-cos(b.a),d=max(-1.22,min(1.22,(x-b.x)*f+(z-b.z)*g));
     if(hypot(x-b.x-d*f,z-b.z-d*g)<1.38)return false
   }
   return true
 }
 function tryPair(x,z){
   if(!canStand(x,z))return false;
   p={x,z};
   for(let j=0;j<24;j++)consider(j*PI/12,1.72,-.12);
   if(result)result.stand=p;
   return !!result;
 }
 const queue=[[0,0]],seen=new Set([0]);
 for(let i=0;i<queue.length;i++){
   const [u,v]=queue[i];
   for(const [j,k] of [[u+1,v],[u-1,v],[u,v-1],[u,v+1]]){
     const code=j*256+k;
     if(seen.has(code)||j*j+k*k>64*64)continue;
     seen.add(code);
     const x=origin.x+j*.5,z=origin.z+k*.5;
     if(room(x,z)<.01||isBuilding(x,z))continue;
     if(tryPair(x,z))return result;
     queue.push([j,k]);
   }
 }
 // An isolated sliver of the building raster may have no accessible exit.
 for(let r=.5;r<=32;r+=.5){
   for(let j=0;j<Math.ceil(8*r);j++){
     if(tryPair(origin.x+r*sin(j*PI*.25/r),origin.z+r*cos(j*PI*.25/r)))return result;
   }
 }
 return null;
}
