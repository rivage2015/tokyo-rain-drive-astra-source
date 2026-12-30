// Signed distance from the surveyed axis, positive to the driver's left.
// The centre of a one-way strip is a lane divider, not opposing traffic.
function lanes(s){
 if(!s)return 1
 return s.width>=11.72?(s.oneway?4:2):s.oneway&&s.width>=6.32?2:1
}
export function approachLane(e,d){
 const m=e.turnLane
 if(!m)return e.left
 const t=Math.max(0,Math.min(1,(d-m.begin)/(m.finish-m.begin)))
 return m.from+(m.to-m.from)*t*t*t*(10+t*(6*t-15))
}
export function planTurnLanes(axis){
 for(let i=0;i+1<axis.length;i++){
  const e=axis[i],next=axis[i+1],s=e.seg,n=lanes(s)
  if(n<2||!next.seg||e.turnLane||e.approach!=null)continue
  const angle=Math.atan2(e.dx*next.dz-e.dz*next.dx,e.dx*next.dx+e.dz*next.dz)
  if(Math.abs(angle)<.88||Math.abs(angle)>2.75)continue
  const right=angle>0
  const target=right?(s.oneway?-s.width*(.5-.5/n)+.16:s.width/8):e.left
  // Preserve a dedicated approach already selected by the tour planner.
  if(right&&Math.abs(target-e.left)<.45)continue
  let j=i
  while(j>0){
   const a=axis[j-1],b=axis[j]
   if(lanes(a.seg)!==n||a.seg.oneway!==s.oneway||a.turnLane||a.approach!=null||
      a.dx*b.dx+a.dz*b.dz<(a.seg.name&&a.seg.name===b.seg.name ? .89 : .94)||a.seg.tunnel!==s.tunnel)break
   j--
  }
  const prev=axis[j-1],entry=axis[j],room=e.end-entry.start
  if(room<32)continue
  // An added lane on the left opens out of the previous narrow section.
  const widening=prev&&lanes(prev.seg)===1&&prev.dx*entry.dx+prev.dz*entry.dz>.94
  if(!right&&(!widening||entry.left-prev.left<1.2))continue
  const from=widening?prev.left:entry.left
  const span=48+Math.abs(target-from)*6
  const finish=e.end-Math.min(38,room*.46)
  const begin=Math.max(entry.start,finish-span)
  const direct=right&&finish-begin<Math.max(34,Math.abs(target-from)*6)
  for(let k=j;k<=i;k++){
   const a=axis[k]
   if(a.end<begin-10)continue
   const to=target*a.seg.width/s.width
   a.turnLane={begin,finish,from:direct?to:from,to,side:right?1:-1,direct}
   a.left=approachLane(a,a.start)
  }
 }
}
