import {pcGuide} from './road-guide.js'
import {northWorld} from './north-lines.js?v=33-road1'
// Only match the directed sequence. Retain the route stations used by
// narration, signals, and the map even when the driven length changes.
export function planApproaches(axis){
 const ids=axis.map(e=>e.seg?.id)
 for(let i=0;i<axis.length;i++){
  const match=(...seq)=>seq.every((id,k)=>ids[i+k]===id)
  // Iwaidabashi southbound: the deck widens for turning traffic.
  // Carry the approach tangent across the three bridge edges only
  // when the route continues straight onto Iwaida-dori.
  if(match(5949,9825,9826,9827,9828,9829,3703,3704,7970)){
   for(let k=i+1;k<=i+3;k++)axis[k].left=axis[i].left
  }
  // KITTE: the same through lane continues inside the wider plaza.
  if(match(4762,5523,5522,5521,5520,5519,5211)||
     match(5211,5519,5520,5521,5522,5523,4762)){
   for(let k=i+1;k<=i+5;k++)axis[k].left=axis[i].left
  }
  // Marunouchi northbound. Follow the left lane as the approach opens,
  // then use the long straight to move into the right-turn pocket.
  if(match(5207,5206,1205)){
   if(ids[i-1]===5208){
    axis[i-1].left=3.9
    if(ids[i-2]===5209){
     axis[i-2].left=3.52
     if(ids[i-3]===5210)axis[i-3].left=2.84
    }
   }
   axis[i].left=3.9
   axis[i].approach=axis[i+1].left=1.35
  }
  // Sotobori: bypass the temporary flare and its short exit taper.
  if(match(8241,9158,9159,9160,6824,4131)){
   for(let k=i+1;k<=i+4;k++)axis[k].left=axis[i].left
  }
  // Daimyo-koji: turn into the inner lane leading to the narrow section.
  if(match(8430,10031,10030,10029,10028,10027,10026,611,610,4782)){
   for(let k=i+1;k<=i+6;k++)axis[k].left=axis[k].seg.width/8
  }
  // Follow the same through lane past the Forum to the next narrowing.
  // The Forum waypoint splits edge 10016 in two.
  if(match(4782,10006,10007,10008,10009,10010,10011,10012,10013,10014,
           10015,10016,10016,10017,10018,10019,10020,10021,4758,4771)){
   for(let k=i+1;k<=i+17;k++)axis[k].left=axis[i].left
   axis[i+18].left=axis[i+19].left
  }
  // Keep the entry line until the planned right-turn approach starts.
  if(match(10596,10872,10873,10874,10875,10876,10591,10971)){
   for(let k=i+1;k<=i+3;k++)axis[k].left=axis[i].left
  }
  // Move over along Edo-dori, before the first set of stop bars.
  if(match(10874,10875,10876,10591,10971)){
   for(let k=i+1;k<=i+3;k++)axis[k].left=axis[k].seg.width/8
   axis[i].approach=axis[i+1].left
  }
 }
}
export function tourTurns(path,line,length){
 const nodes=path.map(e=>({x:e.x,z:e.z,y:e.y}))
 const last=path.at(-1)
 if(!last)return length
 nodes.push({x:last.x+last.dx*last.len,y:last.y+last.slope*last.len,z:last.z+last.dz*last.len})
 let changed=false
 // Match the directed subpath (including repeated edge IDs) independently
 // of route progress or start point. Keep signals, axis distances and heights.
 const drive=pcGuide?.north.drive
 const start=drive?path.findIndex((e,i)=>e.seg?.id===drive.edges[0]&&drive.edges.every((id,j)=>path[i+j]?.seg?.id===id)):-1
 if(start>=0){
  drive.uv.forEach(([u,v],j)=>{
   const [x,z]=northWorld(u,v)
   Object.assign(nodes[start+j],{x,z})
  })
  changed=true
 }
 for(let i=1;i<path.length;i++){
  const id=k=>path[k]?.seg?.id
  // Tight 3.7 m one-way alleys. The usual right sweep clips the
  // inside kerb at these three Muromachi turns and before Kamiyacho.
  const from=id(i-1),to=id(i)
  if((from===10739&&to===10459)||(from===10763&&to===10742)||
     (from===10747&&to===10434)||(from===3204&&to===9702)){
   const a=path[i-1],b=path[i],dot=a.dx*b.dx+a.dz*b.dz
   if(a.seg.oneway&&b.seg.oneway&&a.dx*b.dz-a.dz*b.dx>.9&&b.start>10&&length-b.start>10){
    // Offset both tangents left, intersect them at the corner and
    // taper over the adjacent control points. Preserve route stations.
    const offset=from===3204?.57:.51,t=offset/(1+dot)
    nodes[i].x+=t*(a.dz+b.dz)
    nodes[i].z-=t*(a.dx+b.dx)
    for(const sign of [-1,1]){
     const e=sign<0?a:b
     for(let j=i+sign;j>0&&j<path.length;j+=sign){
      const u=Math.abs(path[j].start-b.start)/22
      if(u>=1)break
      const shift=offset*(1-u*u*(3-2*u))
      nodes[j].x+=shift*e.dz
      nodes[j].z-=shift*e.dx
     }
    }
    b.tightRight=true
    changed=true
   }
  }
  // Join the tangent of the existing north kerb to the outbound curve.
  if(start<0&&id(i-1)===1206&&id(i)===1207&&id(i+1)===8477&&id(i+2)===8478&&id(i+3)===9774&&id(i+4)===9775){
   const points=[[6076.5,-2573.1],[6084.8,-2571.5],[6095.8,-2569.48],[6108.1,-2567.59],[6112.4,-2567.38]]
   if(id(i+5)===9776&&id(i+6)===9777&&id(i+7)===5229){
    points.push([6116.76,-2567.95],[6121.1,-2569.69],[6125.75,-2572.28])
   }
   points.forEach(([x,z],k)=>Object.assign(nodes[i+k],{x,z}))
   changed=true
  }
  // The short cross street is represented by two square corners.
  // Replace their vertices with tangent control points for one sweep.
  if(id(i-1)===6003&&id(i)===741&&id(i+1)===4009){
   const a=nodes[i],b=nodes[i+1],e=path[i],r=e.len*.5
   // Intersection of the tangents of two 90 degree arcs. Round these
   // two vertices together using the same curvature filter as the taxi.
   for(const [p,sign] of [[a,1],[b,-1]]){
    p.x+=e.dx*sign*(-1.05)-e.dz*(r-3.3)
    p.z+=e.dz*sign*(-1.05)+e.dx*(r-3.3)
   }
   changed=true
  }
 }
 if(!changed)return length
 let distance=0
 for(let i=0;i<path.length;i++){
  const e=path[i],step=line(nodes[i],nodes[i+1],distance,e.seg,e.index)
  Object.assign(e,step)
  distance=e.end
 }
 return distance
}
