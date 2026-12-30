// Kitanomaru service loop. Local metres from the hall, east / south.
// Four rays per octagonal face, starting at the SW corner of the south wall.
// Distances along the face normal, rounded inside the inner kerb of inner.bin
// with a shoulder. The west entrance has room for the stairs (48.5 m).
const limits=[
  61,61,56,49, 44,46,48,50, 53,55,52,48, 43.4,45,47,48,
  44,48,50,52, 47,49,52,55, 61,61,61,61, 58,60,61,61
]
export function budokanApron(quad,terrain){
 const inner=[],outer=[],k=Math.tan(Math.PI/8)
 for(let i=0;i<limits.length;i++){
  const a=(i>>2)*Math.PI/4,u=((i%4)*.5-1)*k
  const x=Math.sin(a)+u*Math.cos(a),z=Math.cos(a)-u*Math.sin(a)
  const X=x*limits[i],Z=z*limits[i]
  inner.push([42*x,-.07,42*z])
  // Meet the terrain at the edge instead of suspending a horizontal slab
  // above the downhill lane. Keep the west landing flat below the steps.
  outer.push([X,Math.min(-.07,terrain(X,Z)-.1),Z])
 }
 for(let i=0;i<outer.length;i++){
  const j=(i+1)%outer.length
  quad(inner[i],inner[j],outer[j],outer[i],0x303546)
 }
}
