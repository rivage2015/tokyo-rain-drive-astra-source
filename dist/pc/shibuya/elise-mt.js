// EC60 manual with an automatic clutch. Physics and sound use the same
// km/h per 1,000 rpm and the same shift clock, even with audio disabled.
import {kph, idleSpeed, revLimit} from './elise-sound.js';
const {abs,min,max}=Math;
const ratio=gear=>gear<0?8.12:kph[gear-1];
const revs=(gear,v)=>abs(v)*3600/ratio(gear);

// On the tower tour the guide can operate the pedals and steering
// independently of the gearbox. Exclude transfers and other routes.
export function towerPilot(s){
  return !!(s.towerRun && s.autoDrive && !s.taxi && s.car?.kind===4 &&
    s.changeTime==null && !s.hotelExit && !s.highway && !s.autoReady && !s.anim);
}
export function manualActive(s){
  return !!(s.manual && s.car?.kind===4 && !s.taxi && (!s.autoDrive || towerPilot(s)) && !s.autoReady && !s.anim);
}
export function resetMT(s){
  if(!manualActive(s))return s.mt=null;
  const v=s.car.speed;
  // Match the road speed once when taking back control. While under the
  // driver's control even a full stop leaves the chosen forward gear in.
  let gear=v<-.07?-1:1;
  while(gear>0&&gear<kph.length&&revs(gear,v)>5600)gear++;
  if(towerPilot(s)){
    // Inherit the pilot's actual gear, including the instant before an upshift.
    const held=s.sportBox?.car===s.car?s.sportBox.at.gear:0;
    if(held>0&&held<=kph.length&&revs(held,v)<=revLimit)gear=held;
    s.sportBox=null;
  }
  return s.mt={gear,rpm:min(revLimit,max(idleSpeed,revs(gear,v))),shift:0,
    elapsed:1,serial:0,throttle:0,limiter:false};
}
export function shiftGear(s,direction){
  if(!manualActive(s))return '手動運転でMTを選んでください';
  const box=s.mt||resetMT(s),v=s.car.speed;
  if(v<-.07||box.gear<0)return '後退中は変速できません';
  if(direction!==1&&direction!==-1)return '1段ずつ変速してください';
  const gear=box.gear+direction;
  if(gear<1)return 'すでに1速です';
  if(gear>kph.length)return 'すでに6速です';
  if(revs(gear,v)>revLimit+1e-6)return '回転数が高すぎます。減速してからシフトダウン';
  box.gear=gear;box.shift=direction;box.elapsed=0;box.serial++;
  box.rpm=max(idleSpeed,revs(gear,v));box.limiter=false;
  return '';
}
export function beginMT(s,dt,pedal){
  if(!manualActive(s)){
    if(s.mt)s.mt=null;
    return null;
  }
  const mt=s.mt||resetMT(s);
  mt.elapsed+=dt;
  mt.throttle=mt.gear<0?max(0,-pedal)*.58:max(0,pedal);
  return mt;
}
export function mtForce(mt,v){
  // Fuel cut, then restore torque just below redline. The clutch briefly
  // unloads the wheels during a shift. Short gears pull harder uphill.
  if(mt.rpm>=revLimit)mt.limiter=true;
  if(mt.rpm<revLimit-94)mt.limiter=false;
  if(mt.limiter){mt.throttle=0;return -1.6}
  const clutch=min(1,mt.elapsed/.16);
  const leverage=7.64/ratio(mt.gear);
  const load=min(1,max(0,(mt.rpm-1150)/2700));
  const pull=(1.9+4.7*leverage)*(.66+.34*load);
  return pull*(.13+.87*clutch)-v*(.022+.00047*v);
}
export function finishMT(mt,next){
  // Retain the existing brake-to-reverse controls on surface streets.
  if((next<-.07&&mt.gear>0)||(next>=-.07&&mt.gear<0)){
    mt.gear=next<-.07?-1:1;mt.shift=0;mt.elapsed=1;mt.limiter=false;
  }
  const ceiling=ratio(mt.gear)*revLimit/3600;
  next=min(ceiling,max(-ceiling,next));
  mt.rpm=min(revLimit,max(idleSpeed,revs(mt.gear,next)));
  return next;
}
