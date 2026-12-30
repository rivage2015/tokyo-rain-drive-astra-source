// Passenger preference from 0 (brisk) to 1 (smooth). Independent of
// the sightseeing speed selector. Replan the line at route selection.
export function comfort(s){
 return Number.isFinite(s?.passengerComfort)?Math.max(0,Math.min(1,s.passengerComfort)):.9
}
export const sprint=Object.freeze({
 citySpeed:[9,12,16,20,26,35], acceleration:5.45, braking:8.1, lateral:6.8
})
// Broad approaches only. Lean away from the approaching corner, move
// towards its inside at the apex and unwind early for the exit.
export function racingLine(path,strip){
 for(let i=1;i<path.length;i++){
  const e=path[i],a=path[i-1],w=Math.min(e.displayWidth,a.displayWidth)
  const turn=Math.atan2(e.dx*a.dz-e.dz*a.dx,e.dx*a.dx+e.dz*a.dz)
  const span=Math.min(26,.47*a.len,.47*e.len)
  if(w<8||span<10||Math.abs(turn)<.23||Math.abs(turn)>1.72)continue
  const edge=Math.min(.94,(w-7)*.19)*Math.sin(turn)
  for(let j=e.firstPoint-1;j>=0&&strip[j].d>a.end-span;j--)shift(strip[j])
  for(let j=e.firstPoint;j<strip.length&&strip[j].d<a.end+span;j++)shift(strip[j])
  function shift(p){
   const t=(p.d-a.end)/span
   const amount=edge*Math.sin(Math.PI*t)**2*(t<0?1:.55)
   p.x+=amount*p.nx;p.z+=amount*p.nz
  }
 }
 for(let j=1;j<strip.length-1;j++){
  const p=strip[j],a=strip[j-1],b=strip[j+1]
  const dx=b.x-a.x,dz=b.z-a.z,len=Math.hypot(dx,dz)
  if(len>.01){p.nx=-dz/len;p.nz=dx/len}
 }
}
