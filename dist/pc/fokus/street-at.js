// Shared street-car AT state. Select once per frame even in a chase
// camera or with sound muted. The Elise and C1 own their transmissions.
const limits = [36, 65, 99, 139, 185, 240];
export function streetLimit(gear) {
  return limits[Math.min(limits.length, Math.max(1,gear))-1];
}

export function makeStreetAT() {
  let previousCar=null, previousSpeed=0;
  const at={gear:1};
  return (s, transmission) => {
    const car=s.car;
    if (!transmission&&!s.taxi&&!s.highway&&car?.kind===4&&car.speed>=0&&s.sportBox?.car===car)
      return s.sportBox.at;
    if (!car || transmission || (!s.taxi && car.kind===4)) {
      previousCar=null;
      return transmission;
    }
    const v=car.speed*3.6;
    if (v<=0) at.gear=1;
    else {
      // First is available only from rest. A rolling handover or a bend
      // before the first upshift must not leave the car pulling in first.
      if (previousCar!==car) at.gear=2;
      if (at.gear===1 && (v>=23 || s.brake || v<previousSpeed)) at.gear=2;
      while (at.gear<limits.length && v>limits[at.gear-1]) at.gear++;
      while (at.gear>2 && v<limits[at.gear-2]*.73) at.gear--;
    }
    previousCar=car;
    previousSpeed=v;
    return at;
  };
}
