// The Elise uses the same six EC60 gears in automatic and manual modes.
import {kph as ratios,revLimit,idleSpeed} from './elise-sound.js';
const cabRatios=Array.from({length:10},(_,i)=>11.25*1.13**i);
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
export function sportAT(){
  return {automatic:true,gear:1,rpm:idleSpeed,upRPM:0,wait:0,shift:0,elapsed:1,serial:0,throttle:0};
}
export function selectGear(at,speed,grade,dt,taxi=false,approaching=false,demand=1){
  if(!taxi)return chooseSport(at,speed*3.6,grade,dt,approaching,demand);
  const table=cabRatios;
  const kph=speed*3.6;
  const rollingEntry=at.previousKph===undefined&&kph>0;
  const slowing=kph<at.previousKph;
  at.previousKph=kph;
  at.elapsed+=dt;
  at.wait=Math.max(0,at.wait-dt);
  // A running taxi can be handed over to the Elise without resetting the AT.
  let i=clamp(at.gear-1,0,table.length-1);
  const revs=j=>1000*kph/table[j];
  const rpm=revs(i),up=()=>6940;
  const down=()=>6000+clamp(grade*850,0,45);
  if(kph===0){
    i=0;at.wait=0;at.shift=0;
  }else if(i===0&&(rollingEntry||slowing||approaching||(taxi&&kph>=24))){
    // Entering from a street already in motion is not a fresh launch.
    i=1;
    while(i<table.length-1&&revs(i)>=up(i))i++;
  }else if(i>1&&rpm<down(i)&&(!at.wait||rpm<5740)){
    while(i>1&&revs(i)<down(i))i--;
  }else if(!at.wait||rpm>=6980){
    while(i<table.length-1&&revs(i)>=up(i))i++;
  }
  if(i+1!==at.gear){
    at.shift=kph===0?0:Math.sign(i+1-at.gear);at.gear=i+1;
    at.corner=false;
    at.upRPM=at.shift>0?Math.min(rpm,6940):0;
    at.wait=kph===0?0:.42;at.elapsed=kph===0?1:0;at.serial++;
  }
  at.rpm=clamp(1000*kph/table[i],idleSpeed,7000);
}
// Relative full-load torque for the game's 9000 rpm engine, not dyno data.
// Peak torque at 5000 rpm, peak power (torque * rpm) at 8500 rpm.
const curve=[[760,.58],[2000,.75],[3500,.91],[5000,1],[6000,.975],[7000,.93],[7600,.89],[8500,.85],[8880,.78],[9000,.72]];
export function torque(rpm){
  for(let i=1;i<curve.length;i++){
    const [r,t]=curve[i], [prev,low]=curve[i-1];
    if(rpm<=r)return low+(t-low)*clamp((rpm-prev)/(r-prev),0,1);
  }
  return curve.at(-1)[1];
}
const wheel=(i,rpm)=>114*torque(rpm)/ratios[i];
const resistance=v=>.22+.00094*v*v;
function chooseSport(at,kph,grade,dt,brake,demand){
  const old=clamp(at.gear-1,0,5),rolling=at.previousKph===undefined&&kph>0;
  at.gear=old+1;
  at.previousKph=kph;
  at.elapsed+=dt;at.wait=Math.max(0,at.wait-dt);
  at.slope=(at.slope??grade)+(grade-(at.slope??grade))*(1-Math.exp(-dt*4));
  const climb=clamp((at.slope-.008)/.026,0,1);
  const rpm=i=>kph*1000/ratios[i];
  const launch=!old&&!rolling&&!brake;
  const first=launch?0:1;
  const load=clamp(demand,0,1);
  at.throttle=load;
  // Filter short lifts, e.g. a small correction on a wet straight.
  at.load=(at.load??load)+(load-(at.load??load))*(1-Math.exp(-dt*(load>at.load?14:3)));
  const attack=clamp((at.load-.18)/.48,0,1);
  at.lift=load<.32&&!brake?(at.lift||0)+dt:0;
  const target=brake?6000:3200+attack*(1800+3500*(1-climb));
  let best=-Infinity,pick=first;
  for(let i=first;i<ratios.length;i++){
    const r=rpm(i);
    // Do not kick down if the lower gear will run out almost immediately.
    if(i<old&&rpm(old)<revLimit-120){
      const predicted=r+1.22*4.85*3600/ratios[i];
      if(r>8500||predicted>revLimit-120)continue;
    }
    if(r>revLimit-120&&i<5)continue;
    const power=torque(r)*r/(8500*.85);
    // At a given speed power and wheel force rank the gears identically.
    // On climbs favour torque reserve, unless the gear cannot pull the grade.
    const reserve=wheel(i,r)-resistance(kph/3.6)-9.81*at.slope;
    const drive=power*(1-climb)+climb*(torque(r)-.34*Math.abs(r-5000)/5000);
    const score=(brake?0:attack)*drive-
      (brake?1:1-attack)*Math.abs(r-target)/5000-
      Math.max(0,-reserve)*.55+(i===old?.038:0);
    if(score>best){best=score;pick=i}
  }
  if(!kph){pick=0;at.wait=0;at.load=load;at.lift=0;}
  else if(old>=first&&rpm(old)<revLimit-120){
    // Hold through a short lift before a corner. Permit a forced shift
    // at redline, and release the hold early if the current gear bogs.
    const reverse=(pick-old)*at.shift<0&&at.elapsed<1.22&&rpm(old)>2000;
    const coast=pick>old&&(brake||load<.32&&at.lift<1.35);
    if(at.wait>0||reverse||coast)pick=old;
    else if(!rolling)pick=clamp(pick,old-1,old+1);
  }
  if(pick!==old){
    at.shift=kph===0?0:Math.sign(pick-old);at.gear=pick+1;
    at.corner=brake&&at.shift<0;at.upRPM=at.shift>0?Math.min(revLimit,rpm(old)):0;
    at.wait=kph===0?0:.46;at.elapsed=kph===0?1:0;at.serial++;
  }
  at.rpm=clamp(rpm(pick),idleSpeed,revLimit);
}
// The physical step owns the gearbox. HUD and audio only read its shift clock.
export function roadForce(s,dt,grade,demand,brake){
  const c=s.car;
  if(!s.sportBox||s.sportBox.car!==c||s.sportBox.time>s.clock||s.clock-s.sportBox.time>.25)
    s.sportBox={car:c,at:sportAT()};
  const box=s.sportBox;box.time=s.clock;
  const v=Math.max(0,c.speed);
  selectGear(box.at,v,grade,dt,false,brake,demand);
  return driveForce(box.at,v,grade);
}
export function cityPilotAT(){
  return s=>s.autoDrive&&!s.taxi&&!s.highway&&s.car?.kind===4&&s.car.speed>=0?s.sportBox?.at:null;
}
// Net acceleration on level ground at full throttle plus the torque gain
// of a shorter gear on grades. Coasting, braking and gravity remain separate.
export function driveForce(at,v,grade,taxi=false){
  if(!taxi){
    const dip=at.elapsed<.15?(at.shift>0?.23:.08)*Math.sin(Math.PI*at.elapsed/.15):0;
    return Math.min(7.2,wheel(at.gear-1,at.rpm))*(1-dip)-resistance(v);
  }
  const table=cabRatios,ratio=table[at.gear-1];
  const powerBand=clamp((at.rpm-2700)/3150,0,1);
  const leverage=table[table.length-1]/ratio;
  const pull=6.11-v*(.089+.00026*v);
  const wheelGain=.44*(leverage-1)*powerBand;
  const climbing=clamp(grade*9.81,0,.65)*powerBand*Math.min(.95,.82*leverage);
  const transfer=at.shift>0?.23:0.08;
  const dip=at.elapsed<.15?transfer*Math.sin(Math.PI*at.elapsed/.15):0;
  return (pull+wheelGain+climbing)*(1-dip);
}
