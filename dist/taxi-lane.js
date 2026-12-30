import {pcGuide} from './road-guide.js'
import {planTurnLanes,approachLane} from './turn-lanes.js'
import {planApproaches,tourTurns} from './tour-turns.js?v=33-road1'
import {fixThrough} from './yuraku-through.js'
// Travel is (dx,dz) in east/south metres. Its LEFT normal is (dz,-dx).
// Match the painted lines in tokyo-roads: a centre divider on wider
// streets, plus dashed lines at +/- one quarter on the four-lane roads.
const {min,max,abs,hypot}=Math;
export function leftLane(seg){
 if(!seg)return 0;
 const w=seg.width;
 if(w<5.5&&seg.oneway)return min(.38,max(.14,(w-3.4)*.22));
 const center=w>=11.72?w*.375-.16:w*.25-.16;
 return max(0,min(center,w*.5-1.28))
}

// Keep the correct deck at overpasses. Every straight leg is a partial
// or full graph edge. Its midpoint belongs to that edge even at forks.
export function roadFor(net,e){
 const x=(e.x+e.X)*.5,z=(e.z+e.Z)*.5,y=(e.y+e.Y)*.5;
 let best=Infinity,seg=null;
 for(const r of net.near(x,z,.35)){
  const dx=r.X-r.x,dz=r.Z-r.z,len=hypot(dx,dz);
  if(len<.001)continue;
  const t=max(0,min(1,((x-r.x)*dx+(z-r.z)*dz)/(len*len)));
  const err=hypot(x-r.x-t*dx,z-r.z-t*dz,2*(y-r.y-(r.Y-r.y)*t))+
   2*abs(e.dx*dz-e.dz*dx)/len;
  if(err<best){best=err;seg=r}
 }
 return best<.12?seg:null
}
function sample(e,d){
 return {x:e.x+d*e.dx+e.dz*e.left,z:e.z+d*e.dz-e.dx*e.left,y:e.y+d*e.slope,axis:e.start+d}
}
function join(a,b){
 const dot=a.dx*b.dx+a.dz*b.dz;
 // On tight left turns give the inside rear wheel room. A right turn
 // naturally uses the larger radius on the outside of the crossing.
 const cross=a.dx*b.dz-a.dz*b.dx;
 const ease=max(0,min(1,(1-dot)*1.5));
 const safe=e=>min(e.left,max(0,(e.seg?.width||5)*.5-3.05));
 const radius=e=>e.left+(safe(e)-e.left)*ease*(cross<0?1:.52);
 const l=radius(a),r=radius(b);
 const mean=(l+r)*.5/max(.94,1+dot);
 const diff=(l-r)*.5*ease/max(.65,1-dot);
 let x=mean*(a.dz+b.dz)+diff*(a.dz-b.dz);
 let z=-mean*(a.dx+b.dx)-diff*(a.dx-b.dx);
 // Clamp very short links to prevent a backwards centreline segment.
 const neck=min(a.seg?.width||7,b.seg?.width||7);
 const limit=neck<5.5&&dot>.72?max(.32,neck*.5-1.55):Infinity;
 const scale=min(1,.41*a.len/max(.01,-x*a.dx-z*a.dz),.41*b.len/max(.01,x*b.dx+z*b.dz),limit/max(.01,hypot(x,z)));
 return {x:b.x+x*scale,z:b.z+z*scale,y:b.y,axis:b.start}
}
// Treat a temporary flare or taper as one corridor. Optimise only
// lateral position, never change the road, height or navigation station.
function steadyLine(axis,path,line,preference){
 const edges=new Map(axis.map(e=>[e.index,e]))
 const through=(a,b)=>a?.seg?.name&&a.seg.name===b?.seg?.name&&
   a.seg.oneway===b.seg.oneway&&a.seg.width>=4.3&&b.seg.width>=4.3&&
   !!a.seg.bridge===!!b.seg.bridge&&!!a.seg.tunnel===!!b.seg.tunnel&&
   a.dx*b.dx+a.dz*b.dz>.925
 const nodes=path.map(e=>({x:e.x,y:e.y,z:e.z,d:e.axisStart}))
 const last=path.at(-1)
 nodes.push({x:last.X,y:last.Y,z:last.Z,d:last.axisStart+last.axisLength})
 const changes=[]
 for(let i=1;i<axis.length;i++){
  const a=axis[i-1],b=axis[i]
  if(a.approach==null&&through(a,b)&&abs(a.left-b.left)>1.2)changes.push(b.start)
 }
 if(!changes.length)return last.end
 const free=[],reach=48+24*preference
 let j=0
 for(let i=1;i<path.length;i++){
  const a=edges.get(path[i-1].index),b=edges.get(path[i].index),p=nodes[i]
  while(j<changes.length&&changes[j]<p.d-reach)j++
  if(j===changes.length||changes[j]>p.d+reach||!through(a,b)||p.d<12||last.axisStart-p.d<18)continue
  // Freeze the tangent on either side of actual turns or road changes.
  const before=edges.get(path[i-2]?.index),after=edges.get(path[i+1]?.index)
  if(pcGuide?.three.has(b.seg?.id))continue
  if(a.turnLane||b.turnLane||!through(before,a)||!through(b,after))continue
  if(a.len>30&&b.len>30&&a.seg.width<5.5&&b.seg.width<5.5&&a.dx*b.dx+a.dz*b.dz>.999)continue
  const u=a.dz+b.dz,v=-a.dx-b.dx,L=hypot(u,v),nx=u/L,nz=v/L
  let lo=-Infinity,hi=Infinity
  for(const e of [a,b]){
   const side=(p.x-e.x)*e.dz-(p.z-e.z)*e.dx
   const scale=nx*e.dz-nz*e.dx
   const clearance=e.seg.width*.5-1.39
   const low=e.seg.oneway?(min(a.seg.width,b.seg.width)<5.5?-.62:.25):1.36
   lo=max(lo,(low-side)/scale);hi=min(hi,(clearance-side)/scale)
  }
  if(lo>=hi)continue
  free.push({i,nx,nz,x:p.x,z:p.z,lo,hi})
 }
 // Shorten sideways detours by projecting towards the chord between
 // neighbours. A weak spring retains the nominal lane on long straights.
 for(let pass=0;pass<48;pass++)for(let k=0;k<free.length;k++){
  const {i,nx,nz,x,z,lo,hi}=free[pass%2?k:free.length-1-k]
  const a=nodes[i-1],b=nodes[i+1],p=nodes[i]
  const l=p.d-a.d,r=b.d-p.d,t=l/(l+r)
  const shift=((a.x+(b.x-a.x)*t-x)*nx+(a.z+(b.z-a.z)*t-z)*nz)/(1+l*r/(2400+3500*preference))
  const m=min(hi,max(lo,shift))
  p.x=x+m*nx;p.z=z+m*nz
 }
 let length=0
 for(let i=0;i<path.length;i++){
  const e=path[i],a=nodes[i],b=nodes[i+1]
  const step=line(a,b,length,e.seg,e.index)
  if(!step)return last.end
  nodes[i].step=step;length=step.end
 }
 for(let i=0;i<path.length;i++)Object.assign(path[i],nodes[i].step)
 return length
}
export function inLeftLane(net,axis,line,park=false,preference=.9){
 const path=[];
 let length=0;
 for(const e of axis){e.seg=roadFor(net,e);e.left=leftLane(e.seg)}
 // On an acute inside corner, the two kerb offsets can intersect
 // before the junction. Move into the inner left lane on the approach.
 for(let i=1;i<axis.length;i++){
  const a=axis[i-1],b=axis[i]
  if(a.dx*b.dx+a.dz*b.dz<-.35&&a.dx*b.dz<a.dz*b.dx){
   a.left=min(1.2,a.left);b.left=min(1.2,b.left)
  }
 }
 planApproaches(axis);planTurnLanes(axis);
 // Use the painted three-lane centre offsets up to the Eitai-dori turn.
 // Constrain this to the north gate's directed exit, including its last connector.
 if(pcGuide){
  const {left,throughTo}=pcGuide.north.drive
  const exit=axis.findIndex((e,i)=>e.seg?.id===5229&&axis[i-1]?.seg?.id===9777)
  if(exit>=0)for(let i=exit;i<axis.length;i++){
   const e=axis[i],id=e.seg?.id
   if(!pcGuide.three.has(id)&&id!==throughTo)break
   if(e.turnLane?.side===1){
    e.turnLane={...e.turnLane,from:left,to:-left}
    e.left=approachLane(e,e.start)
   }else e.left=left
   if(id===throughTo)break
  }
 }
 let prev=sample(axis[0],0);
 for(let i=0;i<axis.length;i++){
  const e=axis[i],next=axis[i+1];
  function add(p){
   // Blend the last metres toward the left edge, with a level tangent at rest.
   if(park){
    const last=axis.at(-1),remain=last.end-p.axis
    if(remain<16&&last.seg&&e.dx*last.dx+e.dz*last.dz>.96){
     const u=max(0,1-remain/16),amount=(last.seg.width*.5-1.19-last.left)*u*u*(3-2*u)
     p.x+=amount*last.dz;p.z-=amount*last.dx
    }
   }
   const step=line(prev,p,length,e.seg,e.index);
   if(!step)return;
   step.axisStart=prev.axis;step.axisLength=p.axis-prev.axis;
   if(e.approach!=null)step.mergeRight=true
   if(e.turnLane&&prev.axis>=e.turnLane.begin-24){
    step.turnSide=e.turnLane.side
    if(!path.length&&e.turnLane.direct)step.startLane=true
    if(!e.turnLane.direct&&prev.axis<e.turnLane.finish){
     step.mergeWidth=approachLane(e,prev.axis)-e.turnLane.to
     step.mergeStart=e.turnLane.begin
    }
   }
   path.push(step);length=step.end;prev=p
  }
  // Lock the lane along the straight portion, even if the next road is
  // narrower. Leave a short space either side of the crossing for turning.
  if(e.turnLane){
   const m=e.turnLane,ds=[]
   if(e.len>16)ds.push(min(10,e.len*.44),e.len-min(10,e.len*.44))
   if(m.begin-e.start>26&&ds.every(v=>abs(v-(m.begin-e.start-20))>2))ds.push(m.begin-e.start-20)
   for(let d=m.begin;d<m.finish+6;d+=6){
    const u=min(d,m.finish)-e.start
    if(u>2&&u<e.len-2&&ds.every(v=>abs(v-u)>2))ds.push(u)
   }
   for(const d of ds.sort((a,b)=>a-b))add(sample({...e,left:approachLane(e,e.start+d)},d))
  }else if(e.len>16){
   const gap=min(10,e.len*.44);
   add(sample(e,gap))
   if(e.approach!=null&&e.len>40){
    for(let j=1;j<=6;j++){
     const t=j/6, left=e.left+(e.approach-e.left)*t*t*(3-2*t)
     add(sample({...e,left},gap+(e.len-2*gap)*t))
    }
   }else add(sample(e,e.len-gap))
  }
  if(park&&!next&&e.len>7)add(sample(e,e.len-3))
  add(next?join({...e,left:e.approach??approachLane(e,e.end)},next):sample(e,e.len))
 }
 if(path.length)length=steadyLine(axis,path,line,preference)
 length=tourTurns(path,line,length)
 length=fixThrough(path,line,length,prepare)
 prepare(path,length)
 return {path,length}
}
// Convolve each tangent change with a compact parabolic kernel. This is
// its analytic double integral, so the position, tangent and curvature
// stay continuous even when two right turns share a very short connector.
// Keep the original station coordinate for navigation and landmark cues.
export function taxiPose(path,i,d){
 const e=path[i],along=d-e.start
 let x=e.x+e.dx*along,z=e.z+e.dz*along,y=e.y+e.slope*along
 let vx=e.dx,vz=e.dz,vy=e.slope,ax=0,az=0
 let j=i
 while(j>0&&path[j].start>d-10)--j
 for(let k=j+1;k<path.length;k++){
   const b=path[k],a=path[k-1],r=b.round,delta=d-b.start
   if(delta< -10)break
   if(abs(delta)>=r)continue
   const u=delta/r,dx=b.dx-a.dx,dz=b.dz-a.dz,dy=b.slope-a.slope
   const p=r*(.1875-.5*abs(u)+u*u*(.375-.0625*u*u))
   const v=(k>i ? .5 : -.5)+u*(.75-.25*u*u)
   const accel=.75*(1-u*u)/r
   x+=p*dx;z+=p*dz;y+=p*dy
   vx+=v*dx;vz+=v*dz;vy+=v*dy
   ax+=accel*dx;az+=accel*dz
 }
 const scale=hypot(vx,vz)
 return {x,y,z,scale,a:scale<.04?e.a:Math.atan2(vx,-vz),slope:vy/max(.3,scale),
   bend:abs(vx*az-vz*ax)/max(.0001,scale**3)}
}
function prepare(path,length){
 for(let i=1;i<path.length;i++){
   const a=path[i-1],b=path[i],cross=a.dx*b.dz-a.dz*b.dx
   const width=min(a.seg?.width||6,b.seg?.width||6)
   // Longer sweep for right turns in left-hand traffic. Keep inside
   // corners tighter on narrow roads and never move either endpoint.
   const room=b.tightRight?8.5:cross<0?min(8.1,max(6.8,width*1.05)):9.5
   b.round=min(room,b.start,length-b.start)
 }

 // Braking targets balance lateral acceleration (m/s²) and heading
 // rate (rad/s). Sample both apexes and the short links between them
 // because the sharpest section may fall between consecutive turns.
 for(let i=0;i+1<path.length;i++){
   const e=path[i],b=path[i+1]
   let bend=taxiPose(path,i,e.end).bend
   if(e.len<16)bend=max(bend,taxiPose(path,i,e.end-e.len*.5).bend)
   if(b.len<16)bend=max(bend,taxiPose(path,i+1,b.start+b.len*.5).bend)
   e.limit=bend>.006?max(1.15,min(Math.sqrt(2.05/bend),.68/bend)):Infinity
 }
}
