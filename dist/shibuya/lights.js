import {westPositions} from './signal-positions.js?v=gridlock98';
import {green,amber,cycle,localPhase,light,priority,manualRequest} from './junctions.js?v=132';
// Shibuya signal heads, poles and stop bars in game coordinates.
// [pole x, pole z, rotation in degrees, initial phase group, sign district]
// These deliberately short phases are for the game.
export const signals = [
  [150.0,-1.45,83,1,0],[211.3,25.1,-97,1,3],[186.52,-13.62,166,0,1],[190.44,34.78,-15,0,6],[97.8,16.37,-79,1,3],[71.4,-11.4,65,0,0],
  [61.0,12.65,109,1,0],[235.3,275.14,23.3,0,6],[532.25,111.88,-167.0,0,2],[581.45,130.47,89.5,1,4],[416.76,201.43,-44.0,0,6],[455.19,196.78,43.0,1,6],
  [-278.77,406.51,106.0,1,0],[-318.36,398.62,-155.9,0,1],[370.8,-4.41,93.0,1,4],[340.37,-20.86,-173.2,0,2],[372.12,21.19,19.8,0,6],[301.55,-427.51,-81.1,1,3],
  [319.22,-450.59,167.4,0,2],[-121.57,353.99,-178.7,0,1],[-88.37,395.29,16.6,0,6],[201.46,-187.61,163.2,0,2],[217.84,-150.74,0.4,0,0],[185.44,-167.35,-122.5,1,3],
  [321.16,-252.52,-106.7,1,3],[354.51,-252.22,69.2,1,4],[327.27,-272.07,173.8,0,2],[349.62,-232.81,-16.2,0,6],[-222.31,229.56,-138.9,0,1],[-207.98,215.02,144.3,1,1],
  [-214.36,254.75,-60.4,1,7],[-201.61,240.49,25.2,0,6],[-160.0,-91.89,-74.5,1,3],[-125.99,-104.02,62.5,1,0],[-164.11,-111.53,-140.7,0,1],[201.62,-305.79,175.1,0,2],
  [226.03,-290.47,77.3,1,4],[194.55,-287.09,-106.2,1,3],[218.0,-270.3,-4.3,0,0],[-287.22,-456.72,-149.8,0,1],[-261.47,-433.1,14.9,0,6],[-259.48,-464.43,125.8,1,0],
  [54.8,166.12,52.5,1,0],[244.97,-437.03,174.2,0,2],[265.75,-429.85,102.8,1,4],[249.8,-403.77,-54.8,1,3],[350.18,-361.12,135.5,1,2],[333.58,-527.41,-129.1,1,3],
  [351.65,-505.96,-24.7,0,6],[363.12,-521.66,61.0,1,4],[-244.42,396.72,106.1,1,0],[86.51,-310.18,82.4,1,0],[79.07,-292.69,-7.5,0,0],[64.01,-320.15,172.0,0,1],
  [59.15,-302.05,-92.3,1,3],[275.89,315.06,-155.3,0,2],[11.72,359.13,9.3,0,6],[5.11,-557.17,-81.6,1,3],[24.96,-581.01,118.5,1,0],[29.89,-543.37,-156.5,0,1],
  [50.47,-515.69,-0.9,0,0],[412.08,111.95,81.6,1,4],[-380.01,469.67,147.7,0,1],[-39.45,-177.4,159.0,0,1],[-45.0,-153.95,-51.0,1,3],[116.1,190.06,76.6,1,0],
  [85.99,196.82,-140.8,1,1],[527.41,264.47,117.5,1,4],[512.8,294.72,-53.8,1,3],[410.6,-235.11,68.3,1,4],[383.53,-234.0,-107.3,1,3],[194.29,-89.59,-101.8,1,3],
  [203.35,-104.65,178.5,0,2],[217.8,-84.02,-5.0,0,6],[-113.96,-288.07,-126.8,1,3],[-279.48,-38.42,-65.8,1,7],[-262.9,-57.62,114.2,1,0],[514.92,-181.96,-119.7,1,3],
  [544.56,-179.26,33.6,0,6],[150.02,106.16,-170.9,0,2],[145.04,122.86,-76.9,1,3],[136.75,259.1,180.0,0,1],[-150.81,315.84,-140.7,0,1],[-126.58,328.7,34.8,0,6],
  [-407.68,48.86,-62.8,1,7],[71.65,284.56,-174.2,0,1],[265.51,-538.73,-4.8,0,0],[257.91,-561.27,167.4,0,2],[247.35,-547.27,-97.9,1,3],[576.52,353.76,-40.4,0,6],
  [565.46,339.02,-123.9,1,3],[-448.64,639.95,28.1,0,6],[661.79,-79.0,-166.0,0,2],[684.48,-85.94,126.6,1,4],[701.67,-47.27,41.6,0,6],[892.38,162.33,-31.9,0,6],
  [903.35,113.77,139.5,0,2],[-439.24,558.48,144.6,0,1],[-674.97,181.46,94.3,1,0],[-671.64,202.13,22.7,0,6],[783.65,172.53,-9.1,0,6],[761.1,115.36,174.3,0,2],
  [711.95,473.63,-138.8,1,2],[750.88,490.96,41.2,1,6],[737.41,459.25,131.1,0,4],[724.5,513.7,-29.7,0,6],[867.64,-195.9,-55.0,1,3],[895.83,-197.27,33.8,0,6],
  [-395.02,485.72,-144.6,0,1],[697.01,121.71,164.1,0,2],[-515.27,539.96,32.2,0,6],[858.47,596.52,124.6,1,4],[844.8,629.64,-62.7,1,3],[863.84,614.33,38.5,0,6],
  [-485.24,579.71,30.7,0,6],[-639.11,302.35,23.3,0,6],[752.19,794.25,-22.3,0,6],[816.33,321.13,-25.9,0,6],[801.59,303.05,-126.0,1,3],[817.11,294.32,146.6,0,2],
  [761.97,255.69,145.2,0,2],[772.63,272.47,51.4,1,4],[748.0,270.58,-117.9,1,3],[-589.09,418.21,12.3,0,6],[951.53,-47.94,1.6,0,6],[937.91,-68.77,-170.0,0,2],
  [776.07,201.61,-174.2,0,2],[788.15,220.27,-1.7,0,6],
  // Westbound Miyamasuzaka: the other three arms already have heads.
  [371.25,15.25,-81,1,4],
];

// Indices of the first lamp in each intersection. Opposing approaches share
// the same clock, with perpendicular traffic offset by half of the cycle.
const junctions=[0,4,7,8,10,12,14,17,19,21,24,28,32,35,39,42,43,46,47,50,51,55,56,57,60,
  61,62,63,65,67,69,71,74,75,77,79,81,82,84,85,86,89,91,92,95,97,98,100,102,106,
  108,109,110,111,114,115,116,117,120,123,124,126,128];
// The central seven positions are also the painted stop bars in streets.js.
// Elsewhere the lens is usually above the exit of the intersection: the
// inbound gate belongs on the opposite side. Width is half the road in m.
const gates=[
  [146.5,8.4,9],[211.5,14.5,10],[176,36.1,13.5],[191,-13.8,10],
  [100.5,10.9,9],[69.4,-6.8,6.4],[60.8,17.1,7.4],
  [218,248,6],[550,144,7],[537,137,7],[442,171,7],[426,172,7],
  [-325,433,9],[-294,443,9],[329,8,10],[362,27,11],[348,-17,11],
  [346,-440,8],[320,-414,7],[-97,391,7],[-118,353,7],
  [209,-146,9],[210,-190,8],[212,-155,7],
  [356,-248,9],[320,-258,8],[339,-228,11],[337,-276,11],
  [-198,250,6],[-224,256,9],[-191,222,7],[-200,214,7],
  [-124,-98,7],[-166,-94,7],[-133,-80,6],
  [210,-264,9],[193,-291,6],[229,-283,7],[210,-311,9],
];
// Additional broad entries on Jinnan and the western arterials.
gates[43]=[258,-405,7];gates[44]=[241,-420,8];gates[45]=[269,-434,7];
gates[51]=[53,-309,8];gates[52]=[69,-324,8];gates[53]=[69,-289,8];gates[54]=[89,-305,8];
gates[71]=[225,-91,7];gates[72]=[210,-78,10];gates[73]=[210,-111,10];
gates[75]=[-253,-55,7];gates[76]=[-287,-40,7];
gates[79]=[160,129,9];
gates[86]=[261,-563,9];gates[87]=[261,-533,9];
gates[128]=[382,3,10];
const controls=junctions.map(()=>({shift:0,last:-Infinity,lock:-Infinity}));
const heads=signals.map(([x,z,deg,main],id)=>{
  const group=id===128?6:junctions.findIndex((k,i)=>k<=id&&id<junctions[i+1]);
  const a=deg*Math.PI/180,fx=Math.sin(a),fz=Math.cos(a);
  const [px,pz,width]=gates[id]||[x-4.93*fz-13*fx,z+4.93*fx-13*fz,6.7];
  // Offset neighbouring junctions to avoid a wave of simultaneous changes.
  const tick=group<2?0:(group*3.5)%cycle;
  return {id,group,control:controls[group],px,pz,fx,fz,width,offset:tick,major:!!main};
});

// 0 red, 1 amber, 2 green. Half-second ticks also keep the renderer idle
// between phase changes. The game clock freezes both systems while paused.
export function signalState(id,time){
  const h=heads[id];
  return light(h,time);
}
export function signalPhase(id,time){
  const h=heads[id];
  return localPhase(h,time);
}
export function redLight(line,time){
  return signalState(line.id,time)!==2;
}

// Intersect the actual path with finite, directional gates just once when
// building the route. A neighbouring street and a car exiting the junction
// should never trigger a stop. Leave the bumper behind the bar.
export function stopLines(path){
  const stops=[];
  for(const gate of heads){
    const {id,group,px,pz,fx,fz,width}=gate;
    for(let k=1;k<path.length;k++){
      const b=path[k],x=b.x-px,z=b.z-pz;
      if(Math.abs(x)>width+3||Math.abs(z)>width+3)continue;
      const ahead=x*fx+z*fz;
      if(ahead<0)continue;
      const a=path[k-1],dx=b.x-a.x,dz=b.z-a.z,len=b.d-a.d;
      const along=dx*fx+dz*fz;
      if(ahead>=along||along<.72*len||len<.01)continue;
      const t=ahead/along;
      const side=(x-t*dx)*fz-(z-t*dz)*fx;
      if(Math.abs(side)>width)continue;
      const d=b.d-t*len-3.1;
      if(d< -2.45)continue;
      stops.push({d:Math.max(0,d),id,group,px,pz,fx,fz});
    }
  }
  stops.sort((a,b)=>a.d-b.d);
  const result=[];
  for(const stop of stops){
    const prev=result.at(-1);
    if(!prev||stop.d-prev.d>(prev.group===stop.group?34:9))result.push(stop);
  }
  return result;
}

export function prioritiseRoute(bars,d,time,speed){
 for(const bar of bars){
  if(bar.d-d>150)break;
  if(bar.d>=d)priority(heads[bar.id],time,bar.d-d,speed)
 }
}
export function prioritiseStreet(c,time){
 for(const h of heads)manualRequest(h,c,time,h.px,h.pz,h.fx,h.fz,h.width)
}

// The seven central stripes have their own angle. Use the same endpoints
// in both renderers and for the near edge seen by a turning taxi.
export const westStopPaint=[[147.3,7.1,145.7,14.5],[187.3,-14.6,194.2,-13],[211.8,11,211.2,17.1],[173.8,35.8,188,38.7],
    [100,8.0,100.9,14.5],[71,-10.2,68,-3.3],[59.9,14.4,61.7,19.8]];
const stopPlanes=[0,2,3,1,4,5,6].map((index,id)=>{
 const [x,z,X,Z]=westStopPaint[index],dx=X-x,dz=Z-z;
 const n=Math.hypot(dx,dz)*Math.sign(dz*heads[id].fx-dx*heads[id].fz);
 return {px:x,pz:z,fx:dz/n,fz:-dx/n};
});
function frontGap(bar,c){
 const dx=bar.px-c.x,dz=bar.pz-c.z;
 const f=bar.fx*Math.sin(c.a)-bar.fz*Math.cos(c.a);
 const side=bar.fx*Math.cos(c.a)+bar.fz*Math.sin(c.a);
 return dx*bar.fx+dz*bar.fz-2.443*f-1.010*Math.abs(side)-.2
}
// A taxi is measured from its front corners, independently of the route
// cursor (which is already shortened by 3.1 m for other road users).
export function taxiGap(bar,c){
 const paint=stopPlanes[bar.id];
 return Math.min(frontGap(bar,c),paint?frontGap(paint,c):Infinity)
}
export function taxiWait(bar,c,time,gap,vehicles=[]){
 const phase=signalPhase(bar.id,time),left=green+amber-phase;
 if(left<=0)return true;
 if(phase>=green){
   const [x,z]=westPositions[bar.id];
   const toSignal=(x-c.x)*bar.fx+(z-c.z)*bar.fz;
   if(toSignal>40||c.speed<.45||gap>c.speed*(left-.08))return true;
   if(toSignal>10&&gap>1+.65*c.speed+c.speed*c.speed/4.6)return true;
 }
 // The scramble's far edge is about 65m from the near bar. Other west
 // junctions are smaller. A stopped vehicle in a neighbouring lane does
 // not occupy the taxi's exit. Compare to the taxi lane, not pole position.
 if(gap<46){
   const limit=bar.group===0?73:bar.group===1?43:36;
   for(const b of vehicles){
     if(b===c||b.away||b.visible===false||b.speed>=.65||Math.cos(b.a-c.a)<.75)continue;
     const along=(b.x-bar.px)*bar.fx+(b.z-bar.pz)*bar.fz;
     if(along>0&&along<limit&&Math.abs((b.x-c.x)*bar.fz-(b.z-c.z)*bar.fx)<2.25)return true
   }
 }
 return false
}
export function manualTaxiStop(c,time,vehicles){
 let found=null,nearest=Infinity;
 const u=Math.sin(c.a),v=-Math.cos(c.a);
 for(const h of heads){
   const dx=h.px-c.x,dz=h.pz-c.z;
   if(Math.abs(dx)>110||Math.abs(dz)>110||h.fx*u+h.fz*v<.72)continue;
   if(Math.abs(dx*h.fz-dz*h.fx)>h.width+1.15)continue;
   const gap=taxiGap(h,c);
   if(gap<0||gap>=nearest||!taxiWait(h,c,time,gap,vehicles))continue;
   nearest=gap;found=h;
 }
 return found
}
