import {Matrix4,Quaternion,Vector3} from './three.js'
import {room} from './cafe-layout.js'

// All hinges use the same local frame as the door, including the floor lift.
// The software renderer uses the exact matrices submitted to WebGL.
const smooth=t=>(t=Math.min(1,Math.max(0,t)),t*t*(3-2*t))
const {sin,PI}=Math
function pivot(axis,[x,y,z],angle){
 const r=new Matrix4()
 r['makeRotation'+axis](angle)
 return new Matrix4().makeTranslation(x,y,z).multiply(r)
  .multiply(new Matrix4().makeTranslation(-x,-y,-z))
}
// Bar service uses the entry clock, independent of decoder startup or MP3 seek.
// Rigid saucer and two linked sleeve sections share the same wrist target.
const v=(...p)=>new Vector3(...p)
const shift=(...p)=>new Matrix4().makeTranslation(...p)
const origin=[.67,0,-6.644]
function bone(a,b){
 const axis=b.clone().sub(a)
 return new Matrix4().compose(a,new Quaternion().setFromUnitVectors(v(0,1,0),axis.clone().normalize()),v(1,axis.length(),1))
}
const rest=(x,y,z)=>v(x,y,z).add(v(...origin))
const shoulder=rest(-.195,1.324,.02),elbow=rest(-.334047,1.077626,.141778),wrist=rest(-.219,1.289,.334)
const upper=bone(shoulder,elbow).invert(),fore=bone(elbow,wrist).invert()
function service(u,world){
 const bow=smooth((u-2.32)/.76)-smooth((u-3.22)/1.12)
 const reach=smooth((u-4.55)/2.17)-smooth((u-6.98)/1.21)
 const offer=smooth((u-4.62)/1.63),slide=smooth((u-6.25)/.50)
 const cup=v(.015*sin(PI*offer)-.043*offer,.048*sin(PI*offer)-.127*smooth((u-5.55)/.70),.409*offer+.11*slide)
 const release=smooth(u-6.81)
 const turn=smooth((u-7.85)/.82)
 // Alternating support and swing legs, half-strides on departure and stop.
 const step=Math.min(12,Math.max(0,(u-8.37)/.425))
 const i=Math.min(11,Math.floor(step)),p=step-i
 const swing=(i%2?1:-1),weight=smooth(p),lift=sin(PI*p)**2
 const start=Math.max(0,i-1),end=Math.min(11,i+1)
 const moving=start+(end-start)*weight
 const x=(i+moving)*.216+.432*(p-weight)*smooth(step)*smooth(12-step),turnBack=-.24*turn-.078*smooth((x-2)/.95)
 const yaw=PI*.5*turn
 const hip=shift(x,.018*lift,turnBack).multiply(pivot('Y',origin,yaw))
 const body=hip.clone().multiply(pivot('X',[.67,.92,-6.644],.14*bow+.62*reach+.006*sin(1.5*u)))
 const group={host:world(body),saucer:world(shift(...cup.toArray()))}
 for(const s of [-1,1]){
  const advance=(s===swing?moving:i)*.432-x
  const rise=s===swing?.058*lift:0
  const stance=shift(x,0,turnBack).multiply(pivot('Y',origin,yaw))
  group[s<0?'shoeR':'shoeL']=world(stance.clone().multiply(shift(0,rise,advance)))
  const leg=pivot('X',[.67,.91,-6.644],-Math.asin(advance/.91))
  leg.premultiply(shift(0,rise-.91*(1-Math.sqrt(1-(advance/.91)**2)),0))
  group[s<0?'legR':'legL']=world(stance.multiply(leg))
 }
 const swingArm=(i-moving)*swing*.157
 group.other=world(body.clone().multiply(pivot('X',[.865,1.324,-6.624],swingArm+.08*reach)))
 const joint=shoulder.clone().applyMatrix4(body)
 const hand=wrist.clone().add(cup).lerp(rest(-.253,.779,.073+.45*swingArm).applyMatrix4(hip),release)
 hand.y+=.090*sin(PI*release)+.383*(release-smooth((u-7.49)/.62))
 const axis=hand.clone().sub(joint).normalize()
 // Lift the elbow clear of the bar until the hand has withdrawn.
 const level=smooth((u-4.62)/.71)-smooth((u-7.27)/.64)
 const direction=v(-.55,-1+.78*level,-.51).applyAxisAngle(v(0,1,0),yaw)
 direction.addScaledVector(axis,-axis.dot(direction)).normalize()
 const mid=hand.clone().lerp(joint,.5)
 mid.addScaledVector(direction,Math.sqrt(Math.max(.0001,.308**2-joint.distanceToSquared(hand)*.25)))
 mid.y=Math.max(mid.y,1.206*smooth((u-4.52)/.52)-.165*smooth((u-7.28)/.40))
 group.upper=world(bone(joint,mid).multiply(upper))
 group.hand=world(shift(...hand.toArray()).multiply(new Matrix4().makeRotationY(yaw)).multiply(shift(-wrist.x,-wrist.y,-wrist.z)))
 group.fore=world(bone(mid,hand).multiply(fore))
 return group
}
export function roomMotion(point){
 const [x,y,z]=point([0,room.lift,0]),[u,,w]=point([1,room.lift,0])
 const frame=new Matrix4().set(u-x,0,z-w,x,0,1,0,y,w-z,0,u-x,z,0,0,0,1)
 const back=frame.clone().invert()
 const world=m=>frame.clone().multiply(m).multiply(back)
 let previous,last,prevTime,done,prevSwing
 return (show,still,slide=0)=>{
  // Mirrored brass hinges. Use identical world transforms for WebGL and CPU.
  const swing=smooth(slide/.81)*1.51
  const doors=slide>0?{
   leftDoor:world(pivot('Y',[-.81,0,-.051],swing)),
   rightDoor:world(pivot('Y',[.81,0,-.051],-swing))
  }:null
  if(!show)return doors
  const {time:t,meter,elapsed=t,duration=54}=show
  const clock=still?(elapsed<6.25?0:14):elapsed
  if(previous===t&&prevTime===clock&&prevSwing===swing)return last
  prevSwing=swing
  previous=t;prevTime=clock
  const cast=clock<13.5?service(clock,world):(done??=service(14,world))
  const needle=i=>pivot('Z',[i?-.498:-.672,1.187,-5.504],.59-1.18*(meter?.[i]||0))
  last={
   ...cast,...doors,
   disc:world(pivot('Y',[-.075,1.229,-5.72],-2*PI*(elapsed%1.8)/1.8)),
   arm:world(pivot('Y',[.161,1.275,-5.852],-.45*Math.min(1,t/Math.max(.01,duration)))),
   meterL:world(needle(0)),meterR:world(needle(1)),
   guest:world(pivot('Y',[1.19,1.529,-5.026],still?0:.042*sin(.73*t)))
  }
  return last
 }
}
export function moveFace(m,face){
 if(!m)return face
 const e=m.elements
 return face.map(([x,y,z,...uv])=>[
  e[0]*x+e[4]*y+e[8]*z+e[12],
  e[1]*x+e[5]*y+e[9]*z+e[13],
  e[2]*x+e[6]*y+e[10]*z+e[14],...uv])
}
