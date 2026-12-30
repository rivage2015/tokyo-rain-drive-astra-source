// Render the north exit as a gradual widening. The graph's short diagonal
// connector leads from the two-way axis to the centre of the outbound
// carriageway: it isn't the direction of the kerb or the zebra stripes.
// Only change copies made for paving. Keep junction IDs for traffic.
import {northWorld} from './north-lines.js'
export function northExit(e){
 // Width belongs to the east leg, not the end cap at the junction.
 // Depart on the alignment of the outbound curve, then meet the straight.
 if(e.id===1205&&e.i===1298&&e.j===1299){
   const [x,z]=northWorld(3.67,.88),[X,Z]=northWorld(23,11.82)
   return {...e,x,z,X,Z,apron:0,exit:0}
 }
 if(e.id===1206&&e.i===1299&&e.j===1300){
   const [x,z]=northWorld(23,11.82)
   return {...e,x,z,apron:0,exit:0}
 }
 // The slip lane fans out between the two carriageways.
 if(e.id===8480&&e.i===6028&&e.j===7743)return {...e,width:6.4}
 if(e.name!=='丸の内室町線'||!e.oneway)return e
 if(e.id===8477&&e.i===1301&&e.j===7742){
   const [X,Z]=northWorld(71.61,4.68)
   return {...e,x:6066,z:-2571.8,X,Z,y:3.75,apron:0,exit:0}
 }
 if(e.id===8478&&e.i===7742&&e.j===7743){
   const [x,z]=northWorld(71.61,4.68),[X,Z]=northWorld(85.78,4.81)
   return {...e,x,z,X,Z,apron:0,exit:0}
 }
 return e
}
