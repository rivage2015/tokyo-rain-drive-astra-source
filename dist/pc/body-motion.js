// Visual suspension only. Local front is -Z, positive heading turns right.
export function bodyMotion(){
 let car,taxi,x,z,v,a
 const attitude={pitch:0,roll:0}
 const limit=(n,h)=>Math.max(-h,Math.min(h,n))
 return (s,dt)=>{
  const c=s.car,speed=c.speed||0
  const active=!s.reduce&&!s.sight&&!s.streetWalk&&s.changeTime==null
  if(!active||car!==c||taxi!==!s.fokus||!(dt>0&&dt<=.25)||Math.hypot(c.x-x,c.z-z)>2+Math.abs(speed)*dt*2){
   attitude.pitch=attitude.roll=0
  }else{
   const da=c.a-a
   const lateral=(speed+v)*.5*Math.atan2(Math.sin(da),Math.cos(da))/dt
   const elise=!!s.fokus
   // Increase dive only while actually slowing, including gentle automatic stops.
   const slowing=Math.abs(speed)<Math.abs(v)
   const gain=slowing?(taxi?.0048:elise?.003:.00224):(taxi?.0033:.00154)
   const cap=slowing?(taxi?.0176:elise?.014:.0112):(taxi?.0121:.0077)
   const pitch=limit((speed-v)/dt*gain,cap)
   const roll=limit(lateral*(taxi?.0044:.0022),taxi?.0176:.0099)
   // Keep the fast initial response. Only slow the return to neutral.
   const rate=(current,target)=>taxi?6:elise&&current*target>=0&&Math.abs(target)<Math.abs(current)?6.8:9
   attitude.pitch+=(pitch-attitude.pitch)*(1-Math.exp(-dt*rate(attitude.pitch,pitch)))
   attitude.roll+=(roll-attitude.roll)*(1-Math.exp(-dt*rate(attitude.roll,roll)))
  }
  car=active?c:null;taxi=!s.fokus;x=c.x;z=c.z;v=speed;a=c.a
  return attitude
 }
}
// Keep steering hubs at their road height while the body moves around them.
const hubs=new WeakMap()
export function poseBody(obj,c,{pitch,roll}){
 obj.rotation.set(Math.atan(c.grade||0)+pitch,-c.a,roll,'YXZ')
 let wheels=hubs.get(obj)
 if(!wheels){
  wheels=obj.children.filter(({isGroup,position:p})=>isGroup&&Math.abs(p.x)>.6&&Math.abs(p.z)>1&&p.y>.2&&p.y<.42).map(h=>[h.position,h.position.y])
  hubs.set(obj,wheels)
 }
 for(const [p,y] of wheels)p.y=y+p.z*pitch-p.x*roll
}
