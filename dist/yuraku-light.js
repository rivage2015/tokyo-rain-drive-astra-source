import {trainFront} from './yuraku-cars.js'
import {coverDepth} from './showa-deck.js'
// Signed coordinates of the Harumi-dori deck. The Forum-bound car travels
// from v=-5.25 to -14.75. No timers: stopping or reversing can't retrigger a flash.
function ease(t){
 t=Math.min(1,Math.max(0,t));
 return t*t*(3-2*t)
}
export function roof(x,z){
 x-=5774;z+=1500;
 return Math.abs(.606*x-.795*z)<16.4&&Math.abs(.795*x+.606*z+10)<4.75
}
export function passage(s,city=true){
 s.trainFront=trainFront(s,city)
 s.railShade=s.railCover=0;
 const c=s.car;
 if(city&&c&&!s.highway&&!s.sight&&c.y<12&&Math.abs(c.x-6986)<95&&Math.abs(c.z+3315)<190){
   s.railCover=ease(coverDepth(c.x,c.z)/3);s.railShade=s.railCover*(s.reduce?.25:.45);return
 }
 if(!city||!c||s.highway||s.sight||Math.abs(c.x-5774)>40||Math.abs(c.z+1500)>40||Math.abs(c.y-3.08)>3)return;
 const x=c.x-5774,z=c.z+1500;
 const width=ease((16.4-Math.abs(.606*x-.795*z))/3);
 const v=-.795*x-.606*z;
 s.railCover=width*ease((v-4)/2.6)*ease((16-v)/2.6);
 // Slight lag for the trailing camera. Keep the road ahead visible at low speeds.
 const d=v-(s.view<2?2.6:0);
 s.railShade=width*ease((d-1.5)/5.3)*ease((14.7-d)/6.5)*
   (.36+.64*ease(Math.abs(c.speed)/7))*(s.reduce?.55:1)
}
