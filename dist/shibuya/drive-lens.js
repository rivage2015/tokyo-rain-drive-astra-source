// Presentation only. Never feed the filtered speed into the gearbox, lamps
// or physics. Integrate a critically damped step for variable render rates.
function spring(rate){
  let value=0,velocity=0;
  return (target,dt,reset)=>{
    if(reset){velocity=0;return value=target}
    const offset=value-target,k=velocity+rate*offset,decay=Math.exp(-rate*dt);
    velocity=(velocity-rate*k*dt)*decay;
    return value=target+(offset+k*dt)*decay;
  };
}
export function driveLens(){
  const speed=spring(14),narrow=spring(10),grade=spring(17),lens={};
  let last=null,x,z,view,wasTaxi=false;
  return (s,dt)=>{
    const c=s.car,city=!s.highway&&!s.sight&&s.changeTime==null;
    const sport=city&&c?.kind===4&&!s.taxi;
    // Ease only the taxi chase arm's road-width input. Wall clearance
    // still shortens the arm immediately, before landmark framing.
    const taxi=city&&c?.kind===2&&!!s.taxi&&(s.view??0)<2&&!s.streetWalk&&!s.reveal;
    const reset=!(sport||taxi)||last!==c||wasTaxi!==taxi||view!==s.view||
      !(dt>0)||dt>.3||Math.hypot(c.x-x,c.z-z)>18;
    last=sport||taxi?c:null;wasTaxi=taxi;view=s.view;x=c?.x;z=c?.z;
    lens.speed=speed(Math.abs(c?.speed||0),dt,reset||!sport);
    lens.tight=narrow(Math.min(1,Math.max(0,(6.7-(s.road?.width??8))/3.8)),dt,reset);
    lens.grade=grade(c?.grade||0,dt,reset||!sport);
    return lens;
  };
}
