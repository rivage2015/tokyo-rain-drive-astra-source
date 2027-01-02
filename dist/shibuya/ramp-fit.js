// Shibuya entry is a separate elevated route over the street DEM.
// Before the deck clears the ground, the same approach lane receives
// street asphalt and paint, rather than showing the underlying sidewalk.
import {loopAt} from './c1-path.js?v=ramp78';
const min=Math.min,max=Math.max,abs=Math.abs,sm=v=>{v=max(0,min(1,v));return v*v*(3-2*v)};
const out={edge:0,gate:0,white:-1};
export function rampGroundAt(x,z,old){
 out.edge=old;out.gate=0;out.white=-1;
 if(x< -663||x> -505||z<625||z>705)return out;
 const dx=x+635,dz=z-683,along=.943279*dx-.331998*dz;
 const side=.331998*dx+.943279*dz+.00033*max(0,along-55)**2+.00065*max(0,along-84)**2;
 const a=abs(side),gate=sm((along+24)/10)*sm((134-along)/8)*sm((5.04-a)/.24);
 if(gate<=0)return out;
 out.gate=gate;out.edge=old*(1-gate)+max(old,4.71-a)*gate;
 out.white=max(.075-abs(a-3.63),min(.075-a,2.5-abs(((along%16)+16)%16-5)));
 return out
}
export const rampGroundGLSL=`
struct RampGround {float edge;float gate;float white;};
RampGround rampGround(vec2 q,float old,float aa){
 RampGround r=RampGround(old,0.,0.);
 if(q.x< -663.||q.x> -505.||q.y<625.||q.y>705.)return r;
 vec2 v=q-vec2(-635.,683.);float along=dot(v,vec2(.943279,-.331998));
 float curve=max(0.,along-55.);
 float a=abs(dot(v,vec2(.331998,.943279))+.00033*curve*curve+.00065*pow(max(0.,along-84.),2.));
 r.gate=smoothstep(-24.,-14.,along)*(1.-smoothstep(126.,134.,along))*(1.-smoothstep(4.80,5.04,a));
 r.edge=mix(old,max(old,4.71-a),r.gate);
 float dash=2.5-abs(mod(along,16.)-5.);
 r.white=max(1.-smoothstep(.075-aa,.075+aa,abs(a-3.63)),
 (1.-smoothstep(.075-aa,.075+aa,a))*smoothstep(-aa,aa,dash));
 return r;
}
`;
// Only the single eastbound surface NPC route passes through the physical
// right parapet. Shift that local section outside the ramp, merging back
// once the elevated deck clears a complete car. Other roads stay unchanged.
const samples=Array.from({length:151},(_,i)=>({...loopAt(-120+i*2),d:-120+i*2}));
export function entryProjection(x,z){
 let best=null;
 for(let j=1;j<samples.length;j++){
  const a=samples[j-1],b=samples[j],u=b.x-a.x,v=b.z-a.z;
  const t=max(0,min(1,((x-a.x)*u+(z-a.z)*v)/(u*u+v*v)));
  const X=a.x+u*t,Z=a.z+v*t,dx=x-X,dz=z-Z,dist=dx*dx+dz*dz;
  if(!best||dist<best.dist){const A=a.a+(b.a-a.a)*t;best={d:a.d+2*t,side:dx*Math.cos(A)+dz*Math.sin(A),a:A,dist}}
 }
 return best
}
export function bypassEntry(path){
 let first=-1,last=-1;
 const p=path.map((q,i)=>{
  if(q.x< -740||q.x> -462||q.z<617||q.z>750)return {...q};
  const e=entryProjection(q.x,q.z);
  if(e.dist>21**2)return {...q};
  const weight=sm((e.d+90)/55)*sm((175-e.d)/55);
  if(weight<=0)return {...q};
  const shift=max(0,7.65-e.side)*weight;
  if(shift<.001)return {...q};
  if(first<0)first=i;last=i;
  return {...q,x:q.x+Math.cos(e.a)*shift,z:q.z+Math.sin(e.a)*shift}
 });
 if(first<0)return path;
 let d=0;
 for(let i=0;i<p.length;i++){
  const q=p[i],a=p[max(0,i-1)],b=p[min(p.length-1,i+1)];
  if(i)d+=Math.hypot(q.x-a.x,q.z-a.z);
  if(i>=first-1&&i<=last+1)q.a=Math.atan2(b.x-a.x,a.z-b.z);
  q.d=d;
 }
 return p
}
