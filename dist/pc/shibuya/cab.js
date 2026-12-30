import {fitStrips} from './signal-lamps.js';
import {glow} from './cars.js';
import {makeTaxi} from './taxi.js';
import {makeChauffeur,transferGuest} from './chauffeur.js';
export function makeCab(occupied=true){
 const taxi=makeTaxi(),driver=makeChauffeur(),roll=taxi.userData.drive;
 // Lower bumper markers at the front, outer stop-cluster cells at the rear.
 fitStrips(taxi,'cab',glow,[.654,.495,-2.351,.202,.073],[.788,.68,2.365,.126,.139]);
 taxi.add(driver);
 if(occupied){
  const guest=transferGuest(false);
  guest.name='左後席｜乗客';
  guest.userData.seated(1);guest.position.set(-.45,-.385,.81);
  taxi.add(guest)
 }
 taxi.userData.drive=(v,steer,brake,dt)=>{
  roll(v,steer,brake,dt);
  driver.userData.drive(v,steer,brake,dt)
 };
 return taxi;
}
