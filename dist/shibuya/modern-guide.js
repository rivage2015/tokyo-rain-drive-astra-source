import {modernCues} from '../shibuya-modern-cues.js?v=77';
// One cohesive story for the fixed Shibuya approach. The original welcome
// and Hachiko camera are preserved; expressway cues retain their original
// distance-based scheduler. Each short clip leaves a little rain-only space.
export function modernShibuyaGuide(){
 let next=0,ready=9.5,seen=false;
 return (s,busy,announce)=>{
   const nav=s.nav;
   if(!s.taxi||!s.autoDrive||!nav?.toExpress||!nav.fixedApproach)return;
   const approach=1980.38-nav.d;
   if(!seen&&approach<=1901){
     if(s.tourPack||!busy||approach<=1880){
       seen=true;
       if(Math.hypot(s.car.x-193,s.car.z-60)<61)s.hachiAt=s.clock;
     }
   }
   if(busy||s.clock<ready||next>=modernCues.length||nav.remaining<54)return;
   // Reserve the final transition line for the ramp. If a player races
   // through the surface leg, do not carry a long backlog onto C1.
   const last=modernCues.length-1;
   if(nav.remaining<=220&&next<last)next=last;
   if(next===last&&nav.remaining>220)return;
   const cue=modernCues[next++];
   ready=s.clock+cue.seconds+1.65;
   announce(cue.line,cue.seconds);
 };
}
