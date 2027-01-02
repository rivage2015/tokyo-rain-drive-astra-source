// Draft, not survey dimensions: Route 246's surface sightseeing route.
// Reference: Google Street View street-level, 2025-03 / 2026-11. The existing
// centerline remains geographically anchored; section widths are game estimates.
// West is negative lateral offset, east is positive. Profiles define every
// paved lane, both kerbs and the separator as one coherent cross section.
import {guide,sample} from './routes.js';
export const bounds={lo:-870,hi:425,count:1296};
export const controls=[
 // distance, west inner boundary, west width, east inner, east width, left red/bay, right red
 [-60,-2.6,9.75,1.0,9.75,0,0],
 [-27,-2.3,9.75,1.1,9.2,0,0],
 [0,-.8,9.75,1.1,9.2,0,0],
 [65,-.5,9.75,1.1,9.2,0,0],
 [165,-3.35,9.75,1.1,9.2,0,0],
 [265,-8.4,9.75,1.1,9.2,1,0],
 [316,-9.5,9.75,1.1,9.2,1,0],
 [385,-9.25,9.75,1.1,9.2,1,0],
 [455,-8.7,9.75,1.1,9.2,1,0],
 [510,-6.95,9.75,1.1,9.2,.15,.85],
 [560,-5.6,9.75,1.1,9.2,0,.7],
 [615,-5.1,9.75,1.1,9.2,0,0],
 [715,-4.35,9.75,1.1,9.2,0,0],
 [770,-2.75,9.75,1.1,9.2,0,0],
 [845,-.5,9.75,1.1,9.2,0,0],
 [920,-.5,9.75,1.1,9.2,0,0],
 [1018,-.5,9.75,1.1,9.2,0,0],
 [1068,-1.8,9.75,2.0,9.2,0,0],
 [1100,-3.0,9.75,4.2,9.2,0,0],
 [1130,-4.5,9.75,6.6,9.2,0,0],
 [1180,-5.15,9.75,6.7,9.2,0,0.3],
 [1225,-6.5,9.75,5.7,9.2,0,0.8],
 [1260,-7.05,9.75,5.1,9.2,0,0.25],
 [1295,-7.05,9.75,4.9,9.2,0,0],
 [1335,-6.65,9.75,4.8,9.2,0,0],
 [1400,-6.0,9.75,4.5,9.2,0,0],
 [1470,-6.0,9.75,4.5,9.2,0,0]
];
// Only known intersections can open the curb. Old raster is retained across
// the narrow connection itself, not used as arbitrary roadway width.
export const junctions=[[216,7,1],[-105,6,1],[-330,7,1],[-480,7,1],[-800,11,1],[-763,13,2]];
const min=Math.min,max=Math.max,abs=Math.abs,clamp=v=>max(0,min(1,v)),sm=v=>{v=clamp(v);return v*v*(3-2*v)},mix=(a,b,t)=>a+(b-a)*t;
// Fixed local section survey of the existing surface NPC bypass (not real-world measurements).
// X, inner edge of the eastbound through lane. Keep outer kerbs fixed.
export const shinsenInner=[[-870,3.3],[-785,3.3],[-740,3.3],[-720,3.25],
 [-710,2.9],[-700,2.0],[-690,1.25],[-680,.55],[-670,.4],[-660,.65],
 [-650,.8],[-640,.85],[-630,.8],[-620,.7],[-610,.55],[-600,.3],
 [-590,-.05],[-580,-.4],[-570,-.75],[-560,-1.25],[-550,-1.75],
 [-540,-2.3],[-530,-2.8],[-520,-3.3],[-510,-3.6],[-500,-2.9],
 [-490,-.7],[-480,1.1],[-470,1.1]];
function shinsenAt(x,I,J){
 if(x< -870||x> -470)return [I,J];
 let k=0;while(k<shinsenInner.length-2&&x>shinsenInner[k+1][0])k++;
 const A=shinsenInner[k],B=shinsenInner[k+1],t=sm((x-A[0])/(B[0]-A[0]));
 const j=min(J,mix(A[1],B[1],t));
 return [min(I,j-.13),j];
}
export function section(d){
 let i=0;while(i<controls.length-2&&d>controls[i+1][0])i++;
 const A=controls[i],B=controls[i+1],t=sm((d-A[0])/(B[0]-A[0]));
 return A.map((v,k)=>mix(v,B[k],t));
}
// Keep the same measured-in-game outer control points, but interpolate the
// Sakura Stage shoulder with monotonic tangents rather than stopping its
// slope at every width control. Other road edges and centre lanes stay fixed.
function leftSection(d,original){
 if(d<=65||d>=385)return original;
 const xs=controls.map(c=>c[0]),ys=controls.map(c=>c[1]-c[2]);
 const slope=i=>(ys[i+1]-ys[i])/(xs[i+1]-xs[i]);
 const tangent=i=>{const a=slope(i-1),b=slope(i);return a*b<=0?0:2*a*b/(a+b)};
 let i=1;while(d>xs[i+1])i++;
 const h=xs[i+1]-xs[i],t=(d-xs[i])/h,t2=t*t,t3=t2*t;
 const v=(2*t3-3*t2+1)*ys[i]+(t3-2*t2+t)*h*tangent(i)+(-2*t3+3*t2)*ys[i+1]+(t3-t2)*h*tangent(i+1);
 return mix(original,v,sm((d-65)/24)*sm((385-d)/24));
}
const route=guide[6],N=bounds.count,lo=bounds.lo,hi=bounds.hi;
export const tamagawaPixels=new Float32Array(N*3*4);
const rows=[];
for(let x=lo;x<=hi;x++){
 let p;
 if(x>route[0].x){const q=route[0],s=(x-q.x)/Math.sin(q.a);p={x,z:q.z-s*Math.cos(q.a),a:q.a,d:s}}
 else{
  let a=0,b=route.length-1;while(b-a>1){let i=(a+b)>>1;if(route[i].x>x)a=i;else b=i}
  const A=route[a],B=route[b],u=(x-A.x)/(B.x-A.x);const pd=mix(A.d,B.d,u);p={...sample(route,pd),d:pd};
 }
 const V=section(p.d),i=x-lo,left=leftSection(p.d,V[1]-V[2]),right=V[3]+V[4];
 const [inner,eInner]=shinsenAt(x,V[1],V[3]);
 rows.push([p.z,p.a,p.d,left,inner,eInner,right,V[5],V[6],V[1],V[3]]);
 tamagawaPixels.set([p.z,p.a,p.d,left],i*4);
 tamagawaPixels.set([inner,eInner,right,V[5]],(N+i)*4);
 tamagawaPixels.set([V[6],V[1],V[3],0],(N*2+i)*4);
}
export function rowAt(x){
 const v=max(0,min(N-1.000001,x-lo)),i=Math.floor(v),u=v-i;
 return rows[i].map((v,k)=>mix(v,rows[i+1][k],u));
}
export function pointAt(x,offset){const [z,a]=rowAt(x);return [x+Math.cos(a)*offset,z+Math.sin(a)*offset]}
export function joinAt(x){let j=1;for(const [at,w] of junctions)j*=sm((abs(x-at)-w)/6);return j}
const out={edge:0,gate:0,white:-1,yellow:-1,median:0,red:0};
const enabled=typeof location==='undefined'||new URLSearchParams(location.search).get('tamagawa')!=='old';
export {enabled as tamagawaEnabled};
function band(x,half){return half-abs(x)}
// Smooth union/intersection of signed distances: a finite side-street opening
// joins the main curb tangentially instead of the old hard rectangular notch.
function smin(a,b,k){const h=clamp(.5+.5*(b-a)/k);return mix(b,a,h)-k*h*(1-h)}
function smax(a,b,k){return -smin(-a,-b,k)}
export function tamagawaAt(x,z,old){
 out.edge=old;out.gate=out.median=out.red=0;out.white=out.yellow=-1;
 if(!enabled||x<=lo||x>=hi||z<110||z>865)return out;
 const [c,a,d,L,I,J,R,redL,redR,oldI,oldJ]=rowAt(x),b=(z-c)*Math.sin(a),s=d-(z-c)*Math.cos(a);
 const g=sm((x-lo)/40)*sm((413-x)/16)*sm((b+48)/7)*sm((38-b)/7)*sm((z-145-20*sm((x-390)/15))/12);
 if(g<.001)return out;
 const j=joinAt(x),e=min(b-L,R-b);
 // Actual side streets remain open, but only within their finite intersection.
 // No more wholesale restoration of the old oversized road polygon.
 let branch=-100;for(const [at,w,kind] of junctions){if(at===-105||kind!==1)continue;const t=w-abs(x-at);
  // At Sakura Stage the left access street is diagonal, not a rectangular
  // 3m pocket. Preserve the old connected access surface, round its mouth.
  if(at===216&&b<0){const center=216-.35*(z-265)-.40*max(0,z-287),access=min(5.0-abs(x-center)/1.06,z-245,310-z,x-190,242-x);branch=max(branch,smin(access,old,1.6));continue}
  branch=max(branch,at===-800?smin(t,old,3):smin(smin(t,old,2.4),3-max(L-b,b-R),1.5))}
 const road=smax(e,branch,4.8);
 out.edge=mix(old,road,g);out.gate=g;
 const dash=2.0-abs(((s%9)+9)%9-4.5),broken=v=>min(.085-abs(v),dash);
 const bay=max(1-sm((d-45)/80),sm((d-725)/80));
 const eastBay=sm((d-1090)/80)*sm((1290-d)/30);
 const split=sm((I-L-7.2)/1.6);
 const westLane=max(min(broken(b-(I-3.25)),(split*2-1)*.085),mix(broken(b-(L+3.25)),band(b-(L+3.25),.086),bay));
 const eastLane=max(mix(broken(b-(J+3.25)),band(b-(J+3.25),.085),eastBay),broken(b-mix(J+6.5,R-3.25,sm((oldJ-J)/.8))));
 let white=max(westLane,eastLane,band(b-I,.081),band(b-J,.081));
 // Outer shoulders remain equal-width continuous strips except side-street openings.
 const lineJ=max(j,sm((17-abs(x+105))/8));white=min(white,(lineJ*2-1)*.09);
 const hatch=sm((d+48)/15)*sm((65-d)/20),h=min(b-I,J-b);
 out.white=max(white,min(band(e-.49,.073),(lineJ*2-1)*.09),min(h-.12,band(((s+b-I)%3.6+3.6)%3.6-1.8,.10),(hatch*2-1)*.09));out.yellow=-1;
 // Short broken turning guide in the reserved gap, not a continuous centreline.
 // The arc stops before the through lanes so the cross traffic remains readable.
 if(x>-777&&x< -752&&z>722&&z<750){
  const dx=x+762,dz=z-736.25,a=Math.atan2(-dz,-dx),r=Math.hypot(dx,dz),along=(a+1.90922)*9.0;
  const u=min(a+1.90922-.27,1.23237-a-.27);
  if(u>0)out.white=max(out.white,min(.075-abs(r-9.0),.65-abs(((along%2.6)+2.6)%2.6-1.3),u*9.0));
 }
 out.median=sm((b-I)/.18)*sm((J-b)/.18)*j*g;
 out.red=g*j*max(redL*sm((b-L-.2)/.2)*sm((L+3.15-b)/.25),redR*mix(sm((b-I+3.15)/.25)*sm((I-b-.2)/.2),sm((b-R+3.15)/.25)*sm((R-b-.2)/.2),sm((d-1090)/80)));
 return out;
}
export const tamagawaGLSL=`
uniform sampler2D tamagawaProfile;
uniform float tamagawaOn;
struct Tamagawa {float edge;float gate;float white;float median;float red;};
float ts(float v){return smoothstep(0.,1.,v);}
vec4 tRow(float i,float row){return texture2D(tamagawaProfile,vec2((i+.5)/1296.,(row+.5)/3.));}
float tBand(float v,float w,float aa){return 1.-smoothstep(w-aa,w+aa,abs(v));}
float tJoin(float x){return ts((abs(x-216.)-7.)/6.)*ts((abs(x+105.)-6.)/6.)*ts((abs(x+330.)-7.)/6.)*ts((abs(x+480.)-7.)/6.)*ts((abs(x+800.)-11.)/6.)*ts((abs(x+763.)-13.)/6.);}
float tSmin(float a,float b,float k){float h=clamp(.5+.5*(b-a)/k,0.,1.);return mix(b,a,h)-k*h*(1.-h);}
float tSmax(float a,float b,float k){return -tSmin(-a,-b,k);}
Tamagawa tamagawaAt(vec2 q,float old,float aa){
 Tamagawa r=Tamagawa(old,0.,0.,0.,0.);
 if(tamagawaOn<.5||q.x<=-870.||q.x>=425.||q.y<110.||q.y>865.)return r;
 float f=q.x+870.,i=min(1294.,floor(f)),u=f-i;
 vec4 P=mix(tRow(i,0.),tRow(i+1.,0.),u),B=mix(tRow(i,1.),tRow(i+1.,1.),u),C=mix(tRow(i,2.),tRow(i+1.,2.),u);
 float b=(q.y-P.x)*sin(P.y),s=P.z-(q.y-P.x)*cos(P.y);
 float g=ts((q.x+870.)/40.)*ts((413.-q.x)/16.)*ts((b+48.)/7.)*ts((38.-b)/7.)*ts((q.y-145.-20.*ts((q.x-390.)/15.))/12.);
 if(g<.001)return r;
 float L=P.w,I=B.x,J=B.y,R=B.z,e=min(b-L,R-b),j=tJoin(q.x);
 float branch=max(b<0.?-100.:tSmin(7.-abs(q.x-216.),old,2.4),max(tSmin(7.-abs(q.x+330.),old,2.4),tSmin(7.-abs(q.x+480.),old,2.4)));
 branch=max(tSmin(branch,3.-max(L-b,b-R),1.5),tSmin(11.-abs(q.x+800.),old,3.));
 if(b<0.){float center=216.-.35*(q.y-265.)-.4*max(0.,q.y-287.);float access=min(5.-abs(q.x-center)/1.06,min(min(q.y-245.,310.-q.y),min(q.x-190.,242.-q.x)));branch=max(branch,tSmin(access,old,1.6));}
 r.edge=mix(old,tSmax(e,branch,4.8),g);r.gate=g;
 float dash=1.-smoothstep(1.8,2.2,abs(mod(s,9.)-4.5));
 float div=abs(b-mix(J+6.5,R-3.25,ts((C.z-J)/.8)));
 float eastBay=ts((P.z-1090.)/80.)*ts((1290.-P.z)/30.);
 float eastLine=tBand(b-J-3.25,.085,aa)*mix(dash,1.,eastBay);
 float bay=max(1.-ts((P.z-45.)/80.),ts((P.z-725.)/80.));
 float outer=max(tBand(b-I+3.25,.085,aa)*dash*ts((I-L-7.2)/1.6),tBand(b-L-3.25,.085,aa)*mix(dash,1.,bay));
 float hatch=ts((P.z+48.)/15.)*ts((65.-P.z)/20.)*ts((b-I-.12)/.12)*ts((J-b-.12)/.12);
 r.white=max(max(max(max(tBand(div,.085,aa)*dash,eastLine),outer),max(tBand(b-I,.081,aa),tBand(b-J,.081,aa))),max(tBand(e-.49,.073,aa),hatch*tBand(mod(s+b-I,3.6)-1.8,.10,aa)))*max(j,ts((17.-abs(q.x+105.))/8.));
 if(q.x> -777.&&q.x< -752.&&q.y>722.&&q.y<750.){
  vec2 v=q-vec2(-762.,736.25);float a=atan(-v.y,-v.x),along=(a+1.90922)*9.;
  float u=min(a+1.90922-.27,1.23237-a-.27);
  r.white=max(r.white,tBand(length(v)-9.,.075,aa)*(1.-smoothstep(.65-aa,.65+aa,abs(mod(along,2.6)-1.3)))*smoothstep(0.,.08,u));
 }
 r.median=ts((b-I)/.18)*ts((J-b)/.18)*j*g;
 r.red=g*j*max(B.w*ts((b-L-.2)/.2)*ts((L+3.15-b)/.25),C.x*mix(ts((b-I+3.15)/.25)*ts((I-b-.2)/.2),ts((b-R+3.15)/.25)*ts((R-b-.2)/.2),ts((P.z-1090.)/80.)));
 return r;
}
`;
