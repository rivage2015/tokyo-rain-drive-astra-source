import {corner,mx,mz} from './matsui.js'
// The meter rounds to whole km/h. Apply the same stop threshold to every
// input, including reverse. Automatic tour arrivals have their own staging.
export function canExit(s){
  return !!s.car&&!s.highway&&!s.autoDrive&&!s.anim&&s.changeTime==null&&
    Math.round(Math.abs(s.car.speed)*3.6)===0;
}

// Work in the map's world coordinates; keep the live car where it stopped.
export function streetWalk(s,{ground,inside}){
  const c=s.car,C=Math.cos(c.a),S=Math.sin(c.a);
  const base=ground(c.x,c.z),y=c.y??base;
  const level=s.road?.bridge||s.road?.tunnel;
  // Link only the two station forecourts, with a narrow throat below the tracks.
  const station=!level&&Math.abs(y-base)<1.6&&(
    (c.x>6654&&c.x<6710&&Math.abs(c.z+4280)<15)||
    (c.x>6795&&c.x<6880&&c.z>-4408&&c.z<-4272))
  function passage(x,z){
    return (x>=6670&&x<=6695.5&&z>=-4300&&z<=-4274)||
      (x>=6695&&x<=6800&&Math.abs(z+4294)<2.24)||
      (x>=6799&&x<=6852&&z>=-4312&&z<=-4282)||
      (x>=6822&&x<=6868&&z>=-4398&&z<=-4304)
  }
  const lane=!level&&Math.abs(y-base)<1.6&&c.x>=6548&&c.x<=6610&&Math.abs(c.z+4575)<19
  const near=lane||!level&&Math.hypot(c.x-mx,c.z-mz)<33
  const sideStreet=(x,z)=>x>=6549&&x<=6602&&Math.abs(z+4575)<2||x>=6541&&x<=6554&&z>=-4578&&z<=-4564
  const floor=(x,z)=>near&&corner(x,z)?.roof?ground(mx,mz)+corner(x,z).height:station&&x>=6695&&x<=6800&&Math.abs(z+4294)<3?
    4.04-.29*Math.max(0,(x-6788)/12):level?y+(c.grade||0)*((x-c.x)*S-(z-c.z)*C):y+(ground(x,z)-base);
  function clear(x,z){
    const dx=x-c.x,dz=z-c.z;
    if(Math.abs(dx*C+dz*S)<1.22&&Math.abs(dx*S-dz*C)<(s.taxi?2.7:2.21))return false;
    if(near&&corner(x,z)?.blocked)return false
    if(station&&x>=6696&&x<6799&&Math.abs(z+4294)<3.5&&!passage(x,z))return false;
    return (dx*dx+dz*dz<=24*24||lane&&sideStreet(x,z)||station&&passage(x,z))&&!inside(x,z,floor(x,z)+1.2);
  }
  // Prefer the left door. Try the other side if a wall blocks the exit.
  for(const side of [-1,1]){
    const back=s.taxi?.86:.18;
    let start,end;
    for(let i=0;i<=12;i++){
      const u=i/12,r=side*(1.45+2.22*u),b=back+(s.taxi?3.66:3.28)*u;
      const x=c.x+C*r-S*b,z=c.z+S*r+C*b;
      if(!clear(x,z))break;
      start??={x,z};end={x,z};
    }
    if(!end)continue;
    // Aim slightly aft so the nearby tail also fits a tall phone display.
    const aim=s.taxi?.49:.32,dx=c.x-S*aim-end.x,dz=c.z+C*aim-end.z;
    return {start,...end,floor,clear,covered:(x,z)=>near&&corner(x,z)?.roof,yaw:Math.atan2(dx,-dz),pitch:-Math.atan2(s.taxi?.77:1,Math.hypot(dx,dz))};
  }
  return null;
}
