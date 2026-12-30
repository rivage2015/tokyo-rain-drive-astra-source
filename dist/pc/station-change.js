import * as T from './three.js';
import {makeCab} from './cab.js';
import {transferGuest} from './chauffeur.js';

const ease=t=>(t=Math.max(0,Math.min(t,1)),t*t*(3-2*t));

// The visit camera follows the passenger out of the taxi's left rear door.
export function transferScene(){
  const root=new T.Group(), taxi=makeCab(false), person=transferGuest();
  root.add(taxi,person);
  root.userData.stage=({visit:{cab,exit},changeTime:t})=>{
    root.position.set(cab.x,cab.y,cab.z);
    root.rotation.y=-cab.a;
    taxi.userData.drive(0,0,true,0);
    taxi.userData.passengerDoor(ease((t-.93)/.78)*(1-ease((t-3.04)/.72)));
    const turn=ease((t-1.21)/.61), out=ease((t-1.59)/.88);
    const rise=ease((t-2.08)/.55), walk=ease((t-2.54)/1.72);
    person.visible=exit&&t<4.26;
    person.position.set(-.45-.92*out-1.78*walk,-.385*(1-rise)+.026*Math.sin(walk*4*Math.PI)**2,.81-.09*turn+.06*out-.73*walk);
    person.rotation.y=1.57*turn-.41*walk;
    person.userData.seated(1-rise);
    if(rise===1)person.userData.step(.39*Math.sin(walk*4*Math.PI));
    root.updateMatrixWorld();
  };
  return root;
}
