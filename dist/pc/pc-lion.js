// The reclining bronze is cast in the same local frame as the street-level
// survey. Height zero is the paving, +Z points across the crossing.
import {slicedPaint} from './facade-jobs.js';
const {PI,cos,sin,min,max}=Math;
function* granite(g,w,h){
 let k=7182;
 const rand=()=> (k=(Math.imul(1664525,k)+1013904223)>>>0)/4294967296;
 g.fillStyle='#ab8e7b';g.fillRect(0,0,w,h);
 const grain=['#3b2d2bc0','#181827aa','#e9d1b3ac','#f1e6d053','#5e524d84'];
 for(let j=0;j<30;j++){
  g.fillStyle=grain[j%grain.length];
  for(let i=0;i<320;i++){
   const x=rand()*w,y=rand()*h;
   g.fillRect(x,y,.65+rand()*3.2,.8+rand()*2);
   g.fillRect(x+rand()*2,y+1,rand()*2,rand()*3);
  }
  yield;
 }
}
export function pcLion({local,texture}){
 const {quad}=local(6046.65,3.63,-1293.13,-.989,.148);
 texture('pcLionGranite',384,384,slicedPaint(granite));
 // Cut the corners back on the capstone and bevel its polished edges.
 const slab=(y,w,r,b)=>[[-w+b,y,r],[w-b,y,r],[w,y,r-b],[w,y,b-r],[w-b,y,-r],[b-w,y,-r],[-w,y,b-r],[-w,y,r-b]];
 let lower;
 for(const [y,w,r,b,c] of [[-.035,.66,1.12,.14],[.11,.66,1.12,.14,0x786579],[.15,.64,1.1,.14,0xffead4],[.17,.58,1,.12,0xaf9995],[.57,.58,1,.12,0xb9a5a2],[.595,.6,1.025,.12,0x574950],[.61,.63,1.07,.135,0x4e4549],[.66,.63,1.07,.135,0xc3ada8],[.682,.614,1.054,.135,0xffeed1]]){
  const top=slab(y,w,r,b);
  if(lower)for(let i=0;i<8;i++){
   const j=(i+1)%8,a=lower[i],d=top[j],u=min(1,Math.hypot(d[0]-a[0],d[2]-a[2])),v=max(.02,y-a[1]);
   quad(a,lower[j],d,top[i],c,'pcLionGranite',[[0,v],[u,v],[u,0],[0,0]]);
  }
  lower=top;
 }
 for(let i=0;i<3;i++){
  const j=7-i;
  const points=[lower[i],lower[i+1],lower[j-1],lower[j]];
  quad(...points,0xe4d2ba,'pcLionGranite',points.map(([x,,z])=>[.5+x*.8,.5+z*.47]));
 }
 // Circumferential sections give a single continuous surface to the neck,
 // cheeks and muzzle. Each section is [height, forward, width, depth, offset].
 const bronze=0x605549,patina=0x50504a,mane=0x454743,gold=0x947047,shade=0x211c20;
 const tint=(c,k)=>[16,8,0].reduce((n,i)=>n|(min(255,Math.round(((c>>>i)&255)*k))<<i),0);
 function cast(rows,n,color,shape,lean=0){
  let prev;
  for(let j=0;j<rows.length;j++){
   const [y,z,w,r,x=0]=rows[j],ring=[];
   for(let i=0;i<n;i++){
    const t=2*PI*i/n,q=shape?shape(t,j):1;
    ring.push([x+w*sin(t)*q,y+lean*w*sin(t),z+r*cos(t)*q]);
   }
   if(prev)for(let i=0;i<n;i++){
    const k=(i+1)%n,t=(i+.5)*2*PI/n;
    const dy=y-rows[j-1][0],dr=(w+r-rows[j-1][2]-rows[j-1][3])*.5;
    const slope=-dr/Math.hypot(dy,dr);
    const light=.92+.36*slope+.16*cos(t+.91)+.09*sin(2*t-.34);
    const sheen=.42*Math.pow(max(0,cos(t+.57)),10)*max(0,slope+.17);
    const base=typeof color==='function'?color(t,j):color;
    quad(prev[i],prev[k],ring[k],ring[i],tint(base,light+sheen));
   }
   prev=ring;
  }
 }
 const oval=(x,y,z,w,h,r,c,n=8,m=5,lean=0)=>{
  const rows=[];
  for(let j=0;j<=m;j++){
   const t=.012+(PI-.024)*j/m;
   rows.push([y-h*cos(t),z,w*sin(t),r*sin(t),x]);
  }
  cast(rows,n,c,null,lean);
 };
 oval(0,.988,-.205,.397,.324,.821,bronze,16,8);
 const locks=(t,j)=>1+.063*sin(16*t+.9*sin(j*1.81)+j*.32)+.032*sin(24*t+j);
 cast([[.68,.27,.26,.28],[.79,.30,.36,.34],[.95,.30,.415,.387],[1.12,.27,.443,.37],
  [1.25,.23,.44,.363],[1.39,.24,.398,.341],[1.51,.26,.36,.336],
  [1.63,.275,.338,.321],[1.76,.31,.29,.294],[1.851,.326,.233,.23],
  [1.922,.346,.148,.155],[1.942,.37,.048,.062],[1.935,.37,.001,.001]],
  40,(t,j)=>sin(16*t+j*.3)>.4?patina:mane,locks);
 // Cast waves descend from the temples and sweep onto the breast.
 for(const side of [-1,1]){
  for(let k=0;k<11;k++){
   const t=.033+k*.284,rows=[];
   for(let j=0;j<=9;j++){
    const f=j/9,a=t+.095*sin(7.5*f+k*.7)+.053*sin(15*f+k*.1);
    const width=.336+.115*sin(f*PI)-.028*f*f+.028*sin(k*7.91+f*5.5);
    const size=.006+.068*sin(f*PI)**.55;
    rows.push([.74+.812*f+.056*sin(k*2.3+side),.285+cos(a)*width*.92,size,size*.93,side*width*sin(a)]);
   }
   cast(rows,6,(a,j)=>cos(a-t*side+.47+.43*sin(j*.86))>.57?0x625c4f:0x3e403d);
  }
  // Rear thigh, shoulder and tapering foreleg.
  oval(.278*side,.928,-.55,.189,.25,.34,bronze,10,6);
  oval(.312*side,.966,.275,.168,.261,.29,patina,10,6);
  oval(.321*side,.805,.581,.146,.14,.374,bronze,12,6);
  oval(.331*side,.789,.84,.166,.135,.167,0x66553e,12,6);
  for(let i=0;i<4;i++){
   const center=i===1||i===2;
   oval((.212+i*.078)*side,.765,center?.949:.923,.052,center?.088:.079,.098,
     (t,j)=>j>2&&cos(t+.25)>.02?(center?gold:0x8c7049):0x634f37,8,5);
  }
  // Curled ear, recessed inner shell and sideburns.
  oval(.281*side,1.691,.407,.086,.104,.055,bronze,10,6,.53*side);
  oval(.296*side,1.692,.448,.057,.072,.024,shade,8,5,.53*side);
  for(let i=0;i<4;i++){
   const x=.211+i*.021;
   cast([[1.28+i*.046,.45,.009,.012,side*x],[1.379+i*.046,.45,.065,.058,side*(x+.068)],
    [1.47+i*.046,.478,.069,.09,side*(x+.034)],[1.588+i*.04,.49,.049,.076,side*(x-.023)],
    [1.66+i*.042,.46,.003,.004,side*(x-.04)]],7,patina);
  }
 }
 // Flat planes of the skull and projecting nasal bridge.
 cast([[1.28,.527,.065,.086],[1.34,.54,.147,.177],[1.405,.563,.19,.186],
  [1.49,.565,.229,.199],[1.556,.554,.242,.183],[1.614,.537,.224,.173],
  [1.68,.513,.203,.186],[1.746,.494,.167,.143],[1.801,.454,.094,.071]],
  18,bronze);
 cast([[1.398,.72,.08,.105],[1.47,.75,.128,.13],[1.53,.741,.103,.103],
  [1.60,.674,.063,.069],[1.67,.64,.059,.065]],12,0x695c4b);
 oval(0,1.308,.722,.123,.081,.125,bronze,12,6);
 oval(0,1.361,.762,.153,.049,.124,0x181417,12,5);
 for(const s of [-1,1]){
  oval(s*.147,1.504,.674,.083,.089,.064,patina,10,5,.43*s);
  oval(s*.107,1.592,.708,.076,.044,.033,shade,10,5,.21*s);
  oval(s*.102,1.592,.737,.032,.021,.016,0x564838);
  oval(s*.102,1.593,.752,.015,.019,.008,0x25201a,6,4);
  oval(s*.098,1.604,.757,.007,.007,.006,0xffdf9e,5,3);
  oval(s*.106,1.634,.69,.102,.043,.067,0x655b4c,10,5,.21*s);
  oval(s*.068,1.432,.797,.092,.073,.093,bronze,12,6,.08*s);
  oval(s*.099,1.339,.827,.023,.028,.02,0x907a59,7,4);
  for(let i=0;i<3;i++)oval(s*(.083+i*.019),1.451-i*.012,.883-i*.006,.008,.005,.007,shade,5,3);
  for(let k=0;k<3;k++)oval(s*(.087+k*.018),1.748+k*.046,.586-k*.035,.114,.041,.08,patina,9,5,(.33-.07*k)*s);
 }
 cast([[1.446,.875,.012,.014],[1.48,.875,.068,.036],[1.511,.854,.084,.055],
  [1.53,.831,.062,.046],[1.544,.806,.009,.011]],12,(t,j)=>j===3&&cos(t)>.48?0x98774c:0x42362d);
 for(const s of [-1,1])oval(s*.044,1.487,.903,.022,.012,.009,0x1b1515,7,4,.36*s);
}
