// Queue decisions for ambient city traffic. All distances use the vehicle
// centre on its own spline. Model dimensions follow cars.js (Tide to Parcel).
import {near} from './traffic-flow.js?v=122'
const half=[2.296,2.016,2.29,2.3]
const {min,max,sqrt}=Math

export function exitDistance(a,bar){
 // The far-side stop bar is a conservative bound for the junction.
 // a.room already accounts for the bumper of the vehicle ahead.
 const far=bar.d-a.d+2*bar.gate.setback
 let tail=far+(half[a.kind]??2.45)+1
 for(const z of a.route.zones||[]){
   if(z.start-a.d>tail+3.15)break
   if(z.end-a.d>=far-4)tail=max(tail,z.end-a.d+3.15)
 }
 return tail
}

// Estimate time to the line with a conservative acceleration below roll's
// 1.95 m/s² limit. Include throttle ramp, speed cap and the release delay.
export function entryTime(a,gap,bar,time){
 const cap=max(.1,min(a.pace,a.curveLimit??Infinity))
 const v=min(cap,max(0,a.speed)),acc=1.65
 const d=max(0,gap+.94),ramp=(cap-v)/acc
 const run=min(ramp,2*d/(v+sqrt(v*v+2*acc*d)))
 const cruise=max(0,d-run*(v+acc*run/2))/cap
 const delay=bar.waiting?max(0,(bar.release??time+.36+(bar.gate.id%5)*.055)-time):0
 return run+cruise+delay+(a.holdZone?max(0,.55-(time-(a.freeSince??time))):0)+.2+1.15
}

export function reviewQueue(bar,a,phase,duration){
 const green=phase<duration
 if(bar.wasGreen&&!green&&a.speed<.5)bar.missed=(bar.missed||0)+1
 if(green&&bar.wasGreen===false&&bar.missed>=2){
   // Rebuild the reservations and release timer from current observations.
   // Never grant entry on a timeout or skip a signal check.
   bar.release=null
   a.freeSince=null
   a.preview=null
   bar.wasGreen=true
   return true
 }
 bar.wasGreen=green
 return false
}

// On divided junctions several unrelated arms share a clock. Only
// exclude a conflict when both planned paths are known and disjoint.
export function sharesPath(a,b,bar){
 if(!a.route?.pose||!b.route?.pose||a.pass||b.pass)return true
 const end=bar.d+2*bar.gate.setback+6
 if(end>a.route.finish||b.crossUntil>b.route.finish)return true
 const other=[]
 for(let j=b.d;j<=b.crossUntil+3;j+=1.5)other.push(b.route.pose(j))
 for(let i=a.d;i<=end;i+=1.5){
   const p=a.route.pose(i)
   for(const q of other)if(near(p,q,.8))return true
 }
 return false
}
