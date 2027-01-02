import {leftLane} from './taxi-lane.js'
// Measured local street grade at the shared Shibuya entrance.
const entranceHeight=33.365015, entranceGrade=.044;
// A game-only continuous rise, tangent to ground at d=0 and to the existing crest at d=344.
export const entryGradeProfile=[[0,entranceHeight,entranceGrade],[55,36.6,.070],[160,43.2,.040],[344,46,0]];
// Clockwise Tokyo C1, metre coordinates about 35.6596 N 139.6985 E.
// OSM-derived C1 corridor (ODbL, see tokyo-data.html) and the local
// PLATEAU 2025 viaduct. Bypass the polygon extensions around the Budokan
// and Nihonbashi. The junction curves and grades are game interpolations.
import {boundary} from './ringpoly.js'
import {spans} from './viaduct-data.js'
export const entryLength=4500,loopLength=14800
const end=entryLength+loopLength,turn=2*Math.PI,step=2
const arcOf=(i,j)=>boundary.slice(j,i+1).reverse()
const ring=[...arcOf(150,9),[4820,-3340],...arcOf(525,445),
 [6650,-2840],[6810,-2775],[7020,-2760],[7140,-2785],...arcOf(437,150)]
const via=[[-635,683],[-562,657],...spans.slice(47).map(([x,z])=>[x-1.6,z-4.6]),
 [885,45],[1130,100],[1350,49],[1560,-38],[1750,-48],[1970,17],[2180,15],
 [2450,-125],[2720,-330],[3050,-478],[3340,-570],[3480,-665],ring[0]]
const mix=(a,b,t)=>a+(b-a)*t
const delta=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b))
const smooth=t=>t*t*t*(10+t*(6*t-15))
const dist=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1])
// Sample by distance in plan. The input is closed if its endpoints agree.
function uniform(path,count){
  const s=[0]
  for(let i=1;i<path.length;i++)s[i]=s[i-1]+dist(path[i-1],path[i])
  const line=[]
  for(let i=0,k=1;i<=count;i++){
    const d=s[s.length-1]*(i/count)
    while(s[k]<d)k++
    const t=(d-s[k-1])/(s[k]-s[k-1])
    const a=path[k-1],b=path[k]
    line.push([mix(a[0],b[0],t),mix(a[1],b[1],t)])
  }
  return {line,length:s[s.length-1]}
}
// Four symmetric moving averages yield a compact cubic smoothing kernel.
// Reflect the open ends through their endpoints to avoid flattening ramps.
function soften(path,n,closed,reach=31){
  let p=uniform(path,n).line
  for(let pass=0;pass<4;pass++){
    const q=[]
    let x=0,z=0
    function sum(i,sign){
      let point=p[i]
      if(!point){
        if(closed)point=p[(n+i)%n]
        else{
          const k=i<0?0:n, other=p[2*k-i]
          point=[2*p[k][0]-other[0],2*p[k][1]-other[1]]
        }
      }
      x+=sign*point[0];z+=sign*point[1]
    }
    for(let j=-reach;j<=reach;j++)sum(j,1)
    for(let i=0;i<=n;i++){
      q.push([x/(2*reach+1),z/(2*reach+1)])
      sum(i-reach,-1);sum(i+reach+1,1)
    }
    p=q
  }
  return p
}
const start=entryLength/step, count=loopLength/step
function layout(){
  const lap=uniform(soften(ring,count,true,19),count).line
  const ramp=uniform(soften(via,start,false,18),start).line
  for(let i=0;i<=120;i++){
    const j=start-i,t=smooth(i/120)
    for(let k=0;k<2;k++)ramp[j][k]=mix(lap[count-i][k],ramp[j][k],t)
  }
  const softenedRamp=soften(ramp,start,false,3)
  const spur=uniform(softenedRamp,start).line
  for(let i=1;i<=14;i++){
    const t=smooth(Math.max(0,(i-3)/11))
    for(let j=0;j<2;j++)spur[start-i][j]=mix(lap[count-i][j],spur[start-i][j],t)
  }
  const road=spur.slice(0,start).concat(lap)
  let prev=0
  for(let i=0;i<road.length;i++){
    const p=road[i?i-1:0],q=road[i+1]||road[start+1]
    const heading=Math.atan2(q[0]-p[0],p[1]-q[1])
    road[i][2]=prev+=delta(heading,prev)
    road[i][4]=step*Math.sin(prev);road[i][5]=-step*Math.cos(prev)
  }
  for(let i=1;i<road.length;i++){
    const next=road[i+1]?.[2]??road[start+1][2]+turn
    road[i][3]=(next-road[i-1][2])/(2*step)
  }
  road[0][3]=0
  return road
}
const road=layout()
export const cycle=d=>d<end?d:entryLength+(d-entryLength)%loopLength
export const cut=d=>d>=12200&&d<13720
// Left auxiliary lane alongside the C1 through lanes. Tapers are modelled.
export function auxiliary(d){
 const u=(a,b)=>smooth(Math.max(0,Math.min(1,(d-a)/(b-a))))
 return 3.54*(u(10660,10800)-u(11230,11350)+u(14200,14320)-u(14820,14960))
}

export const sections=[
  [0,'渋谷入口','Shibuya'],[2280,'高樹町','Takagicho'],[2810,'西麻布','Nishi-azabu'],
  [3510,'六本木','Roppongi'],[4500,'谷町JCT','Tanimachi'],[5470,'霞が関','Kasumigaseki'],
  [6710,'三宅坂JCT','Miyakezaka'],[8110,'代官町','Daikancho'],[8480,'北の丸','Kitanomaru'],
  [8950,'竹橋JCT','Takebashi'],[9660,'神田橋JCT','Kandabashi'],[10510,'日本橋','Nihonbashi'],
  [11240,'江戸橋JCT','Edobashi'],[12040,'宝町','Takaracho'],[12260,'京橋JCT','Kyobashi'],
  [12950,'銀座','Ginza'],[14320,'汐留','Shiodome'],[15400,'浜崎橋JCT','Hamazakibashi'],
  [16600,'芝公園','Shibakoen'],[17800,'一ノ橋JCT','Ichinohashi'],[18640,'飯倉','Iikura'],
  [end,'谷町JCT','Tanimachi']
].map(([d,name,en])=>({d,name,en}))
// Approximate open cut after the left bend, parallel to Uchibori-dori.
// Chainages are game distances, aligned to both road renderers.
export const KASUMI_OPEN=6260, CHIYODA_START=6368
const tunnels=[[5130,KASUMI_OPEN],[CHIYODA_START,7940],[8240,8426],[13720,14006],[18790,18899]]
// Absolute elevations. Quintic transitions give zero change in grade at
// each crest, trough and join, including the shared entry/finish point.
const profile=[[0,35],[344,46],[925,28],[1380,34],[1765,42],[2370,28],[2930,36],[3320,28],[3790,40],[4500,21],
  [5290,-2],[5690,6],[6210,-5],[6820,3],[7350,-2],[8110,10],[8430,6],
  [8900,16],[9440,8],[9920,17],[10470,9],[10940,20],[11600,7],[12230,-5],
  [12850,-3.4],[13300,-4],[13850,-7],[14700,14],[15400,23],[16070,10],[16670,16],
  [17300,9],[17900,18],[18780,9],[end,21]]
function indexAt(list,d){
  let lo=0,hi=list.length-1
  while(lo+1<hi){
    const mid=(lo+hi)>>1
    if(list[mid][0]<=d)lo=mid
    else hi=mid
  }
  return lo
}
const labels=sections.map(s=>[s.d,s.name])
// d is unbounded distance from Shibuya. lane is metres to the right.
// Heading stays unwrapped across laps. grade=dy/dd, curve=da/dd.
export function loopAt(d,lane=0,shiba=shibaTour){
  const laps=d<end?0:Math.floor((d-entryLength)/loopLength)
  d-=laps*loopLength
  const u=Math.max(0,d)/step, i=Math.min(road.length-2,Math.floor(u)),w=u-i
  const p=road[i],q=road[i+1]
  // Hermite interpolation keeps the direction and tangent continuous
  // even as the camera follows the car through the 2 m samples.
  const b=w*w*(3-2*w),c=w*(1-w)*(1-w),e=-w*w*(1-w)
  const a=mix(p[2],q[2],b)+step*(p[3]*c+q[3]*e)+turn*laps
  const curve=(q[2]-p[2])*6*w*(1-w)/step+p[3]*(1-w)*(1-3*w)+q[3]*w*(3*w-2)
  const dx=Math.sin(a),right=Math.cos(a),back=Math.min(0,d)
  // On the Shibakoen itinerary the main viaduct spans the local road at
  // Akabanebashi. Keep the approach high enough for the road and its lights.
  const span=shiba&&d>=16670&&d<17900
  const j=indexAt(profile,span?16670:d),m=profile[j],n=profile[j+(span?2:1)]
  const h=n[0]-m[0],t=Math.max(0,(d-m[0])/h)
  // Meet the surface lane at its measured height and grade; then
  // ease into the existing viaduct profile over the first 120 m.
  let y=mix(m[1],n[1],smooth(t)),grade=(n[1]-m[1])*30*t*t*(1-t)*(1-t)/h;
  if(d<0){y=entranceHeight+entranceGrade*d;grade=entranceGrade}
  else if(d<344){
    // Game-only vertical alignment: curb-level tangent, then a single continuous
    // rise to the old crest. No dip or abrupt grade change at the scene handoff.
    const k=indexAt(entryGradeProfile,d),A=entryGradeProfile[k],B=entryGradeProfile[k+1],L=B[0]-A[0],u=(d-A[0])/L,v=1-u;
    y=A[1]+(B[1]-A[1])*u*u*(3-2*u)+L*(A[2]*u*v*v-B[2]*u*u*v);
    grade=(B[1]-A[1])*6*u*v/L+A[2]*v*(1-3*u)+B[2]*u*(3*u-2);
  }
  return {x:mix(p[0],q[0],b)+p[4]*c+q[4]*e+lane*right+back*dx,
    y,z:mix(p[1],q[1],b)+p[5]*c+q[5]*e+lane*dx-back*right,
    a,grade,curve,
    tunnel:tunnels.some(([begin,end])=>d>=begin&&d<end),name:labels[indexAt(labels,d)][1]}
}

// A single station axis drives the scenery, traffic, map and camera.
// The sports route still takes Ginza. A taxi continues on C1 to Shibakoen.
export const GINZA_START=12940, GINZA_END=13500
export const SHIBA_START=16300, SHIBA_END=17240
// Midpoint of northbound segment 7295 of 桜田通り after 赤羽橋南.
export const shibaLanding=[4220.9,524.55,-.036347621018987634]
export let tourRoad=false,shibaTour=false,branchStart=GINZA_START,branchEnd=GINZA_END
const exits=[]
export function setTourRoad(on,shiba=false){
  tourRoad=!!on
  shibaTour=tourRoad&&!!shiba
  branchStart=shibaTour?SHIBA_START:GINZA_START
  branchEnd=shibaTour?SHIBA_END:GINZA_END
}
export function laneSplit(d,shiba=shibaTour){
  const start=shiba?SHIBA_START:GINZA_START
  return -13.6*smooth(Math.min(1,Math.max(0,(d-start)/170)))
}
function makeExit(shiba){
  const start=shiba?SHIBA_START:GINZA_START,end=shiba?SHIBA_END:GINZA_END
  // Descend on the left of C1 before bending under both carriageways.
  // Ginza instead climbs from the cut to Harumi-dori.
  const bend=shiba?16960:13210,A=loopAt(bend,laneSplit(bend,shiba),shiba)
  const [x,z,heading]=shiba?shibaLanding:[6331.698,-965.098,-.76071182]
  const angle=turn+heading
  // Match the taxi's left lane and the city road elevation at handoff.
  const shift=1.78-leftLane({width:shiba?7.5:10.5,oneway:true})
  const B=[x+shift*Math.cos(angle),z+shift*Math.sin(angle)]
  const arc=[]
  function segment(a,from,b,to,out,into){
    const P=[a[0]+out*Math.sin(from),a[1]-out*Math.cos(from)]
    const Q=[b[0]-into*Math.sin(to),b[1]+into*Math.cos(to)]
    for(let i=arc.length?1:0;i<=512;i++){
      const u=i/512,v=1-u
      arc.push(a.map((x,k)=>x*v*v*v+3*P[k]*v*v*u+3*Q[k]*v*u*u+b[k]*u*u*u))
    }
  }
  if(shiba){
    // Continue south of the main deck to Akabanebashi-minami. The
    // right turn carries the taxi into the northbound Sakurada-dori lane.
    const corner=[4257,612],approach=turn-1.10
    segment([A.x,A.z],A.a,corner,approach,55,60)
    segment(corner,approach,B,angle,37,52)
  }else segment([A.x,A.z],A.a,B,angle,150,39)
  const rounded=uniform(arc,(end-bend)/step).line,points=[]
  for(let d=start;d<=end;d+=step){
    const p=loopAt(d,laneSplit(d,shiba),shiba)
    const [x,z]=d<bend?[p.x,p.z]:rounded[(d-bend)/step]
    const y=mix(p.y,shiba?4.767289400100709:4.07,smooth(Math.max(0,Math.min(1,(d-start-120)/(shiba?720:310)))))
    const tail=shiba?Math.max(0,1-(end-d)/40):0;
    points.push({x,z,y:y-.006282877*(end-d)*tail*tail})
  }
  const first=loopAt(start)
  for(let i=0;i<points.length;i++){
    const p=points[i],l=points[i-1],r=points[i+1]
    p.a=!l?first.a:!r?angle:turn+Math.atan2(r.x-l.x,l.z-r.z)
    p.grade=!l?first.grade:!r?(shiba?.006282877:0):(r.y-l.y)/(step*2)
  }
  for(let i=0;i<points.length;i++)points[i].curve=!i?first.curve:
    i===points.length-1?0:(points[i+1].a-points[i-1].a)/(step*2)
  return points
}

export function at(d,lane=0){
  return tourRoad?exitAt(d,lane):loopAt(d,lane)
}
export function exitAt(d,lane=0,shiba=shibaTour){
  const start=shiba?SHIBA_START:GINZA_START,end=shiba?SHIBA_END:GINZA_END
  if(d<start||d>end+800)return loopAt(d,lane,shiba)
  const exit=exits[+shiba]??=makeExit(shiba)
  const ahead=Math.max(0,d-end),u=(d-start-ahead)/step
  const i=Math.min(exit.length-2,Math.floor(u)),t=u-i,p=exit[i],q=exit[i+1]
  const a=mix(p.a,q.a,t),s=Math.sin(a),c=Math.cos(a)
  return {x:mix(p.x,q.x,t)+c*lane+ahead*s,z:mix(p.z,q.z,t)+s*lane-ahead*c,y:mix(p.y,q.y,t),
    a,grade:mix(p.grade,q.grade,t),curve:mix(p.curve,q.curve,t),tunnel:false,
    name:shiba?(d<start+160?'芝公園出口 分岐':d<end-50?'芝公園出口':'桜田通り'):
      d<start+160?'銀座出口 分岐':d<end-50?'銀座出口':'晴海通り'}
}
