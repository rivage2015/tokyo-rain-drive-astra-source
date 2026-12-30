import {map} from './nihonbashi-frame.js'
// Shared by the night panorama and Nihonbashi tours. Distances relative
// to the stops, so a red light never runs the camera past the landmark.
const ease=x=>x<=0?0:x>=1?1:x*x*(3-2*x)
export function kirinView(d,w){
 const u=ease((d+34)/32)
 const shot={from:map(-8.5,-1.17,8.52),to:map(-8.4,1.4,8.34),
   target:map(-13.6,1.2,8.47),landscapeTarget:map(-13.84,0,8.72),landscapeFov:32,portraitFov:39}
 return {yaw:-.48*w,pitch:0,zoom:0,focus:{shot,weight:w,u}}
}
export function towerView(d){
 const lift=ease((d+49)/35)*ease((14-d)/23)
 return {target:[6786-12*lift,18+32*lift,-3037+4*lift],lift}
}

// Both routes round the same corner. The through route's Rainy Night Café marker is
// about 5.6 m past the night tour stop. Start the look before steering;
// keep the lens in the roadway, inside the two trees on the opposite curb.
export function cafeView(car,d,heading,w,through=false){
 if(!car||!Number.isFinite(car.x))return null
 const offset=through?d+5.6:d
 const turn=ease((offset+15)/16)
 const bearing=2.13-.55*turn
 const delta=bearing-heading
 const yaw=Math.atan2(Math.sin(delta),Math.cos(delta))*w
 const reach=8.8-4.25*ease((offset+16)/12)-(through ? .68*ease((d+1)/9) : 0)
 const back=through?3.7+1.28*ease((d+1)/10):1.18
 const eye=[car.x-Math.sin(bearing)*reach,car.y+3.1,car.z+Math.cos(bearing)*reach-back*turn]
 const pan=through ? .40*(1-ease((d+2)/13)) : .25
 const target=[car.x+(7016.62-car.x)*pan,car.y+1.48,car.z+(-3305.7-car.z)*pan]
 const shot={from:eye,to:eye,target,landscapeFov:61,portraitFov:81}
 return {yaw,pitch:0,zoom:0,focus:{shot,weight:w,u:0}}
}
