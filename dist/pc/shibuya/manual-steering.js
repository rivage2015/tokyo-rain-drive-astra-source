// A takeover frees the wheel for this drive. Leave the route and the saved
// assist preference intact so directions, resume and the next trip still work.
export function takeWheel(s){
  s.freeSteering=true
  if(s.car)s.car.steer=s.car.slip=0
  if(s.highway)s.highway.lateral=0
  if(s.nav){
    s.nav.engaged=false
    s.nav.steer=s.nav.uTurn=0
    s.nav.turnAround=false
  }
}

export function steeringEnabled(s){
  return s.assist!==false&&!s.freeSteering
}

export function toggleAssist(s){
  s.assist=!steeringEnabled(s)
  s.freeSteering=false
}
