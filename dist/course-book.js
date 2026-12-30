import {rides} from './course-data.js';

// Route geometry is recorded once. Each departure gets fresh mutable
// progress and announcement flags, even on a second run in the same tab.
const book=new Map(rides.map(ride=>[ride.title,ride]));
export function fixedRide(def){
 const ride=book.get(def.title);
 if(!ride||ride.steps.length!==def.ids.length)throw Error('Course data out of date: '+def.title);
 return {origin:ride.origin,first:0,distance:ride.distance,
  steps:ride.steps.map(step=>({...step})),
  path:ride.points.map(([x,y,z])=>({x,y,z}))};
}
