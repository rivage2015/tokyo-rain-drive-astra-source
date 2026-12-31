// FoKus Liora 1.6 — approved studio v3; road mesh with reference bonnet and curved low wing.
import {mirrorBrace,mirrorPivot,inset as mirrorInset} from './liora-bracket.js?v=382';
import {fitMirrors,mirrorShell} from './liora-mirrors.js?v=380';
import {bindBody} from './liora-paint.js?v=380';
import * as T from '../three.js';
import {clamshell} from './liora-v3-front.js?v=liora84';
import {fitSignals} from '../signal-lamps.js';
import {eliseWheel,noseBadge} from './elise-wheels.js';
import {carFinish} from './finish.js';
import {contact,glow,pool,floor,sample} from './cars.js';
const {cos,sin,sqrt,PI,max,min,abs,exp}=Math,TAU=2*PI;
const mix=(a,b,t)=>a+(b-a)*t,lerp=(a,b,t)=>a.map((x,i)=>mix(x,b[i],t));
const paint=0xffbb0a,light=0xffd636,shade=0xda8200,black=0x080b11,seal=0x161b25,metal=0x9ba8ac;
import {Skin} from './coachwork.js';
// Baked reflections keep the glass cups, running lights and metal hardware
// shaded even when rendering with vertex colours on the software path.
function ramp(shadow,highlight,steps=24){
  const hi=new T.Color(highlight),lo=new T.Color(shadow);
  const palette=Array.from({length:steps+1},(_,i)=>lo.clone().lerp(hi,i/steps).getHex());
  return t=>palette[Math.round(max(0,min(1,t))*steps)];
}
const chrome=ramp(0x252b37,0xf0f7ff),graphite=ramp(0x090b12,0x45546a),
      ruby=ramp(0x67051a,0xff2920),amber=ramp(0x6a1e0b,0xffb542),ice=ramp(0x42536b,0xf6ffff);
// Shared graphite ramp for the bonnet screens and satin mirror shells.
const intakeBlack=light=>graphite(.034+.084*light);
const stripe=t=>.11+.74*abs(cos(TAU*t+.54))**8+.13*sin(TAU*t-.4);

const F=-1.107,B=1.193,L=1.8925;
const wKeys=[[-L,.586],[-1.858,.667],[-1.79,.736],[-1.61,.798],[F,.827],[-.79,.805],[-.52,.766],[-.06,.751],[.41,.773],[.76,.826],[B,.86],[1.52,.846],[1.72,.825],[1.8,.795],[1.85,.738],[1.882,.61],[L,.51]];
const yKeys=[[-L,.376],[-1.858,.417],[-1.69,.464],[-1.35,.508],[-.98,.57],[-.77,.639],[-.53,.693],[-.08,.675],[.42,.722],[.66,.804],[.79,.833],[1.45,.809],[1.66,.838],[1.802,.896],[1.86,.884],[L,.795]];
const humpKeys=[[-L,.366],[-1.84,.467],[-1.59,.626],[-1.34,.707],[F,.738],[-.8,.718],[-.58,.693],[-.25,.674],[.14,.702],[.38,.758],[.6,.849],[.94,.887],[1.25,.886],[1.57,.878],[1.79,.897],[1.86,.87],[L,.8]];
const W=z=>sample(wKeys,z);
function top(x,z){
 const f=abs(x)/W(z),y=sample(yKeys,z),peak=sample(humpKeys,z);
 const bump=exp(-(((f-.785)/.249)**2));
 const crown=exp(-(((z-F)/.414)**2));
 // Ease the valley between the two wheel crowns and the centre of the bonnet.
 const bonnet=z>-1.39&&z<-.77?sin(PI*(z+1.39)/.62)**2:0;
 return y+.024*bonnet*(1-f*f)**2+(peak-y)*bump+.118*crown*f**6-.063*f**12-.010*f*f;
}
export const wingMountHeight=(x,z)=>top(x,z);
const archAt=z=>z<0?[F,.29945,.335]:[B,.31715,.359];
const arcBase=z=>{const [a,y,r]=archAt(z),d=abs(a-z);return d<=r+1e-6?y+sqrt(max(0,r*r-d*d)):z>B+r?.31715-.071*min(1,(z-B-r)/.17)**.76:.139};
function sideAt(z,v,sign,height=top){
 const w=W(z),upper=height(w,z),y=mix(upper,arcBase(z),v);
 const deep=exp(-(((z-.05)/.56)**2));
 let x=w+.004*sin(v*PI)-(.042+.164*deep)*v**1.74+.052*deep*v**7;
 // Cinch the waist into the inlet. The shoulder catches the strip light
 // above the inlet and fades before reaching either wheel arch.
 if(z>-.772&&z<.834){
   const roll=sin(PI*(z+.772)/1.606),q=min(1,v*7);
   const scoop=exp(-(((z-.535)/.282)**2)-((y-.51)/.153)**2);
   const belt=.551+.078*(z+.42);
   x+=roll*(.019*exp(-(((y-belt)/.051)**2))*q
             -.073*scoop*q+.088*v**4+.01*exp(-(((v-.868)/.149)**2)));
 }
 return [sign*x,y,z];
}
function flank(s,body,dark,door,inside){
 const panel=s>0?door:body,trim=s>0?inside:dark;
 const upper=z=>top(W(z),z);
 const at=(z,y,h=0)=>{
   const p=sideAt(z,(upper(z)-y)/(upper(z)-.139),s);
   p[0]+=s*h;return p;
 };
 const toe=z=>.244+.095*max(0,min(1,(z+.452)/.847))**2;
 const front=t=>-.571-.019*sin(t*PI)+.119*t**9;
 const aft=t=>.485-.09*t**1.4;
 // Shared edges let the actual door follow its curved shut line when opened.
 const left=-.77,right=.832;
 for(const [a,b,n,skin] of [[()=>left,front,10,body],[front,aft,38,panel],[aft,()=>right,22,body]]){
   const face=(u,t)=>{
     const z=mix(a(t),b(t),u);
     return at(z,mix(upper(z),toe(z),t));
   };
   if(a===aft)sideInlet(s,body,dark,trim,face,at,aft,right);
   else skin.sheet(n,22,face,paint);
   body.sheet(n,8,(u,t)=>{
     const z=mix(a(1),b(1),u);
     return at(z,mix(toe(z),.139,t));
   },(u,v)=>v>.87?0xe29306:paint);
   if(a===front){
     const inner=(u,t)=>{
       const [x,y,z]=face(u,t);
       return [x-s*(.045+.016*sin(PI*t)*sin(PI*u)),y,z];
     };
     trim.sheet(22,11,inner,(u,t)=>graphite(.058+.137*sin(PI*t)**2));
     trim.strip(t=>face(t,0),t=>inner(t,0),32,seal);
     trim.tube(t=>inner(.31+.288*t,.40+.018*t),.013,graphite(.32),12,6);
     trim.tube(t=>inner(.21+.141*t,.32-.061*t),.007,metal,8,5);
     for(const edge of [t=>face(0,t),t=>face(1,t),t=>face(t,1)]){
       trim.tube(edge,.0029,0x4a2c10,36,5);
       trim.strip(edge,t=>{let [x,y,z]=edge(t);return [x-.048*s,y,z]},36,seal);
     }
   }
 }
 const sill=(t,v)=>{
   const z=mix(left,right,t),[x]=at(z,.139);
   return [x-s*(.062*v**3+.002*v),.139-.026*v,z];
 };
 body.sheet(48,4,sill,shade);
 dark.tube(t=>sill(t,.9),.0065,black,32,5);
 dark.tube(t=>at(-.452,mix(.139,.244,t)),.0026,0x6c4422,9,4);
 dark.tube(t=>at(mix(-.765,-.58,t),.548+.004*t,.001),.0021,0x75532b,10,4);

 // Round push-button release tucked under the belt, not a projecting handle.
 const push=(t,r,h=0)=>at(.407+.017*r*cos(TAU*t),.649+.017*r*sin(TAU*t),.005+h);
 plaque(trim,push,0x744209,22);
 trim.tube(t=>push(t,.81,.002),.0035,black,24,5);
 plaque(trim,(t,r)=>push(t,r*.71,.004),graphite(.29),20);
 trim.tube(t=>push(t,.56,.006),.0022,(t,v)=>chrome(stripe(t)),22,5);
 const lamp=(t,r,h=0)=>at(-.675+.047*r*cos(t*TAU),.507+.014*r*sin(t*TAU),.004+h);
 plaque(dark,lamp,seal,24);
 dark.tube(t=>lamp(t,1),.0029,(t,v)=>chrome(stripe(t)),22,5);
 plaque(dark,(t,r)=>lamp(t,r*.8,.004),t=>chrome(stripe(t)),20);
 dark.ell(...lamp(0,0,.008),.004,.006,.013,0xffbb43,10,5);
 eliseMirror(s,trim);
}

// Rear quarter, from the door seam to the rear wheel. Row numbers refer
// to the same 22 divisions as the door. Each station gives the row and Z
// of the rear lip, then the row and Z of the forward edge of the opening.
function sideInlet(s,body,dark,trim,face,at,aft,right){
 const stations=[
   [4,aft(4/22),6,aft(6/22)],
   [4.5,.549,6.5,.502],[5,.606,7,.529],[5.5,.654,7.5,.555],
   [6,.693,8,.581],[6.5,.722,8.25,.593],[7,.744,8.5,.603],[7.5,.760,8.75,.612],
   [8,.771,9,.619],[8.5,.7775,9.25,.624],[9,.7805,9.5,.6275],[9.5,.7804,9.75,.6293],
   [10,.778,10,.630],[10.5,.774,10.5,.6285],[11,.768,11,.625],[11.5,.761,11.5,.621],
   [12,.753,12,.616],[12.5,.744,12.5,.610],[13,.734,13,.603],
   [14,.712,14,.588],[15,.687,15,.571],[16,.659,16,.551],[17,.629,17,.530],
   [18,.595,18,.507],[19,.557,19,.483],[20,.514,20,.456],[21,.464,21,.428],
   [22,aft(1),22,aft(1)]
 ];
 const n=stations.length-1;
 const edge=(row,z)=>{
   const v=row/22,a=aft(v);
   return [(z-a)/(right-a),v];
 };
 const sections=stations.map(([r,z,f,w])=>[edge(r,z),edge(f,w)]);
 // Leave the mouth open, sharing the exact vertices with the black liner.
 body.sheet(22,4,(u,v)=>face(u,v*4/22),paint);
 body.sheet(22,n,(u,v)=>{
   const [a,t]=sections[Math.round(v*n)][0];
   return face(mix(a,1,u),t);
 },paint);
 body.sheet(10,n,(u,v)=>{
   const [b,t]=sections[Math.round(v*n)][1];
   return face(b*u,t);
 },paint);

 // A shallow rounded shoulder turns into the deep, shadowed air channel.
 // The first section sits on the door shut line. Both lips meet at the sill.
 const rows=sections.map(([a,b],i)=>[face(...a),face(...b),min(1,i/8,(n-i)/6)]);
 const cross=(i,u,h)=>{
   const [a,b,taper]=rows[i];
   const p=i===0?face(0,(4+2*u)/22):lerp(a,b,u);
   p[0]+=s*h*taper;
   return p;
 };
 const profile=[
   [0,0,0x161922],[.022,.003,0x3d434d],[.054,.006,0x272f3b],
   [.083,.003,0x141a23],[.12,-.023,0x090d16],[.24,-.052,0x03060a],
   [.55,-.063,0x05080d],[.83,-.046,0x0d121b],[.94,-.019,0x202833],
   [.99,-.002,0x141923],[1,0,0x101318]
 ];
 dark.sheet(profile.length-1,n,(u,v)=>{
   const [r,h]=profile[Math.round(u*(profile.length-1))];
   return cross(Math.round(v*n),r,h);
 },(u,v)=>profile[Math.round(u*(profile.length-1))][2]);
 // The separate tapered tip leaves with the door when the hinge turns.
 trim.sheet(10,6,(t,u)=>{
   const [,y,z]=face(0,(4+2*u)/22);
   return at(mix(.285,z,t),mix(.593,y,t)+.007*t*(1-t),.004*sin(PI*t)+.001);
 },(t,u)=>graphite(.055+.19*(1-u)**4));

 // Five horizontal vanes. Sample each rim at a common height so the vanes
 // stay level even where the opening sweeps forward towards the sill.
 const rimAt=(side,y)=>{
   let k=1;
   while(k<n && rows[k][side][1]>y)k++;
   const a=rows[k-1][side],b=rows[k][side];
   return lerp(a,b,(y-a[1])/(b[1]-a[1]));
 };
 // End the clamshell split at the rear lip rather than bridging the opening.
 const seamZ=rimAt(0,.535)[2];
 dark.tube(t=>at(mix(seamZ,.831,t),.535+.004*t,.001),.0021,0x75532b,8,4);
 // Bevel the exposed edge and taper the vane to a point at the front.
 const vaneProfile=[[0,-.003,0x0a0e16],[.025,.001,0x494e58],[0,.003,0x303845],
                    [-1,.007,0x10151d],[-1,-.003,0x060910],[0,-.003,0x0a0e16]];
 const segments=vaneProfile.length-1;
 for(const y of [.561,.521,.481,.441,.401]){
   const back=rimAt(0,y),nose=rimAt(1,y);
   const blade=(t,v)=>{
     const u=mix(.045,1.27,t),p=lerp(back,nose,u);
     const taper=1-t**5,depth=.041*taper*(1-t**2);
     const [dx,dy]=vaneProfile[Math.round(v*segments)];
     p[0]+=s*(-.005+.017*t+dx*depth);
     p[1]+=dy*taper;
     return p;
   };
   dark.sheet(8,segments,blade,(t,v)=>vaneProfile[Math.round(v*segments)][2]);
 }
}

const dome=(r,c)=>Math.sign(r)*Math.pow(abs(r),c);
function roundRect(a,b,p=.54){
 return t=>[a*dome(cos(t*TAU),p),b*dome(sin(t*TAU),p)]
}
function plaque(batch,fn,color,n=36){batch.sheet(n,4,(t,r)=>fn(t,r),color)}

function shell(body,dark,door,inside,top,front){
 const cuts=[-L,...wKeys.map(p=>p[0]),...yKeys.map(p=>p[0]),-.77,-.571,.412,.485,.735,.832,L];
 for(let i=1;i<76;i++)cuts.push(mix(-L,L,i/76));
 for(const [a,y,r] of [archAt(-1),archAt(1)]){
  for(let i=0;i<=32;i++)cuts.push(a+r*cos(i*PI/32));
  cuts.push(a-r-.002,a+r+.002);
 }
 cuts.push(...front.stations);
 const zs=[...new Set(cuts)].sort((a,b)=>a-b);
 for(const s of [-1,1]){
  // Leave the cabin open and the right door on its own hinge.
  for(const [a,b] of [[-L,-.571],[-.571,.485],[.485,1.72]]){
   const range=zs.filter(z=>z>=a&&z<=b),doored=a===-.571;
   const Z=u=>range[Math.round(u*(range.length-1))];
   const sh=doored&&s>0?door:body;
   if(a===-L)front.panel(s,sh,range,paint);
   else sh.sheet(doored?12:34,range.length-1,(u,v)=>{
     const z=Z(v),x=mix(doored?.586:0,W(z),u);
     return [x*s,top(x,z),z];
   },paint);
   if(!doored){
     const end=range.filter(z=>z<=-.77||z>=.832);
     sh.sheet(10,end.length-1,(u,v)=>sideAt(end[Math.round(v*(end.length-1))],u,s,top),paint);
   }
   dark.strip(t=>sideAt(Z(t),1,s),t=>[.48*s,arcBase(Z(t))-.005,Z(t)],range.length-1,black);
  }
  for(const [a,y,r] of [archAt(-1),archAt(1)]){
   const edge=(u,q,off)=>{const z=a+(r+q)*cos(PI*u);return [s*(W(z)+off),y+(r+q)*sin(PI*u),z]};
   // A continuous dark wheelhouse behind the tyre masks the opposite clam.
   dark.strip(u=>edge(u,0,-.04),u=>edge(u,0,-.295),36,black);
   dark.strip(u=>edge(u,0,-.295),u=>{
     const [x,,z]=edge(u,0,-.295);return [x,.14,z];
   },36,0x0e1016);
   body.sheet(36,5,(u,v)=>edge(u,v*.018,-.043+.043*Math.sin(v*PI*.64)),paint);
   dark.strip(u=>edge(u,0,-.04),u=>edge(u,.005,-.036),36,seal);
   for(const dir of [-1,1]){
    if(a===B&&dir>0)continue;
    const z=a+r*dir;
    body.sheet(3,4,(u,v)=>[s*(W(z)-.041+.041*u),mix(.139,y,v),z+dir*.022*u],shade);
   }
  }
  flank(s,body,dark,door,inside);
 }
 dark.sheet(1,1,(x,z)=>[1.19*(x-.5),.129,(z-.5)*3.56],black);
}

function eliseMirror(s,d){
 // Keep the shell and arm in the door's satin trim. The glass is independent.
 const shoe=(u,v)=>[s*(.675-.032*v),.696+.106*v,-.569+.119*v+.158*u*(1-v)];
 d.sheet(3,3,shoe,seal);
 mirrorPivot(d,s);
 // Keep the 163 mm cap. Translate glass, lip and cover together.
 const aperture=roundRect(.094,.055,.62);
 const widthScale=.163/.188;
 const cup=(t,k,h)=>{
   const [a,y]=aperture(t),x=a*k*(1+1.54*y*k);
   return [s*(.799-mirrorInset+(.094+x)*widthScale+.018*h),.801+y*k+.047*x,-.449+h+.174*x-.069*y*k];
 };
 mirrorShell(d,()=>{
  mirrorBrace(d,s);
  d.sheet(32,8,(t,v)=>cup(t,sin(v*1.63),-.011-.096*cos(v*1.56)),
    (t,v)=>intakeBlack(.5+.48*aperture(t)[1]/.055*sin(v*1.63)));
 });
 d.strip(t=>cup(t,1,-.012),t=>cup(t,.979,.001),32,seal);
 d.strip(t=>cup(t,.979,.001),t=>cup(t,.909,.003),32,black);
 d.strip(t=>cup(t,.909,.003),t=>cup(t,.882,-.004),32,graphite(.4));
 d.sheet(32,5,(t,v)=>cup(t,.883*v,-.004*v*v),
   (t,v)=>ice(.27+.28*sin(TAU*t)*v+.13*cos(TAU*t)*v));
}

function cabin(body,glass,dark,door,openGlass,top,front){
 // The header bows forward across the screen and falls away at each
 // corner. The side rails rise gently from there to the rear hoop.
 const roof=(u,t)=>{
   const a=2*u-1,arch=sin(PI*t);
   const front=1.084-.035*a*a-.026*a**4-.014*a**10;
   const back=1.114-.043*a**4-.008*a**10;
   const stay=exp(-(((abs(a)-.50)/.15)**2));
   const y=mix(front,back,t)+arch*(.020+.009*a*a+.004*stay);
   return [a*(.574+.019*t+.008*arch),y,mix(-.214+.067*a*a+.015*a**6,.418,t)];
 };
 const wind=(u,t)=>{
   const a=u*2-1,[x,y,z]=roof(u,0),bow=t*(1-t);
   return [mix(.665*a,x,t)+.021*a*bow,
     mix(.643+.05*a*a,y,t)+(.080+.041*a*a)*bow+front.lift(a,t),
     mix(-.85+.275*a*a,z,t)-.098*bow];
 };
 const screen=(u,t,h=0)=>{
   const [x,y,z]=wind(u,t);
   return [x,y+.78*h,z-.64*h];
 };
 glass.sheet(32,12,wind,0x122330);
 dark.strip(u=>screen(u,0,.004),u=>screen(u,.047,.004),32,black);
 dark.strip(u=>wind(u,0),u=>{const [x,y,z]=wind(u,0);return [x,top(x,z)-.008,z]},32,seal);
 dark.tube(u=>wind(u,0),.008,seal,32);
 // The inner radius of the satin surround ends tangent to the A-pillars.
 const surround=ramp(0x19191e,0x57575f);
 const bezel=(u,t,w)=>screen(u,t,.003+.003*sin(PI*w));
 const frameWidth=.080,frameDepth=.068,cornerHeight=.12,cornerWidth=.22;
 const headerSegments=72;
 const header=(u,w)=>{
   const a=2*u-1,corner=max(0,abs(a)-(1-cornerWidth));
   const theta=corner/cornerWidth*PI/2;
   const inset=corner-(cornerWidth-frameWidth)*sin(theta);
   return bezel(u-Math.sign(a)*inset*w*.5,1-w*(frameDepth+cornerHeight*(1-cos(theta))),w);
 };
 dark.sheet(headerSegments,4,header,(u,w)=>surround(.45+.25*sin(PI*w)+.13*sin(PI*u)));
 dark.strip(u=>header(u,1),u=>header(u,1.075),headerSegments,black);
 const cloth=ramp(0x1a1b20,0x414248);
 dark.sheet(32,14,roof,(u,t)=>{
   const a=abs(2*u-1);
   return cloth(.44+.32*sin(PI*t)-.34*a**6+.065*cos(4*PI*a)*sin(PI*t));
 });
 dark.strip(u=>header(u,0),u=>roof(u,.009),32,black);
 // The hoop and both buttresses share an edge, including the return above the back glass.
 const roll=(a,t)=>[a*(.463+.137*.155*t/1.012),1.114-.016*a**4-.028*t*t,.425+.155*t];
 const wingPoint=(r,u,v)=>{
   const z=.425+1.012*v,x=mix(.463+.137*v,.709+.068*v,u),t=(z-.425)/.155;
   const base=top(x,z)-.006,fall=min(1,max(0,(z-.58)/.857));
   const crest=t<=1?roll(1,t)[1]:base+(1.070-base)*(1-fall)**2.2;
   return [r*x,mix(crest,base,.078*u+.922*u**4.6),z];
 };
 // A 7 mm rubber seal joins the rear hem to the painted hoop.
 dark.strip(u=>roof(u,1),u=>{
   const x=roof(u,1)[0];
   if(abs(x)<=.463)return roll(x/.463,0);
   return wingPoint(Math.sign(x),(abs(x)-.463)/.246,0);
 },32,black);
 for(const r of [-1,1]){
   const a=(r+1)/2,b=r===1?door:body,gl=r===1?openGlass:glass;
   const pillar=(v,w)=>bezel(a-r*frameWidth*w*.5,v*(1-(frameDepth+cornerHeight)*w),w);
   const sideWindow=(t,v)=>{
     const [x,y,z]=roof(a,t),bow=v*(1-v);
     const sill=mix(.693,.756,t)-.028*sin(PI*t);
     const opening=y-sill-.013-.012*(1-t)**10-.009*t**12;
     // Follow the rake of the pillar without twisting the glass at the corner.
     const height=v+.105*bow*(1-t)/opening;
     return [r*(mix(mix(.665,.675,t),abs(x)-.006,height)+.02*height*(1-height)),
       sill+opening*height,
       mix(mix(-.575,.469,t),z,v)+(.022-.098*bow)*(1-t)];
   };
   gl.sheet(20,10,sideWindow,0x182934);
   dark.sheet(16,4,pillar,(v,w)=>surround(.18+.25*sin(PI*w)+.27*v));
   dark.strip(v=>pillar(v,1),v=>pillar(v,1.075),16,black);
   dark.sheet(16,3,(v,w)=>{
     const p=lerp(pillar(v,0),sideWindow(0,v),w);
     p[0]+=r*.006*sin(PI*w);
     return p;
   },(v,w)=>surround((.18+.27*v)*(1-w)));
   // Thin folded binding. Its underside meets the glass only when shut.
   dark.sheet(20,3,(t,w)=>{
     const p=lerp(roof(a,t),sideWindow(t,1),w);
     p[0]+=r*.004*sin(PI*w);
     return p;
   },(_,w)=>cloth(.08+.22*sin(PI*w*1.5)));
   dark.tube(t=>roof(a-r*.010,.008+.982*t),.0013,0x4b4b52,20,4);
   dark.tube(t=>sideWindow(1,t),.010,black,12);
   const lower=t=>sideWindow(t,0);
   b.strip(lower,t=>{const [x,y,z]=lower(t);return [r*.739,top(.739,z)-.008,z]},26,paint);
   (r===1?door:dark).tube(lower,.008,r===1?0x211e19:seal,22);
   const wing=(u,v)=>wingPoint(r,u,v);
   body.sheet(16,28,wing,paint);
   body.strip(t=>wing(t,0),t=>[r*mix(.46,.704,t),.709,.478],16,paint);
   dark.strip(t=>wing(0,t),t=>{const [x,y,z]=wing(0,t);return [x,top(abs(x),z)-.013,z]},28,(t,v)=>graphite(.06+.13*(1-v)));
   dark.tube(t=>{
     const [x,y,z]=wing(0,t);
     return [x,y-.005,z];
   },.005,black,28,5);
   // Slim one-piece seat shells, raised bolsters and shoulder openings.
   const x=.334*r;
   const seat=(u,v)=>{
     const q=2*u-1,w=.125+.104*(1-v**4)+.027*sin(PI*v);
     return [x+q*w,.31+.67*v-.039*q*q*v**3,.114+.227*v-.068*q*q*(1-v**6)];
   };
   dark.sheet(16,12,seat,(u,v)=>graphite(.05+.20*sin(PI*u)+.05*sin(v*PI)));
   dark.ell(x,.625,.277,.225,.317,.095,0x141820,16,9);
   dark.ell(x,.899,.339,.139,.118,.069,0x191e25,14,7);
   for(const h of [-1,1]){
     dark.tube(t=>seat(h>0?1:0,t),.021,0x202632,14);
     dark.ell(x+h*.078,.837,.276,.053,.023,.019,0x40434a,10,5);
     dark.ell(x+h*.078,.838,.269,.045,.016,.016,black,10,5);
   }
   dark.ell(x,.292,.026,.225,.076,.298,0x161922);
   dark.ell(.621*r,.504,-.05,.066,.17,.489,black);
 }
 body.sheet(24,7,(u,v)=>roll(2*u-1,v),paint);
 body.sheet(24,5,(u,v)=>{
   const [x,y,z]=roll(2*u-1,1);
   return [x,y-.034*v,z+.007*sin(v*PI)];
 },paint);
 glass.sheet(24,5,(u,v)=>[(u-.5)*.969,.779+.295*v,.552+.005*sin(u*PI)],0x0f1824);
 dark.strip(u=>roll(2*u-1,1),u=>[(u-.5)*.97,1.044,.53],24,black);
 dark.sheet(1,1,(t,v)=>[(t-.5)*1.28,.198+.61*v,.48],black);
 dark.ell(0,.624,-.526,.674,.094,.219,0x171d29,22,8);
 dark.ell(-.341,.705,-.466,.199,.099,.121,0x11141b,16,7);
 // Three-spoke left-hand wheel and the exposed aluminium centre console.
 dark.tube(t=>[-.341+.167*cos(TAU*t),.684+.156*sin(TAU*t),-.283-.048*sin(TAU*t)],.016,black,32);
 for(const a of [.14,PI-.14,1.5*PI]){
   dark.strip(t=>[-.341+.16*t*cos(a)-.019*sin(a),.684+.149*t*sin(a)+.019*cos(a),-.284-.048*t*sin(a)],
              t=>[-.341+.16*t*cos(a)+.019*sin(a),.684+.149*t*sin(a)-.019*cos(a),-.284-.048*t*sin(a)],3,metal);
 }
 dark.ell(-.341,.688,-.289,.068,.061,.043,0x252f3c);
 dark.ell(-.341,.688,-.246,.019,.018,.005,light,10,5);
 dark.ell(-.341,.688,-.242,.014,.013,.005,0x184332,10,5);
 dark.ell(0,.327,.038,.076,.068,.324,0x63676a,12,6);
 dark.tube(t=>[0,.39+.104*t,-.096+.017*t],.012,seal,4);
 dark.ell(0,.497,-.079,.027,.026,.027,metal,10,6);
 const mirrorMount=screen(.5,.95,-.007);
 dark.ell(0,.965,-.331,.105,.037,.024,black);
 dark.tube(t=>lerp([0,.98,-.331],mirrorMount,t),.009,black,5);
 // Single wiper blade conforms to the screen. Its raised arm meets the centre clip.
 const blade=u=>screen(.121+.633*u,.072+.027*u-.018*sin(PI*u),.011);
 dark.tube(blade,.007,black,24);
 dark.tube(t=>screen(.664-.226*t,.021+.046*t,.022+.008*sin(t*PI)),.009,seal,10);
 dark.ell(...blade(.5),.034,.014,.016,0x252b33,10,5);

 const deck=(x,z,h=.003)=>[x,top(x,z)+h,z];
 // Early naturally aspirated S3. The woven screens sit inside radiused
 // returns. Both sets follow the underlying bonnet instead of flat quads.
 function grille(surface,rows,cols,flush=false){
   const grid=(u,v,h=0)=>{
     const p=surface(u,v);p[1]+=h;return p;
   };
   dark.sheet(cols,rows,grid,(u,v)=>intakeBlack(sin(PI*u)*v));
   for(const dir of [1,-1])for(let k=1-rows;k<cols;k+=2){
     const from=max(0,-k),to=min(rows,cols-k);
     if(to<=from)continue;
     dark.sheet(max(2,Math.ceil((to-from)/4)),1,(t,w)=>{
       const i=mix(from,to,t),u=(i+k)/cols;
       return grid(u,(dir>0?i:rows-i)/rows+.0035*w,.0013);
     },dir>0?0x3e4345:0x292f35);
   }
   for(const edge of [t=>grid(t,0),t=>grid(t,1),t=>grid(0,t),t=>grid(1,t)]){
     if(flush){dark.tube(edge,.0024,0x1b1b1e,min(22,cols),5);continue}
     dark.tube(edge,.004,0x241e15,22,4);
     body.tube(t=>{let [x,y,z]=edge(t);return [x,y+.004,z]},.0036,paint,22,5);
   }
 }
 for(const s of [-1,1]){
   front.vent(s,grille,deck,dark);
   // Rear hatch has two broad mesh bays separated by painted ribs.
   grille((u,v)=>{
     const x=.065+.329*u+.013*(1-u)**6*v**7-.025*u**5*v**4;
     const z=.668+.022*u*u+v*(.534-.073*u**4-.042*(1-u)**5);
     return deck(s*x,z,.009+.026*sin(PI*v)*(.48+.52*sin(PI*u)));
   },29,24);
   // Two crests bound a shallow painted trough between the mesh bays.
   const spine=(t,u)=>{
     const ridge=sin(PI*u)**2*sin(PI*t);
     return deck(s*(.064+.006*t)*u,.617+.777*t,.002+.034*ridge);
   };
   body.sheet(27,7,spine,paint);
   // Wide radius at the two rear corners of the engine access panel.
   dark.tube(t=>{
     const a=t*.5*PI;
     return deck(s*(.493-.061*t**3)*sin(a)**.57,1.552-.909*(1-cos(a)**.70));
   },.0027,0x653c15,46,5);
 }
 dark.ell(...deck(0,1.295,.017),.013,.004,.013,0x60533f,12,4);
 dark.ell(...deck(0,1.295,.019),.008,.004,.008,metal,12,4);
 // Fit the filler to the sloping right buttress. Measure radial distance
 // across each transverse section, so the circle stays round on the slope.
 const capPoint=(dx,dz,h)=>{
   const v=(.665+dz-.425)/1.012;
   let a=.38,b=1;
   for(let k=0;k<12;k++){
     const u=.5*(a+b),p=wingPoint(1,u,v);
     if(p[1]-.51*(p[0]-.676)>.916-.23*dz-dx*1.122)a=u;else b=u;
   }
   const [x,y,z]=wingPoint(1,.5*(a+b),v);
   return [x+.886*h,y+.453*h,z+.101*h];
 };
 const cap=(t,r,h=.011)=>capPoint(.056*r*cos(t*TAU),.056*r*sin(t*TAU),h);
 // Rolled aluminium bezel, inner return and a lower graphite locking plate.
 const fillerRim=[[1,.002],[.98,.007],[.93,.009],[.76,.009],[.71,.006],[.71,.002]];
 const finishes=[()=>seal,t=>chrome(.26+.62*stripe(t)),t=>chrome(.46+.39*stripe(t)),
   t=>chrome(.15+.5*stripe(t+.25)),()=>black];
 for(let j=0;j<finishes.length;j++)
   dark.strip(t=>cap(t,...fillerRim[j]),t=>cap(t,...fillerRim[j+1]),36,finishes[j]);
 dark.sheet(32,3,(t,r)=>cap(t,.71*r,.0025+.003*(1-r**4)),(t,r)=>graphite(.075+.24*r*stripe(t)));
 for(let j=0;j<8;j++)dark.ell(...cap(j/8,.844,.009),.0023,.0023,.0023,seal,6,3);
 dark.ell(...cap(0,0,.005),.008,.008,.008,metal,12,5);
 dark.tube(t=>capPoint((t-.5)*.009,0,.013),.0014,black,3,4);
}

function frontEnd(body,dark){
 // Match the return of the clamshell at both ends of the bumper.
 const rim=(u,v)=>{
   const a=u*2-1,x=a*W(-L);
   return [a*sideAt(-L,v,1)[0],mix(top(x,-L),.139,v),-L+(1-a*a)*(.025*v**4-.010*sin(v*PI))];
 };
 body.sheet(68,12,rim,paint);
 dark.strip(t=>rim(t,1),t=>{const [x,y,z]=rim(t,1);return [x,y-.012,z+.043]},40,black);
 for(const s of [-1,1])dark.tube(u=>sideAt(mix(-L,-1.66,u),1,s),.007,seal,20,4);
}
function fascia(body,dark,lights,covers,top,front){
 let frontLens;
 // Periodic cubic outline for the cooling ducts.
 const outline=pts=>t=>{
   const n=pts.length,k=t*n,i=Math.floor(k),f=k-i;
   const [a,b,c,d]=[-1,0,1,2].map(j=>pts[(i+j+n)%n]);
   return b.map((p,j)=>p+.5*f*((c[j]-a[j])+f*((2*a[j]-5*p+4*c[j]-d[j])+f*(3*(p-c[j])+d[j]-a[j]))));
 };
 // Carry the mesh, rim and return around the same shallow bowl.
 const face=(x,y,h=0)=>{
   const rise=.015*(x/.415)**2;
   return [1.07*x,.265+(y-.265)*(y<.265?1.28:1.03)+rise,-1.917+.006*(x/.415)**4-h];
 };
 // The grille has a flat top, a curved bowl and a body-coloured rolled edge.
 const mouth=(t,r,h=0)=>{
   const a=cos(TAU*t),b=sin(TAU*t),v=dome(b,b<0?.78:.36);
   const x=.415*dome(a,b<0?.86:.38)*(1+.032*v)*r;
   return face(x,.265+.083*v*r+.005*(x/.43)**2,h);
 };
 dark.sheet(64,5,mouth,0x080c12);
 dark.strip(t=>mouth(t,.91,.002),t=>mouth(t,1,.016),64,t=>graphite(.03+.21*max(0,-sin(TAU*t))));
 body.sheet(64,5,(t,u)=>mouth(t,1+.084*u,.016+.003*sin(PI*u)-.062*u**3),paint);
 // Clip both strands of the diamond mesh to the curved opening.
 const span=y=>{
   const b=max(-1,min(1,(y-.267)/.077)),p=b<0?.78:.36;
   return .383*(1+.032*b)*(1-abs(b)**(2/p))**(b<0?.43:.19);
 };
 for(const slope of [-1,1])for(let j=-15;j<=15;j++){
   const x=y=>.029*j+slope*(y-.267);
   const inside=y=>abs(x(y))<=span(y);
   let lo=.19,hi=.344;
   if(!inside(.267)){
     if(!inside(.319)&&!inside(.223))continue;
   }
   const mid=inside(.267)?.267:inside(.319)?.319:.223;
   for(const lower of [true,false]){
     let a=mid,b=lower?lo:hi;
     for(let i=0;i<8;i++){const y=(a+b)*.5;if(inside(y))a=y;else b=y}
     if(lower)lo=a;else hi=a;
   }
   dark.sheet(4,1,(t,u)=>{const y=mix(lo,hi,t);return face(x(y)+.0024*u,y,.0032+.0005*slope)},slope>0?0x37404b:0x222a35);
 }
 for(const s of [-1,1]){
   // MY11 side ducts are swept, uninterrupted slots. The lower painted
   // shelf curls into the central grille and rolls back towards the wheel.
   const slot=outline([[.455,.199],[.49,.248],[.519,.258],[.636,.266],[.686,.255],[.714,.211],[.676,.201],[.525,.186]]);
   const flank=(x,y,h=0)=>{
     const q=(x-.45)/.27;
     return [s*x,y,-1.914+.075*q*q+.043*q**5-h];
   };
   const scoop=(t,r,h=0)=>{
     const [x,y]=slot(t);
     return flank(mix(.588,x,r),mix(.225,y,r),h);
   };
   dark.sheet(48,5,scoop,0x090d14);
   dark.sheet(48,2,(t,v)=>scoop(t,.86+.14*v,.002+.012*v),(t,v)=>graphite(.045+.22*v*max(0,-sin(TAU*t))));
   body.sheet(48,6,(t,u)=>{
     const [x,y]=slot(t);
     return flank(x+(x-.588)*.10*u,y+(y-.225)*.44*u,.009+.002*sin(PI*u)-.060*u**3);
   },paint);
   const edge=t=>flank(.32+.424*t,.13+.019*t**5+.018*(1-t)**9,-.068*(1-t)**10-.115*t**14);
   body.sheet(36,6,(t,u)=>{
     const [x,y,z]=edge(t);
     return [x,y+.070*u+.029*(1-t)**6,z+.069*u**2-.004*sin(PI*u)];
   },paint);
   dark.strip(t=>edge(t),t=>{const [x,y,z]=edge(t);return [x,y-.008,z+.045]},36,seal);

   const turn=front.headlamp(s,dark,lights,covers,{graphite,chrome,ice,stripe});
   if(s>0)frontLens=turn;
 }
 noseBadge(dark,top);
 return frontLens;
}


function tail(body,dark,brake){
 let rearLens;
 // The rear clam is lofted continuously from the engine cover into the
 // upturned lip. A recessed, radiused band holds the four lamp buckets.
 const start=1.72, width=W(start);
 const smooth=t=>{t=min(1,max(0,t));return t*t*(3-2*t)};
 const depth=x=>1.912-.032*(x/.77)**2-.112*(x/width)**12;
 const pocket=(x,q)=>Math.hypot(max(0,abs(x)-.578)/.18,q);
 const level=(x,q)=>.693+.124*q+.005*(x/.78)**2+.020*max(0,q)**2*(1-(x/.78)**2);
 const revel=(x,q)=>{
    const r=pocket(x,q);
    return depth(x)-.077*(1-smooth((r-.59)/.41))-.007*(1-q)*.5-.005*exp(-(((r-.97)/.053)**2))
 };
 const cavity=(x,q)=>[x,level(x,q),revel(x,q)];
 const panel=(t,v)=>{
   const a=2*t-1;
   const p=cavity(width*a,2*v-1);
   p[0]-=.019*a**11*v**4;
   p[1]-=.029*a**10*v**4;
   return p
 };
 const bridge=(t,v)=>{
    const x=width*(2*t-1),z=mix(start,depth(x),v),roll=(x/width)**6;
    const crown=mix(top(x,start),level(x,1),v)+(.044-.033*roll)*sin(PI*v)+.015*(1-roll)*sin(PI*v**4);
    return [x-.019*(x/width)**11*v**3,crown-.029*(x/width)**10*v*v,z]
 };
 body.sheet(100,14,bridge,paint);
 body.strip(t=>bridge(t,1),t=>panel(t,1),100,paint);
 body.sheet(100,32,panel,(u,v)=>{
    const r=pocket(width*(2*u-1),2*v-1);
    return r>.95?paint:r>.76?0xec9b04:v>.5?0xd48a04:0xe89b05;
 });
 // Plate cut-out with drafted sides, rolled top and a painted return
 // below the plate. Narrow the valance to leave both rear tyres exposed.
 const bumper=(u,v)=>{
    const k=2*u-1,x=k*(width-.022*v-.019*v**6),a=abs(x);
    const edge=.292-.021*k*k-.098*smooth((a-.555)/.095)+.103*smooth((a-.653)/.151);
    const y=mix(level(x,-1),edge,v)-.018*sin(PI*v)**4;
    const inset=smooth((.328-.077*v-a)/.073)*smooth((.506-y)/.046)*smooth((y-.264)/.046);
    const turn=smooth((a-.58)/.103);
    return [x,y,depth(x)-.007+.019*sin(PI*v)-.055*v*v-.069*inset-.071*turn*v**4];
 };
 body.sheet(100,24,bumper,paint);
 const surround=(s,u,r)=>{
    const a=u*TAU;
    const x=s*.578+r*.18*cos(a),q=r*sin(a);
    return [x,level(x,q),revel(x,q)+.003];
 };
 for(const s of [-1,1]){
   const end=s<0?0:1;
   const seam=t=>surround(s,(s>0?-.25:.25)+t*.5,1);
   dark.tube(seam,.0025,0x78430c,32,4);
   dark.tube(t=>{const x=.578*s*t;return [x,level(x,1)-.003,revel(x,1)+.002]},.0024,0x844c0e,20,4);
   dark.tube(t=>{const x=.578*s*t;return [x,level(x,-1),revel(x,-1)+.003]},.0027,0x70430e,24,4);
   const side=(u,v)=>{
     const pos=v<3/7?panel(end,1-v*7/3):bumper(end,(v*7-3)/4);
     const p=lerp(sideAt(start,v,s),pos,u);
     // Roll the painted shoulder into the outer edge of the lamp panel.
     p[0]+=s*(.002+.003*smooth(1-v*4))*sin(PI*u);
     p[2]+=.006*sin(PI*u);return p
   };
   body.sheet(14,28,side,paint);
   body.strip(t=>bridge(end,t),t=>side(t,0),13,paint);
   // The clamshell split continues past the lamp pocket into the flank.
   dark.tube(t=>{const x=mix(.757,width,t)*s,p=cavity(x,-.108-.08*t);p[2]+=.002;return p},.0024,0x713b07,10,4);
   const split=t=>{
     const p=side(t,mix(.265,.2546,t));p[0]+=.002*s;return p
   };
   dark.tube(split,.0024,0x713b07,12,4);
   dark.tube(t=>{
     const z=mix(1.493,start,t),y=mix(.55,split(0)[1],t);
     const p=sideAt(z,(top(W(z),z)-y)/(top(W(z),z)-arcBase(z)),s);
     p[0]+=.001*s;return p;
   },.0024,0x713b07,14,4);
   const sill=(t,v)=>{
     const p=bumper(.5+s*t*.4,1);
     const h=(.065+.023*smooth((.31-t)/.09))*(1-.97*smooth((t-.88)/.12));
     return [p[0],p[1]-v*h,p[2]-.012*v-.014*v*v];
   };
   dark.sheet(40,3,sill,(t,v)=>graphite(.015+.039*v));
   body.strip(t=>side(t,1),t=>lerp(sideAt(start,1,s),bumper(end,1),t),12,paint);
   body.sheet(16,5,(t,v)=>{
     const p=bumper(.5+s*(.4+.1*t),1);
     const q=[s*(.569+.16*t),.168+.094*t*t,1.646];
     return lerp(p,q,v);
   },shade);
   dark.strip(t=>side(t,1),t=>{
     const [x,y,z]=side(t,1);return [x-.139*s,y-.013,z-.086];
   },14,0x121416);
   // Fine crossed strands in the recessed grille.
   for(let row=0;row<3;row++)for(const slope of [-1,1]){
      dark.sheet(104,1,(t,v)=>{
        const q=.153+row*.327+.143*slope*cos(t*TAU*26)+.032*v;
        const p=sill(t*.985,q);
        return [p[0],p[1],p[2]+.002];
      },(t,v)=>graphite((slope===1?.27:.16)+.16*v+.09*sin(PI*t)));
   }
   // Folded alloy diffuser. Its rounded vertical returns flank the
   // tailpipes. Broad outer trays sweep down into the underfloor.
   const tray=(u,v)=>{
     const t=.236+.752*u,p=sill(t,1);
     return [p[0]-s*.019*(1-v)*(1-2*u),mix(.102,p[1],v),mix(1.541,p[2]+.047,v)];
   };
   const lip=u=>tray(u,1);
   dark.sheet(42,6,tray,(u,v)=>chrome(.018+.083*v*v+.052*(1-u)**3+.022*stripe(u)));
   dark.strip(t=>sill(t,1),t=>[s*.627*t,.129,1.528],40,0x131820);
   dark.strip(t=>sill(t,1),t=>{const p=sill(t,1);p[2]+=.047;return p},40,0x292f38);
   dark.tube(lip,.0032,(u,v)=>chrome(.15+.41*abs(cos(PI*v+.4))**2+.13*stripe(u)),40,5);
   for(const f of [0,1]){
     const wall=(u,v)=>{
       const p=tray(f,u),h=p[1]-.095;
       return [p[0]+s*(2*f-1)*(.014*Math.sqrt(v)+.016*v),p[1]-h*v,p[2]-.024*v*v]
     };
     dark.sheet(6,6,wall,(u,v)=>chrome(.034+.118*u*(1-v)+.032*stripe(v)));
     dark.tube(t=>wall(1,t),.003,metal,8,4);
   }
   // Recessed fasteners along the diffuser's leading fold.
   for(const u of [.13,.47,.84]){
     const [x,y,z]=tray(u,.89);
     dark.ell(x,y-.002,z,.005,.003,.005,seal,6,3);
   }
   const pipe=(t,r,k)=>[s*.047+.90*r*cos(t*TAU),.144+.88*r*sin(t*TAU),k];
   dark.sheet(40,3,(t,v)=>pipe(t,.048,1.725+.178*v),
     (t,v)=>chrome(.008+(.08+.36*stripe(t))*v**2));
   dark.strip(t=>pipe(t,.048,1.903),t=>pipe(t,.0475,1.908),40,t=>chrome(.25+.76*stripe(t)));
   dark.strip(t=>pipe(t,.0475,1.908),t=>pipe(t,.043,1.91),40,t=>chrome(.36+.66*stripe(t+.13)));
   dark.strip(t=>pipe(t,.043,1.91),t=>pipe(t,.0415,1.904),40,t=>chrome(.08+.28*stripe(t)));
   dark.sheet(36,3,(t,v)=>pipe(t,.0415-v*.001,1.904-.077*v),
     (t,v)=>graphite(.018+.31*(1-v)**3*(1-sin(t*TAU))*.5));
   dark.strip(t=>pipe(t,.0405,1.827),t=>pipe(t,0,1.827),36,0x05060c);
   dark.tube(t=>pipe(.09+.19*t,.047,1.91),.0019,0xfff6e3,10,4);
   for(let j=0;j<2;j++){
     const x=s*(.426+.197*j),y=.69+.005*j;
     const disk=(t,r,h)=>{
       const X=x+r*sin(TAU*t);
       return [X,y+r*cos(TAU*t),depth(x)-.064+h-.116*s*(X-x)];
     };
     if(s>0&&j===1)rearLens=disk;
     const ring=(mat,r1,r2,h1,h2,c)=>mat.strip(t=>disk(t,r1,h1),t=>disk(t,r2,h2),40,c);
     // Narrow smoked seals and a deep red rolled lens edge. The indicator
     // bulb is amber, behind a clear fluted centre just like the reverser.
     ring(dark,.085,.081,.003,.018,t=>graphite(.06+.05*cos(TAU*t)));
     ring(dark,.081,.077,.018,.024,t=>ruby(.015+.021*stripe(t)));
     ring(dark,.077,.073,.024,.031,t=>ruby(.13+.084*cos(TAU*t)));
     brake.sheet(60,5,(t,v)=>disk(t,.073-v*.039,.031+.01*v+.005*sin(PI*v)),
       (t,v)=>ruby(.19+.47*sin(PI*v)+.073*cos(t*TAU)+.1*cos(20*TAU*t)));
     ring(dark,.034,.031,.041,.039,t=>ruby(.11+.05*cos(t*TAU)));
     ring(dark,.031,.028,.039,.042,t=>chrome(.42+.37*cos(TAU*t)));
     dark.sheet(40,5,(t,r)=>disk(t,.028*r,.042+.004*(1-r*r)),(t,r)=>{
       const y=cos(TAU*t)*r,flute=.22*r*cos(10*t*TAU);
       return (j&&r<.63?amber:ice)(.49-.16*r-.35*y+flute);
     });
     dark.tube(u=>disk(.854+.18*u,.072,.036),.0019,0xffb6a7,12,4);
     dark.tube(u=>disk(.884+.19*u,.025,.045),.0016,0xfff0e0,10,4);
     for(let i=0;i<20;i++){
       const t=i/20;
       brake.sheet(6,1,(u,v)=>disk(t+.014*v*cos(TAU*u),.060+.0055*v*sin(TAU*u),.0419+.001*(1-v)),
         (u,v)=>v?0xb61314:0xff9172);
     }
   }
 }
 dark.sheet(16,3,(a,b)=>[(a-.5)*.361,.274+.185*b,1.868-.003*(a*2-1)**2],0x171c24);
 for(const s of [-1,1])dark.ell(s*.122,.476,1.89,.032,.005,.014,0xe9e4ba,10,5);
 // The high stop light is at the top of the rear glass.
 dark.tube(t=>[.344*(t-.5),1.053,.578],.019,black,10);
 return rearLens;
}
function badges(root){
 if(typeof document==='undefined')return;
 const c=document.createElement('canvas');c.width=1024;c.height=512;
 const g=c.getContext('2d');
 g.textAlign='center';g.textBaseline='middle';
 g.fillStyle='#e9eadc';g.fillRect(0,0,512,256);
 g.strokeStyle='#a4aaa9';g.lineWidth=6;g.strokeRect(4,4,504,248);
 g.fillStyle='#143c33';g.font='bold 53px "Hiragino Sans", sans-serif';g.fillText('品川  330',256,58,283);
 g.font='bold 61px sans-serif';g.fillText('れ',52,163);
 g.font='bold 150px sans-serif';g.fillText('11-18',289,165,382);
 for(let x of [66,448]){
   g.fillStyle='#69727b';g.beginPath();g.arc(x,48,12,0,TAU);g.fill();
   g.fillStyle='#cacacb';g.beginPath();g.arc(x-2,46,9,0,TAU);g.fill();
 }
 g.font='bold 96px Georgia, serif';g.shadowBlur=4;g.shadowColor='#403115';g.shadowOffsetY=4;
 for(let j=0;j<5;j++){g.fillStyle='#291d13';g.fillText('FoKus'[j],113+200*j,340);g.fillStyle='#f9f4da';g.fillText('FoKus'[j],111+200*j,336)}
 g.font='italic bold 95px Arial';g.fillStyle='#342618';g.fillText('Liora 1.6',770,74,425);
 g.fillStyle='#ede6d1';g.fillText('Liora 1.6',767,70,425);
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
 const material=new T.MeshBasicMaterial({map:tex,alphaTest:.42,side:T.DoubleSide});
 const label=(x,y,z,w,h,u,v,U,V,a=0)=>{
   const plane=new T.PlaneGeometry(w,h);
   const uv=plane.attributes.uv;
   for(let j=0;j<4;j++)uv.setXY(j,mix(u,U,uv.getX(j)),mix(v,V,uv.getY(j)));
   const mesh=new T.Mesh(plane,material);
   mesh.position.set(x,y,z);mesh.rotation.y=a;root.add(mesh)
 };
 label(0,.366,1.875,.332,.166,0,.50,.50,1);
 label(0,.694,1.841,.651,.081,0,.20,1,.49);
 label(.493,.521,1.905,.269,.039,.53,.729,.974,.992,.066);
}

// Both cars use one silhouette. Only the road car needs live indicators.
export function makeElise({studio=false,bonnetMm=40,bonnetStyle="reference"}={}){
 const front=clamshell(top,W,studio,bonnetMm,bonnetStyle),height=front.height;
 const root=new T.Group(),hinge=new T.Group(),body=new Skin('paint'),glass=new Skin('glass'),dark=new Skin('trim'),
  door=new Skin('paint'),dtrim=new Skin('trim'),dglass=new Skin('glass'),lights=new Skin('lamp'),brake=new Skin('lamp');
 root.name='FoKus Liora 1.6';root.userData.designRevision='studio-v3-reference-wing84';
 shell(body,dark,door,dtrim,height,front);cabin(body,glass,dark,door,dglass,height,front);
 frontEnd(body,dark);
 const covers=new Skin('glass');
 const frontLens=fascia(body,dark,lights,covers,height,front),rearLens=tail(body,dark,brake);
 if(!studio)fitSignals(root,'liora-road-v3-84',glow,skin=>{
   // Follow the curved amber eyebrow and illuminate the outer lens centre.
   // Leave the concentric stop rings exposed, even under heavy braking.
   const strip=t=>frontLens(t,-.0008);
   skin.tube(strip,.006,0xffa009,12,6);
   skin.sheet(28,3,(t,r)=>rearLens(t,.036*r,.047+.003*(1-r*r)),
     (_,r)=>r>.9?0xff7800:r>.5?0xffa908:0xffdf67);
   return {front:strip(.5),rear:rearLens(0,0,.05)};
 });
 const exterior=body.mesh(root);
 front.normals(exterior.geometry);
 const mirrors=[];
 for(const batch of [glass,dark,lights]){
   const mesh=batch.mesh(root);
   if(batch===dark)mirrors.push([batch,mesh]);
 }
 const lamps=brake.mesh(root);
 lamps.name='Liora • stop rings';
 const high=new T.Mesh(new T.BoxGeometry(.312,.028,.018),new T.MeshBasicMaterial({color:0xff3022}));
 high.name='High stop lamp';
 high.position.set(0,1.053,.601);root.add(high);
 hinge.position.set(.738,.42,-.571);root.add(hinge);
 for(const batch of [door,dtrim,dglass]){
   const obj=batch.mesh(hinge);obj.position.copy(hinge.position).multiplyScalar(-1);
   if(batch===dtrim)mirrors.push([batch,obj]);
 }
 fitMirrors(root,mirrors);
 root.add(makeRoadWing());
 const paintBody=bindBody(root);
 root.userData.syncFinish=()=>{paintBody();root.userData.syncMirrors()};
 const lenses=covers.mesh(root);
 lenses.name='Liora • headlamp covers';
 badges(root);carFinish(root);
 lenses.material.opacity=.115;
 lenses.material.depthWrite=false;
 const wheels=[],red=glow(0xff1529),blue=glow(0xc2e6ff),spill=pool(0xfe1031);
 blue.opacity=.37;
 const aura=(m,x,y,z,w,h)=>{
   const g=new T.Sprite(m);g.position.set(x,y,z);g.scale.set(w,h,1);root.add(g)
 };
 floor(root,0,0,2.6,5.09,contact).renderOrder=1;
 for(const side of [-1,1]){
   for(const front of [true,false]){
     const wheel=eliseWheel(side,front,true),{knuckle,radius}=wheel;
     knuckle.position.set(side*(front?.7285:.753),radius,front?F:B);
     root.add(knuckle);wheels.push({...wheel,front});
   }
   aura(red,side*.623,.695,1.917,.79,.53);
   aura(red,side*.426,.69,1.92,.6,.43);
   aura(blue,side*.59,.598,-1.726,1.01,.61);
   floor(root,.574*side,2.169,.87,1.83,spill).renderOrder=2;
 }
 root.userData.drive=(speed=0,steer=0,braking=false,dt=0)=>{
   if(!studio)root.userData.syncFinish();
   for(const w of wheels){
     w.tire.rotation.x=(w.tire.rotation.x-speed*dt/w.radius)%TAU;
     if(w.front)w.knuckle.rotation.y=-steer*.44;
   }
   lamps.material.color.setRGB(braking?3.1:.51,braking?2.2:.18,braking?1.38:.17);
   high.visible=!!braking;
   red.opacity=braking?.95:.19;spill.opacity=braking?.62:.13;
 };
 root.userData.door=(value=0)=>{hinge.rotation.y=max(0,min(1,value))*1.04};
 root.userData.drive();
 return root;
}

function makeRoadWing(){
 const root=new T.Group();root.name='Liora • low arch rear wing';
 const trim=new Skin('trim'),shell=new Skin('paint'),gold=0xffbb0a,carbon=0x171d26;
 const span=.715,edgeTint=0x36414d;
 // A shallow arched, subtly swept airfoil with closed leading and trailing edges.
 const blade=(u,v,sign)=>{
   const a=2*u-1,x=a*span,lat=abs(a);
   const front=1.455+.059*lat*lat,rear=front+.207-.022*lat*lat;
   const z=mix(front,rear,v),y=1.049-.048*lat**2+.011*v+.010*sin(PI*v);
   const thick=.005+.0135*Math.pow(sin(PI*v),.8);
   return [x,y+sign*thick,z];
 };
 trim.sheet(54,14,(u,v)=>blade(u,v,1),(u,v)=>v<.10?0x202832:v>.92?0x242d38:carbon);
 trim.sheet(54,10,(u,v)=>blade(u,v,-1),0x11151c);
 for(const v of [0,1])trim.strip(u=>blade(u,v,-1),u=>blade(u,v,1),54,edgeTint);
 for(const u of [0,1])trim.strip(v=>blade(u,v,-1),v=>blade(u,v,1),14,edgeTint);
 for(const s of [-1,1]){
   // Smooth swept stanchions extend outward to the ends of the airfoil.
   const support=(u,v,side)=>{
     const first=mix(1.548,1.497,v**1.45),last=mix(1.625,1.720,v**1.35);
     const z=mix(first,last,u);
     const xc=.620+.078*v**1.16,half=.016*Math.pow(1-v,.7)+.008;
     const x=s*(xc+half*side);
     const base=wingMountHeight(x,z)-.006;
     const y=mix(base,1.010,v);
     return [x,y,z];
   };
   for(const side of [-1,1])shell.sheet(19,18,(u,v)=>support(u,v,side),gold);
   for(const u of [0,1])shell.strip(v=>support(u,v,-1),v=>support(u,v,1),18,gold);
   shell.strip(u=>support(u,0,-1),u=>support(u,0,1),19,gold);
   shell.strip(u=>support(u,1,-1),u=>support(u,1,1),19,gold);
   // Integrated end plate: painted shallow outer frame and black inset.
   const plate=(u,v,side=0)=>{
     const z=mix(1.50,1.724,u);
     const y=mix(.991-.014*sin(PI*u),1.041+.019*u-.007*sin(PI*u),v);
     const x=s*(.702+.005*sin(PI*v)+side*.009);
     return [x,y,z];
   };
   for(const side of [-1,1])shell.sheet(22,8,(u,v)=>plate(u,v,side),gold);
   for(const u of [0,1])shell.strip(v=>plate(u,v,-1),v=>plate(u,v,1),8,gold);
   for(const v of [0,1])shell.strip(u=>plate(u,v,-1),u=>plate(u,v,1),22,gold);
   trim.sheet(22,6,(u,v)=>{
      const p=plate(.035+.93*u,.11+.78*v,1);p[0]+=s*.0013;return p;
   },0x19212b);
   for(const u of [.30,.73]){
     const p=plate(u,.55,1);p[0]+=s*.0023;
     trim.ell(p[0],p[1],p[2],.0023,.0032,.0032,0x7d858c,8,4);
   }
 }
 const supportMesh=shell.mesh(root),bladeMesh=trim.mesh(root);
 supportMesh.name='Wing supports';bladeMesh.name='Wing blade';return root;
}
