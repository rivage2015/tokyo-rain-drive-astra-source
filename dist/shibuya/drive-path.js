// Distances are metres. The navigation graph is a road surface, so choose
// the lane inside each cross-section before deriving the speed profile.
import {sample,trafficPaths,guide} from './routes.js';
import {isRoad,isBuilding,width} from './geo.js';
import {paintGrid} from './road-field.js';
import {roadRoom,room} from './glide.js';
const {sin,cos,atan2,abs,sqrt,hypot,min,max,PI}=Math;
export const clip=(v,l,h)=>max(l,min(h,v)),wrap=a=>atan2(sin(a),cos(a));
const dist=(p,q)=>hypot(p.x-q.x,p.z-q.z);
const shift=(p,r)=>({x:p.x+cos(p.a)*r,z:p.z+sin(p.a)*r});
const forward=(p,r)=>({x:p.x+sin(p.a)*r,z:p.z-cos(p.a)*r});
const bearing=(p,q)=>atan2(q.x-p.x,p.z-q.z);


// Separating axes for the actual body and mirrors with a small safety margin.
// The result is positive for disjoint cars, in metres along the clearest axis.
export function separation(a,b){
  const x=b.x-a.x,z=b.z-a.z;
  if(abs(x)>8||abs(z)>8)return max(abs(x),abs(z))-5;
  const ax=sin(a.a),az=-cos(a.a),bx=sin(b.a),bz=-cos(b.a);
  const u=abs(ax*bx+az*bz),v=abs(ax*bz-az*bx);
  const l=a.kind===1?2.09:2.38,m=b.kind===1?2.09:2.38,w=1.095;
  return max(abs(x*ax+z*az)-l-m*u-w*v,abs(z*ax-x*az)-w-m*v-w*u,
             abs(x*bx+z*bz)-m-l*u-w*v,abs(z*bx-x*bz)-w-l*v-w*u);
}

let lanes;
function opposing(p){
  // Spatial index of traffic lanes, used only at route changes.
  const tile=(x,z)=>Math.floor(x/12)+256*Math.floor(z/12);
  if(!lanes){
    lanes=new Map();
    for(const lane of trafficPaths)for(const v of lane){
      const k=tile(v.x,v.z);
      if(!lanes.has(k))lanes.set(k,[]);
      lanes.get(k).push(v);
    }
  }
  const k=tile(p.x,p.z),sources=[];
  for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
    const list=lanes.get(k+i+j*256);
    if(!list)continue;
    for(const v of list){
      const dx=v.x-p.x,dz=v.z-p.z;
      if(cos(v.a-p.a)>-.78||abs(dx*sin(p.a)-dz*cos(p.a))>1.15)continue;
      const lateral=dx*cos(p.a)+dz*sin(p.a);
      if(abs(lateral)<12)sources.push(lateral);
    }
  }
  return sources;
}
// Read the same signed cross section used to render the orange line. The
// sign of the guide itself can run either way, so measure across our own
// heading. Ignore crossing streets and holes where paint is interrupted.
function paintedCenter(p,left,right){
  const grid=paintGrid();
  const at=off=>{
    const v=shift(p,off);
    const k=((Math.floor(v.z*2)+2048)*width+Math.floor(v.x*2)+2048)*4;
    return grid[k+3]>112&&grid[k]>141?(grid[k+2]-128)/24:null;
  };
  let center=null;
  for(let off=-min(9,left);off<=min(9,right);off+=.5){
    const v=at(off);
    if(v==null||abs(v)>.52)continue;
    const low=at(off-1.5),high=at(off+1.5);
    if(low==null||high==null||abs(high-low)<2.45)continue;
    const mark=off-v*3/(high-low);
    if(center==null||abs(mark)<abs(center))center=mark;
  }
  return center;
}
function lanePath(route,parked,taxi,soft){
  const original=route.path,len=original.at(-1).d;
  const count=max(1,Math.ceil(len/1.3)),rows=[];
  for(let i=0;i<=count;i++){
    const d=len*i/count, p=sample(original,d);
    p.a=bearing(sample(original,d-3.8),sample(original,d+3.8));
    const prev=rows[i-1],options=[],opp=opposing(p);
    const near=parked.filter(b=>dist(b,p)<12);
    let left=0,right=0;
    if(isRoad(p.x,p.z)){
      while(left<11&&isLane(shift(p,-left-.5)))left+=.5;
      while(right<11&&isLane(shift(p,right+.5)))right+=.5;
    }
    const mark=taxi?paintedCenter(p,left,right):null;
    const center=(right-left)*.5;
    const preferred=mark!=null?mark-1.69:taxi?clip(center-min(4.9,max(0,(left+right-2.5)*.26)),-7.5,4):clip(center-(left+right)*.204,-3.3,1.2);
    const span=i?i===count&&!taxi?5:17:0;
    for(let j=-span;j<=span;j++){
      const off=j*.5,q=shift(p,off),r=roadRoom(q.x,q.z);
      if(off&&(!isRoad(q.x,q.z)||off< -left||off>right))continue;
      q.a=p.a;q.off=off;
      let weight=.26*(off-preferred)**2+.045*off*off+3.1*max(0,1.54-r)**2;
      if(mark!=null){
        // The 1.86 m wide cab needs one mirror's clearance on both sides.
        const side=mark-off;
        weight+=2.5*(off-preferred)**2+175*max(0,1.51-side)**2;
      }else if(i===count)weight+=off*off*2;
      for(const v of opp){
        weight+=min(22,max(0,3.5-abs(off-v))**2*6.8);
        if(v+left>3.4&&off>v)weight+=8;
      }
      for(const b of near){
        const gap=separation(q,b);
        if(gap<1.15)weight+=max(0,1.15-gap)**2*25;
      }
      if(prev){
        let best=Infinity;
        for(const from of prev){
          const diff=off-from.off;
          const cost=from.cost+diff*diff*(6.5+8*soft)+max(0,abs(diff)-1)**2*(26+18*soft)+
            (from.prev&&diff*(from.off-from.prev.off)<0?soft*3:0);
          if(cost<best){best=cost;q.prev=from}
        }
        weight+=best;
      }
      q.cost=weight;options.push(q);
    }
    rows.push(options);
  }
  let best=rows.at(-1).reduce((a,b)=>a.cost<b.cost?a:b);
  const path=[];
  for(;best;best=best.prev)path.push({x:best.x,z:best.z,a:best.a});
  return path.reverse();
}
function isLane(p){return isRoad(p.x,p.z)}
// Reserve space for the inside rear wheel and the outside front corner.
// Spread a correction along adjoining samples so a tight bend stays round.
function roundTour(path,parked){
 for(let pass=0;pass<16;pass++){
  const next=path.slice();
  for(let i=1;i<path.length-1;i++){
   const p=path[i],a=path[i-1],b=path[i+1];
   const r=roadRoom(p.x,p.z),margin=min(1.72,r+.18);
   const dx=(a.x+b.x-2*p.x)*.39,dz=(a.z+b.z-2*p.z)*.39;
   let x=p.x+dx,z=p.z+dz;
   const gap=margin-roadRoom(x,z);
   if(gap>0){
    const u=roadRoom(x+.42,z)-roadRoom(x-.42,z),v=roadRoom(x,z+.42)-roadRoom(x,z-.42);
    const boost=min(.36,gap)/max(.08,hypot(u,v));x+=u*boost;z+=v*boost;
   }
   const q={x,z,a:bearing(a,b)};
   if(roadRoom(x,z)>=min(r,1.31)&&canUse(q,p,parked))next[i]=q;
  }
  for(let i=1;i<path.length-1;i++)path[i]=next[i];
 }
}
function canUse(p,before,parked){
  if(!isLane(p)&&isLane(before)||room(p.x,p.z)<min(.95,room(before.x,before.z)))return false;
  if(roadRoom(p.x,p.z)<min(1.02,roadRoom(before.x,before.z)))return false;
  for(const b of parked)if(abs(b.x-p.x)<7&&abs(b.z-p.z)<7&&separation(p,b)<min(.64,separation(before,b)))return false;
  return true;
}
function soften(path,parked,start=0){
  for(const span of [1,2,3,3,2,2,1,1,1]){
    for(let i=start+1;i<path.length-1;i++){
      const n=min(i-start,span,path.length-1-i),a=path[i-n],b=path[i+n],p=path[i];
      const v={x:p.x*.52+(a.x+b.x)*.24,z:p.z*.52+(a.z+b.z)*.24,a:bearing(a,b)};
      if(canUse(v,p,parked))path[i]=v;
    }
  }
}
// Keep the corner smoother from cutting across a painted center line.
// Spread the correction into the junction, where the paint has a gap.
function settleLane(path,parked){
  for(let pass=0;pass<4;pass++){
    const offsets=new Float32Array(path.length),directions=path.map((p,i)=>bearing(path[max(0,i-2)],path[min(path.length-1,i+2)]));
    for(let i=1;i<path.length;i++){
      const p={...path[i],a:directions[i]};
      const mark=paintedCenter(p,5,3);
      if(mark==null||mark>1.52)continue;
      const need=max(-1.3,mark-1.65);
      for(let k=max(1,i-8);k<min(path.length,i+9);k++){
        const f=1-Math.abs(i-k)/9;
        offsets[k]=min(offsets[k],need*f*f*(3-2*f));
      }
    }
    for(let i=1;i<path.length;i++){
      if(!offsets[i])continue;
      const p=path[i],a=directions[i],q={...shift({...p,a},offsets[i]),a};
      if(canUse(q,p,parked))path[i]=q;
    }
  }
}
function arc(path,r,angle,gear=1,stop=false){
  const c=path.at(-1),n=Math.ceil(abs(r*angle)/.65);
  const radius=r*gear*Math.sign(angle);
  for(let i=1;i<=n;i++){
    const a=c.a+angle*i/n;
    path.push({x:c.x+radius*(cos(c.a)-cos(a)),z:c.z+radius*(sin(c.a)-sin(a)),a:wrap(a),gear});
  }
  if(stop)path.at(-1).stop=true;
}
function curve(a,b){
  // Tangent-continuous join from the car's real heading, including after a
  // U-turn. The body is never spun in place or teleported onto a route.
  const len=dist(a,b),n=max(2,Math.ceil(len/.84));
  const p=forward(a,len*.39),q=forward(b,-len*.35),arr=[];
  for(let i=1;i<n;i++){
    const t=i/n,j=1-t;
    const at=k=>j*j*j*a[k]+3*t*j*j*p[k]+3*t*t*j*q[k]+t*t*t*b[k];
    arr.push({x:at('x'),z:at('z')});
  }
  return arr;
}
function depart(c,path,parked){
  const look=path[min(7,path.length-1)],turn=wrap(bearing(c,look)-c.a);
  const options=[[{x:c.x,z:c.z,a:c.a}]];
  if(abs(turn)>1.32){
    for(const side of [1,-1]){
      for(const r of [4.6,3.9,3.35,2.9]){
        const u=[{...options[0][0]}];arc(u,r,side*PI);options.push(u);
      }
      for(const r of [3.5,2.8]){
        const u=[{...options[0][0]}];
        arc(u,r,side*PI/3,1,true);arc(u,r,side*PI/3,-1,true);arc(u,r,side*PI/3);
        options.push(u);
      }
    }
  }
  let best=Infinity,result=path;
  const candidates=new Set([4,7,10,13,16].map(i=>min(path.length-1,i)));
  for(const option of options)for(const i of candidates){
    const a=option.at(-1),b=path[i];
    if(option.length===1&&abs(turn)>2.04)continue;
    const join=[...option,...curve(a,b),b];
    let cost=.12*i+(option.length>1?(option.some(v=>v.stop)?32:1):0);
    if(option.length>1&&!option.some(v=>v.stop)){
      const lateral=dist(option[0],a);
      cost+=max(0,8.4-lateral)*1.65;
    }
    let yaw=a.a;
    for(let j=1;j<join.length;j++){
      const p=join[j],q=join[j-1],step=dist(p,q);
      if(j>=option.length){
        const head=bearing(q,p);
        cost+=abs(wrap(head-yaw))**2*38;
        if(option.length>1&&j>option.length+1){
          for(const lane of opposing({x:p.x,z:p.z,a:head}))cost+=max(0,3-abs(lane))*1.6;
        }
        yaw=head;
        if(j<join.length-1)p.a=bearing(q,join[j+1]);
      }
      cost+=step*.18+max(0,1.14-roadRoom(p.x,p.z))**2*2;
      cost+=max(0,1.2-room(p.x,p.z))**2*420;
      for(const b of parked)if(abs(b.x-p.x)<7&&abs(b.z-p.z)<7)cost+=max(0,.74-separation(p,b))**2*240;
    }
    cost+=abs(wrap(b.a-yaw))**2*30;
    if(cost<best){best=cost;result=join.concat(path.slice(i+1))}
  }
  return result;
}

export function measure(path,start=0,exitSpeed=0,brisk=false){
  for(let i=start;i<path.length;i++){
    const p=path[i];
    p.d=i?path[i-1].d+dist(p,path[i-1]):0;
    if(i&&!p.gear){
      const end=min(path.length-1,i+1);
      p.a=bearing(path[i-1],path[end]);
    }
  }
  // Use lateral acceleration to set curve speed, followed by a backwards
  // braking pass. Narrow roads and parking manoeuvres get lower limits.
  let ahead=exitSpeed;
  for(let i=path.length-1;i>=start;i--){
    const p=path[i],q=path[min(path.length-1,i+1)],k=path[max(0,i-1)];
    const curvature=abs(wrap(q.a-k.a))/max(.12,q.d-k.d);
    const width=roadRoom(p.x,p.z);
    const cap=p.gear? (p.gear===-1?1.52:2.58) : width<1.26?4.25:width<2.05?6.8:brisk?60/3.6:10.83;
    ahead=p.limit=p.stop?0:min(cap,sqrt(1.96/max(.001,curvature)),sqrt(ahead*ahead+4.45*(q.d-p.d)));
  }
  return path;
}
// The eastbound stop at 106 and the recommended ride share the same lane.
// The first road's survey line runs west and the second runs south.
function nearLane(index,d){
  const p=sample(guide[index],d);
  if(index===0)p.a=wrap(p.a+PI);
  return {...shift(p,-1.68),a:p.a};
}
export function taxiStand(){return nearLane(0,463.6)}
function approachRamp(c,west=false){
  const path=[{x:c.x,z:c.z,a:c.a}];
  function connect(b){path.push(...curve(path.at(-1),b),b)}
  if(west){
    for(let d=465;d<=1070;d++){
      const p=sample(guide[0],d)
      path.push({...shift(p,-(1.85+2.72*Math.max(0,(510-d)/45))),a:p.a})
    }
    connect({x:-318,z:443,a:-2.64})
  }else{
  for(let d=462.6;d>=215;d--)path.push(nearLane(0,d));
  connect(nearLane(3,541));
  for(let d=542;d<=672;d++)path.push(nearLane(3,d));
  }
  // Route 246 to Shinsen. Follow the westbound corridor, then swing
  // around onto the eastbound approach, clear of the viaduct piers.
  const pts=[[416,169],[395,181],[323,211],[267,237],[223,256],[184,273],[128,297],[32,336],
    [-63,372],[-164,400],[-266,427],[-314,445],[-350,480],[-544,668],[-581,684],[-710,730],
    [-765,750],[-786,750],[-796,741],[-789,729],[-761,724],[-694,702]]
  const entry={x:-635.59,z:681.32,a:1.23237}
  // The west approach has already merged at (-318,443), past point 11.
  for(let i=west?12:0;i<pts.length;i++){
    // Use the outer lane centre, 1.5 lane widths from the yellow line.
    // Blend only on the wide approaches, outside the marked through lane.
    if(!west&&i===1){
      for(let d=0;d<=120;d+=6){
        const p=sample(guide[6],d),t=clip((d-54)/78,0,1);
        const offset=4.98+1.92*t*t*(3-2*t);
        connect({...shift(p,-offset),a:wrap(p.a-atan2(1.92*6*t*(1-t),78))});
      }
      i=4;
    }
    // Across the Shinsen bend the road paint and oncoming traffic both
    // follow guide[6]. A chord here cuts across both opposing lanes.
    if(!west&&i===11){
      // Ease onto the same outer lane before the bend, and leave it
      // gradually. Short chords here used to introduce two steering reversals.
      for(let d=750;d<=1110;d+=6){
        const p=sample(guide[6],d);
        const span=d<810?74:80,t=clip((d<810?810-d:d-1034)/span,0,1);
        const offset=4.95+4.60*t*t*(3-2*t);
        connect({...shift(p,-offset),a:wrap(p.a+atan2(4.60*6*t*(1-t)*(d<810?1:-1),span))});
      }
      i=15;
    }
    if(!west&&i===16){
      // A single tangent arc keeps the outside front corner clear of the kerb.
      const angle=entry.a-PI,r=10.6;
      for(let j=0;j<=32;j++){
        const a=angle+PI*j/32;
        const p={x:-762-r*cos(a),z:736.25-r*sin(a),a};
        if(j===0)connect(p);else path.push(p);
      }
      i=21;
    }
    if(i===13){
      for(let d=834;d<=1026;d+=12){
        const p=sample(guide[6],d);
        connect({...shift(p,-2.35),a:p.a});
      }
    }
    const [x,z]=pts[i],b=pts[i+1]||[entry.x,entry.z],a=pts[i-1]||[410,150]
    const heading=i===12?atan2(-85,-87):i===13?atan2(-87,-57):atan2(b[0]-a[0],a[1]-b[1]);
    connect({x,z,a:heading})
  }
  connect(entry);
  // The street controller hands off eight metres before the path end.
  connect({...forward(entry,8),a:entry.a});
  return measure(path);
}
// Immutable reference line for scheduled rides. Signal phase, frame rate
// and the positions of traffic can change the pace but never the road.
let scheduled;
export function shibuyaApproach(){
  if(!scheduled){
    const route=approachRamp(taxiStand());
    // Same exact line and original relaxed limits. Only the broad straight
    // segments get a higher target, with the same bend/braking envelope.
    const rapid=measure(route.map(p=>({...p})),0,0,true);
    scheduled=Object.freeze(route.map((p,i)=>Object.freeze({...p,fastLimit:rapid[i].limit})));
  }
  return scheduled;
}
export function drivingPath(c,route,parked,taxi=false,toExpress=false,soft=0){
  if(!taxi&&toExpress&&dist(c,{x:102,z:11})<.1)return approachRamp(c,true);
  if(taxi&&toExpress&&dist(c,taxiStand())<.1&&abs(wrap(c.a-taxiStand().a))<.05)return shibuyaApproach();
  const path=lanePath(route,parked,taxi,taxi?soft:0);
  if(!route.through)soften(path,parked);
  if(taxi)settleLane(path,parked);
  if(route.through)roundTour(path,parked);
  for(let i=1;i<path.length;i++)path[i].a=bearing(path[i-1],path[min(i+1,path.length-1)]);
  const combined=depart(c,path,parked);
  return measure(combined.filter((p,i,a)=>!i||dist(p,a[i-1])>.025),0,route.through?3:0);
}
