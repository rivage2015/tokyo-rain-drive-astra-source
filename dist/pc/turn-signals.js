// Vehicle-local sides. Negative is left in the driver's seat, positive right.
// The simulation clock freezes with the car. An unchanged intent never restarts
// the flash, and stale intent expires when a vehicle is parked or recycled.
export function setSignal(car,side,clock){
  if(!car)return;
  side=Math.sign(side)||0;
  if(side!==car.indicatorSide||clock<car.indicatorTick||clock-car.indicatorTick>.5)
    car.indicatorStart=clock;
  car.indicatorSide=side;
  car.indicatorTick=clock;
}

export function displayedSignal(car,clock){
  if(!car?.indicatorSide||clock<car.indicatorTick||clock-car.indicatorTick>.5)return 0;
  return (clock-car.indicatorStart)%.72<.36?car.indicatorSide:0;
}

// Use the road axis before applying lane offsets. Several short links can
// describe one turn across a divided intersection. A bend without a junction
// or a small change of bearing on the through road needs no indicator.
export function streetSignals(){
  const turns=[];
  let i=0;
  function add(d,angle,junction,from,to){
    if(Math.abs(angle)<.15)return;
    let cue=turns.at(-1);
    if(!cue||d-cue.end>16||angle*cue.angle<0){
      cue={start:d,end:d,angle:0,threshold:Infinity};
      turns.push(cue);
    }
    cue.end=d;
    cue.angle+=angle;
    if(junction)cue.threshold=Math.min(cue.threshold,from&&from===to?.96:.70);
  }
  function side(d,streaming=false){
    // A player can rejoin an earlier part of the planned route. NPCs
    // only advance, so they can discard old junctions as they go.
    while(i>0&&turns[i-1].end+8>=d)i--;
    while(i<turns.length&&turns[i].end+8<d)i++;
    if(streaming&&i){turns.splice(0,i);i=0}
    for(let j=i;j<turns.length&&turns[j].start<=d+30;j++){
      const cue=turns[j];
      if(Math.abs(cue.angle)>=cue.threshold)return Math.sign(cue.angle);
    }
    return 0;
  }
  return {add,side};
}

// Manual steering works with touch, keyboard and analog sticks. A separate
// driver command can start the flash ahead of a manoeuvre or at a stop.
const manual=new WeakMap();
export function toggleIndicator(s,side){
  if(!s.car||s.autoDrive||s.anim||s.changeTime!=null)return;
  const car=s.car,now=s.clock;
  const cancel=manual.get(car)?.latch===side&&car.indicatorSide===side;
  manual.set(car,{last:now,latch:cancel?0:side,started:now,hold:0,turned:false,
    hint:0,direction:0,release:0,muted:cancel});
  setSignal(car,cancel?0:side,now);
}

export function updateIndicators(s,u,dt){
  const c=s.car,now=s.clock;
  if(!c)return;
  if(s.autoDrive||s.anim||s.changeTime!=null||c.speed<-.2){manual.delete(c);return}
  let m=manual.get(c);
  if(!m||now<m.last||now-m.last>.5){
    m={last:now,latch:0,hold:0,hint:0,direction:0,release:0};
    manual.set(c,m);
  }
  m.last=now;
  const steer=u.right||0,side=Math.abs(steer)>.38?Math.sign(steer):0;
  m.hold=side&&side===m.direction?m.hold+dt:0;
  m.direction=side;
  if(!side)m.muted=false;
  if(m.latch){
    if(side===m.latch&&c.speed>.4)m.turned=true;
    m.release=m.turned&&side!==m.latch?m.release+dt:0;
    if(m.release>.42||now-m.started>15)m.latch=0;
    setSignal(c,m.latch,now);
    return;
  }
  // Known assisted turns take precedence over inferred wheel input.
  if(c.indicatorTick===now&&c.indicatorSide){m.hint=0;return}
  if(!m.muted&&side&&m.hold>=.14&&c.speed>.5){
    m.hint=side;m.off=now+.56;
  }
  if(m.hint&&now>=m.off)m.hint=0;
  setSignal(c,m.hint,now);
}

export function indicatorDash(meter){
  const arrow=document.createElement('span');
  arrow.className='signalArrow';arrow.setAttribute('aria-hidden','true');
  arrow.style.cssText='position:absolute;top:-17px;left:50%;pointer-events:none;width:22px;height:14px;margin-left:-11px;filter:drop-shadow(0 0 4px #0a3827);background:#68ff9d;clip-path:polygon(0 33%,58% 33%,58% 0,100% 50%,58% 100%,58% 67%,0 67%)';
  arrow.hidden=true;meter.appendChild(arrow);
  let last=0;
  return s=>{
    const side=displayedSignal(s.car,s.clock);
    if(last===side)return;
    last=side;
    arrow.hidden=!side;
    if(side)arrow.style.transform='translateX(calc('+side+' * var(--signal-offset,15px))) scaleX('+side+')';
  };
}
