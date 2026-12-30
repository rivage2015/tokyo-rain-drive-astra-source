// Nihonbashi. Road meshes and navigation belong to the road engine.
import {X,Z,map,along,across,length,width,span} from './nihonbashi-frame.js'
// Design choices for the roadway, masonry and lamps within the public envelope.
const curb=9.15,edge=width/2,rail=edge-.16,end=length/2
const pier=1.6,spring=pier+span,corner=(spring+end)/2,turn=spring-.8
export function bridge({quad,texture,glow,net}){
 const {abs,min,max,cos,sin,PI}=Math;
 const sides=[-1,1],white=0xffffff,stone=0xb8ab95,light=0xf8d69d,slate=0x554c4c;
 const green=0x305453,dark=0x162d34,brass=0xdbac68;
 const nearby=net.near(X,Z,45).filter(e=>e.bridge&&e.name==='中央通り');
 // Sample both carriageways. Hold their terminal heights at the abutments.
 const lanes=sides.map(side=>nearby.filter(e=>side*across(e.x,e.z)>0))
 const yAt=v=>lanes.reduce((sum,lane)=>{
   let best=Infinity,value=5.45-abs(v)*.064
   for(const e of lane){
     const p=along(e.x,e.z),q=along(e.X,e.Z)
     if(abs(p-q)<.1)continue
     const t=min(1,max(0,(v-p)/(q-p))),err=abs(v-p-t*(q-p))
     if(err<best){value=e.y+t*(e.Y-e.y);best=err}
   }
   return sum+value/2
 },0)
 const plaqueUV=[[.003,.623],[.997,.623],[.997,.002],[.003,.002]]
 function q(A,B,C,D,color,id=null){
   // Cull off-screen rail and lamp details using their actual radius.
   const small=abs(A[0]-C[0])+abs(A[1]-C[1])+abs(A[2]-C[2])<3
   quad(map(...A),map(...B),map(...C),map(...D),color,id,id==='nhPlate'?plaqueUV:undefined,0,small)
 }
 const flat=(u,v,U,V,h,col,id=null)=>q([u,v,h],[U,v,h],[U,V,h],[u,V,h],col,id);
 function band(u,v,h,r,H,R,c,n=4,cap=false){
   const pt=(i,w,y)=>[u+cos((i+.5)*PI*2/n)*w/cos(PI/n),v+sin((i+.5)*PI*2/n)*w/cos(PI/n),y];
   for(let i=0;i<n;i++)q(pt(i,r,h),pt(i+1,r,h),pt(i+1,R,H),pt(i,R,H),i%3===1&&c===green?0x537369:c);
   if(cap)flat(u-R,v-R,u+R,v+R,H,c);
 }
 let seed=1911;
 const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 texture('nhRail',512,128,(g,w,h)=>{
   g.fillStyle='#121d29';g.fillRect(0,0,w,h);
   const band=(x,y,W,H,colors)=>{
     const grad=g.createLinearGradient(x,y,x+W,y);
     colors.forEach((c,i)=>grad.addColorStop(i/(colors.length-1),c));
     g.fillStyle=grad;g.fillRect(x,y,W,H);
   };
   for(let i=0;i<13;i++){
     const x=10+39*i;
     band(x,10,22,103,['#473f3f','#8f8270','#dac8a7','#746457']);
     for(const y of [16,24,94,103])band(x-3,y,28,6,['#5d4f48','#eed8ab','#877469']);
     g.fillStyle='#ccb68e';g.fillRect(x+1,31,2,57);
   }
   for(const [y,h,c] of [[0,15,'#d2c3ac'],[15,6,'#685e59'],[109,19,'#887d6d'],[108,3,'#d2b691'],[0,3,'#fff1ce']]){
    g.fillStyle=c;g.fillRect(0,y,w,h)
   }
 });
 texture('nhStone',384,192,(g,w,h)=>{
   g.fillStyle='#322f37';g.fillRect(0,0,w,h);
   for(let j=0;j<5;j++)for(let i=-1;i<6;i++){
     const x=64*i+j%2*32,y=j*39;
     g.fillStyle='#a59a8e';g.fillRect(x,y,63,38);g.fillStyle='#c2b8a5';g.fillRect(x,y,62,2);
     g.fillStyle='rgba(30,32,47,'+(rand()*.10+.05)+')';g.fillRect(x,y,63,37);
   }
   for(let i=0;i<6200;i++){
    g.fillStyle=i%3?'#221a222b':'#ffecd83b';g.fillRect(rand()*w,rand()*h,1+rand()*2,1);
   }
 });
 // The name plate and hammered bronze use opposite ends of one atlas.
 // The four corner plaques keep their original world-space dimensions.
 texture('nhPlate',160,416,(g,w,h)=>{
  g.save();g.scale(1,260/h);
  g.fillStyle='#907c61';g.fillRect(0,0,w,h);
  g.fillStyle='#18272c';g.fillRect(5,4,w-10,h-9);
  g.lineWidth=2;g.strokeStyle='#8a7960';g.strokeRect(12,11,w-24,h-22);
  g.textAlign='center';g.textBaseline='middle';g.font='bold 103px "Hiragino Mincho ProN","Yu Mincho","Noto Serif CJK JP",serif';
  for(let i=0;i<3;i++){g.fillStyle='#f1dca5';g.fillText('日本橋'[i],w/2,91+118*i)}
  g.restore()
  g.fillStyle='#e3ece7';g.fillRect(0,260,w,h-260)
  // Staggered semicircular punches, lit on the upper lip. Seeded
  // pitting stays fixed to the casting as the camera passes it.
  for(let row=0;row<27;row++)for(let x=(row%2)*4-8;x<w+8;x+=8){
    const y=261+row*6
    for(const [offset,color] of [[1,'#42565975'],[0,'#fff6dcd0']]){
      g.strokeStyle=color;g.lineWidth=1.25;g.beginPath()
      g.moveTo(x,y+offset);g.quadraticCurveTo(x+4,y+5.7+offset,x+8,y+offset);g.stroke()
    }
  }
  for(let i=0;i<6100;i++){
    g.fillStyle=i%4?'#273a4338':'#fff9e5aa'
    g.fillRect(rand()*w,261+rand()*154,1+rand()*1.2,1.1)
  }
 });
 texture('nhWater',512,256,(g,w,h)=>{
   g.fillStyle='#0a1928';g.fillRect(0,0,w,h);
   for(let i=0;i<6500;i++){
     const x=rand()*w,y=rand()*h;
     g.fillStyle=i%3?'#759eb629':'#00000041';
     g.fillRect(x,y,3+rand()*14,rand()*1.7);
   }
   // Broken reflections beneath the lamps. Texture height runs across the river.
   for(const t of [0,.5,1])for(let j=0;j<460;j++){
     const x=rand()*w,noise=rand()+rand()+rand()-1.5
     g.fillStyle=abs(noise)<.24?'#ffcf827e':'#d7a56e4a'
     g.fillRect(x,h*t+noise*16,1+rand()*13,.5+rand()*1.1)
   }
 });
 texture('nhGirder',512,256,(g,w,h)=>{
  g.fillStyle='#2e3542';g.fillRect(0,0,w,h);
  for(let i=0;i<w;i+=64){
   g.fillStyle='#47505b';g.fillRect(i,0,8,h);g.fillStyle='#171d26';g.fillRect(i+8,0,6,h);
   for(let j=1;j<h;j+=11){g.fillStyle='#777e82';g.fillRect(i+2,j,2,2)}
  }
  for(const j of [10,27,208,236]){g.fillStyle='#161f28';g.fillRect(0,j,w,9);g.fillStyle='#596574';g.fillRect(0,j,w,3)}
 });
 const water=.65;
 for(let i=-3;i<3;i++)flat(i*23,-spring,i*23+23,spring,water,white,'nhWater');
 const trim=0x667583;
 for(const side of sides){
   const v=side*spring;
   for(let j=-4;j<4;j++){
     const u=j*17;
     q([u,v,water-.6],[u+17,v,water-.6],[u+17,v,3.77],[u,v,3.77],0x8c96a7,'nhStone');
   }
   // Parallel elevated decks. Thin light slit over the road origin.
   const V=(u,t)=>side*(9.8+t);
   for(let i=-3;i<3;i++){
     const l=i*25,r=l+25;
     const f=(m,h,n,H,c,id=null)=>q([l,V(l,m),h],[r,V(r,m),h],[r,V(r,n),H],[l,V(l,n),H],c,id);
     f(-8.1,14.62,8.1,14.62,white,'nhGirder');
     f(-8,17.4,8,17.4,0x232634);
     for(const d of sides){
       f(d*8,14.48,d*8,16.9,0x9da9b5,'nhGirder');
       f(d*8,16.85,d*8,17.65,trim);
       f(d*8.08,14.72,d*8.08,14.88,0xf2b87a);
       f(d*6,14.15,d*6,14.69,0x303747);
       f(d*6,14.16,d*6.46,14.16,trim);
     }
     f(-.08,14.55,.08,14.55,0xffd6a0);
   }
   for(const u of [-43,-23,23,43]){
     const v=V(u,0);
     band(u,v,water-1,1.4,12.4,1.2,0x595f63);
     band(u,v,12.4,1.2,14.65,3.2,0x464d5a);
   }
 }
 // Carry the pavement over the full 49 m, with an opening at each central lamp.
 const bays=Array.from({length:5},(_,i)=>i===4?turn:pier+i*span/4)
 const north=[...bays,spring,corner,end],levels=[...north.map(v=>-v).reverse(),0,...north]
 // Road-origin plaque in the central strip, in line with the lamp axes.
 const datum=yAt(0)+.026
 flat(-.36,-.36,.36,.36,datum,0x73695f)
 for(let i=0;i<32;i++){
   const p=(j,r)=>[r*cos(j*PI/16),r*sin(j*PI/16),datum+.006]
   for(const [r,R,col] of [[.249,.283,0xa28a59],[.101,.249,0x3d4642],[.01,.101,0x786c46]])
    q(p(i,r),p(i,R),p(i+1,R),p(i+1,r),col)
 }
 for(let i=1;i<levels.length;i++){
   const l=levels[i-1],r=levels[i],y=yAt(l),Y=yAt(r);
   const strip=(u,U,h,c,id=null)=>q([u,l,y+h],[U,l,y+h],[U,r,Y+h],[u,r,Y+h],c,id);
   strip(-8.85,8.85,-.19,0x2b3040);
   for(const side of sides){
     const u=rail*side;
     strip(side*8.17,side*curb,-.025,0x45454b);
     const lip=side*curb;
     q([lip,l,y-.06],[lip,r,Y-.06],[lip,r,Y+.12],[lip,l,y+.12],stone);
     strip(lip,side*edge,.12,0xa7988b,'nhStone');
     strip(lip,lip+.17*side,.135,stone);
     if((l>=-pier&&r<=pier)||(abs(l)>=turn&&abs(r)>=turn))continue;
     q([u,l,y+.09],[u,r,Y+.09],[u,r,Y+1.31],[u,l,y+1.31],white,'nhRail');
     strip(u-.16,u+.16,1.31,0xcebfa7);
     strip(u-.07,u-.025,1.315,0xffebc1);
   }
 }
 // Quarter-turn returns at the wing walls, swept towards each pavement.
 for(const s of sides)for(const k of sides){
   const p=(i,r,h)=>{
     const t=i*PI/16,v=k*(turn+1.84*r*sin(t))
     return [s*(rail-1.57+1.65*r*cos(t)),v,yAt(v)+h]
   }
   for(let i=0;i<8;i++){
     const panel=(r,h,R,H,c)=>q(p(i,r,h),p(i+1,r,h),p(i+1,R,H),p(i,R,H),c)
     for(const r of [.84,1.06])panel(r,.1,r,1.31,stone)
     panel(.81,1.31,1.09,1.31,light)
     panel(.835,.24,.835,.33,slate)
   }
   // A short run from the curved return to the end of the wing wall.
   const u=s*(rail-1.57)
   band(u,k*(end-.51),yAt(end),.51,yAt(end)+1.12,.39,stone)
   band(u,k*(end-.51),yAt(end)+1.12,.42,yAt(end)+1.19,.41,light,4,true)
 }
 // Two 21 m clear spans. A single continuous soffit joins the two faces.
 // The elliptical profile and spring height are artistic approximations.
 const segments=20
 for(const k of sides){
   const arch=i=>{
     const theta=i*PI/segments
     return [k*(pier+span*(1-cos(theta))/2),water-.16+2.64*sin(theta)]
   }
   for(let i=0;i<segments;i++){
     const [v,h]=arch(i),[V,H]=arch(i+1)
     q([-edge,v,h],[edge,v,h],[edge,V,H],[-edge,V,H],0x544e4c)
     for(const side of sides){
       const u=side*edge
       q([u,v,h],[u,V,H],[u,V,yAt(V)+.12],[u,v,yAt(v)+.12],0xd7c7ac,'nhStone')
       // Radial joints follow each voussoir. Offset the facing from the masonry.
       const rim=(t,y,d)=>[u+side*.025,t,y+d]
       q(rim(v,h,0),rim(V,H,0),rim(V,H,.32),rim(v,h,.32),i%2?0xd7b88c:0xc8ad88)
       q(rim(v,h,.32),rim(V,H,.32),rim(V,H,.37),rim(v,h,.37),0xffdea6)
     }
   }
   const u=k*edge
   for(const [v,V] of [[-end,-spring],[-pier,pier],[spring,end]])
     q([u,v,0],[u,V,0],[u,V,yAt(V)+.12],[u,v,yAt(v)+.12],stone,'nhStone')
 }
 for(const s of sides){
  const u=s*rail;
  for(const v of bays.slice(1,-1).flatMap(v=>[-v,v])){
    const y=yAt(v);
    band(u,v,y,.29,y+1.45,.29,stone);
    band(u,v,y+1.45,.37,y+1.61,.35,light,4,true);
  }
  // The pier widens below the water-facing face. The stone plinth
  // only projects into the pavement at the centre, leaving the walk open.
  const h=yAt(0)
  // Rounded cutwater on each river face, with a narrow course at flood level.
  for(let i=0;i<12;i++){
    const pt=(j,w,y)=>[s*(edge+.88*w*cos((j-6)*PI/12)),w*sin((j-6)*PI/12),y]
    q(pt(i,1.59,h+.12),pt(i+1,1.59,h+.12),[edge*s,0,h+.12],[edge*s,0,h+.12],stone)
    for(const [w,l,W,H,c] of [
      [1.6,.3,1.6,1.22,0x574e49],[1.6,1.22,1.56,1.36,0xb09b80],
      [1.56,1.36,1.52,h-.23,i%3===1?0xb2a48e:0xa59a86],[1.52,h-.23,1.59,h+.12,light]
    ])
     q(pt(i,w,l),pt(i+1,w,l),pt(i+1,W,H),pt(i,W,H),c)
  }
  function course(y,H,w,W,d,D,c){
   for(const j of sides){
    q([u+j*w,-d,h+y],[u+j*w,d,h+y],[u+j*W,D,h+H],[u+j*W,-D,h+H],c)
    q([u-w,j*d,h+y],[u+w,j*d,h+y],[u+W,j*D,h+H],[u-W,j*D,h+H],c)
   }
   flat(u-W,-D,u+W,D,h+H,c)
  }
  course(.08,.34,1.06,1.06,1.66,1.66,slate)
  course(.34,1.54,1.02,.96,1.61,1.61,stone)
  course(1.54,1.7,.96,1.12,1.61,1.67,light)
  course(.35,.51,1.21,1.18,1,1,light)
  course(.51,1.56,1.18,1.13,.96,.88,stone)
  course(1.56,1.71,1.16,1.24,1,1.04,slate)
  course(1.71,1.84,1.24,1.24,1.64,1.64,light)
  course(1.84,1.91,1.24,1.19,1.64,1.59,stone)
 }
 // Patinated bronze lamps and their pairs of outward-facing winged kirin.
 function lantern(u,v,y,r){
   const rows=[[0,.29],[.075,.57],[.117,.48],[.176,.63],[.29,.865],[.45,.986],[.57,.94],[.653,.82],[.675,1.155],[.72,1.125],[.758,.714],[.896,.226],[.925,.32],[.972,.156],[1.12,.005]]
   for(let j=1;j<rows.length;j++){
    const [h,w]=rows[j-1],[H,W]=rows[j],lit=j>=4&&j<=7
    const tone=lit?[0xe8a858,0xffd38b,0xffefc2,0xffdf98][j-4]:j===9?brass:green
    band(u,v,y+h,r*w,y+H,r*W,tone,12)
    if(lit)for(let i=0;i<12;i++){
     const P=(a,b,c)=>[u+cos(a*PI/6)*b*r*1.06,v+sin(a*PI/6)*b*r*1.06,y+c]
     q(P(i-.075,w,h),P(i+.075,w,h),P(i+.075,W,H),P(i-.075,W,H),dark)
    }
   }
   // Six bronze sepals catch the light at the foot of the glass.
   for(let j=0;j<6;j++){
     const p=(i,w,h)=>[u+cos((j+i)*PI/3)*w*r,v+sin((j+i)*PI/3)*w*r,y+h]
     q(p(-.35,.69,.174),p(.35,.69,.174),p(.07,.97,.32),p(-.07,.97,.32),0x92744a)
   }
   glow(...map(u,v,y+.51),0xffbb64,1.57);
 }
 const clamp=t=>max(0,min(1,t))
 const bronze=[0x0a151d,0x10232b,0x233e43,0x476865,0x709891,0xa7b6a2,0xe1cfac,0xffefcb]
 const ramp=Array.from({length:256},(_,i)=>{
   const t=i*(bronze.length-1)/256,j=t|0
   let out=0
   for(const shift of [0,8,16]){
     const a=bronze[j]>>shift&255,b=bronze[j+1]>>shift&255
     out|=Math.round(a+(b-a)*(t-j))<<shift
   }
   return out
 })
 const dye=t=>ramp[Math.round(255*clamp(t))]
 // Local coordinates in metres: out from the lamp, height above the
 // bronze sill, transverse distance. Build the four castings once,
 // including their highlights. No new lights or material batches.
 function kirin(u,k,y){
   const vertex=(d,h,w,t)=>[map(u+w,k*d,y+h),t,d,h,w]
   function face(a,b,c,d,scales=false,winding=0){
     // Interpolate baked colour in both renderers. Just the broad flanks
     // and shoulders also sample the engraved portion of the plate atlas.
     const tone=dye((a[1]+b[1]+c[1]+d[1])*.25)
     const attrib=p=>scales?
       [.07+.81*(p[2]-.46)+.096*p[4],.979-.272*p[3],winding,dye(p[1])]:
       [0,0,winding,dye(p[1])]
     quad(a[0],b[0],c[0],d[0],tone,scales?'nhPlate':null,
       [attrib(a),attrib(b),attrib(c),attrib(d)],0,true)
   }
   // Elliptical sweeps, with a small grazing highlight from the street
   // and a warm key above the wing. Fit the normal to the taper too.
   function cast(path,n=7,bias=0,scales=false){
     let last
     for(let j=0;j<path.length;j++){
       const [d,h,r,w=0,depth=r]=path[j]
       const A=path[max(j-1,0)],B=path[min(j+1,path.length-1)]
       const len=Math.hypot(B[0]-A[0],B[1]-A[1])||1
       const dx=(B[0]-A[0])/len,dy=(B[1]-A[1])/len,slope=(B[2]-A[2])/len
       const ring=[]
       for(let i=0;i<n;i++){
         const angle=2*PI*i/n,S=sin(angle),C=cos(angle)
         const W=abs(C),L=1/Math.sqrt(1+slope*slope)
         const H=(dx*S-dy*slope)*L,D=(-dy*S-dx*slope)*L
         const key=.8*H+.37*D+.47*W
         const spec=clamp(.54*H+.14*D+.83*W*L)
         const fleck=.042*sin(79*d+103*h+23*C+33*S)
         const t=.142+.35*max(0,key)+.122*max(0,H)+.32*spec**24+.101*W+bias+fleck
         ring.push(vertex(d-dy*r*S,h+dx*r*S,w+depth*C,t))
       }
       if(last)for(let i=0;i<n;i++){
         const l=(i+1)%n
         face(last[i],last[l],ring[l],ring[i],scales&&h<.98&&A[1]<.98,k)
       }
       last=ring
     }
   }
   // Arching back and high breast, tapering into a long upright throat.
   cast([[.53,.34,.01],[.62,.37,.205,0,.181],[.76,.4,.305,0,.237],[.91,.46,.294,0,.221],
     [1.04,.63,.262,0,.213],[1.128,.762,.275,0,.249],[1.19,.86,.258,0,.235],
     [1.171,.969,.166,0,.151],[1.155,1.108,.131,0,.118],[1.153,1.262,.117,0,.11],
     [1.207,1.394,.124,0,.13],[1.349,1.423,.015]],14,.033,true)
   // Dragon muzzle, separated upper and lower lips and inner shadow.
   cast([[1.126,1.432,.02],[1.222,1.454,.127],[1.31,1.463,.148,0,.165],
     [1.403,1.455,.123,0,.148],[1.48,1.42,.08,0,.106],[1.54,1.425,.099,0,.118],
     [1.595,1.424,.079,0,.119],[1.633,1.404,.019,0,.077]],12)
   const open=k>0?.075:.014
   cast([[1.324,1.345,.063],[1.433,1.33-open*.3,.048,0,.101],[1.541,1.329-open*.6,.033,0,.088],[1.59,1.332-open,.004]],5,-.48)
   cast([[1.261,1.356,.019],[1.357,1.305,.067,0,.096],[1.443,1.287-open*.4,.04,0,.076],
     [1.51,1.304-open,.036,0,.083],[1.568,1.319-open,.021,0,.077],[1.587,1.336-open,.002]],6,-.01)
   // Each collar overlaps the next. The rear half disappears into the mane.
   for(const s of sides){
     const f=(p,n,bias,scales)=>cast(p.map(([d,h,r,w,t])=>[d,h,r,s*w,t]),n,bias,scales)
     const V=(d,h,w,t)=>vertex(d,h,s*w,t)
     for(let j=0;j<10;j++){
       const t=j/10,h=.879+.043*j,r=.124+.113*(1-t)**2
       const collar=(i,a,z,b)=>{
         const angle=i*PI/8
         return V(1.192+(r+z)*sin(angle),h+a+.023*cos(angle),(.92*r+z)*cos(angle),b-.14*cos(angle))
       }
       for(let i=0;i<4;i++){
         const p=(v,a,z,b)=>collar(i+v,a,z,b)
         face(p(0,0,.005,.27),p(1,0,.005,.27),p(1,.033,.008,.73),p(0,.033,.008,.73))
         face(p(0,.033,.008,.58),p(1,.033,.008,.58),p(1,.044,-.007,.08),p(0,.044,-.007,.08))
       }
     }
     // Rounded haunches and folded hocks. The raised knee sits forward
     // of the thigh and the long forearm ends on the cloven hoof.
     f([[.705,.012,.01,.14],[.715,.047,.105,.128],[.74,.129,.154,.144],[.765,.226,.169,.172],
       [.799,.333,.173,.185],[.838,.418,.119,.189],[.878,.451,.039,.175]],10,.035,true)
     f([[.868,.414,.046,.201],[.935,.382,.082,.243],[.967,.312,.069,.255],
       [.961,.22,.057,.255],[.916,.128,.044,.242],[.829,.058,.033,.207],[.79,.043,.003,.197]],6,-.06)
     f([[.731,.059,.049,.161],[.882,.062,.058,.176],[.988,.052,.046,.196],[1.073,.034,.011,.194]],5,-.08)
     f([[1.025,.817,.025,.097],[1.126,.837,.124,.164],[1.21,.776,.14,.188],
       [1.245,.668,.113,.19],[1.249,.526,.072,.176],[1.269,.457,.061,.178],
       [1.274,.395,.068,.172],[1.271,.26,.048,.17],[1.277,.157,.048,.16],[1.301,.085,.053,.165]],9,.018,true)
     for(const w of [.134,.194])f([[1.267,.052,.026,w],[1.317,.066,.062,w,.039],
       [1.377,.048,.043,w,.035],[1.427,.03,.028,w,.028],[1.448,.019,.003,w]],5,-.03)
     // Horns swept back above a separate folded ear. Arched brows and
     // recessed eyes are readable even when the camera sees a silhouette.
     f([[1.301,1.515,.051,.096],[1.205,1.541,.04,.116],[1.084,1.57,.03,.142],
       [.977,1.628,.022,.162],[.935,1.701,.002,.183]],5,.04)
     f([[1.1,1.554,.026,.142],[1.052,1.591,.018,.149],[1.031,1.641,.002,.168]],5)
     f([[1.295,1.454,.022,.127],[1.202,1.455,.056,.167,.031],[1.102,1.492,.042,.217,.023],[1.03,1.543,.002,.231]],5,-.03)
     f([[1.261,1.467,.011,.166],[1.19,1.476,.023,.207],[1.083,1.51,.002,.231]],4,-.29)
     f([[1.223,1.584,.005,.181],[1.314,1.552,.036,.151],[1.396,1.538,.041,.147],[1.449,1.515,.024,.12],[1.49,1.491,.004,.098]],5,.075)
     f([[1.298,1.488,.005,.16],[1.371,1.485,.041,.157,.022],[1.423,1.474,.003,.132]],5,-.49)
     f([[1.332,1.482,.008,.174],[1.367,1.484,.025,.172,.009],[1.394,1.474,.006,.164]],5,.235)
     f([[1.368,1.481,.006,.181],[1.376,1.482,.012,.182],[1.38,1.483,.002,.179]],4,-.37)
     f([[1.499,1.414,.027,.081],[1.542,1.444,.055,.108],[1.599,1.44,.033,.086],[1.613,1.423,.004,.069]],5,.04)
     f([[1.552,1.466,.009,.143],[1.58,1.445,.023,.137],[1.598,1.424,.003,.106]],4,-.46)
     f([[1.544,1.384,.021,.104],[1.558,1.349,.016,.099],[1.537,1.3,.002,.097]],4,.14)
     f([[1.492,1.304-open,.014,.072],[1.506,1.342-open*.48,.003,.076]],4,.095)
     for(let i=0;i<3;i++){
       const w=.018+i*.033,h=1.404-.012*i
       f([[1.581,h,.025,w],[1.632,h-.029,.025,w+.008],[1.621,h-.061+i*.006,.003,w+.002]],4,.015)
       const d=1.285+i*.058
       f([[d,1.526,.023,.122],[d-.011,1.573-i*.007,.022,.148],[d-.052,1.592-i*.011,.001,.164]],4,.087)
     }
     // Long bronze whisker loops and the curled tip of the beard.
     f([[1.564,1.408,.023,.107],[1.585,1.411,.026,.168],[1.568,1.365,.018,.217],
       [1.507,1.266,.014,.25],[1.415,1.215,.013,.261],[1.296,1.227,.012,.257],
       [1.242,1.269,.009,.251],[1.201,1.247,.002,.214]],5,.19)
     for(let j=0;j<3;j++){
       const d=1.537-.029*j,w=.029+j*.024,h=1.311-open
       f([[d,h,.021,w],[d+.003,h-.043,.02,w+.01],[d-.039,h-.106+j*.017,.015,w+.002],[d-.079,h-.144+j*.023,.006,w+.004],[d-.078,h-.119+j*.023,.002,w]],4,.101)
     }
     for(let j=0;j<4;j++){
       const h=1.475-j*.052
       f([[1.352,h,.022,.123],[1.243,h-.04,.035,.146],[1.15,h-.023,.023,.162],[1.074,h+.03,.002,.161]],4,j%2?.025:-.08)
     }
     // S-curves in the flame-shaped tail rise behind the wing.
     for(let j=0;j<3;j++){
       const d=.622+.071*j,H=1.135-.093*j,w=.201+.051*j
       f([[.707,.201,.024,.093],[d,.371,.074,w-.04],[d-.065,.526,.065,w],
         [d-.058,.667,.061,w+.008],[d,.757,.05,w+.022],[d+.023,.815,.044,w+.014],
         [d-.031,.879-j*.047,.032,w],[d-.093,H-.096,.021,w],[d-.042,H,.002,w+.013]],4,-.015)
     }
     for(let j=0;j<2;j++){
       const x=.635+.058*j,h=.734-.102*j,w=.288+.023*j
       f([[x-.049,h-.046,.012,w-.04],[x+.014,h-.002,.026,w],[x+.034,h+.048,.018,w+.013],
         [x-.009,h+.076,.012,w+.007],[x-.032,h+.049,.009,w+.018],[x-.01,h+.043,.003,w+.025]],4,.054)
     }
     // Concave membrane with crescent-shaped, scalloped trailing edges.
     // The upper spar follows the raised shoulder before it meets the lamp.
     const ends=[[.397,1.788],[.465,1.603],[.556,1.478],[.581,1.358],[.592,1.249],
       [.594,1.145],[.642,1.043],[.707,.953],[.787,.878],[.892,.821],[.989,.815]]
     const rib=(i,t)=>{
       const [d,h]=ends[i],r=i/10,c=t*(1-t)
       const x=1.143-.019*r,H=1.132-.261*r
       return [x+(d-x)*t+(.267-.25*r)*c,H+(h-H)*t+(.289-.14*r)*c,
         .233+.049*r+(.27-.199*r)*t+.203*c]
     }
     for(let i=0;i<10;i++){
       const strip=(j,t,bias)=>{
         const A=rib(i,t),B=rib(i+1,t)
         const v=j===0?0:j===1?.19:j===2?.56:1,arch=sin(v*PI)
         return V(A[0]+(B[0]-A[0])*v+.033*arch*t*t,
           A[1]+(B[1]-A[1])*v+.019*arch*t*t,
           A[2]+(B[2]-A[2])*v-.031*arch,
           bias+.101*t+.076*sin(t*7+i*.42)-.049*i/10)
       }
       for(let j=0;j<5;j++){
         const a=j/5,b=(j+1)/5
         for(let t=0;t<3;t++){
           const low=[.64,.111,.319][t],high=[.169,.324,.521][t]
           face(strip(t,a,low),strip(t,b,low),strip(t+1,b,high),strip(t+1,a,high))
         }
       }
     }
     for(let i=0;i<=10;i+=10){
       const p=Array.from({length:7},(_,j)=>{
         const t=j/6,[d,h,w]=rib(i,t)
         return [d,h,(i?.026:.048)*(1-.91*t),w]
       })
       f(p,5,.065)
     }
     // Twisting curls over the shoulder and the upper thigh.
     for(const [x,h,w,z] of [[1.143,.79,.287,1],[.877,.417,.263,-1]]){
       f([[x-.05*z,h-.142,.009,w-.026],[x-.074*z,h-.076,.017,w-.016],[x-.067*z,h-.018,.026,w],
         [x-.037*z,h+.018,.027,w+.024],[x+.009*z,h+.035,.019,w+.041],[x+.021*z,h+.005,.016,w+.045],
         [x-.006*z,h-.016,.011,w+.052],[x-.018*z,h+.002,.003,w+.056]],4,.023)
     }
     // S-scroll where the wing joins the shoulder.
     f([[1.208,1.047,.016,.118],[1.174,1.094,.034,.195],[1.141,1.075,.031,.269],
       [1.123,1.018,.026,.248],[1.066,.99,.02,.258],[1.027,1.039,.012,.29],
       [1.066,1.064,.002,.302]],5,.035)
   }
 }
 for(const s of sides){
   const u=s*rail,Y=yAt(0)+.48;
   band(u,0,Y+1.43,.73,Y+1.69,.691,green,4,true);
   band(u,0,Y+1.69,.691,Y+1.795,.627,0x708172,4,true);
   band(u,0,Y+1.69,.475,Y+4.18,.315,green);
   for(const h of [1.57,1.72,2.19,2.31,3.4,4.16]){
     const r=.514-(h-1.5)*.065;
     band(u,0,Y+h,r,Y+h+.06,r+.024,dark);
     band(u,0,Y+h+.06,r+.024,Y+h+.1,r-.028,0x829185);
   }
   for(const side of sides){
     const detail=(d,h,t=0)=>[u+side*(.5-(h-1.5)*.065+t),d,Y+h];
     for(let i=-8;i<=8;i++){
       const d=i*.053;
       q(detail(d,1.81),detail(d+.026,1.81,.02),detail(d+.026,2.19,.02),detail(d,2.19),0x859282);
     }
     // Paired sprays of leaves on the central cast panels.
     for(const h of [2.61,3.08,3.62,4.01]){
      for(const k of sides){
       for(const j of sides){
        const stem=(t,w,z)=>detail(k*(.25*t+w),h+j*(.165*t-w),z)
        q(stem(0,-.016,.044),stem(1,-.016,.044),stem(1,.016,.065),stem(0,.016,.065),0x89a08c)
        for(let i=0;i<3;i++){
         const t=.16+i*.28
         for(const v of sides){
          const leaf=(m,r,z)=>stem(t+.23*m+r,v*(.089*m-r*.32),z)
          q(leaf(0,0,.055),leaf(.54,-.117,.064),leaf(1,0,.037),leaf(.54,0,.116),0x889984)
          q(leaf(0,0,.055),leaf(.54,0,.116),leaf(1,0,.037),leaf(.54,.117,.064),0x3c5b52)
         }
        }
       }
       if(k===1)for(let i=0;i<12;i++){
        const p=(j,r,z)=>detail(r*cos((i+j)*PI/6),h+r*sin((i+j)*PI/6),z)
        q(p(0,.028,.15),p(0,.1,.09),p(1,.1,.09),p(1,.028,.15),i<6?0x768b78:0x2a433b)
       }
      }
     }
   }
   band(u,0,Y+4.18,.51,Y+4.46,.48,0x536962);
   band(u,0,Y+4.46,.36,Y+6.32,.21,green);
   lantern(u,0,Y+6.32,.32);
   for(const k of sides){
     const v=corner*k,y=yAt(v);
     // Dark contact patch and worn edge under each pair of feet.
     flat(u-.46,0,u+.46,k*1.54,Y+1.68,0x263f40);
     flat(u-.356,k*.59,u+.356,k*1.43,Y+1.682,0x172d2f);
     q([u-.46,k*1.541,Y+1.65],[u+.46,k*1.541,Y+1.65],
       [u+.46,k*1.541,Y+1.68],[u-.46,k*1.541,Y+1.68],0x91a697);
     for(const j of sides){
      const x=u+j*.46;
      q([x,0,Y+1.42],[x,k*1.54,Y+1.42],[x,k*1.54,Y+1.68],[x,0,Y+1.68],0x385349)
     }
     q([u-.46,k*1.54,Y+1.42],[u+.46,k*1.54,Y+1.42],[u+.46,k*1.54,Y+1.68],[u-.46,k*1.54,Y+1.68],0x486153)
     kirin(u,k,Y+1.68);
     for(const [h,d,r] of [[3.32,.913,.218],[5.27,1.12,.252]]){
      const P=(j,i)=>[u+.078*cos(i*PI/4),k*(.26+(d-.26)*sin(j*PI/12)),Y+h+.23*(1-cos(j*PI/12))+.08*sin(i*PI/4)]
      for(let j=0;j<6;j++)for(let i=0;i<8;i++)q(P(j,i),P(j+1,i),P(j+1,i+1),P(j,i+1),i<4?0x778779:green)
      lantern(u,k*d,Y+h+.21,r)
     }
     // Corner pylons and typeset name plates.
     band(u,v,y,.88,y+.4,.88,slate);
     band(u,v,y+.4,.75,y+2.38,.74,stone);
     band(u,v,y+2.38,.89,y+2.63,.84,light,4,true);
     band(u,v,y+2.63,.56,y+2.96,.38,green);
     band(u,v,y+2.96,.31,y+4.23,.17,green,8);
     for(const h of [3.04,3.94,4.12]){
       const r=.333-.105*(h-3)
       band(u,v,y+h,r,y+h+.068,r+.03,0xb49867,8)
       band(u,v,y+h+.068,r+.03,y+h+.12,r-.03,dark,8)
     }
     lantern(u,v,y+4.23,.31);
     // A stylised seated kara-jishi facing the roadway. Short forepaws,
     // scalloped mane and flared brows are modelled in the round.
     const x=u-s*.46,z=v-k*.24
     const bronze=0x4c7066,edgeTone=0x91a394
     const body=(d,t,h,r,H,R,col,n=8)=>band(x-s*d,z+t,y+h,r,y+H,R,col,n)
     body(-.08,0,2.63,.34,2.98,.31,dark)
     body(0,0,2.9,.27,3.28,.25,green)
     body(.12,0,3.17,.2,3.38,.315,bronze)
     body(.12,0,3.38,.315,3.59,.27,green)
     body(.12,0,3.59,.27,3.68,.05,edgeTone)
     body(.36,0,3.24,.104,3.35,.145,bronze)
     body(.37,0,3.35,.152,3.42,.124,edgeTone)
     body(.443,0,3.4,.09,3.46,.06,dark,6)
     for(const j of sides){
       body(.19,.158*j,2.69,.092,3.17,.074,bronze,6)
       body(.24,.158*j,2.63,.119,2.75,.082,edgeTone,6)
       body(.07,.213*j,3.53,.116,3.77,.012,bronze,5)
       for(let i=0;i<4;i++){
         const t=.28*j*sin(.72+i*.59),h=3.4+.29*cos(.72+i*.59)
         body(.075,t,h-.142,.075,h,.124,green,5)
         body(.075,t,h,.124,h+.12,.014,0x688575,5)
       }
       const face=(d,t,h)=>[x-s*d,z+j*t,y+h]
       q(face(.4,.064,3.463),face(.365,.21,3.491),face(.364,.19,3.518),face(.4,.08,3.494),brass)
       q(face(.439,.052,3.5),face(.346,.257,3.527),face(.327,.26,3.598),face(.422,.054,3.55),edgeTone)
     }
     const U=u-s*.77;
     q([U,v+s*.39,y+.51],[U,v-s*.39,y+.51],[U,v-s*.39,y+2.26],[U,v+s*.39,y+2.26],white,'nhPlate');
     q([u+k*.39,v+k*.77,y+.51],[u-k*.39,v+k*.77,y+.51],[u-k*.39,v+k*.77,y+2.26],[u+k*.39,v+k*.77,y+2.26],white,'nhPlate');
   }
 }
}

// The small forecourts at the south abutment are beside, not on, the
// bridge. Keep its separate road/deck mask unchanged. The second mode
// clears only the narrow line of procedural saplings against the curb.
export function nihonApron(x,z,curbOnly=false){
 if(x<6820||x>6910||z< -2700||z> -2640)return false;
 const v=along(x,z),u=across(x,z);
 return v> -58&&v< -27&&Math.abs(u)<(curbOnly?13.3:27.8);
}

// Original river information point, fitted to the existing map footprint.
export function bridgeCorner(p,y,quad,addPoly,texture){
 addPoly(p,y+3.17);
 texture('nhGuide',768,384,(g,w,h)=>{
   const rect=(x,z,W,H,c)=>{g.fillStyle=c;g.fillRect(x,z,W,H)};
   const pane=g.createLinearGradient(0,0,0,h)
   for(const [v,c] of [[0,'#0a202b'],[.4,'#295052'],[1,'#101c28']])pane.addColorStop(v,c)
   rect(0,0,w,h,pane)
   rect(0,59,w,4,'#e7b778')
   g.textAlign='center';g.textBaseline='middle'
   g.fillStyle='#ffe6b2';g.font='500 37px serif'
   g.fillText('NIHONBASHI   •   RIVER WALK',w/2,30,710)
   // Schematic waterways, drawn here without a basemap.
   rect(27,86,353,252,'#b18f61');rect(32,91,343,242,'#efdfb8')
   for(let i=0;i<9;i++)for(let j=0;j<6;j++)rect(43+36*i,106+37*j,31,32,(i+j)%5?'#aab9a4':'#789785')
   for(const [x,y,W,H,c] of [[32,198,343,42,'#397082'],[181,91,25,242,'#dfab66'],[180,193,27,52,'#99593a'],[186,193,15,52,'#f1cb95']])rect(x,y,W,H,c)
   // Cut-out stone arches in a backlit panel.
   rect(407,86,330,252,'#e5bf87')
   rect(412,91,320,242,'#17363c')
   g.fillStyle='#ebba72'
   g.beginPath();g.arc(574,176,50,0,2*Math.PI);g.fill()
   rect(412,221,320,14,'#d7bf96')
   for(let i=0;i<2;i++){
     g.beginPath();g.arc(497+i*150,278,70,Math.PI,Math.PI*2);g.lineWidth=12;g.strokeStyle='#d7bf96';g.stroke()
   }
   for(let i=0;i<7;i++)rect(505+i%2*15,275+7*i,134-i*14,3,'#d6aa70')
   rect(0,352,w,7,'#c2a16a')
 });
 const [cx,cz]=[0,1].map(i=>p.reduce((a,v)=>a+v[i],0)/p.length)
 const point=(i,h,d=1)=>[cx+(p[i][0]-cx)*d,y+h,cz+(p[i][1]-cz)*d];
 const strip=(i,j,h,H,c,tex=null,d=1,uv)=>quad(point(i,h,d),point(j,h,d),point(j,H,d),point(i,H,d),c,tex,uv);
 for(const [i,j] of [[0,3],[3,2],[2,1],[1,0]]){
   strip(i,j,-.42,.29,0x45494a);
   if(i===0)strip(i,j,.29,2.94,0xffffff,'nhGuide');
   else if(i===1)strip(i,j,.29,2.94,0xd2e4ff,'nhGuide',1,[[.001,.999],[.53,.999],[.53,.17],[.001,.17]]);
   else strip(i,j,.29,2.94,0x4e6067);
   strip(i,j,2.94,3.01,0xffeac0,null,1.04);
   strip(i,j,3.01,3.17,0x48525c,null,1.04);
   quad(point(i,2.94),point(j,2.94),point(j,2.94,1.04),point(i,2.94,1.04),0xa28055);
 }
 quad(...p.map((v,i)=>point(i,3.17,1.04)),0x444754);
}

export function bridgeSouth({quad,texture},plantTree){
 // Plain geographic label set in the local system font on both faces.
 // Paint directly on the pale fascia. The north face reverses the x axis.
 texture('nhTitle',768,256,(g,w,h)=>{
  const tone=g.createLinearGradient(0,0,0,h);
  for(const [t,c] of [[0,'#a7aaa7'],[.12,'#e3e3da'],[.67,'#f9f6ea'],[1,'#d1d0c5']])tone.addColorStop(t,c);
  g.fillStyle=tone;g.fillRect(0,0,w,h);
  g.strokeStyle='#7c858b';g.lineWidth=5;g.strokeRect(3,3,w-6,h-6);
  g.fillStyle='#16232b';g.textBaseline='middle';g.textAlign='center';
  g.font='bold 195px "Hiragino Mincho ProN","Yu Mincho","Noto Serif CJK JP",serif';
  for(let i=-1;i<=1;i++)g.fillText('日本橋'[i+1],w*.5+i*217,h*.54,200);
 });
 function box(u,U,v,V,y,Y,c,top=c){
  const point=(x,z,h)=>map(x,z,h);
  for(const x of [u,U])quad(point(x,v,y),point(x,V,y),point(x,V,Y),point(x,v,Y),c);
  for(const z of [v,V])quad(point(u,z,y),point(U,z,y),point(U,z,Y),point(u,z,Y),c);
  quad(point(u,v,Y),point(U,v,Y),point(U,V,Y),point(u,V,Y),top);
 }
 for(const s of [-1,1]){
  const panel=(x,X,h,H,d,c,id=null)=>{
   const p=(u,y)=>map(-s*u,s*d,y);
   quad(p(x,h),p(X,h),p(X,H),p(x,H),c,id);
  };
  panel(-4.06,4.06,14.65,17.47,18.02,0x313941);
  panel(-3.9,3.9,14.76,17.36,18.06,0xffffff,'nhTitle');
  for(let j=-10;j<=10;j++){
   if(Math.abs(j)<2)continue;
   const u=j*2.8;
   panel(u-1.38,u+1.38,14.96,16.85,17.94,j%2?0x858e93:0x7c868c);
   panel(u-1.39,u-1.31,14.95,16.85,17.96,0xa6b0b6);
  }
  for(const u of [-28,4.05])panel(u,u+23.95,14.69,14.78,17.97,0xffdfa8);
 }
 texture('nhWalk',384,256,(g,w,h)=>{
  g.fillStyle='#4a4c50';g.fillRect(0,0,w,h);
  for(let j=0;j<8;j++)for(let i=-1;i<6;i++){
   const x=i*64+(j%2)*32,y=j*32;
   g.fillStyle=['#887e77','#99958f','#8e8885','#999592','#96928a'][(i+6+j*7)%5];
   g.fillRect(x,y,63,31);g.fillStyle='#c3bcad';g.fillRect(x,y,63,1);
  }
 });
 // Stations follow the two distinct Chuo-dori carriageways. Stop the
 // wedges before the unequal side-street mouths on either bank corner.
 for(const side of [-1,1]){
  const walk=side<0?[[-55,12.34],[-47,10.96],[-39.5,9.66],[-31,9.4],[-end,curb]]:
    [[-49,7.32],[-40.5,8.77],[-35,8.8],[-29,8.82],[-end,curb]];
  const p=(i,u,h)=>map(side*(walk[i][1]+u),walk[i][0],h);
  for(let j=1;j<walk.length;j++){
   const span=(u,U,y,Y,c,id=null)=>quad(p(j-1,u,y),p(j-1,U,Y),p(j,U,Y),p(j,u,y),c,id);
   span(0,0,3.73,4.01,0xac9e87);
   span(0,.29,4.01,4.01,0xe4dacc);
   span(.29,6,4,4,0xbac5d1,'nhWalk');
   span(6,11,4,4,0xaabbcf,'nhWalk');
   span(11,11,4,3.75,0x7d7b73);
   span(1.51,1.79,4.013,4.013,0xbca158);
   for(const dx of [1.55,1.64,1.73])span(dx,dx+.023,4.017,4.017,0xddc181);
  }
 }
 for(const [u,v,h] of [[-16.6,-45.8,10.8],[-16,-33.8,12.2],[-25.6,-36,9.6],[14.5,-42.2,10.1],[16,-31.9,11.5],[24,-36,9.2]]){
  const [x,,z]=map(u,v,0);
  plantTree(x,z,h);
  box(u-1.27,u+1.27,v-1.27,v+1.27,3.67,4.22,0x626266,0xac9f8c);
  box(u-1.07,u+1.07,v-1.07,v+1.07,4.21,4.24,0x423c39);
  for(const m of [-1,1])box(u-.9,u+.9,v+m*.68-.2,v+m*.68+.2,4.23,4.5,0x193c31,0x3d5f40);
 }
}
