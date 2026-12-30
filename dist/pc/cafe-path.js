// Same visitor envelope for tap, keyboard, and stick. Plan through
// the fully open doorway, but check each actual step against the moving door.
import {walkRadius,till,planters,menuStand} from './cafe-layout.js'
const {abs,hypot,min,max,ceil,round}=Math
const radius2=walkRadius*walkRadius
function touches(x,z,left,back,right,front){
 const dx=max(left-x,0,x-right),dz=max(back-z,0,z-front)
 return dx*dx+dz*dz<radius2
}
// The counter's front edge and width define the contest lobby. Use the
// visitor radius on all three edges, along the side aisles as well.
export const lobbyLimits=Object.freeze({
 left:till.left+walkRadius,right:till.right-walkRadius,back:till.front+walkRadius
})
function reception(x,z){
 return z>=lobbyLimits.back&&x>=lobbyLimits.left&&x<=lobbyLimits.right
}

function canVisit(x,z,door=.81){
 // Distance to the nearer end of the two wall/door segments at z=0.
 // Allow the visitor to turn as soon as their circular footprint clears
 // a jamb, even with a sliding leaf still partway across the opening.
 if(abs(z)<walkRadius){
  const gap=min(.81,door)-abs(x)
  return gap>=0&&gap*gap+z*z>=radius2
 }
 if(z<0)return reception(x,z)
 if(!(x>=-7.8&&x<=5.64&&z<min(8.28,10.12-.706*x,12.6+.69*x)))return false
 if(z<1.5){
  if(touches(x,z,...menuStand)||planters.some(p=>touches(x,z,...p)))return false
  if(touches(abs(x),z,1.595,0,1.714,.15)||touches(abs(x),z,5.65,0,5.97,.316))return false
 }
 return true
}
const distance=(a,b)=>hypot(a.x-b.x,a.z-b.z)
function clearSegment(a,b){
 if(!canVisit(a.x,a.z)||!canVisit(b.x,b.z))return false
 const length=distance(a,b)
 if(!length)return true
 // A straight chord can dip into a corner between two clear samples and
 // snag a later stick-sized step. At 34 mm spacing a 220 mm circle curves
 // by less than 0.7 mm. Probe both sides and refine only grazing intervals.
 const n=ceil(length/.034),dx=(b.x-a.x)/n,dz=(b.z-a.z)/n
 const scale=.0008*n/length,ox=-dz*scale,oz=dx*scale
 for(let j=.5;j<n;j++){
  const x=a.x+dx*j,z=a.z+dz*j
  if(!canVisit(x,z))return false
  if(canVisit(x+ox,z+oz)&&canVisit(x-ox,z-oz))continue
  // Keep legal, wall-parallel segments and exact taps on a boundary.
  for(let k=-17;k<=17;k++)if(!canVisit(x+dx*k/34,z+dz*k/34))return false
 }
 return true
}
// Static navigation grid. The lazy cache is built only when a straight line
// fails. Prefer the centre of aisles to grazing planters on a diagonal.
const step=.09,left=-8,back=-6,nx=ceil((6-left)/step),nz=ceil((9-back)/step),count=nx*nz
const coord=i=>({x:left+i%nx*step,z:back+Math.floor(i/nx)*step})
const neighbours=[-1,1,-nx,nx,-nx-1,-nx+1,nx-1,nx+1]
let open,margin
function prepare(){
 if(open)return
 open=new Uint8Array(count)
 margin=new Uint8Array(count)
 for(let i=0;i<count;i++){
  const p=coord(i)
  if(canVisit(p.x,p.z))open[i]=1
 }
 for(let i=0;i<count;i++)if(open[i]){
  margin[i]=neighbours.some(d=>!open[i+d])?2:neighbours.some(d=>!open[i+2*d])?1:0
 }
}
function push(heap,pair){
 let j=heap.length
 while(j>0){
  const i=(j-1)>>1
  if(heap[i][0]<=pair[0])break
  heap[j]=heap[i];j=i
 }
 heap[j]=pair
}
function pop(heap){
 const top=heap[0],last=heap.pop()
 if(heap.length){
  let i=0
  for(let j=1;j<heap.length;j=2*i+1){
   if(j+1<heap.length&&heap[j+1][0]<heap[j][0])j++
   if(heap[j][0]>=last[0])break
   heap[i]=heap[j];i=j
  }
  heap[i]=last
 }
 return top[1]
}
function visitPath(start,end){
 if(!start||!end||![start.x,start.z,end.x,end.z].every(Number.isFinite))return []
 if(!canVisit(start.x,start.z))return []
 // Approach the sensor face-on instead of clipping an opening leaf.
 if(start.z>.55&&end.z<-.55||end.z>.55&&start.z<-.55){
  const outside={x:0,z:.53},inside={x:0,z:-.53}
  const [a,b]=start.z>0?[outside,inside]:[inside,outside]
  if(!clearSegment(a,b))return []
  const first=visitPath(start,a),last=visitPath(b,end)
  if(!first.length||!last.length)return []
  return [...first,b,...last]
 }
 if(clearSegment(start,end))return [end]
 prepare()
 const source=round((start.z-back)/step)*nx+round((start.x-left)/step)
 const parent=new Int32Array(count).fill(-1),cost=new Float64Array(count).fill(Infinity)
 const done=new Uint8Array(count),heap=[]
 // At a gap narrower than one grid cell the stick can still reach a
 // position with no edge to its immediate neighbours. Connect each end
 // directly to visible tiles within three cells, checking every link.
 const reach=3,range=step*(reach+.5)
 for(let u=-reach;u<=reach;u++)for(let v=-reach;v<=reach;v++){
  const i=source+v*nx+u
  if(!open[i])continue
  const p=coord(i),d=distance(start,p)
  if(d>range||!clearSegment(start,p))continue
  cost[i]=d
  push(heap,[cost[i]+distance(p,end),i])
 }
 let best=-1,score=Infinity,exact=false
 const reachable=canVisit(end.x,end.z)
 // Taps on a side table can be closer to the pavement than to a free
 // indoor tile. Only deliberately crossing the door may change sides.
 const side=Math.sign(end.z)||Math.sign(start.z),sameSide=side*start.z>0
 const detour=.14
 while(heap.length){
  // For a blocked target, detour*(g+h) bounds the best remaining score.
  if(!reachable&&detour*heap[0][0]>=score)break
  const i=pop(heap)
  if(done[i])continue
  done[i]=1
  const p=coord(i),h=distance(p,end)
  if(sameSide&&side*p.z<0)continue
  // Furniture taps stop on the accessible side. Do not chase an unreachable
  // point through a wall or take a long detour to shave off a few millimetres.
  if(side*p.z>=0&&h+detour*cost[i]<score){best=i;score=h+detour*cost[i]}
  if(reachable&&h<=range&&clearSegment(p,end)){best=i;exact=true;break}
  // Test the diagonal itself below. In a curved aisle one of the two
  // orthogonal neighbours can touch a planter without blocking the diagonal.
  for(let k=0;k<8;k++){
   const d=neighbours[k],j=i+d
   if(!open[j]||done[j])continue
   const g=cost[i]+step*(k<4?1:Math.SQRT2)*(1+margin[j]*.3)
   if(g>=cost[j])continue
   const q=coord(j)
   if((margin[j]||margin[i])&&!clearSegment(p,q))continue
   cost[j]=g;parent[j]=i;push(heap,[g+distance(q,end),j])
  }
 }
 if(best<0)return []
 const line=exact?[end]:[]
 for(let i=best;i!==-1;i=parent[i])line.push(coord(i))
 // Greedy line-of-sight smoothing, then follow the same tested segments.
 const path=[]
 let a=start
 for(let n=line.length-1;n>=0;){
  let j=0
  while(j<n&&!clearSegment(a,line[j]))j++
  a=line[j];path.push(a);n=j-1
 }
 return path
}
export {canVisit,clearSegment,visitPath}
