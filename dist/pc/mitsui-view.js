import {Vector3} from './three.js'
import {ground} from './altitude.js'

// Shared with the colonnade mesh. Local +x follows the facade northwards.
export const bankFront=[6805.45,-2981.05,.944,-.33]
export const shaftOffset=i=>(i-4.5)*4.42
const [x,z,nx,nz]=bankFront,len=Math.hypot(nx,nz),base=ground(x,z)
const shafts=Array.from({length:10},(_,i)=>{
 const a=shaftOffset(i),d=1.22
 return new Vector3(x+(nz*a+nx*d)/len,base+10,z+(nx*-a+nz*d)/len)
})
const point=new Vector3()
export function columnsInView(cam,blocked){
 if(!cam)return false
 const eye=cam.position
 if((eye.x-x)*nx+(eye.z-z)*nz<1)return false
 let adjacent=false
 for(const shaft of shafts){
  point.copy(shaft).project(cam)
  let visible=point.z>0&&point.z<1&&Math.abs(point.x)<.90&&Math.abs(point.y)<.74
  if(visible){
   const h=point.y
   point.copy(shaft);point.y+=5;point.project(cam)
   // Reject slivers at the screen edge and distant, foreshortened columns.
   visible=point.y-h>.15&&point.y<.94
  }
  if(visible&&blocked){
   const n=Math.ceil(eye.distanceTo(shaft)/2)
   for(let i=1;i<n;i++){
    point.lerpVectors(eye,shaft,i/n)
    if(blocked(point.x,point.z,point.y)){visible=false;break}
   }
  }
  if(visible&&adjacent)return true
  adjacent=visible
 }
 return false
}
