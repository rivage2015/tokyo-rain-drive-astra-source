import {roomMotion,moveFace} from './cafe-motion.js?v=club2'
import {map as onBridge,across,along} from './nihonbashi-frame.js';
import {plazaMaterial,stationPlate} from './plaza-reflection.js'
import {hibiyaRamp} from './hibiya-ramp.js'
import {hibiyaEdge,hibiyaPark} from './hibiya-park.js'
import {zojoFront,zojoClear} from './zojo-front.js'
import {shibaUnderpass,shibaClear,shibaWall} from './shiba-underpass.js'
import {reverseWall,shopWall} from './shop-wall.js'
import {stationGlass} from './ginza-mirror.js';
import {greetingArms} from './akiba-wave.js'
import {akiba} from "./akiba.js"
let akibaReady=false
export function loadAkiba(x,z){if(!akibaReady&&x>5870&&z< -3950){akibaReady=true;akiba({quad,glow,texture,local,ground,plantTree},addPoly)}}
import {facadeJobs} from './facade-jobs.js'
import {facadeCache} from './facade-cache.js';
import {showaDeck} from './showa-deck.js'
import {stationWalk} from './ginza-night.js';
import {moats} from './moat-scenes.js';
import {forecourt} from './shiba-steel.js'
import {footTown} from './shiba-foot.js'
import {stationFronts,stationClear} from './station-fronts.js';
import {stationSquare} from './station-square.js';
import {marunouchiStation,marunouchiClear} from './marunouchi-station.js';
import {stationSkyline} from './station-skyline.js';
let skyline=[],stationCells=[];
let stationBuilding=false,kitteBuilding=false;
import {depthGlass} from './facade-depth.js';
import {survey,elevations,elevationSteps,plantTree} from './route-blocks.js';
import {hotel} from './hotel.js';
import {kitte} from './kitte.js';
import {seikoHouse} from './wako.js';
import {crossingBlocks} from './ginza-blocks.js';
import {ginzaAvenue,avenueSkip} from './ginza-avenue.js';
import {ginzaStreet} from './ginza-street.js';
import {sixDepth} from './ginza-six.js';
import {trainPart,windowTrain,offset as railOffset} from './yuraku-cars.js'
import {yurakucho,railClear} from './yurakucho.js';
import {lanterns,hiddenPaper,paperLevels} from './lanterns.js?v=eitai-crest1';
// Both renderers use these elevations, footprints, sign faces and camera marks.
import * as T from './three.js';
import {ground} from './altitude.js';
import {districts} from './district-data.js';
import {ginza,skip} from './ginza.js';
import {budokan} from './budokan.js';
import {budokanApron} from './budokan-apron.js';
import {nihon,omitIDs,muromachiForecourt} from './nihon.js';
import {bridge,bridgeSouth,bridgeCorner,nihonApron} from './bridge.js';
import {forum,forumFront,forumTree} from './forum.js';
import {rainyCafe} from './cafe.js?v=club2';
const {floor,round,min,max,hypot,cos,sin,PI}=Math;
const base=ground(4649,-3745),entrance=[7016.62,-3305.70],cafeY=ground(...entrance);
const key=(x,z)=>x*30000+z;
const rows=new Set(),built=new Map(),omit=new Set([...skip,...omitIDs,...avenueSkip,228048809]);
const cells=new Map(),surfaces=new Map();
const standard=[[.0002,.9998],[.9998,.9998],[.9998,.0002],[.0002,.0002]];
function texture(id,w,h,paint){surfaces.set(id,{w,h,paint})}
function batch(x,z){
 const id=key(floor(x/64),floor(z/64));
 let b=cells.get(id);
 if(!b){b={x:floor(x/64)*64+32,z:floor(z/64)*64+32,q:[],glow:[],r:47};cells.set(id,b)}
 return b;
}
// Keep the original mesh order and CPU scene. Only the high preset requests
// the replacement kit. Both profiles share the survey and collisions.
let avenueBuilding=false,recording=false,target=null,pcKit,loading,models;
const sites=[];
export function prepareGinza(){
 return loading??=import('./pc-ginza.js').then(m=>{pcKit=m;return true}).catch(err=>{
  loading=null;console.warn('Ginza high detail unavailable',err);return false
 })
}
function corner(draw,id,path,y,h){
 if(id)sites.push({id,path,y,h});
 recording=true;try{draw()}finally{recording=false}
}
function buildModels(net){
 const api={quad,texture,glow,local,ground,net};
 const result=[];
 try{
   pcKit.textures(texture);
   for(const site of sites){
    const [x,z]=site.path?.[Math.floor(site.path.length/2)]??[6017,-1320];
    target={x,z,q:[],glow:[],r:0,pc:true};
    pcKit.build(api,site);
    result.push(target);
   }
   return result
 }finally{target=null}
}
// Pack a single static structure in one cell across tile boundaries.
// The enclosing radius is still expanded for every corner below.
function anchored(x,z){
 const cell=batch(x,z);
 return (a,b,c,d,col,tex,uv,leaf)=>quad(a,b,c,d,col,tex,uv,leaf,true,cell)
}
function quad(a,b,c,d,col=0xffffff,tex=null,uv=standard,leaf=0,tightBounds=false,owner){
 const v=[a,b,c,d],cell=target||owner||batch((a[0]+b[0]+c[0]+d[0])/4,(a[2]+b[2]+c[2]+d[2])/4);
 let detail=0;
 if(avenueBuilding&&!tex){
   const thickness=min(hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]),hypot(b[0]-c[0],b[1]-c[1],b[2]-c[2]));
   if(thickness<.25)detail=thickness
 }
 if(stationBuilding||kitteBuilding){
   cell.marunouchi=true;
   if(stationBuilding){cell.stationFirst??=cell.q.length;cell.stationEnd=cell.q.length+1}
   // Tiny untextured stone returns, bronze rails and mortar may be
   // dropped by the CPU renderer when they occupy less than one pixel.
   const span=Math.max(...[0,1,2].map(j=>Math.max(...v.map(p=>p[j]))-Math.min(...v.map(p=>p[j]))));
   if(!tex&&span<.36)detail=span;
   if(kitteBuilding&&!tex){const edge=(a,b)=>hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);const thickness=Math.min(edge(a,b),edge(b,c));if(thickness>0&&thickness<.22)detail=thickness;}
 }
 // Tight, conservative spheres for small details. Skip off-screen foliage and
 // fixtures before texture sampling, including above and behind the visitor.
 let radius=0
 if(tightBounds){
  const x=(a[0]+c[0])*.5,y=(a[1]+c[1])*.5,z=(a[2]+c[2])*.5
  for(const p of v)radius=max(radius,(p[0]-x)**2+(p[1]-y)**2+(p[2]-z)**2)
  radius=Math.sqrt(radius)+.00001
  // Leave out individual relief details too small to resolve at distance.
  if(uv[0][3]!=null)detail=radius*2
 }
 if(target&&!tex)tex='pcStone';
 if(tex&&surfaces.get(tex)?.paint.steps)(cell.facades??=new Set()).add(tex);
 cell.q.push([v.map((p,i)=>[p[0],p[1],p[2],...uv[i]]),col,tex,leaf,detail,radius]);
 if(recording){cell.ginza=true;cell.q.at(-1)[6]=true}
 for(const p of v)cell.r=max(cell.r,hypot(p[0]-cell.x,p[2]-cell.z));
}
function glow(x,y,z,color,size=2){
 const cell=target||batch(x,z),point={x,y,z,color,gain:min(1.12,size*.34),size};
 if(recording){cell.ginza=true;point.corner=true}
 cell.glow.push(point)
}
function local(x,y,z,nx=0,nz=1,emit=quad){
 const point=([u,h,v])=>[x+nz*u+nx*v,y+h,z-nx*u+nz*v];
 return {quad:(a,b,c,d,...r)=>emit(point(a),point(b),point(c),point(d),...r),texture,
   glow:(a,b,c,...r)=>glow(...point([a,b,c]),...r),point}
}
// A rigid rotation: the old rounded direction shortened a 10 m walk by 2.8 mm.
const norm=Math.hypot(.96,.279),frontX=-.96/norm,frontZ=-.279/norm
const outside=local(entrance[0],cafeY,entrance[1],frontX,frontZ);
export const cafePoint=outside.point;
const musicPoses=roomMotion(cafePoint)
// Only the taxi exit and walking controller supply camera positions.
export function sightCam(cam,s){
 const v=s.sight
 if(!v)return
 const {x,y,z,tx,ty,tz,walkFov}=v,dist=hypot(tx-x,tz-z)
 cam.position.set(x,y,z)
 cam.rotation.set(Math.atan2(ty-y,dist)-s.pitch,-Math.atan2(tx-x,z-tz)-s.orbit,0,'YXZ')
 cam.fov=max(20,min(123,(walkFov||72)*(s.zoom||1)))
 cam.updateProjectionMatrix();cam.updateMatrixWorld()
}
function border(p,x,z){
 let inside=false;
 for(let k=0,j=p.length-1;k<p.length;j=k++){
  const a=p[k],b=p[j];if((a[1]>z)!==(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])inside=!inside
 }
 return inside;
}
function addPoly(p,h){
 let a=1e5,b=-1e5,c=a,d=b;
 for(const [x,z] of p){a=min(a,x);b=max(b,x);c=min(c,z);d=max(d,z)}
 for(let i=floor((a-11)/12);i<=floor((b+11)/12);i++)for(let j=floor((c-11)/12);j<=floor((d+11)/12);j++){
  const k=key(i,j);rows.add(k);
  if(b<12*i||d<12*j||a>12*i+12||c>12*j+12)continue;
  if(!built.has(k))built.set(k,[]);built.get(k).push({p,h});
 }
}
// Leave the palace gate approaches free of generic roadside shops.
function moatApproach(x,z){
 if(x<4880||x>5700||z< -3460||z> -1930)return false
 return (x>4900&&x<5020&&z> -2115&&z< -1970)||
   (x>5505&&x<5676&&z> -2964&&z< -2848)||
   (x>5306&&x<5413&&z> -3450&&z< -3310)
}
export function keepClear(x,z){
 if(hibiyaEdge(x,z)||zojoClear(x,z)||nihonApron(x,z))return true
 if(x>6100&&x<7040&&z< -3990&&z> -4950)return true
 return marunouchiClear(x,z)||moatApproach(x,z)||muromachiForecourt(x,z)||forecourt(x,z)||stationClear(x,z)||forumFront(x,z)||railClear(x,z)||rows.has(key(floor(x/12),floor(z/12)))||nearBridge(x,z)||(x-4649)**2+(z+3745)**2<109*109;
}
export function nearBridge(x,z){
 return Math.abs(across(x,z))<60&&Math.abs(along(x,z))<29;
}
export function inBuilding(x,z,y){
 if(shibaWall(x,z,y))return true
 const v=built.get(key(floor(x/12),floor(z/12)));
 return v&&v.some(o=>y<o.h&&border(o.p,x,z))
}
// Keep procedural street trees off the café footprint, apron and approach.
const [eastLampX,,eastLampZ]=onBridge(13.84,0,0)
const clearings=[
 [7021, -3301, 19],
 [7018, -3311, 13],
 [7019, -3290, 13],
 [4269.875887997362, 127.34202734386385, 26],
 [4274.858467035178, 126.92500680250714, 26],
 [4247, 113, 26],
 [4252.08353066608, 116.1871171875253, 26],
 [5988, -1281, 26],
 [6020, -1261, 26],
 [6049, -1294, 13],
 [6022.6, -1323, 26],
 [5906, -1135, 26],
 [6210.5, -1154.1, 13],
 [6277.9, -1005.05, 13],
 [6256, -1076, 26],
 [6353.85, -1595.02, 13],
 [6020.4, -1260.3, 13],
 [eastLampX,eastLampZ,13],
 [6832, -2906, 26],
 [6805, -2981, 26],
 [6786.2, -3037.2, 26],
 [6831, -2997.5, 26],
 [6918.5, -3005.6, 26],
 [6853, -2935, 26],
 [6871.9, -3058.2, 13],
 [6897.962303608769, -3075.3221051502574, 26],
 [6906.524050677196, -3080.6578419443904, 26],
 [6906.231931006992, -3084.5164383340484, 26],
 [6732.48, -3161.67, 26],
 [6109, -2415, 26],
 [6312, -2308, 26],
 [5423, -797, 26],
 [4649, -3745, 26]
]
export function protectView(x,z){
 if(forumTree(x,z))return false
 if(shibaClear(x,z)||nihonApron(x,z,true))return true
 return marunouchiClear(x,z)||moatApproach(x,z)||muromachiForecourt(x,z)||forecourt(x,z)||stationClear(x,z)||forumFront(x,z)||railClear(x,z)||nearBridge(x,z)||clearings.some(([cx,cz,r])=>Math.abs(x-cx)<r&&Math.abs(z-cz)<r)||
  (x-4649)**2+(z+3745)**2<105**2||hypot(x-6022,z+1289)<38;
}
// Curb level glass, shadowed mullions, office floors and roof lights.
function storefront(g,n){
 const W=512,H=768,box=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
 let seed=881*n+143;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const gradient=(y,h,...cs)=>{const l=g.createLinearGradient(0,y,0,y+h);cs.forEach((c,i)=>l.addColorStop(i/(cs.length-1),c));return l};
 const tint=['#464357','#4d5463','#2e3445','#3a414d','#202638','#413f48','#374251','#313c47'][n];
 const bands=['#e1cfad','#fff0d4','#fec898','#b4d7ee','#aadadd','#ffefd0','#cab196','#ffe3b0'];
 box(0,0,W,H,tint);
 for(let i=0;i<10;i++){
  let y=i*67,open=rand()<.46;
  box(0,y+7,W,53,'#0c121e');
  for(let j=0;j<10;j++){
   const x=j*51.2,lit=open&&rand()<.8;
   box(x+2,y+10,47,49,lit?gradient(y+8,50,bands[n],n%2?'#717886':'#987963','#263046'):gradient(y+8,50,'#3b435b','#1a2333','#121328'));
   box(x+5,y+12,39,2,lit?'#fffae7':'#5a6485');box(x+6,y+16,1,40,'#b5daff44');
   if(rand()<.62)box(x+rand()*18,y+39,17,19,'#0d172b88');
   box(x+3,y+42,45,1,'#151c2b');
   if(n===3||n===5)for(let k=0;k<11;k++)box(x+3,y+11+k*3,45,1,'#10182859');
   if(n%3===1)box(x,y,3,67,'#8994a8')
  }
  box(0,y+60,W,2,'#7d8390');box(0,y+63,W,3,'#09111e');
 }
 box(0,670,W,98,'#131725');
 for(let i=0;i<6;i++){
  const x=85.4*i;
  box(x+2,690,81,76,gradient(689,77,bands[n],n%2?'#c99866':'#82786e','#efd8ae','#383550'));
  box(x+5,704,76,4,'#fff2c9');box(x+42,691,2,74,'#1d2235');
  for(let j=0;j<5;j++){
    const a=x+8+14*j;box(a,711+rand()*12,6+rand()*6,30,rand()<.4?'#0c121fa6':'#2b2133a8');box(a-1,748,11,2,'#fff0c280')
  }
  box(x,691,8,76,'#0a0e1c');box(x+8,691,1,76,'#ffffff85');
 }
 {
  g.textAlign='center';g.font='bold 15px serif';g.fillStyle=bands[n];
  g.fillText(['宝飾','珈琲','時計','書房','GALLERY','ATELIER','和菓子','BOUTIQUE'][n],256,685,126)
 }
}
// These five polygons are low subway stairs, not office towers.
const stairs=new Set([234945946,234945947,234847610,552375389,552375388]);
let ready=false;
// Building outlines clipped to inner.bin road ends and half-widths,
// with 0.45 m clearance. Use the same outline for physics and rendering.
const setbacks=new Map([
 // Keep the whole octagon behind the Harumi-dori curb, including its rim.
 [522046472,[[5996,-1295.5],[5995.6,-1294.4],[5994.6,-1293.8],[5993.1,-1294.2],[5992.5,-1295.2],[5993,-1296.7],[5994.6,-1297.2],[5995.6,-1296.6]]],
 [467863942,[[7055.72,-3442.12],[7059.2,-3433.6],[7042.4,-3426.9],[7039.0,-3435.36]]],
 [228162316,[[7062.32,-3301.98],[7059.3,-3310.1],[7069.7,-3314],[7072.62,-3306.14]]],
 [231715870,[[6671.58,-3271.33],[6669.3,-3276.7],[6673.1,-3278.2],[6675.31,-3272.8]]],
 [231716227,[[6671.5,-3285.5],[6680.9,-3289.3],[6686.02,-3277.02],[6680.06,-3274.67],[6680,-3274.8],[6676.5,-3273.3]]],
 [229033795,[[6910.6,-2960.8],[6916.59,-2962.91],[6918.26,-2958.33],[6912.3,-2956.2]]],
 [229033860,[[6908.1,-2980.7],[6909.87,-2981.37],[6913.47,-2971.49],[6911.6,-2970.8]]],
 [187748892,[[7025,-2961.6],[7030.57,-2963.73],[7038.36,-2942.89],[7032.8,-2940.8]]],
 [229033455,[[7031.35,-2980.2],[7032.8,-2980.8],[7034.9,-2975.4],[7033.36,-2974.81]]],
 [229033480,[[7035.83,-2968.09],[7043.2,-2970.9],[7044.5,-2967.5],[7040.1,-2965.8],[7041.3,-2962.7],[7038.21,-2961.54]]],
 [229033777,[[7002.48,-2960.34],[7008.6,-2962.7],[7010.4,-2957.9],[7004.24,-2955.52]]],
 [229033838,[[7002.53,-2946.18],[7005.33,-2938.5],[7000.4,-2936.6],[6997.5,-2944.2]]],
 [229033852,[[7004.54,-2954.7],[7011.3,-2957.3],[7012.4,-2954.6],[7005.53,-2951.96]]],
 [1383259584,[[6955.12,-2925.57],[6960.3,-2927.5],[6961.6,-2923.9],[6956.43,-2922.06]]],
 [229033750,[[6935.6,-2915.09],[6939.5,-2904.64],[6935.6,-2903.2],[6931.8,-2913.8]]],
 [818832510,[[6935.37,-2929.85],[6940.5,-2931.7],[6942.4,-2926.7],[6937.22,-2924.78]]],
 [818832512,[[6939.2,-2936.2],[6933.75,-2934.21],[6932.15,-2938.5],[6937.6,-2940.4]]],
 [818832513,[[6933.78,-2934.13],[6939.3,-2936.2],[6940.7,-2932.3],[6935.24,-2930.22]]],
 [1383259598,[[6940.21,-2882.54],[6944.13,-2871.18],[6941.8,-2870.4],[6938,-2881.8]]],
 [1383259599,[[6946.14,-2865.34],[6943.4,-2864.4],[6941.4,-2869.9],[6944.27,-2870.75]]],
 [467863931,[[7053.9,-3394.4],[7053.08,-3396.46],[7059.7,-3399.14],[7060.5,-3397]]],
 [467863934,[[7073.3,-3395.2],[7070.4,-3403.2],[7070.57,-3403.66],[7078.09,-3406.77],[7081.2,-3397.9]]],
 [467863935,[[7081.7,-3399.3],[7079.03,-3407.16],[7082.06,-3408.41],[7084.9,-3400.4]]],
 [467863936,[[7088,-3391.1],[7083.09,-3408.84],[7089.08,-3411.32],[7094.3,-3392.9]]],
 [228048796,[[7030.43,-3387.5],[7034.37,-3389.06],[7036.6,-3382.8],[7032.6,-3381.4]]],
 [228048808,[[7002.39,-3376.61],[7015,-3343.2],[7008.7,-3340.2],[6999.4,-3344.2],[6989.12,-3371.52]]],
 [1382981430,[[6790,-3336.9],[6795.16,-3338.81],[6801.87,-3321.32],[6796.7,-3319.4]]],
 [1382981437,[[6793.9,-3312.8],[6798.6,-3314.6],[6798.8,-3314.1],[6804.05,-3316.11],[6807.53,-3307.5],[6797.5,-3303.5]]],
 [241736397,[[6804.53,-3325.95],[6819.89,-3332.15],[6820.8,-3329.8],[6805.4,-3323.7]]],
 [1375153698,[[5611.27,-1391.31],[5619.89,-1407.18],[5626.8,-1416.2],[5640.2,-1427.3],[5648.6,-1432.7],[5660.6,-1438.9],[5678.8,-1445.8],[5710.3,-1455.2],[5763.9,-1470.2],[5763.6,-1471.9],[5778.4,-1476.2],[5792,-1465.1],[5767.8,-1457.9],[5767.5,-1459],[5682.4,-1434.2],[5662,-1426.4],[5644.2,-1415],[5630,-1400.9],[5621.4,-1387.9]]],
 [690082401,[[6889.57,-2429.51],[6811.4,-2468.4],[6832.3,-2510],[6910.7,-2470.99]]],
 [187598536,[[6743.26,-2625.83],[6801.85,-2598.51],[6789.6,-2572.8],[6731.1,-2600.5]]],
 [1178732427,[[6716.45,-2983.25],[6713.47,-2982.2],[6709.4,-2993.8],[6712.4,-2994.8]]],
 [187598470,[[6831.5,-2553.3],[6850.2,-2590.2],[6944.52,-2542.75],[6941.12,-2526.93],[6929.5,-2504]]],
 [187598533,[[6766.31,-2669.25],[6814.8,-2655.7],[6794.84,-2617.34],[6785.69,-2613.89],[6780.6,-2616.3],[6786.4,-2628],[6781.2,-2630.7],[6784.5,-2637.8],[6745.6,-2648.5],[6752.9,-2662.21]]],
 [187598451,[[6784.08,-2684.03],[6783.49,-2699.88],[6784,-2701.6],[6838,-2685.7],[6833.5,-2670.1]]],
 [187598485,[[6705.82,-2574.06],[6734.1,-2560.5],[6722.2,-2536],[6717.4,-2538.2],[6712.3,-2527.6],[6685.1,-2540.5],[6690.3,-2551.2],[6685.9,-2553.3],[6695.25,-2572.63]]],
 [187598453,[[6731.3,-2549.08],[6742.9,-2556.36],[6778.9,-2539.2],[6782.2,-2531.2],[6767.8,-2501.1],[6719.3,-2524.1]]],
 [187797910,[[6721.28,-2520.07],[6747.1,-2507.4],[6747.7,-2508.7],[6766.6,-2499.4],[6759.4,-2484.8],[6720.92,-2504.04]]],
]);
function setup(net){
 if(ready)return;ready=true;
 for(let n=0;n<8;n++)texture('street'+n,512,768,g=>storefront(g,n));
 const blocks=crossingBlocks(quad,texture,ground,net);
 for(const [id,h,l,outline]of districts){
   if(id===117923435)continue; // Ginza models both wings separately.
   const p=setbacks.get(id)??outline;
   const height=h||l*3.56+1.55*(!!l)||16+(id%7)*3.37;
   const x=p[0][0],z=p[0][1],y=ground(x,z),top=y+height;
   // Small octagonal footprint on the west sidewalk. Height is illustrative.
   if(id===522046472){
    addPoly(p,y+3.4)
    texture('ginzaKiosk',256,512,g=>{
     const r=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
     r(0,0,256,512,'#192636');r(7,6,242,500,'#a4977a');r(10,10,236,492,'#263142');
     g.fillStyle='#ffeaca';g.textAlign='center';g.font='600 40px serif';g.fillText('銀 座',128,72);
     g.font='19px serif';g.fillText('G I N Z A',128,102);
     r(26,132,204,292,'#efdfc4');
     for(let i=0;i<5;i++)for(let j=0;j<7;j++)r(31+39*i,138+40*j,32,32,(i+j)%6?'#bbc0ba':'#92b4a9');
     r(99,132,9,292,'#b78049');r(26,329,204,10,'#b78049');
     g.fillStyle='#ad382c';g.beginPath();g.arc(103,334,12,0,Math.PI*2);g.fill();
     g.fillStyle='#fff4da';g.font='bold 22px sans-serif';g.fillText('晴 海 通 り',128,476)
    })
    const at=(k,v,r)=>[5994.25+(p[k%p.length][0]-5994.25)*r,y+v,-1295.5+(p[k%p.length][1]+1295.5)*r]
    for(let j=0;j<p.length;j++){
     for(const [a,b,r,c] of [[-.12,.46,1,0x596071],[.46,2.86,1,0x253347],[2.86,3.03,1.06,0xffedc4],[3.03,3.4,1.06,0x55637a]])
      quad(at(j,a,r),at(j+1,a,r),at(j+1,b,r),at(j,b,r),c)
     quad(at(j,3.4,1.06),at(j+1,3.4,1.06),at(0,3.4,0),at(0,3.4,0),0x353950)
     quad(at(j,.46,1.009),at(j+1,.46,1.009),at(j+1,2.86,1.009),at(j,2.86,1.009),j%2?0xffffff:0x263440,j%2?'ginzaKiosk':null)
    }
    continue
   }
   if(id===690845548){bridgeCorner(p,y,quad,addPoly,texture);continue}
   if(stairs.has(id)){addPoly(p,y+1);continue}
   addPoly(p,top);if(omit.has(id)||nearBridge(x,z)||blocks(id,p,y,top))continue;
   const tex='street'+id%8,reverse=reverseWall(p);
   for(let i=0;i<p.length;i++){
    const a=p[(i+1)%p.length],b=p[i],d=hypot(a[0]-b[0],a[1]-b[1]);
    if(d<.15)continue;
    const ya=ground(...a)-.48,yb=ground(...b)-.48;
    const A=[a[0],ya,a[1]],B=[b[0],yb,b[1]]
    shopWall(quad,reverse?A:B,reverse?B:A,top,height,i%3?0xd9e1ff:0xaebddf,tex)
    const c=p[0];
    if(i>0&&i<p.length-1)quad([c[0],top,c[1]],[a[0],top,a[1]],[b[0],top,b[1]],[b[0],top,b[1]],0x34384c);
   }
 }
 survey(batch,addPoly,texture);
 skyline=stationSkyline(texture,ground,addPoly);
 const api={quad,texture,glow,local,ground,net,anchored};
 stationBuilding=true;marunouchiStation(api,addPoly);stationBuilding=false;stationSquare(api);footTown(api);stationFronts(api,addPoly);
 bridgeSouth(api,plantTree);
 shibaUnderpass(api);
 hibiyaRamp(api);
 hibiyaPark(api,plantTree,addPoly);
 zojoFront(api,addPoly,plantTree);
 moats(api);hotel(api);kitteBuilding=true;kitte(api,addPoly);kitteBuilding=false;stationCells=[...cells.values()].filter(c=>c.marunouchi);forum(api,addPoly,plantTree);lanterns(api);ginza({...api,corner},addPoly);corner(()=>seikoHouse(api),'yakou');avenueBuilding=true;ginzaAvenue(api);ginzaStreet({...api,corner});avenueBuilding=false;stationWalk(api,plantTree);sixDepth(api);yurakucho(api,addPoly);nihon(api,plantTree);bridge(api);showaDeck(api);rainyCafe(outside);budokan(local(4649,base,-3745));
 // Bake once at district setup, away from the first driving frame.
 plazaPlate();
 budokanApron(local(4649,base,-3745).quad,(u,v)=>ground(4649+u,-3745+v)-base);
}
function canvasFor(id){
 const src=surfaces.get(id);if(!src)throw Error('Unknown elevation '+id);
 const c=document.createElement('canvas');c.width=src.w;c.height=src.h;
 src.paint(c.getContext('2d'),src.w,src.h);
 return c;
}
function nearby(x,z,r,visit){
 for(const c of skyline)if((c.x-x)**2+(c.z-z)**2<760**2)visit(c);
 for(const c of stationCells)if((c.x-x)**2+(c.z-z)**2>=(r+c.r)**2&&(c.x-x)**2+(c.z-z)**2<490**2)visit(c);
 for(let i=floor((x-r-170)/64);i<=floor((x+r+170)/64);i++)
 for(let j=floor((z-r-170)/64);j<=floor((z+r+170)/64);j++){
   const c=cells.get(key(i,j));if(c&&(x-c.x)**2+(z-c.z)**2<(r+c.r)**2)visit(c);
 }
}
// A proximity sensor at the matre threshold. The walking camera is independent of the taxi.
export function matreSlide(eye){
 const d=Math.hypot(eye.x-6684,eye.z+4302)
 const t=Math.max(0,Math.min(1,(3.8-d)/2.15))
 return 1.41*t*t*(3-2*t)
}
// Spit pivots in the same local frame as the service window.
function rotisserie(leaf,clock){
 const u=leaf===86?-.25:1.42,A=Math.PI/2-.091
 const x=6620.75+Math.cos(A)*u-Math.sin(A)*.18,z=-4358.7-Math.sin(A)*u-Math.cos(A)*.18
 const angle=(leaf===86?.56:-.64)*clock,c=Math.cos(angle),s=Math.sin(angle)
 return {angle,c,s,dx:x-c*x-s*z,dz:z+s*x-c*z}
}
// Estimate demand one block beyond the normal streaming radius. This only
// schedules detached exterior canvases; draw distances and LOD stay intact.
function planFacades(jobs,known,x,z,range,limit,usePC){
 const next=new Map();
 function include(c){
  // The station skyline has its own cells and bypasses quad().
  if(c.sky)next.set('stationWindows',760);
  if(!c.facades)return;
  const d=hypot(c.x-x,c.z-z)-c.r;
  // A mixed cell can still contain signs used by both profiles.
  const requested=usePC&&c.ginza
    ?(c.keptFacades??=[...c.facades].filter(id=>c.q.some(face=>face[2]===id&&!face[6])))
    :c.facades;
  for(const id of requested)if(!next.has(id)||d<next.get(id))next.set(id,d);
 }
 nearby(x,z,range+64,include);
 // Standalone high-detail cells are not in nearby(). Keep their unfinished
 // canvas jobs across an 8 m replan, subject to the same speculative budget.
 if(usePC)for(const c of models)
   if((c.x-x)**2+(c.z-z)**2<(range+64+c.r)**2)include(c);
 jobs.plan(next,known,limit);
}
// The camera turns away from Ginza 4-chome and then comes back. Retain
// these existing raster pixels only in this area and only for that turn.
const crossingArt=new Set(['yonchome','wako','wako-tower','nissan','sanai','mitsukoshi']);
export function rasterDistrict(net,draw){
 setup(net);const cache=new Map(),visible=new Map(),jobs=facadeJobs(surfaces);
 const known=id=>cache.has(id);
 let lastX=-1e9,lastZ=-1e9;
 return (eye,halos,cam,clock=0,slide=0,front=null,sobu=null,still=false,focal=400,level=2,show=null)=>{
  const high=level===3&&!!pcKit;
  if(high&&!models&&(eye.x-6020)**2+(eye.z+1290)**2<405**2)models=buildModels(net);
  const usePC=high&&!!models;
  loadAkiba(eye.x,eye.z)
  const band=musicPoses(show,still,slide)
  const pivots=[86,87].map(n=>rotisserie(n,still?0:clock))
  const stationSlide=matreSlide(eye)
  const t=performance.now(),m=cam.matrixWorldInverse.elements;
  const live=new Set(),panes=[],vertical=Math.tan(cam.fov*Math.PI/360),sideMax=vertical*cam.aspect;
  const planeY=Math.sqrt(1+vertical*vertical),planeX=Math.sqrt(1+sideMax*sideMax)
  function paintCell(c){
   live.add(c);
   if(c.sky){
    const dx=c.x-eye.x,dz=c.z-eye.z;
    if(-dx*m[2]-dz*m[10]+Math.max(0,-m[6]*260)<-c.r) return;
   }
   if(c.lots&&!visible.has(c))visible.set(c,c.q.concat(elevations(c,net)));
   for(const [orig,col,material,leaf,detail,radius,old] of visible.get(c)||c.q){
     if(old&&usePC)continue;
     // CPU mode keeps the geometry, with the existing lightweight glazing.
     const id=material==='pcGlass'?'crossingGlass':material==='pcStone'?null:material;
     let P=typeof leaf==='string'?moveFace(band?.[leaf],orig):Math.abs(leaf)===89?orig.map(([x,y,z,u,v])=>[x,y,z-Math.sign(leaf)*stationSlide,u,v]):leaf===88?orig.map(([x,y,z,u,v])=>[x+(sobu??-300)*.99577,y,z+(sobu??-300)*.09187,u,v]):leaf&&slide?orig.map(([x,y,z,u,v])=>[x+frontZ*leaf*slide,y,z-frontX*leaf*slide,u,v]):orig;
     if(leaf===86||leaf===87){
       const {c,s,dx,dz}=pivots[leaf-86]
       P=orig.map(([x,y,z,u,v])=>[c*x+s*z+dx,y,c*z-s*x+dz,u,v])
     }
     const a=P[0],b=P[2],u=.5*(a[0]+b[0]),v=.5*(a[2]+b[2]);
     const d=-(m[2]*u+m[10]*v+m[14]+m[6]*(a[1]+b[1])*.5);
     if(radius&&d<52){
      const y=.5*(a[1]+b[1])
      if(d+radius<.27||
        Math.abs(m[1]*u+m[5]*y+m[9]*v+m[13])>d*vertical+radius*planeY||
        Math.abs(m[0]*u+m[4]*y+m[8]*v+m[12])>d*sideMax+radius*planeX)continue
     }else{
      const r=.74*(Math.abs(b[0]-a[0])+Math.abs(b[2]-a[2])+Math.abs(b[1]-a[1]))+4;
      if(d< -r||d>(c.sky?855:c.marunouchi?490:224)+r)continue;
      if(detail&&d>52&&detail*640<d*.85)continue;
      if(!c.sky&&Math.abs(m[0]*u+m[8]*v+m[12]+m[4]*(a[1]+b[1])*.5)>Math.max(d,0)*sideMax+r*(1+sideMax))continue;
     }
     // Sign vertices run from top left to bottom right, facing opposite the triangle normal.
     if(id?.startsWith('ak19_')&&(P[1][0]-P[0][0])*(eye.z-P[0][2])<(P[1][2]-P[0][2])*(eye.x-P[0][0]))continue
     let tex=null;
     if(id){
      const paper=id==='night-river'&&a[3]<.875;
      if(paper&&hiddenPaper(P,eye))continue;
      tex=cache.get(id);
      if(!tex){
       const f=jobs.take(id)??canvasFor(id);
       const read=()=>({granite:id==='maruGranite',sky:c.sky,data:f.getContext('2d').getImageData(0,0,f.width,f.height).data,w:f.width,h:f.height});
       tex=read();
       if(id==='night-river')tex.levels=paperLevels(f);
       if(c.sky){
         const small=document.createElement('canvas');
         small.width=small.height=512;
         const ctx=small.getContext('2d');ctx.imageSmoothingQuality='high';
         ctx.drawImage(f,0,0,512,512);
         tex.far={sky:true,w:512,h:512,data:ctx.getImageData(0,0,512,512).data};
       }
       cache.set(id,tex);f.width=1;
      }
      tex.t=t;
      const part=trainPart(id)
      if(part&&!part.fast&&front!=null){
       P=windowTrain(P,front)
       if(!P)continue
      }else if(part){
       const u=railOffset(clock*1000,part);
       P[0][3]=P[3][3]=u;P[1][3]=P[2][3]=u+1
      }
      if(id==='rareRunoff'){
        const offset=still?0:(clock*.23)%1
        P=orig.map(([x,y,z,u,v])=>[x,y,z,u,v-offset])
      }
      if(c.sky&&d>285)tex=tex.far;
      if(paper&&d*58>focal){
       const pixels=focal/d;
       tex=tex.levels[pixels<5?3:pixels<11?2:pixels<23?1:0];
      }
     }
     if(id==='cafeGlass'||trainPart(id)?.glass||id==='crossingGlass'||id==='atriumPane'||id==='sixPane'||id==='ginzaEntryGlass'||id==='rarePVC'||id==='rareRunoff')panes.push([P,col,tex]);
     else draw(P[0],P[1],P[2],P[3],col,tex)
   }
   for(const p of c.glow)if(!usePC||!p.corner)halos.push([p.x,p.y,p.z,p.size,p.color>>16,p.color>>8&255,p.color&255,.47])
  }
  nearby(eye.x,eye.z,234,paintCell);
  if(usePC)for(const c of models)if((c.x-eye.x)**2+(c.z-eye.z)**2<(234+c.r)**2)paintCell(c);
  for(const [P,col,tex] of panes)draw(...P,col,tex);
  for(const c of visible.keys())if(!live.has(c))visible.delete(c);
  const nearCrossing=(eye.x-6016)**2+(eye.z+1268)**2<305**2;
  for(const [id,o] of cache)if(t-o.t>(nearCrossing&&crossingArt.has(id)?45000:6000))cache.delete(id);
  if(!still&&(eye.x-lastX)**2+(eye.z-lastZ)**2>=64){
   lastX=eye.x;lastZ=eye.z;
   planFacades(jobs,known,eye.x,eye.z,234,12*1024*1024,usePC);
  }
  if(!still)jobs.warm(known,.65);
 }
}
export function plazaPlate(){
 return stationPlate(stationCells,ground(6109,-2415)-.04)
}
export function glDistrict(net,city){
 const stationRain={value:0};
 const trains=new Map()
 function positionTrain(m,faces,front){
   if(m.userData.front===front)return
   m.userData.front=front
   const {position,uv}=m.geometry.attributes
   let i=0
   for(const [P] of faces){
    const panel=front==null?P:windowTrain(P,front)
    for(let k=0;k<4;k++){
     const v=panel?panel[k]:P[0]
     position.setXYZ(i,v[0],v[1],v[2])
     uv.setX(i++,front==null?(k===1||k===2?1:0):v[3])
    }
   }
   position.needsUpdate=uv.needsUpdate=true
 }
 const reserve=facadeCache(),jobs=facadeJobs(surfaces);
 const known=id=>materials.has(id)||reserve.has(id);
 const wave=greetingArms(city)
 setup(net);const active=new Map(),materials=new Map();
 function acquire(id){
   if(materials.has(id)){const a=materials.get(id);a.refs++;return a.mat}
   let map=null;
   if(id&&id!=='pcStone'){
     map=new T.CanvasTexture(reserve.take(id)??jobs.take(id)??canvasFor(id));map.colorSpace=T.SRGBColorSpace;
     if(id.startsWith('street')||id==='maruGranite'||id==='maruGrass'||id==='maruBrick')map.wrapS=map.wrapT=T.RepeatWrapping;
     if(id==='rareRunoff')map.wrapT=T.RepeatWrapping;
     map.anisotropy=4;
   }
   const mat=new T.MeshBasicMaterial({map,vertexColors:true,side:id?.startsWith('ak19_')?T.BackSide:T.DoubleSide});
   if(id==='cafeGlass'||trainPart(id)?.glass||id==='crossingGlass'||id==='atriumPane'||id==='sixPane'||id==='ginzaEntryGlass'||id==='rarePVC'||id==='rareRunoff'){
     mat.transparent=true;mat.depthWrite=false;mat.forceSinglePass=true;
   }
   if(trainPart(id)&&!trainPart(id).glass)mat.alphaTest=.48;
   if(id==='gardenLeaves'||id==='gardenFern')mat.alphaTest=.36;
   if(id==='stationWindows'){
     mat.onBeforeCompile=shader=>{
       shader.uniforms.uStationRain=stationRain;
       shader.vertexShader='uniform float uStationRain;\n'+shader.vertexShader.replace('#include <fog_vertex>',
        '#include <fog_vertex>\n#ifdef USE_FOG\n vFogDepth *= .215 + .047*uStationRain*smoothstep(155.,390.,vFogDepth) + .23*smoothstep(530.,760.,vFogDepth);\n#endif');
     };
   }
   depthGlass(mat,id);
   if(id==='pcGlass'||id==='pcStone')pcKit.finish(mat,id,stationRain);
   if(id==='maruGranite')plazaMaterial(mat,stationRain,stationCells,ground(6109,-2415)-.04);
   if(id==='ginzaEntryGlass')stationGlass(mat,stationRain);
   materials.set(id,{refs:1,mat});return mat;
 }
 function drop(c,group){
   city.remove(group);active.delete(c);
   for(const m of group.children){
    trains.delete(m);doors.delete(m);m.geometry.dispose();
    const id=m.userData.tex,o=materials.get(id);
    if(--o.refs===0){
     const map=o.mat.map;
     if(map){const image=map.image;map.dispose();reserve.put(id,image)}
     o.mat.dispose();materials.delete(id)
    }
   }
 }
 const doors=new Map();
 let band=null
 function shift(m,leaf,d,sobu,stationSlide,time){
   if(typeof leaf==='string'){
     if(band?.[leaf])m.matrix.copy(band[leaf])
     else m.matrix.identity()
     m.matrixWorldNeedsUpdate=true
     return
   }
   if(leaf===86||leaf===87){
     const {angle,dx,dz}=rotisserie(leaf,time)
     m.rotation.y=angle;m.position.set(dx,0,dz);m.updateMatrix();return
   }
   if(Math.abs(leaf)===89){
     m.position.set(0,0,-Math.sign(leaf)*stationSlide);m.updateMatrix();return
   }
   if(leaf===88){m.position.set((sobu??-300)*.99577,0,(sobu??-300)*.09187);m.updateMatrix();return}m.position.set(frontZ*leaf*d,0,-frontX*leaf*d);m.updateMatrix()}
 // Build detached groups in bounded slices. Never expose half a building.
 // Typed buffers are filled directly, avoiding boxed arrays and a second copy.
 const tint=new T.Color();
 function* assemble(c,group){
   const parts=new Map();
   let work=0;
   const lists=c.lots?[c.q,yield* elevationSteps(c,net)]:[c.q];
   for(const list of lists)for(const item of list){
     if(usePC&&item[6])continue;
     const id=item[2],leaf=item[3],key=leaf?leaf+':'+id:id;
     let part=parts.get(key);
     if(!part){part={id,leaf,faces:[]};parts.set(key,part)}
     part.faces.push(item);
     if(++work%1024===0)yield;
   }
   for(const {id,leaf,faces} of parts.values()){
     // The existing time budget can now interrupt a large facade, too.
     // Another group can finish the same atlas while this one is paused.
     while(id&&!known(id)&&!jobs.advance(id))yield;
     const n=faces.length*4,pos=new Float32Array(n*3),rgb=new Float32Array(n*3),uv=new Float32Array(n*2);
     const indices=n>=65536?new Uint32Array(n/4*6):new Uint16Array(n/4*6);
     let i=0,j=0;
     for(const [P,col] of faces){
       tint.set(col);
       indices[j++]=i;indices[j++]=i+1;indices[j++]=i+2;
       indices[j++]=i;indices[j++]=i+2;indices[j++]=i+3;
       for(const v of P){
         pos[3*i]=v[0];pos[3*i+1]=v[1];pos[3*i+2]=v[2];
         // After UV and winding, a casting may supply its own baked RGB.
         if(v[6]!=null)tint.setHex(v[6]);
         const gain=id==='routeGlass'?(v[5]??1):1;
         rgb[3*i]=tint.r*gain;rgb[3*i+1]=tint.g*gain;rgb[3*i+2]=tint.b*gain;
         uv[2*i]=v[3];uv[2*i+1]=1-v[4];i++;
       }
       if(++work%512===0)yield;
     }
     const g=new T.BufferGeometry();
     g.setAttribute('position',new T.BufferAttribute(pos,3));
     g.setAttribute('color',new T.BufferAttribute(rgb,3));
     g.setAttribute('uv',new T.BufferAttribute(uv,2));
     g.setIndex(new T.BufferAttribute(indices,1));g.computeBoundingSphere();
     const m=new T.Mesh(g,acquire(id));m.userData.tex=id;m.matrixAutoUpdate=false;
     if(leaf)doors.set(m,leaf);
     if(trainPart(id)?.fast===false)trains.set(m,faces)
     if(m.material.userData.depthGlass)g.computeVertexNormals();
     group.add(m);
     if(n>2048||id)yield;
   }
 }
 const pending=new Map();
 let lx=-1e9,lz=-1e9,queue=[],skipped=false,usePC=false;
 function switchCorners(next){
   // Discard pending mixed batches too, so a rapid menu change cannot
   // restore old shop windows over the replacement facades.
   for(const [c,o] of active)if(c.ginza||c.pc)drop(c,o);
   for(const [c,p] of pending)if(c.ginza||c.pc){drop(c,p.group);pending.delete(c)}
   usePC=next;lx=-1e9
 }
 function update(s,busy=false){
  stationRain.value=s.rain&&!s.road?.tunnel?1:0;
  const {x,z}=s.car;loadAkiba(x,z);wave(s);
  const high=s.qualityLevel===3&&!!pcKit;
  if(high&&!models&&(x-6020)**2+(z+1290)**2<490**2)models=buildModels(net);
  if(usePC!==(high&&!!models))switchCorners(!usePC);
  const stationSlide=matreSlide(s.sight||s.car)
  band=musicPoses(s.visit?.show,s.reduce,s.visit?.slide)
  for(const [m,leaf] of doors)shift(m,leaf,s.visit?.slide||0,s.sobu,stationSlide,s.reduce?0:s.clock||0);
  const film=materials.get('rareRunoff')
  if(film)film.mat.map.offset.y=s.reduce?0:((s.clock||0)*.23)%1
  const front=s.trainFront??null
  for(const [m,faces] of trains)positionTrain(m,faces,front)
  if(Math.abs(x-5774)<440&&Math.abs(z+1500)<440)
   for(const [id,o] of materials){
    const part=trainPart(id)
    if(part)o.mat.map.offset.x=!part.fast&&front!=null?0:railOffset((s.clock||0)*1000,part)
   }
  if((lx-x)**2+(lz-z)**2>=64){
    lx=x;lz=z;
    const keep=new Set();
    // Keep the original draw distance. Remove abandoned work with the
    // same material reference counts as a finished group, including doors.
    function schedule(c){
      if(active.has(c))return;
      keep.add(c);
      const gap=hypot(x-c.x,z-c.z)-(c.r||0);
      if(!pending.has(c)){
        const group=new T.Group();
        pending.set(c,{c,group,job:assemble(c,group)});
      }
      const p=pending.get(c),a=s.car.a||0;
      const ahead=(c.x-x)*Math.sin(a)-(c.z-z)*Math.cos(a);
      p.gap=gap;
      // Give the forward view a head start without changing visibility radii.
      p.order=gap<126||s.sight?gap:Math.max(126,gap-Math.min(45,Math.max(0,ahead)*.16));
    }
    nearby(x,z,288,schedule);
    if(usePC)for(const c of models)if((c.x-x)**2+(c.z-z)**2<(288+c.r)**2)schedule(c);
    for(const [c,p] of pending)if(!keep.has(c)){drop(c,p.group);pending.delete(c)}
    queue=[...pending.values()].sort((a,b)=>b.order-a.order);
    for(const [c,o] of active)if((c.x-x)**2+(c.z-z)**2>(c.sky?820:c.marunouchi?530:365+c.r)**2)drop(c,o);
    planFacades(jobs,known,x,z,288,Math.min(16*1024*1024,32*1024*1024-reserve.bytes),usePC);
  }
  if(!queue.length){
    skipped=false;
    if(!busy&&!s.sight&&!s.visit)jobs.warm(known,.8);
    return false
  }
  if(busy&&!skipped&&!s.sight&&queue.at(-1).gap>195&&queue.length<8){
    skipped=true;return true;
  }
  skipped=false;
  const until=performance.now()+1.35;
  do{
    const p=queue.at(-1);
    if(p.job.next().done){
      for(const m of p.group.children)if(doors.has(m))shift(m,doors.get(m),s.visit?.slide||0,s.sobu,stationSlide);
      for(const m of p.group.children)if(trains.has(m))positionTrain(m,trains.get(m),front)
      city.add(p.group);active.set(p.c,p.group);queue.pop();pending.delete(p.c);
    }
  }while(queue.length&&(queue.at(-1).gap<126||s.sight||performance.now()<until));
  return true;
 }
 update.dispose=()=>{
   wave.dispose();for(const [c,p] of pending)drop(c,p.group);
   pending.clear();queue.length=0;for(const [c,o] of active)drop(c,o);reserve.clear();jobs.clear()
 };
 update.glow=draw=>{for(const c of active.keys())draw(usePC&&c.ginza?(c.otherLights??=c.glow.filter(v=>!v.corner)):c.glow)};
 return update;
}
