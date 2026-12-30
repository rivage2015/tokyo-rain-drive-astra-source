// The planner uses the same 50 cm carriageway grid as the collision solver.
// Only road nodes get A* records. The mesh and search buffers are reused
// between taps and replans, including the renderer's signed kerb field.
import {cells,width,isRoad} from './geo.js';
import {paintGrid} from './road-field.js';
import {boundary} from './routes.js';

const step=1.5, size=1242, origin=-930.75; // one empty guard row on each side
const delta=[1,size,1+size,size-1,-1,-size,-1-size,1-size];
const pos=(x,z)=>(Math.floor(z*2)+2048)*width+Math.floor(x*2)+2048;
const world=i=>origin+step*i;
const {abs,min,max,floor,hypot}=Math;
let field,grid;

// Allow one spare 50 cm cell on all sides where the plaza is wide enough.
function barrier(k,pad){
  return cells[k]===4||pad&&(cells[k-1]===4||cells[k+1]===4||cells[k-width]===4||cells[k+width]===4||
    cells[k-width-1]===4||cells[k-width+1]===4||cells[k+width-1]===4||cells[k+width+1]===4);
}
// Exact traversal of the underlying half-metre raster. Do not cut a corner
// across a divider, even when both segment endpoints are on the road.
function clear(a,b,margin=0,access=false){
  if(access){
    // The curved frontage of 109 extends beyond the building raster.
    const dx=b.x-a.x,dz=b.z-a.z,x=48.95-a.x,z=4.94-a.z;
    const t=max(0,min(1,(dx*x+dz*z)/(dx*dx+dz*dz||1)));
    if((x-t*dx)**2+(z-t*dz)**2<=(5.865+margin*.5)**2)return false;
  }
  const x=a.x*2,z=a.z*2,dx=b.x*2-x,dz=b.z*2-z;
  let i=floor(x),j=floor(z),u=floor(b.x*2),v=floor(b.z*2);
  const sx=dx>=0?1:-1,sz=dz>=0?1:-1;
  let tx=dx?(i+(sx>0?1:0)-x)/dx:Infinity;
  let tz=dz?(j+(sz>0?1:0)-z)/dz:Infinity;
  const ix=1/abs(dx),iz=1/abs(dz);
  for(;;){
    const k=(j+2048)*width+i+2048;
    if(access ? barrier(k,margin) : (cells[k]!==1||field[k*4]<128+margin))return false;
    if(i===u&&j===v)return true;
    if(access&&i!==u&&j!==v&&abs(tx-tz)<1e-9&&
       (barrier(k+sx,margin)||barrier(k+sz*width,margin)))return false;
    if(j===v||i!==u&&tx<=tz){
      if(!access&&tx===tz&&cells[k+sz*width]!==1)return false;
      i+=sx;tx+=ix;
    }else{j+=sz;tz+=iz}
  }
}

function makeGrid(){
  field=paintGrid();
  const id=new Int32Array(size*size);
  let count=1;
  for(let z=1;z<size-1;z++){
    let p=pos(world(1),world(z)),q=z*size+1;
    for(let x=1;x<size-1;x++,p+=3,q++){
      if(cells[p]===1&&field[p*4]>=133)id[q]=count++;
    }
  }
  const point=new Int32Array(count),links=new Uint8Array(count);
  const cost=new Float32Array(count),index=new Int32Array(count);
  const dir=[1,width,width+1,width-1];
  for(let q=0;q<id.length;q++){
    const n=id[q];if(!n)continue;
    point[n]=q;
    const p=pos(world(q%size),world(floor(q/size)));
    // Prefer broad carriageways and the centre of a narrow street.
    const room=field[p*4]-128;
    cost[n]=1+max(0,62-room)*.003+max(0,31-room)**2*.0023;
    for(let d=0;d<4;d++){
      const m=id[q+delta[d]];
      if(!m)continue;
      const h=dir[d];
      if(cells[p+h]!==1||cells[p+2*h]!==1)continue;
      if(d>=2){
        const side=h-width;
        if(cells[p+side]!==1||cells[p+width]!==1||
          cells[p+h+side]!==1||cells[p+h+width]!==1||
          cells[p+2*h+side]!==1||cells[p+2*h+width]!==1)continue;
      }
      links[n]|=1<<d;links[m]|=16<<d;
    }
  }
  // Label connected components once, so a tap in a building, an isolated
  // parking lot or outside the playable area always snaps to a reachable road.
  const component=new Int32Array(count),heap=new Int32Array(count+1);
  let main=0,largest=0;
  for(let n=1;n<count;n++){
    if(component[n])continue;
    let len=1;heap[0]=n;component[n]=n;
    for(let i=0;i<len;i++){
      const k=heap[i],q=point[k],mask=links[k];
      for(let d=0;d<8;d++)if(mask&(1<<d)){
        const m=id[q+delta[d]];
        if(!component[m]){heap[len++]=m;component[m]=n}
      }
    }
    if(len>largest){main=n;largest=len}
  }
  return {id,links,point,cost,component,main,heap,index,
    score:new Float32Array(count),length:new Float32Array(count),prev:new Int32Array(count)};
}
function xy(q){return {x:world(q%size),z:world(floor(q/size))}}
function snap(p,start){
  const {id,component,main}=grid;
  const x=Math.round((p.x-origin)/step),z=Math.round((p.z-origin)/step);
  const on=isRoad(p.x,p.z);
  let best=Infinity,node=0;
  // Expanding squares normally find the node inside three rings. Penalise
  // snapping onto the very lip of a pavement rather than a drivable line.
  function visit(i,j){
    const n=id[j*size+i];
    if(!n||component[n]!==main)return;
    const xx=world(i),zz=world(j),r=field[pos(xx,zz)*4]-128;
    const dx=xx-p.x,dz=zz-p.z;
    const d=Math.sqrt(dx*dx+dz*dz)+(start ? .001 : .008)*max(0,21-r)**2;
    if(d>=best||on&&!clear(p,{x:xx,z:zz})&&d<3)return;
    node=n;best=d;
  }
  for(let r=0;r<size&&best>=(r-.5)*step;r++){
    const x0=max(1,x-r),x1=min(size-2,x+r);
    if(z-r>0&&z-r<size-1)for(let i=x0;i<=x1;i++)visit(i,z-r);
    if(r&&z+r<size-1&&z+r>0)for(let i=x0;i<=x1;i++)visit(i,z+r);
    for(let j=max(1,z-r+1);j<=min(size-2,z+r-1);j++){
      if(x-r>0)visit(x-r,j);
      if(x+r<size-1)visit(x+r,j);
    }
  }
  return node;
}

// Leave the plaza on a short, unobstructed approach. Only the approach
// can cross non-road cells; all subsequent routing stays on the street graph.
function approach(a,nearest){
  if(!clear(a,a,0,true))return null;
  if(clear(a,a,1,true)){
    const route=accessPath(a,nearest,1);
    if(route)return route;
  }
  return accessPath(a,nearest,0);
}
function accessPath(a,nearest,pad){
  const {point,id,heap,component,main}=grid;
  const target=xy(point[nearest]);
  if(clear(a,target,pad,true))return {node:nearest,via:[a,target]};

  // A wall can separate the closest street from an otherwise open plaza.
  // Flood just the local lattice, reusing the idle A* heap as a FIFO.
  const prev=new Map();
  let tail=0;
  function visit(q,from,p){
    if(prev.has(q)||q<size||q>=size*(size-1)||q%size===0||q%size===size-1)return;
    const b=xy(q);
    if(!clear(p,b,pad,true))return;
    prev.set(q,from);heap[tail++]=q;
  }
  const seed=Math.round((a.z-origin)/step)*size+Math.round((a.x-origin)/step);
  visit(seed,0,a);
  for(const d of delta)visit(seed+d,0,a);
  for(let head=0;head<tail&&head<4096;head++){
    const q=heap[head],node=id[q],p=xy(q);
    if(node&&component[node]===main){
      // Pull the polyline straight until the next corner masks the exit.
      const via=[p];
      for(let k=prev.get(q);k;k=prev.get(k)){
        const next=prev.get(k);
        if(!clear(via.at(-1),next?xy(next):a,pad,true))via.push(xy(k));
      }
      via.push(a);
      return {node,via:via.reverse()};
    }
    for(const d of delta)visit(q+d,q,p);
  }
  return null;
}

function search(start,end){
  const {id,point,heap,index,links,cost,score,length,prev}=grid;
  const target=point[end],tx=target%size,tz=floor(target/size);
  index.fill(0);length[start]=0;prev[start]=0;
  let len=1;
  heap[1]=start;index[start]=1;
  while(len){
    const n=heap[1],last=heap[len--];
    index[n]=-1;
    if(n===end){
      const path=[];
      for(let i=n;i;i=prev[i])path.push(xy(point[i]));
      return path.reverse();
    }
    if(len){
      let k=1;
      while(2*k<=len){
        let c=k*2;
        if(c<len&&score[heap[c+1]]<score[heap[c]])c++;
        if(score[last]<=score[heap[c]])break;
        heap[k]=heap[c];index[heap[k]]=k;k=c;
      }
      heap[k]=last;index[last]=k;
    }
    const q=point[n],mask=links[n];
    for(let d=0;d<8;d++)if(mask&(1<<d)){
      const r=q+delta[d],m=id[r];
      let k=index[m];if(k<0)continue;
      const g=length[n]+(cost[n]+cost[m])*((d&2)?Math.SQRT1_2:.5);
      if(k&&g>=length[m])continue;
      const dx=abs(tx-r%size),dz=abs(tz-floor(r/size));
      // A lightly weighted octile heuristic keeps long cross-city searches
      // responsive on mobile. The guide is not intended as a shortest path.
      score[m]=g+1.10*(max(dx,dz)+.41421356*min(dx,dz));
      length[m]=g;prev[m]=n;
      if(!k)k=++len;
      while(k>1&&score[heap[k>>1]]>score[m]){
        heap[k]=heap[k>>1];index[heap[k]]=k;k>>=1;
      }
      heap[k]=m;index[m]=k;
    }
  }
  return null;
}

function smooth(points){
  // Round staircase turns at several scales, accepting a move only if both
  // of the new adjoining segments stay clear of the kerb.
  for(const radius of [1,1,2,3,4,2,1]){
    for(let i=1;i<points.length-1;i++){
      const k=min(radius,i,points.length-1-i),p=points[i],a=points[i-k],b=points[i+k];
      const v={x:p.x*.5+(a.x+b.x)*.25,z:p.z*.5+(a.z+b.z)*.25};
      const room=min(22,field[pos(p.x,p.z)*4]-128);
      if(clear(points[i-1],v,room)&&clear(v,points[i+1],room))points[i]=v;
    }
  }
  // Remove residual grid steps on gently curving streets. Preserve the
  // clearance around tight corners that the steering assist relies on.
  const span=4;
  for(const radius of [1,2,2,1,1]){
    for(let i=span;i<points.length-span;i++){
      const p=points[i],u=points[i-span],w=points[i+span];
      const dx=p.x-u.x,dz=p.z-u.z,ex=w.x-p.x,ez=w.z-p.z;
      if(dx*ex+dz*ez<.89*hypot(dx,dz)*hypot(ex,ez))continue;
      const a=points[i-radius],b=points[i+radius];
      const v={x:p.x*.5+(a.x+b.x)*.25,z:p.z*.5+(a.z+b.z)*.25};
      if(clear(points[i-1],v,17)&&clear(v,points[i+1],17))points[i]=v;
    }
  }
  const path=[points[0]];
  for(let i=1;i<points.length;i++){
    const p=points[i],prev=points[i-1];
    const d=hypot(p.x-prev.x,p.z-prev.z);
    if(d>2){
      const mid={x:(p.x+prev.x)*.5,z:(p.z+prev.z)*.5};
      path.push(mid);
    }
    if(i+1<points.length&&hypot(path.at(-1).x-p.x,path.at(-1).z-p.z)<.88&&
       hypot(path.at(-1).x-points[i+1].x,path.at(-1).z-points[i+1].z)<=2&&
       clear(path.at(-1),points[i+1],10))continue;
    path.push(p);
  }
  return path;
}

function measure(path){
  let d=0;
  for(let i=0;i<path.length;i++){
    const a=path[max(0,i-1)],b=path[min(path.length-1,i+1)],p=path[i];
    if(i)d+=hypot(p.x-a.x,p.z-a.z);
    p.a=Math.atan2(b.x-a.x,a.z-b.z);p.d=d;
  }
}

export function planRoute(from,to){
  if(!from||!to||![from.x,from.z,to.x,to.z].every(Number.isFinite))return null;
  grid??=makeGrid();
  const inside=p=>({x:max(boundary.x0,min(boundary.x1,p.x)),z:max(boundary.z0,min(boundary.z1,p.z))});
  const a=inside(from),b=inside(to),nearest=snap(a,true),end=snap(b,false);
  if(!nearest||!end)return null;
  const street=isRoad(a.x,a.z)&&clear(a,xy(grid.point[nearest]));
  const access=street?null:approach(a,nearest),start=access?.node||nearest;
  const points=search(start,end);
  if(!points)return null;
  if(street)points[0]=a;
  if(isRoad(b.x,b.z)&&field[pos(b.x,b.z)*4]>=143&&clear(points.at(-1),b))points.push(b);
  // Moving the first point off the lattice must not invalidate the next edge.
  if(points.length>1&&!clear(points[0],points[1]))points.splice(1,0,xy(grid.point[start]));
  if(points.length>1&&hypot(points.at(-1).x-points.at(-2).x,points.at(-1).z-points.at(-2).z)<.05)points.pop();
  const path=smooth(points),goal=path.at(-1);
  // Keep the road endpoint fixed during smoothing. The recovery action
  // uses its new index so it still takes the car directly to a street.
  const lead=[];
  if(access){
    for(let i=1;i<access.via.length;i++){
      const p=access.via[i-1],q=access.via[i],dx=q.x-p.x,dz=q.z-p.z;
      const n=Math.ceil(hypot(dx,dz)/step);
      for(let j=0;j<n;j++)lead.push({x:p.x+dx*j/n,z:p.z+dz*j/n});
    }
    path.unshift(...lead);
  }
  measure(path);
  return {path,start:0,x:goal.x,z:goal.z,roadStart:lead.length,disconnected:!street&&!access};
}
