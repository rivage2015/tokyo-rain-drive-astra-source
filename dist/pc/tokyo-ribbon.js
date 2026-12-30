// Distances are stations on the driver's path, independent of the road graph.
// Only bend windows need a dense set of samples. Build once per destination.
const {min,max,hypot,ceil,cos,sin}=Math;
export function makeRibbon(path,pose){
  const strip=[];
  const append=(i,d)=>{
    const p=pose(i,d);
    strip.push({x:p.x,y:p.y,z:p.z,d,nx:cos(p.a),nz:sin(p.a),slope:p.slope});
  };
  for(let i=0;i<path.length;i++){
    const e=path[i];
    e.firstPoint=strip.length;
    const bend=min(10,e.len*.5),n=ceil(bend/.55);
    for(let j=0;j<n;j++)append(i,e.start+bend*j/n);
    const span=e.len-2*bend,steps=ceil(span/8);
    for(let j=0;j<steps;j++)append(i,e.start+bend+span*j/steps);
    for(let j=n;j>0;j--)append(i,e.end-bend*j/n);
  }
  append(path.length-1,path.at(-1).end);
  return strip;
}

// Share a cross-section at every joint. The two sides stay welded even as
// the strip wraps around a tight taxi U-turn. Don't leave paint behind.
export function traceRibbon(s,range,step,emit){
  const strip=s.laneRoute;
  if(!strip||s.laneIndex>=strip.length-1)return;
  let first=true,left=range;
  for(let i=s.laneIndex;i+1<strip.length&&left>0;i++){
    const p=strip[i],q=strip[i+1],dx=q.x-p.x,dz=q.z-p.z,len=hypot(dx,dz);
    if(len<.0001)continue;
    const start=first?max(0,min(1,(s.laneD-p.d)/(q.d-p.d))):0;
    const end=min(1,start+left/len),size=(end-start)*len;
    if(size<.0001)continue;
    const n=ceil(size/step);
    for(let j=first?0:1;j<=n;j++){
      const t=start+(end-start)*j/n;
      const nx=p.nx+t*(q.nx-p.nx),nz=p.nz+t*(q.nz-p.nz);
      const scale=1/max(.001,hypot(nx,nz));
      emit(p.x+dx*t,p.y+(q.y-p.y)*t,p.z+dz*t,nx*scale,nz*scale);
    }
    first=false;left-=size;
  }
}
