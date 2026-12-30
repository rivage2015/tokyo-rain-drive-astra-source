const ratios=[7.64,14.1,20.6,27.9,33.1,38.6],idle=760,red=9000;
export function createTowerGear(getState,notice){
 const active=()=>{const s=getState();return !!(s.fokus&&s.changeTime==null&&!s.hotelExit&&!s.visit)};
 function reset(){const s=getState();s.fokusTransmission=null;s.towerGearCap=null;s.sportBox=null;if(s.highway)s.highway.autoTime=0}
 function toggle(){
  const s=getState();
  if(!active())return;
  if(s.fokusTransmission){reset();return}
  const v=Math.abs(s.car.speed)*3.6;let gear=1;
  while(gear<6&&v*1000/ratios[gear-1]>5600)gear++;
  s.fokusTransmission={gear,rpm:Math.max(idle,v*1000/ratios[gear-1]),serial:0,shift:0,elapsed:1,throttle:0,limiter:false};
  tick(0);
 }
 function shift(direction){
  const s=getState();
  const b=s.fokusTransmission;if(!active()||!b)return;
  const next=b.gear+direction,v=Math.abs(s.car.speed)*3.6;
  if(next<1||next>6)return;
  if(v*1000/ratios[next-1]>red){notice('RPM too high');return}
  b.gear=next;b.serial++;b.shift=direction;b.elapsed=0;tick(0);
 }
 function tick(dt){
  const s=getState();
  const b=s.fokusTransmission;
  if(!active()||!b){s.towerGearCap=null;return}
  b.elapsed+=dt;b.rpm=Math.min(red,Math.max(idle,Math.abs(s.car.speed)*3600/(b.gear<0?8.12:ratios[b.gear-1])));
  b.throttle=s.brake?0:s.gas?.62:.08;
  b.limiter=b.rpm>=red-.1;s.towerGearCap=(b.gear<0?8.12:ratios[b.gear-1])*red/3600;
 }
 return {active,toggle,shift,tick,reset}
}
