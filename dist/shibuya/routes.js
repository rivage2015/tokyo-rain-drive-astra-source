import {bypassEntry} from './ramp-fit.js';
// Control points measured on the PLATEAU carriageway layer.
// Traffic and lane offsets are for gameplay, not real traffic guidance.
const {sin,cos,hypot,atan2,min,max}=Math;
const slope=[[180,11],[157,8.2],[135,5.5],[115,4.9],[102,6.2],[87,9],[74,14.2],[53,21.8],[15,34.5],[-37,52.7],[-63,62.3],[-83,73.7],[-101,88.4],[-125,112],[-143,131],[-162,158],[-191,201],[-211,233],[-234,270],[-266,330],[-298,391],[-317,429]];
const bunkamura=[[113,5],[101,5],[87,4],[76,.1],[63,-7.4],[36,-20.8],[-8,-41.7],[-65,-68.9],[-110,-87.6],[-136,-98],[-151,-101],[-169,-94.7],[-202,-80.9],[-240,-64.5],[-266,-50.9],[-294,-37.7],[-317,-26.5],[-343,-6],[-378,23],[-401,37],[-435,59],[-469,77],[-517,105]];
const station=[[560,-36],[477,-20],[411,-6],[365,3.5],[343,6.5],[306,12.8],[271,16],[226,17.1],[199,15],[180,11]];
const jinnan=[[163,9],[176,9],[186,4],[191,-5],[199,-35],[209,-82],[210,-124],[210,-183],[210,-291],[210,-339],[212,-363],[218,-380],[233,-400],[254,-416],[274,-426],[299,-433],[318,-435],[327,-438],[331,-452],[334,-511]];
const meiji=[[330,-522],[330,-445],[332,-384],[338,-258],[344,-135],[349,-35],[355,4],[367,44],[386,96],[409,145],[426,174],[476,230],[542,300]];
const park=[[210,-132],[208,-145],[203,-156],[194,-163],[174,-184],[131,-226],[86,-271],[74,-286],[68,-304],[67,-349],[63,-414],[48,-490]];
const cross=[[187,11],[178,30],[166,64],[162,81],[167,110],[182,150],[197,190]];
const line=(...paths)=>paths.flat();
function trace(points,offset=0,reverse=false){
 const p=reverse?[...points].reverse():points,arr=[];let len=0;
 for(let k=1;k<p.length;k++){
   const a=p[k-1],b=p[k],prev=p[max(0,k-2)],next=p[min(p.length-1,k+1)];
   const span=hypot(a[0]-b[0],a[1]-b[1]),steps=Math.ceil(span/1.8);
   const tangent=(a,b)=>{const f=span/(hypot(b[0]-a[0],b[1]-a[1])||1);return [(b[0]-a[0])*f,(b[1]-a[1])*f]};
   let u=tangent(prev,b),v=tangent(a,next);
   for(let i=0;i<steps;i++){
     const t=i/steps,j=1-t;
     const at=n=>j*j*(1+2*t)*a[n]+t*t*(1+2*j)*b[n]+j*t*(j*u[n]-t*v[n]);
     arr.push({x:at(0),z:at(1)})
   }
 }
 arr.push({x:p.at(-1)[0],z:p.at(-1)[1]});
 return arr.map((point,i)=>{
    const a=arr[max(0,i-1)],b=arr[min(i+1,arr.length-1)];
    const angle=atan2(b.x-a.x,a.z-b.z);
    if(i)len+=hypot(point.x-arr[i-1].x,point.z-arr[i-1].z);
    return {x:point.x-cos(angle)*offset,z:point.z-sin(angle)*offset,a:angle,d:len};
 })
}
export function sample(path,d){
 let l=0,h=path.length-1;
 while(h-l>1){const mid=(l+h)>>1;if(path[mid].d<d)l=mid;else h=mid}
 const a=path[l],b=path[h],t=min(1,max(0,(d-a.d)/(b.d-a.d||1)));
 return {x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t,a:a.a+atan2(sin(b.a-a.a),cos(b.a-a.a))*t}
}
const dogen=line(station.slice(0,-1),slope),bunka=line(station.slice(0,-1),slope.slice(0,3),bunkamura),north=line(slope.slice(1,6).reverse(),jinnan);
export const guide=[dogen,bunka,north,meiji,park,cross].map(p=>trace(p));
export const trafficPaths=[trace(dogen,2.75,true),trace(bunka,2.3,true),trace(north,3.2),trace(meiji,4.2),trace(meiji,4.2,true),trace(dogen,2.1),trace(bunka,2.2)];
export const pursuit=trace(line(slope.slice(4),[[ -323,443],[-328,449],[-336,450],[-338,443],[-332,433]],slope.slice(0,-1).reverse(),station.slice(0,-1).reverse()),2.75);
export const boundary={x0:-930,x1:930,z0:-930,z1:930};
export function nearestLine(c,limit=16,angleLimit=1.5,preferred=null){
 let best=null,score=Infinity;
 for(let line of guide){
   if(preferred&&line!==preferred)continue;
   for(let i=0;i<line.length;i+=2){
     let p=line[i],dx=p.x-c.x,dz=p.z-c.z;
     if(Math.abs(dx)>limit||Math.abs(dz)>limit)continue;
     let d=hypot(dx,dz),dir=cos(p.a-c.a)>=0?1:-1;
     let phi=p.a+(dir===1?0:Math.PI),da=Math.abs(atan2(sin(phi-c.a),cos(phi-c.a)));
     if(da>angleLimit||d>limit||d+da*12>=score)continue;
     best={path:line,p,dir,phi,d};score=d+da*12;
   }
 }
 return best;
}
import {place as locate} from './places.js';
export const place=c=>locate(c,guide);

// Continuous scenic route from the hilltop via 109 and Dōgenzaka, looping
// back along the west side (R246, Yamate-dori, Bunkamura-dori).
const sakura=[[172,469],[176.7,452],[180.3,440],[185.7,422],[187.4,416],[187,409],[189.4,400],[195.3,385],[200,369],[205.6,357],[212.6,340],[222.4,315],[228.2,300],[231,290],[230,285],[225,276],[214,266],[203,243],[194,218],[185,188],[173,155],[163,126],[159,105],[157,82],[158,69],[167,40],[173,22],[172,16],[162,13.6],[139,8.6],[115,7.5]];
const highway=[[-302,406],[-304,414],[-311,422],[-322,430],[-338,445],[-357,468],[-385,509],[-416,558],[-447,596],[-477,620],[-515,645],[-548,660],[-596,678],[-680,706],[-735,726],[-781,741],[-798,745],[-807,743],[-811,734],[-812,710],[-813,667],[-811,635],[-803,601],[-790,563],[-774,522],[-758,478],[-724,396],[-697,332],[-685,290],[-683,264],[-685,236],[-690,212],[-691,199],[-687,193],[-676,188],[-655,180],[-638,171],[-615,157],[-553,123],[-512,99]];
const center=(pts,offset)=>pts.map(([x,z],i)=>{let a=pts[max(0,i-1)],b=pts[min(i+1,pts.length-1)],l=hypot(b[0]-a[0],b[1]-a[1]);return [x+(b[1]-a[1])*offset/l,z-(b[0]-a[0])*offset/l]});
export const scenic=trace(line(sakura,center(slope.slice(4,-1),2.5),highway,center(bunkamura.slice(1,-1).reverse(),1.85),[[103,3],[126,2],[155,5],[178,9]]));
const stops=[[187,410,'さくら坂'],[230,285,'さくら坂下'],[174,18,'スクランブル交差点'],[74,17,'106前'],[-211,233,'道玄坂上'],[-304,408,'国道246号'],[-810,725,'山手通り'],[-687,193,'松濤'],[-151,-102,'文化村通り'],[101,4,'106前'],[178,9,'スクランブル交差点']];
function mark(path,points){return points.map(([x,z,name],j)=>{
 const near=path.reduce((best,p,i)=>(j<4&&p.d>1200||j>7&&p.d<1200)?best:hypot(p.x-x,p.z-z)<hypot(best.x-x,best.z-z)?p:best,{x:1e4,z:1e4});
 return {d:near.d,name};
})}
export const checkpoints=mark(scenic,stops);

// Same climb and descent in the other direction. The two tours share the
// Sakurazaka approach. Mirror the lane offsets, not the map or the controls.
const otherSide=[
 [-304,401],[-305,410],[-309,418],[-321,425],[-328,431],
 ...center(highway.slice(4,16),-4),
 [-792,739],[-800,736],[-803,727],[-804,710],[-804,665],[-802,638],
 [-796,602],[-783,566],[-767,524],[-751,480],[-718,398],[-691,334],
 [-680,291],[-676,264],[-678,236],[-683,212],[-682,199],[-675,190],
 [-657,181],[-636,174],[-613,161],[-551,126]
];
export const viaBunka=trace(line(sakura,center(bunkamura.slice(1),1.6),
 otherSide.reverse(),center(slope.slice(4,-1).reverse(),1.95),[[115,2.4],[137,3],[158,5],[178,9]]));
export const bunkaStops=mark(viaBunka,[...stops.slice(0,3),[75,1,'106前'],
 [-149,-98,'文化村通り'],[-680,194,'松濤'],[-791,739,'玉川通り'],
 [-304,395,'道玄坂'],[-213,232,'道玄坂上'],[77,11,'106前'],stops.at(-1)]);

// Long arterial lanes between Route 246 and the western end of the loop.
const bypass=[[370,188],[321,208],[245,239],[187,261],[96,295],[-4,335],[-101,371],[-211,402],[-278,421],[-313,431],[-330,440],[-355,464],[-387,512],[-415,557],[-444,592],[-478,621],[-519,646],[-567,668],[-647,698],[-729,724],[-787,744],[-853,767],[-985,815]];
const west=[[-807,963],[-808,867],[-805,740],[-808,666],[-801,612],[-780,554],[-744,454],[-698,341],[-682,287],[-679,250],[-686,212],[-704,174],[-744,111],[-835,-21],[-917,-159]];
guide.push(trace(bypass),trace(west));
trafficPaths.push(bypassEntry(trace(bypass,5,true)),trace(west,4.8,true));
