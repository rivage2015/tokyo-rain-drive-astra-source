import * as T from './three.js'
import {ground} from './altitude.js'

// Position, facing and umbrella hand are shared with the static costumes.
export const greeters=[
 [6597.62,-4294.67,-.54,-1,0xef73ac,0x442f33],
 [6597.47,-4292.86,-.91,1,0x639ddc,0x211d33]
]

export function greetingPose(s,i){
 const [x,z,,side]=greeters[i]
 const d=Math.hypot(s.car.x-x,s.car.z-z)
 const t=s.taxi&&!s.streetWalk&&!s.visit?.walking?Math.min(1,Math.max(0,(21-1.7*i-d)/5)):0
 const lift=t*t*(3-2*t)
 const phase=(s.clock||0)*(i?7.4:8.1)+i*1.3
 const wave=s.reduce?0:lift
 return {
  elbow:-side*(.14+lift*2.5+.24*wave*Math.sin(phase)),
  wrist:-side*(.25*lift+.36*wave*Math.sin(phase-.55))
 }
}

// Both renderers draw the same hinged forearm and palm. The umbrella stays fixed.
export function greetingArms(parent){
 let arms
 function build([x,z,yaw,side,accent]){
  const root=new T.Group(),elbow=new T.Group(),wrist=new T.Group()
  root.position.set(x,ground(x,z),z);root.rotation.y=yaw
  elbow.position.set(-side*.164,1.153,.022)
  root.add(elbow);elbow.add(wrist);wrist.position.y=-.213
  const skin=0xf6bd99
  function part(joint,geometry,color,x,y,z){
   const mesh=new T.Mesh(geometry,new T.MeshBasicMaterial({color}))
   mesh.position.set(x,y,z);joint.add(mesh)
   return mesh
  }
  part(elbow,new T.CylinderGeometry(.036,.025,.216,10),skin,0,-.105,0)
  part(elbow,new T.CylinderGeometry(.034,.037,.035,10),0xfff6ed,0,-.19,0)
  part(elbow,new T.CylinderGeometry(.036,.036,.013,10),accent,0,-.182,0)
  const oval=(joint,x,y,z,w,h,d)=>{
   const m=part(joint,new T.SphereGeometry(1,8,6),skin,x,y,z)
   m.scale.set(w,h,d);return m
  }
  oval(elbow,0,0,0,.036,.036,.036)
  oval(wrist,0,-.042,0,.041,.057,.023)
  for(let k=0;k<4;k++){
   const f=(k-1.5)*side
   oval(wrist,f*.022,-.104+.008*Math.abs(f),0,.011,[.036,.045,.043,.034][k],.012).rotation.z=f*.12
  }
  oval(wrist,side*.042,-.056,.008,.014,.038,.015).rotation.z=side*.56
  parent?.add(root)
  return {root,elbow,wrist}
 }
 function update(s,draw){
  const eye=s.sight||s.car
  if(Math.abs(eye.x-6598)>240||Math.abs(eye.z+4294)>240){
   if(arms)for(const a of arms)a.root.visible=false
   return
  }
  arms??=greeters.map(build)
  for(const [i,a] of arms.entries()){
   const pose=greetingPose(s,i)
   a.root.visible=true
   a.elbow.rotation.z=pose.elbow
   a.wrist.rotation.z=pose.wrist
   a.root.updateMatrixWorld(true)
   if(draw)a.root.traverse(m=>{if(m.isMesh)draw(m)})
  }
 }
 update.dispose=()=>{
  for(const {root} of arms||[]){
   root.removeFromParent()
   root.traverse(m=>{if(m.isMesh){m.geometry.dispose();m.material.dispose()}})
  }
  arms=null
 }
 return update
}
