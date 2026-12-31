// Shared road and inspection geometry. Dimensions in metres, facing -Z.
import {sample} from './cars.js';

const {abs,exp,sin,cos,sqrt,PI}=Math, tau=2*PI;
const mix=(a,b,t)=>a+(b-a)*t;
function smooth(a,b,x){
 const t=Math.max(0,Math.min(1,(x-a)/(b-a)));
 return t*t*(3-2*t);
}

// Distances from the foot of the windscreen to the bumper. Carry the
// crown all the way to the nose, varying its slope without a flat section.
const cowl=-.85,lip=-1.8925;
function centreline(z){
 const u=(z-cowl)/(lip-cowl);
 return .672-.116*u-.041*u*u-.047*u**4-.092*u**9;
}
const wing=[[-1.89,.367],[-1.81,.465],[-1.65,.563],[-1.46,.643],
 [-1.27,.691],[-1.107,.704],[-.92,.704],[-.77,.711],[-.7,.705]];
// Pull the windscreen end forward by 10 mm, keeping the nose end and
// the samples around the main projector in their original positions.
const toe=-1.783,profileEnd=-1.305,trimStart=-1.52,heelTrim=.010;
const heel=profileEnd-heelTrim;
const stations=Array.from({length:25},(_,i)=>{
 const z=mix(toe,profileEnd,.5-.5*cos(PI*i/24));
 return z-heelTrim*smooth(trimStart,profileEnd,z);
});

// At both tips the two sides meet tangentially. Use one boundary for
// the opening, the gasket, the dark well and the clear lens.
function opening(z){
 const profileZ=z+heelTrim*smooth(trimStart,heel,z);
 const t=Math.max(0,Math.min(1,(profileZ-toe)/(profileEnd-toe)));
 // Draw just the inner tip away from the badge. The entire opening
 // follows the rising panel, including its black seal and light guide.
 const arc=sqrt(t*(1-t));
 const x=.467+.234*(1-(1-t)**1.72);
 const w=.202*arc*(1.28-.74*t)*(1-.60*(1-t)**9)*(1-.18*t**7);
 const tip=.505;
 const inner=mix(tip+(.701-tip)*t**1.64-.050*arc,x-w-.008*sin(PI*t)**2,smooth(.36,.79,t));
 const outer=x+w+.418*t*(1-t)**4+(tip-.467)*(1-t)**6;
 return [inner,outer];
}

// The road mesh reuses the wing and wheel-arch stations. Keep the extra
// sections at both lens tips, where the curvature changes most quickly.
const roadStations=stations.filter((_,i)=>i<=2||i>=22||i%4===0);
export function clamshell(stock,width,studio,bonnetMm=0,bonnetStyle="smooth"){
 // Keep the A pillars, roof and mirror mounts fixed. The lower seal and
 // wiper share the same glass surface as the lifted middle of the cowl.
 // Use the archived initial loft. The design prototype raises only the cowl.
 const ease=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*t*(10+t*(-15+6*t))};
 const bonnetRise=(x,z)=>{
   const side=abs(x),limit=1-ease(.48,.82,side/width(z)),rear=1-ease(cowl,-.64,z);
   if(bonnetStyle!=='reference')return (bonnetMm*.001)*ease(-1.40,cowl,z)*rear*limit;
   // Reference photo: a distinct central raised hood rib, broadening toward the
   // windshield, with soft shoulders flowing down into the two existing vents.
   // Nose, lamps, outer wing surfaces and bumper remain unchanged.
   const l=ease(-1.44,-1.02,z);
   const cowlTaper=1-ease(-.98,-.85,z);
   const ridgeHalf=.074+.068*l,fall=.095+.020*l;
   const ridge=1-ease(.72*ridgeHalf,ridgeHalf+fall,side);
   const broad=1-ease(.23,.54,side);
   return (bonnetMm*.001)*l*cowlTaper*limit*(.74*ridge+.26*broad);
 };
 const lift=(a,t)=>(.040*(1-a**8)-.006*sin(PI*a)**2)*(1-t)**2+bonnetRise(.665*a,-.85+.275*a*a)*(1-t)**3;
 const lipOffset=stock(0,lip)-centreline(lip);
 function baseHeight(x,z){
   if(z<=lip||z>=-.64)return stock(x,z);
   const w=width(z),f=abs(x)/w,mid=centreline(z),peak=sample(wing,z);
   const weight=smooth(mix(-.64,-.77,smooth(.76,1,f)),cowl,z);
   const crest=.816,side=f-crest;
   const shoulder=exp(-((side/(side<0?.310:.244))**2));
   const depth=.052-.031*smooth(-1.25,cowl,z);
   const crown=mid-depth*(1-exp(-((x/.297)**2)));
   const outside=mid-depth*(1-exp(-((w/.297)**2)));
   const edge=stock(w,z)-.014*smooth(-1.62,-1.23,z);
   const roll=edge-mix(outside,peak,exp(-(((1-crest)/.244)**2)));
   // Broad 15 mm rise, zero at the cowl, nose and sides. Continue the
   // tangent under the screen so there is no crease at the lower seal.
   const u=(z-cowl)/(lip-cowl);
   const rise=.028*u*(1-u**4)*(1-f*f)**3;
   const panel=mix(crown,peak,shoulder)+roll*f**12+rise;
   // The existing bumper lip and the opening must meet on exactly the
   // same vertices. Round the outer corners without flattening the centre.
   if(z<cowl){
     if(z>=-1.757)return panel;
     const nose=stock(x,z)+mid-stock(0,z)+lipOffset+rise;
     return mix(nose,panel,smooth(lip,-1.757,z));
   }
   return mix(stock(x,z),panel,weight);
 }

 function height(x,z){return baseHeight(x,z)+bonnetRise(x,z)}

 // Split each cross section at the lamp. Outside the opening the two
 // strips join up again. Match the bumper stations at the very front.
 const painted=[];
 let ring;
 function panel(sign,body,zs,paint){
   ring=zs.filter(z=>z>=toe&&z<=heel);
   const sections=zs.map(z=>{
     const w=width(z),[a,b]=opening(z);
     const edge=mix(23*w/34,a,smooth(zs[0],toe,z)*smooth(-.65,heel,z));
     return [z,edge,edge+b-a,w];
   });
   const start=body.v.length/3;
   for(const [outside,n] of [[false,23],[true,11]]){
     body.sheet(n,zs.length-1,(u,v)=>{
       const [z,a,b,w]=sections[Math.round(v*(zs.length-1))];
       const x=outside?mix(b,w,u):u*a;
       return [sign*x,height(x,z),z];
     },paint);
   }
   painted.push([start,body.v.length/3]);
 }
 // Unevenly spaced rows around the tips of the cut-outs otherwise bend
 // reflected straight lines. Use the same surface normal on either bank.
 function normals(geometry){
   const {normal:n,position:p}=geometry.attributes,step=.002;
   geometry.userData.panelNormals=painted;
   // The centre of the lip is a three-way junction. Give both halves
   // the normal welded to the bumper, with opposite triangle windings.
   const left=painted[0][0],right=painted[1][0];
   const edge=Math.abs(n.getZ(left))>Math.abs(n.getZ(right))?left:right;
   for(const i of [left,right]){
     const sign=Math.sign(n.getY(i)*n.getY(edge));
     n.setXYZ(i,0,sign*n.getY(edge),sign*n.getZ(edge));
   }
   for(const [start,end] of painted)for(let i=start;i<end;i++){
     const x=p.getX(i),z=p.getZ(i);
     if(z< -1.875||z>-.665||abs(x)>.995*width(z))continue;
     const dx=height(x-step,z)-height(x+step,z);
     const dz=height(x,z-step)-height(x,z+step);
     const inv=(n.getY(i)<0?-1:1)/Math.hypot(dx,2*step,dz);
     n.setXYZ(i,dx*inv,2*step*inv,dz*inv);
   }
 }

 // Pair of swept mesh openings. The inner rear corners are 27% of
 // the outer span apart. Keep the mesh, rim and seams on the same deck.
 function vent(sign,grille,deck,dark){
   const inside=.110,outside=.409,innerZ=-1.189,outerZ=-1.083;
   grille((u,v)=>{
     // Bow the front and side edges into a single curve, tapering
     // towards the outer tip. u runs outwards, v towards the screen.
     const inner=mix(.100,inside,v)-.020*v*(1-v);
     const outer=mix(.328,outside,v)+.059*v*(1-v);
     const nose=-1.427+.050*u+.079*u*u;
     const back=mix(innerZ,outerZ,u)+.110*u*(1-u);
     const z=mix(nose,back,v)-.070*u*v*(1-v);
     return deck(sign*mix(inner,outer,u),z,.0022+.001*sin(PI*v)*sin(PI*u));
   },studio?22:12,studio?27:16,true);
   dark.tube(t=>deck(sign*mix(inside,.108,t),mix(innerZ,-.836,t)),.0015,0x925913,16,4);
   dark.tube(t=>deck(sign*(mix(outside,.45,smooth(0,1,t))+.061*sin(PI*t*.68)),mix(outerZ,-.68,t)),.0017,0x845414,18,4);
 }

 function headlamp(sign,dark,lights,covers,{graphite,chrome,ice,stripe}){
   const edge=ring.map(z=>[opening(z)[1],z]).concat(ring.slice(1,-1).reverse().map(z=>[opening(z)[0],z]));
   const count=edge.length;
   const point=(t,r,h=0)=>{
     const k=t*count,i=Math.floor(k),a=edge[i%count],b=edge[(i+1)%count];
     const x=mix(.610,mix(a[0],b[0],k-i),r);
     const z=mix(-1.588,mix(a[1],b[1],k-i),r);
     return [sign*x,height(x,z)+h,z];
   };
   // Black well with a rolled outer rubber seal and a fine polished return.
   dark.sheet(count,studio?6:3,(t,r)=>point(t,r,-.102+.079*r**5),
     (t,r)=>graphite(.005+.065*r*r*stripe(t)));
   dark.strip(t=>point(t,1,-.023),t=>point(t,.95,-.005),count,
     t=>graphite(.065+.40*stripe(t)));
   dark.strip(t=>point(t,.95,-.005),t=>point(t,1,.001),count,0x0b0f16);
   dark.tube(t=>point(t,1,.001),.0038,0x101219,count,studio?6:4);
   if(studio)dark.tube(t=>point(t,.944,-.005),.0019,t=>chrome(.026+.33*stripe(t)),count,5);
   covers.sheet(count,studio?9:5,(t,r)=>point(t,r,.002+.030*(1-r*r)),
     (t,r)=>ice(.025+.35*r*Math.max(0,cos(tau*(t-.76)))**6));

   // Keep the optical axis independent of the sloping cover. The bezel
   // and the glass dome are concentric circles in the same tilted plane.
   const angle=.165,c=cos(angle),s=sin(angle);
   for(const [i,x,z,radius] of [[0,.572,-1.626,.035],[1,.658,-1.491,.032]]){
     const y=height(x,z)-(i?.018:.016);
     const optic=(t,r,h)=>{
       const dx=radius*r*cos(tau*t),dy=radius*r*sin(tau*t);
       return [sign*(x+dx),y+c*dy+s*h,z+s*dy-c*h];
     };
     // The software renderer skips subpixel triangles. Use a single
     // bright fan and a broad, three-band bezel at driving distances.
     if(!studio){
       dark.strip(t=>optic(t,1.13,-.028),t=>optic(t,1,.001),12,0x1c2330);
       dark.strip(t=>optic(t,1,.001),t=>optic(t,.74,.001),12,t=>chrome(.17+.63*stripe(t)));
       dark.strip(t=>optic(t,.74,.001),t=>optic(t,.61,-.003),12,0x242933);
       lights.sheet(12,1,(t,r)=>optic(t,.61*r,.008-.011*r),ice(i?.40:.84));
       continue;
     }
     const rings=[[1.13,-.028],[1.04,-.013],[1,-.004],[.975,.001],[.89,.003],
                  [.82,.002],[.75,-.001],[.68,-.007],[.59,-.006]];
     const reflect=[.009,.053,.19,.74,.115,.014,.64,.095];
     for(let j=0;j<reflect.length;j++)
       dark.strip(t=>optic(t,...rings[j]),t=>optic(t,...rings[j+1]),28,
         t=>chrome(reflect[j]*(.07+.93*stripe(t+(j===6?.25:0)))));
     lights.sheet(28,6,(t,r)=>optic(t,.59*r,-.006+.013*(1-r*r)),
       (t,r)=>{
         const rim=r**4*stripe(t+.5);
         const aperture=exp(-(((r-.60)/.17)**2));
         return i?graphite(.07+.56*aperture+.95*rim):ice(.016+.087*aperture+.15*rim);
       });
     lights.tube(t=>optic(.12+t*.19,.30,.0048),.0011,0xd5ecff,10,4);
     lights.ell(...optic(.13,.23,.006),.0024,.0021,.0018,0xf5fbff,8,4);
   }

   // Parameterise the light guide by actual distance. The wing and arch
   // contribute extra, irregularly spaced samples to the common outline.
   const start=.032,end=.406;
   const track=[start,...edge.map((_,i)=>i/count).filter(t=>t>start&&t<end),end];
   const lengths=[0];
   let last=point(start,.838);
   for(const t of track.slice(1)){
     const p=point(t,.838);
     lengths.push(lengths.at(-1)+Math.hypot(p[0]-last[0],p[1]-last[1],p[2]-last[2]));
     last=p;
   }
   const guide=(u,h,r=.838)=>{
     const d=u*lengths.at(-1);
     let j=1;
     while(lengths[j]<d)j++;
     const t=mix(track[j-1],track[j],(d-lengths[j-1])/(lengths[j]-lengths[j-1]));
     return point(t,r,h);
   };
   if(studio){
     dark.tube(t=>guide(t,-.010),.005,t=>chrome(.025+.34*stripe(t)),36,6);
     lights.tube(t=>guide(t,-.005),.0029,0x677e91,36,5);
   }else{
     // A ribbon stays legible at small scales without another material.
     lights.strip(t=>guide(t,-.005,.786),t=>guide(t,-.005,.890),20,0xc4e6f8);
   }
   for(let i=0;i<7;i++){
     const p=guide(.595+i*.062,-.001);
     lights.ell(...p,.0041,.0041,.005,studio?0xccdfec:0xf6ffff,studio?8:6,4);
   }
   const turn=(t,h)=>guide(.20+.235*t,h);
   lights.tube(t=>turn(t,-.0015),.0027,studio?0xbb803b:0xffad48,12,4);
   return turn;
 }
 return {height,lift,stations:studio?stations:roadStations,panel,vent,headlamp,normals};
}
