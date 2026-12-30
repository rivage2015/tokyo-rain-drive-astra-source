import * as T from './three.js';
import {makeCab} from './cab.js';
import {makeElise} from './fokus/liora-original.js?v=63b';
import {makeDriver} from './driver.js';
import {makeChauffeur,transferGuest} from './chauffeur.js';
import {stationPoint} from './marunouchi-station.js';
import {ground} from './altitude.js';
const ease=t=>(t=Math.max(0,Math.min(t,1)),t*t*(3-2*t));
export const boarding=5.4,departure=7.35;

export function crew(){
 const group=new T.Group(),akari=makeChauffeur(),passenger=makeDriver(0,true);
 akari.position.set(-.344,-.116,.164);akari.scale.set(.83,.78,.82);
 passenger.position.set(-.059,-.137,.155);passenger.scale.set(.91,.902,.89);
 group.add(akari,passenger);return group;
}

// The hotel doors are centred at station u=48, d=-10.28. Stop half a metre
// short, in the parked car's frame, even if the stop or heading shifts.
const [hotelX,,hotelZ]=stationPoint(48,0,-10.78);
export function hotelWalk(c,t){
 const C=Math.cos(c.a),S=Math.sin(c.a),dx=hotelX-c.x,dz=hotelZ-c.z;
 const endX=C*dx+S*dz,endZ=C*dz-S*dx;
 const sideX=2.15,sideZ=.52,length=Math.hypot(endX-sideX,endZ-sideZ);
 const speed=1.6,ramp=Math.min(.64,length/speed),duration=length/speed+ramp;
 const elapsed=Math.max(0,Math.min(duration,t-3)),arrived=t>=3+duration;
 // Integrate a constant-speed walk with matching acceleration and braking.
 const distance=elapsed<ramp ? speed*elapsed**2/(2*ramp) :
  elapsed>duration-ramp ? length-speed*(duration-elapsed)**2/(2*ramp) : speed*(elapsed-ramp/2);
 const walk=arrived?1:length?distance/length:0;
 // Pivot in the seat first. Move behind the open door, stand and clear
 // its full swing before turning towards the entrance.
 const out=ease((t-.52)/1.28),clear=ease((t-1.6)/.95),rise=ease((t-1.04)/.86);
 const x=.326+.908*out+(sideX-1.234)*clear+(endX-sideX)*walk;
 const z=.102-.094*ease((t-.25)/.37)+.33*ease((t-.82)/.95)+(sideZ-.338)*clear+(endZ-sideZ)*walk;
 const heading=Math.atan2(sideX-endX,sideZ-endZ);
 const faceDoor=Math.atan2(-.966*C-.258*S,.966*S-.258*C);
 const yaw=-Math.PI/2*ease((t-.25)/.64)+(Math.PI/2+heading)*ease((t-2.38)/.62)
  +(faceDoor-heading)*ease(1-(length-distance)/.52);
 // At this crossing the first raised granite tile starts at station d=-27.
 const wx=c.x+C*x-S*z,wz=c.z+S*x+C*z,d=(wx-6109)*.966+(wz+2415)*.258;
 const floor=ground(wx,wz)-c.y-.022+.045*ease((d+27.55)/.55);
 const cycles=Math.round(length/1.44);
 const step=arrived?0:.25*Math.sin(2*Math.PI*ease((t-1.90)/.65))+.4*Math.sin(2*Math.PI*cycles*walk);
 // The lower shoe of the two swinging legs stays on the road/paving.
 // Offset the hips by the projected sole of transferGuest(false).
 const co=Math.cos(step),si=Math.abs(Math.sin(step));
 const sole=1.08*(.8-.748*co-.049*si-Math.hypot(.056*co,.135*si));
 const y=-.45*(1-rise)+(floor+.002-sole)*rise;
 return {x,y,z,yaw,arrived,rise,step};
}

// Fold the existing single-piece limbs as the guest ducks under the roof.
// At sit=0 the actor is back in its original standing pose.
function crouchGuest(actor,sit,t){
 const [body,leftLeg,leftArm,rightLeg,rightArm]=actor.children;
 const bend=.28*sit;
 body.scale.y=1-bend;body.position.y=.8*bend;
 leftArm.position.y=rightArm.position.y=1.18-.38*bend;
 leftArm.scale.y=rightArm.scale.y=1-.48*sit;
 if(sit){
  leftLeg.scale.y=rightLeg.scale.y=1-.67*sit;
  leftLeg.rotation.x=rightLeg.rotation.x=1.41*sit;
  leftArm.rotation.x=rightArm.rotation.x=(.66-.95*ease((t-.48)/.39))*sit;
 }
}

// Position the camera relative to the parked Elise so the station is behind it.
export function stationShot(cam,s){
 const c=s.car,t=s.changeTime,k=s.reduce?0:ease((t-1)/4.6),portrait=cam.aspect<.9;
 const pivot=new T.Vector3(c.x,c.y,c.z),yaw=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),-c.a);
 const at=(x,y,z)=>new T.Vector3(x,y,z).applyQuaternion(yaw).add(pivot);
 const range=portrait?Math.min(2.8,1.04/cam.aspect):1;
 if(s.hotelExit){
  // Look diagonally across the door as the passenger gets out. Ease
  // onto the hotel axis while the full canopy sign is still in frame.
  if(s.reduce){
   cam.position.copy(at(1.25,1.84,8.9));
   cam.lookAt(at(2.05,1.12,-5));cam.fov=portrait?74:52;
  }else{
   const guest=hotelWalk(c,t),mix=(a,b,f)=>a+(b-a)*f;
   const turn=ease((t-1.75)/4.25),track=ease((-guest.z-3)/8),close=ease((-guest.z-8)/14);
   // The sign sits about nine metres in front of the entrance. Pass
   // below it at eye level and settle at the same time as the walker.
   const x=mix(mix(4.1,3.4,turn),guest.x+1.55,track);
   const z=mix(6.05,guest.z+8-(portrait?2:2.55)*close,track);
   const aim=mix(mix(.24,3.13,turn),guest.x+.28,track);
   cam.position.copy(at(x,1.65+.15*turn-.17*close,z));
   cam.lookAt(at(aim,.7+.99*turn-.29*close,mix(-.2,guest.z,turn)));
   const fit=portrait?Math.min(85,360/Math.PI*Math.atan(.356/cam.aspect)):0;
   cam.fov=portrait?Math.max(fit,71+5*turn-25*close):51+turn-3*close;
  }
  cam.updateProjectionMatrix();return
 }
 if(t>=boarding){
  cam.position.copy(at((portrait?7.2:4.15),1.35,portrait?4.2:2.9));
  cam.lookAt(at(0,portrait?1.65:1.12,portrait?.07:-.5));cam.fov=portrait?66:55;cam.updateProjectionMatrix();return;
 }
 cam.position.copy(at((-6.8+1.3*k)*range,2.1+.54*range,2.24-(5.85-.65*k)*range));
 cam.lookAt(at(0,.95,2.35-1.67*k));cam.fov=portrait?61:51;cam.updateProjectionMatrix();
}
export function transferScene(){
 const root=new T.Group(),taxi=makeCab(false),car=makeElise(),pair=crew();
 const walkers=[transferGuest(true),transferGuest(false)];
 car.add(pair);root.add(taxi,car,...walkers);taxi.position.z=5.75;
 const driver=taxi.children.find(o=>o.name==='雨景交通｜乗務員');
 const guest=transferGuest(false);guest.userData.seated(1);guest.position.set(-.45,-.385,.81);taxi.add(guest);
 root.userData.stage=s=>{
  const t=s.changeTime,c=s.car;
  root.position.set(c.x,c.y+.022,c.z);root.rotation.y=-c.a;
  car.visible=!s.visit;
  taxi.userData.passengerDoor(0);
  walkers[1].userData.seated(0);
  if(!s.hotelExit&&walkers[1].children[0].scale.y!==1)crouchGuest(walkers[1],0,t);
  if(s.visit){
   const {cab,exit}=s.visit;
   root.position.set(cab.x,cab.y,cab.z);root.rotation.y=-cab.a;
   taxi.visible=true;taxi.position.z=0;guest.visible=false;if(driver)driver.visible=true;
   taxi.userData.drive(0,0,true,0);
   taxi.userData.door(0);
   taxi.userData.passengerDoor(ease((t-.93)/.78)*(1-ease((t-3.04)/.72)));
   walkers[0].visible=false;
   const person=walkers[1],turn=ease((t-1.21)/.61),out=ease((t-1.59)/.88);
   const rise=ease((t-2.08)/.55),walk=ease((t-2.54)/1.72);
   person.visible=exit&&t<4.26;
   person.position.set(-.45-.92*out-1.78*walk,-.385*(1-rise)+.026*Math.sin(walk*4*Math.PI)**2,.81-.09*turn+.06*out-.73*walk);
   person.rotation.y=1.57*turn-.41*walk;
   if(rise<1)person.userData.seated(1-rise);
   else person.userData.step(.39*Math.sin(walk*4*Math.PI));
   root.updateMatrixWorld();return
  }
  taxi.position.z=5.75;
  taxi.visible=!s.hotelExit;
  if(s.hotelExit){
   car.userData.drive(0,0,true,0);
   car.userData.door(ease(t/.74)*(1-ease((t-2.36)/.68)));
   pair.children[0].visible=true;pair.children[1].visible=t<.23;
   walkers[0].visible=false;
   const passenger=walkers[1],pose=hotelWalk(c,t);
   passenger.visible=t>=.23;
   passenger.position.set(pose.x,pose.y,pose.z);passenger.rotation.y=pose.yaw;
   crouchGuest(passenger,1-pose.rise,t);
   if(pose.rise===1)passenger.userData.step(pose.step);
   root.updateMatrixWorld();return
  }
  taxi.userData.drive(0,0,true,0);car.userData.drive(0,0,false,0);
  taxi.userData.door?.(ease((t-.25)/.6)*(1-ease((t-1.75)/.55)));
  car.userData.door(ease((t-3.7)/.76)*(1-ease((t-5.05)/.56)));
  taxi.userData.passengerDoor(ease((t-.4)/.62)*(1-ease((t-1.96)/.63)));
  if(driver)driver.visible=t<1;guest.visible=t<1.22;
  walkers.forEach((actor,i)=>{
   const sign=i?1:-1,start=1+i*.22,end=5.05+i*.22;
   actor.visible=t>=start&&t<end;pair.children[i].visible=t>=end;
   const walk=(t-start)/(end-start),enter=ease(walk*7),sit=ease((walk-.86)*7.15);
   // The guest leaves the left rear seat and crosses the gap behind the Elise.
   const cross=ease((walk-.44)/.27);
   const side=i?-.45-1.04*enter+2.98*cross-.79*sit: .42+1.03*enter-2.90*ease((walk-.24)/.31)+.81*sit;
   const z=i?6.56-3.50*ease((walk-.06)/.40)-2.80*ease((walk-.68)/.32):
             5.75-1.84*ease((walk-.04)/.22)-3.79*ease((walk-.55)/.45);
   actor.position.set(side,-.38*(1-enter+sit),z);
   const crossing=i?cross:ease((walk-.24)/.31);
   actor.rotation.y=sign*((1-enter)*1.47-1.53*Math.sin(crossing*Math.PI)+sit*1.55);
   actor.userData.step(.39*Math.sin(walk*Math.PI*9)*enter*(1-sit));
  });
  root.updateMatrixWorld();
 };
 return root;
}
