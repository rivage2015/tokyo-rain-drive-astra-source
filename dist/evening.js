import {pedestrianPathValid} from './pedestrian-path.js?v=65';
import {cityFleet} from './city-traffic.js'
// A small persistent pool, independent of route guidance. Road directions
// and one-way restrictions come from the same graph as the player.
import * as T from './three.js'
import {leftLane} from './taxi-lane.js'
import {ground} from './altitude.js'
import {inBuilding} from './district.js?v=club2'
const {min,max,abs,hypot,sin,cos,atan2}=Math
const tint=[0xeee6d8,0x465876,0x971d27,0xbcc6cb,0x32394b,0xcabdaa,0xe7eaf0]
export const trafficLivery=[1,0,2,3,1,0,1,2,1].map((kind,i)=>({kind,color:tint[i%tint.length]}))
function walker(i){
 const root=new T.Group(),legs=[]
 function part(geo,col,x,y,z){
   const m=new T.Mesh(geo,new T.MeshBasicMaterial({color:col,side:T.DoubleSide}))
   m.position.set(x,y,z);root.add(m);return m
 }
 const coat=[0x435066,0xae8268,0x2f394e,0x795363,0xa8a195][i%5]
 const pole=(r,R,h,col,x,y,z)=>part(new T.CylinderGeometry(r,R,h,7),col,x,y,z)
 pole(.189,.23,.73,coat,0,1.03,0).scale.z=.67
 pole(.11,.083,.24,0xc3967e,0,1.54,0)
 pole(.104,.125,.14,0x211a27,0,1.65,.012)
 for(const s of [-1,1]){
   const leg=pole(.077,.054,.71,0x212737,.097*s,.36,0)
   leg.geometry.translate(0,-.35,0);leg.position.y=.72;legs.push(leg)
   const arm=pole(.072,.051,.54,coat,.21*s,1.14,-.06);arm.rotation.x=s>0?.99:.17
 }
 pole(.011,.011,.81,0xa5a1a3,.175,1.52,-.21)
 const cap=part(new T.SphereGeometry(.566,10,4,0,Math.PI*2,0,Math.PI*.48),
  [0xa35e67,0x5f7588,0xcdb9a1,0x847ca3,0x4a5674][i%5],.175,1.76,-.21)
 cap.scale.y=.37;cap.rotation.x=.095
 root.scale.setScalar(.94+.035*(i%4));root.userData.legs=legs
 return root
}
function path(e,rev,offset){
 const dx=e.X-e.x,dz=e.Z-e.z,length=hypot(dx,dz),dir=rev?-1:1
 if(length<.5)return
 const u=dx*dir/length,v=dz*dir/length
 return {e,rev,length,u,v,a:atan2(u,-v),x:(rev?e.X:e.x)+v*offset,z:(rev?e.Z:e.z)-u*offset,
   y:rev?e.Y:e.y,grade:dir*(e.Y-e.y)/length}
}
const usable=e=>!e.tunnel&&!e.bridge&&e.width>=6.2&&e.rank>=2
function lane(e,rev){
 // Keep through traffic outside the right-turn pocket and follow the
 // narrower paved carriageway beyond the station's north entrance.
 const offset=e.id===5206||e.id===5207?3.9:e.id===8477?3.15:e.id===8478?1.8:leftLane(e)
 return path(e,rev,offset)
}
export function evening(net,scene){
 const fleet=trafficLivery.map((livery,i)=>({...livery,visible:false,pace:7.3+i%4}))
 const walkers=Array.from({length:9},(_,i)=>{
   const actor=walker(i);actor.visible=false;scene?.add(actor);return {actor}
 })
 const empty=[];let lastTaxi=null;
 const sidewalkCache=new Map();let sidewalkBudget=0;
 function sidewalk(e,rev){
   const key=e.id*2+Number(rev);
   if(!sidewalkCache.has(key)){if(sidewalkBudget<=0)return null;sidewalkBudget--;const q=path(e,rev,e.width*.5+1.63);sidewalkCache.set(key,q&&pedestrianPathValid(net,q)?q:null)}
   return sidewalkCache.get(key)
 }
 let next=0,X=Infinity,Z=Infinity,steps=0
 function advance(a){
   const p=a.p,node=p.rev?p.e.i:p.e.j
   let best=-.45,road
   for(const {id} of net.links(node)){
     if(id===p.e.id)continue
     const e=net.edge(id),rev=e.j===node
     if(e.width<4.4||rev&&e.oneway)continue
     const q=lane(e,rev)
     if(!q)continue
     const dot=q.u*p.u+q.v*p.v
     if(dot>best){best=dot;road=q}
   }
   return road
 }
 const drivers=cityFleet(net,advance)
 // The eastbound queue on Eitai-dori can otherwise keep filling
 // from the spawn pool as the taxi moves. Try another spot instead.
 // This only affects new arrivals, never cars already on the road.
 function crowdedApproach(s,p,x,z,ahead){
   if(!s.nightRun||!s.hurry||!s.autoDrive||p.e.name!=='永代通り'||p.u<=0)return false
   const lateral=k=>abs((k.x-x)*p.v-(k.z-z)*p.u)
   const c=s.car
   if(ahead>0&&cos(c.a-p.a)>.9&&lateral(c)<4.5)return true
   return fleet.some(k=>k.visible&&abs(k.y-p.y)<2.5&&cos(k.a-p.a)>.94&&
     lateral(k)<3.2&&hypot(k.x-x,k.z-z)<54)
 }
 function tick(s,dt){
   const c=s.car,far=hypot(c.x-X,c.z-Z)>145
   if(far){for(const a of fleet)a.visible=false;for(const b of walkers)b.actor.visible=false}
   const hide=s.sight&&!s.visit||s.road?.tunnel||s.changeTime!=null&&!s.visit
   if(hide){
     for(const a of fleet)a.visible=false
     for(const b of walkers)b.actor.visible=false
     next=0;return
   }
   const taxi=!s.fokus;
   if(!taxi)for(const a of fleet)a.visible=false;
   if(taxi!==lastTaxi){next=0;lastTaxi=taxi}
   s.traffic=taxi?fleet:empty
   const low=s.qualityLevel===0,cap=low?5:9
   if(taxi)drivers.tick(s,fleet,cap,dt)
   for(const [i,b] of walkers.entries()){
     const m=b.actor
     if(!m.visible)continue
     const {p}=b;b.t+=dt*(.83+.09*(i%4))
     if(i>=cap||hypot(m.position.x-c.x,m.position.z-c.z)>93){m.visible=false;continue}
     const span=p.length-16,f=b.t%(span*2),u=8+min(f,span*2-f)
     const x=p.x+u*p.u,z=p.z+u*p.v
     m.position.set(x,ground(x,z)+.045,z);m.rotation.y=-p.a+(f>span?Math.PI:0)
     const swing=sin(b.t*5.4)*.32
     m.userData.legs[0].rotation.x=swing;m.userData.legs[1].rotation.x=-swing
   }
   if(!far&&(next-=dt)>0)return
   next=.63;sidewalkBudget=8;X=c.x;Z=c.z
   const list=net.near(X,Z,137).filter(usable).sort((a,b)=>b.width-a.width)
   let tries=0
   const ahead=(x,z)=>(x-X)*sin(c.a)-(z-Z)*cos(c.a)
   for(let i=0;i<cap;i++){
    const a=fleet[i],b=walkers[i]
    if(a.visible&&b.actor.visible)continue
    for(let j=0;j<40&&list.length&&tries++<155;j++){
      const e=list[(i*7+steps+j*3+Math.floor(j/6))%list.length]
      const rev=!e.oneway&&(i+j)%2===0,p=lane(e,rev)
      if(!p||p.length<18)continue
      const f=.18+((i*11+j*7+steps)%23)*.028,t=p.length*f
      const x=p.x+p.u*t,z=p.z+p.v*t,d=hypot(x-X,z-Z)
      // Never materialise in a junction or across its stop line.
      if(taxi&&!a.visible&&t>min(18,e.width*.5+6)&&p.length-t>min(21,e.width*.5+9)&&d>(far?18:75)&&d<(far&&i<4?88:132)&&
        (!far||i>=4||ahead(x,z)>8)&&!fleet.some(k=>k.visible&&hypot(k.x-x,k.z-z)<21)&&
        !crowdedApproach(s,p,x,z,ahead(x,z))){
        drivers.spawn(a,p,t,i,s.clock)
      }
      if(!b.actor.visible&&p.length>24&&d>(far?10:48)&&d<78){
       const q=sidewalk(e,!!((j+i)%2));if(!q)continue
       const l=8+(q.length-16)*f,x=q.x+q.u*l,z=q.z+q.v*l
       if(walkers.some(k=>k.actor.visible&&hypot(k.actor.position.x-x,k.actor.position.z-z)<7))continue
       b.p=q;b.t=l-8;b.actor.position.set(x,ground(x,z)+.045,z);b.actor.visible=true;b.actor.rotation.y=-q.a
      }
      if(a.visible&&b.actor.visible)break
    }
   }
   steps+=5
 }
 return {tick,paint:draw=>{for(const b of walkers)if(b.actor.visible){b.actor.updateMatrixWorld();b.actor.traverseVisible(o=>{if(o.isMesh)draw(o)})}}}
}
