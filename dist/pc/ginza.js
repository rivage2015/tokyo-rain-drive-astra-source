import {slicedPaint} from './facade-jobs.js';
// East and west sides of Chuo-dori, Showa-dori and Harumi-dori. Night
// elevations are original artwork; corners follow the OSM street lines.
import {paintCorner} from './ginza-corner.js';
import {showroom} from './showroom.js';
import {paintShop,nairFront} from './ginza-shops.js';
import {paintSix,sixArcade} from './ginza-six.js';
import {kabuki,kabukiTower} from './kabuki.js';
import {ground} from './altitude.js';
const {cos,sin,PI,hypot,min,max}=Math,white=0xffffff;
export const skip=[103509469,103509442,195551651,488225309,297882352,681291773,149164027,662901403];
const shops=[
 ['nair','雨灯スパイス亭',6210.5,-1154.1,.821,.571,6.45,8.31,29,11,[6219.58,-1147.58],'銀座四丁目　昭和通り'],
 ['iwate','山海こよみ市',6277.9,-1005.05,.702,-.712,16,5.5,34,19,[6286.9,-1013.9],'銀座五丁目　晴海通り'],
 ['newtakagen','銀座 雨音堂',6353.85,-1595.02,-.785,-.62,6.45,4.58,24,8.3,[6350,-1598],'銀座一丁目　あづま通り']
];
const photo=([key,name,tx,tz,nx,nz,w,h,_,span,road,area])=>{
 const d=key==='newtakagen'?4.88:key==='iwate'?11:7.8;
 return {key,name,tx,tz,ty:ground(tx,tz)+h*.51,x:tx+nx*d+nz*.42,z:tz+nz*d-nx*.42,y:ground(tx,tz)+1.62,span,road,area,rise:h*1.28}
};
export const ginzaViews=[
 {key:'four-corners',name:'銀座四丁目 ｜ 交番と円筒ビル',x:6014.6,y:5.7,z:-1284,tx:5988,ty:14,tz:-1281,span:41,rise:49,road:[6015.4,-1287],area:'銀座五丁目　旧館の夜景'},
 {key:'ginza-place',name:'銀座四丁目のショールーム',x:6020,y:5.4,z:-1295,tx:6020,ty:23,tz:-1261,span:53,rise:58,road:[6020.9,-1282.1],area:'中央通り × 晴海通り'},
 {key:'ginza-lion',name:'四越 銀座店 ｜ ライオン口',x:6035.8,y:5.15,z:-1290.8,tx:6049,ty:7.1,tz:-1294,span:20,rise:12,road:[6028.7,-1291.6],area:'銀座四丁目　四越 銀座店'},

 {key:'ginza',name:'銀座四丁目',x:6020,z:-1267,y:6.25,tx:6022.6,tz:-1323,ty:21.8,span:52,rise:49,road:[6015.4,-1287],area:'中央通り × 晴海通り　銀座 夜光の時計塔'},
 {key:'six',name:'GINZA 0',x:5898,z:-1156,y:5.6,tx:5906,tz:-1135,ty:15.4,span:48,rise:42,road:[5897.4,-1139.5],area:'銀座六丁目　中央通り'},
 photo(shops[0]),photo(shops[1]),
 {key:'kabuki',name:'銀雨劇場',x:6239.6,z:-1061.4,y:5.7,tx:6256,tz:-1076,ty:19.6,span:29,rise:37,road:[6262,-1059],area:'銀座四丁目　晴海通り'},
 photo(shops[2]),
 {key:"crossing",name:"AOSHIO MOTORS",x:6018.6,z:-1273.5,y:5.3,tx:6020.4,tz:-1260.3,ty:6.25,span:10.5,rise:8.3,road:[6015.4,-1287],area:"銀座四丁目　ショールーム"}
];
function* stone(g,w,h){
 const base=g.createLinearGradient(0,0,0,h);
 for(const [i,c]of [[0,'#243450'],[.33,'#323c50'],[.9,'#172635'],[1,'#112030']])base.addColorStop(i,c);
 g.fillStyle=base;g.fillRect(0,0,w,h);
 yield;
 for(let i=0;i<9;i++)for(let j=0;j<7;j++){
   const x=i*w/9,y=j*h/7,a=w/9,b=h/7;
   g.fillStyle='#535766';g.fillRect(x,y,a,b*.3);g.fillStyle='#19202b';g.fillRect(x,y+b*.27,a,b*.06);
   g.fillStyle='#696976';g.fillRect(x,y,2,b);g.fillStyle='#081525';g.fillRect(x+2,y,5,b);
   if((i*131+j*59)%13<4){
    const l=g.createLinearGradient(0,y+.34*b,0,y+b);l.addColorStop(0,'#ffdca2');l.addColorStop(.35,'#a99e85');l.addColorStop(1,'#243044');g.fillStyle=l;g.fillRect(x+7,y+b*.34,a-7,b*.66)
   }
   const key=(i*37+j*13+i*j*7)%23;
   if(key%4!==0){
    const drop=b*(.09+(key%7)*.063);
    g.fillStyle='#12223869';g.fillRect(x+7,y+b*.34,a-7,drop);
    for(let k=0;k<drop;k+=3){
     g.fillStyle='#b8c7d532';g.fillRect(x+7,y+b*.34+k,a-7,1.2);
    }
    g.fillStyle='#0d1627b5';g.fillRect(x+7,y+b*.34+drop,a-7,2);
   }
   if(key%3){
     g.fillStyle='#0a1525b8';g.fillRect(x+9,y+b*.83,a-13,b*.17);
     g.fillRect(x+13,y+b*.72,a*.28,b*.12);
     g.fillRect(x+a*.64,y+b*.79,a*.16,b*.08)
   }
   g.fillStyle='#c4cdda40';g.fillRect(x+a*.51,y+b*.33,1.5,b*.67)
   g.fillStyle='#818492';g.fillRect(x,y+b*.245,a,1.1);
   g.fillStyle='#12192988';g.fillRect(x,y+b*.268,a,4.5)
   if(j===6)yield;
 }
}
export function ginza({quad,texture,glow,local,net,corner},addPoly){
 for(const [id,w,h] of [['mitsukoshi',2304,916],['nissan',1152,1112],['sanai',1152,1289]])
   texture(id,w,h,slicedPaint((g,w,h)=>paintCorner.steps(g,id,w,h)));
 for(const [id,w,h] of [['nair',912,1175],['iwate',1736,597],['newtakagen',960,681]])
   texture(id,w,h,slicedPaint((g,w,h)=>paintShop.steps(g,id,w,h)));
 for(const [id,w,h] of [['six',2624,708],['office',1344,327]])
   texture(id,w,h,slicedPaint((g,w,h)=>paintSix.steps(g,id,w,h)));
 texture('granite',512,576,slicedPaint(stone));
 const uv=(a,b)=>[[a,.9999],[b,.9999],[b,.0001],[a,.0001]];
 function wall(p,q,y,h,id,col=white,U){
  const [x,z]=p,[X,Z]=q;
  quad([x,y,z],[X,y,Z],[X,h,Z],[x,h,z],col,id,U);
 }
 function run(path,y,h,id,c=white){
  if(corner&&['mitsukoshi','nissan','sanai'].includes(id))
    return corner(()=>facade(path,y,h,id,c),id,path,y,h);
  return facade(path,y,h,id,c)
 }
 function facade(path,y,h,id,c){
  let d=0;const s=path.map((p,i)=>i?d+=hypot(p[0]-path[i-1][0],p[1]-path[i-1][1]):0);
  if(id!=='mitsukoshi'&&id!=='sanai'&&id!=='nissan'){
    for(let i=1;i<path.length;i++)wall(path[i-1],path[i],y,h,id,c,uv(max(.0001,s[i-1]/d),min(.9999,s[i]/d)))
  }

  if(!['mitsukoshi','nissan','sanai'].includes(id))return;
  // Follow each turn of the surveyed facade with a shared miter, so the
  // overhang remains continuous even around the round corner.
  const closed=id==='sanai',N=path.length-1;
  const unit=path.slice(1).map(([x,z],i)=>[(path[i][1]-z)/(s[i+1]-s[i]),(x-path[i][0])/(s[i+1]-s[i])]);
  const normals=path.map((_,i)=>{
    const a=unit[i-1]||unit[closed?N-1:0],b=unit[i]||unit[closed?0:N-1];
    const m=1+a[0]*b[0]+a[1]*b[1];
    return [(a[0]+b[0])/m,(a[1]+b[1])/m];
  });
  const H=closed?47:id==='mitsukoshi'?35:55;
  const at=(i,t,r)=>[path[i][0]+normals[i][0]*r,h-t*(h-y)/H,path[i][1]+normals[i][1]*r];
  function band(t,b,r,e,color,paint=false){
    for(let i=1;i<=N;i++){
      const a=s[i-1]/d,u=s[i]/d;
      quad(at(i-1,b,e),at(i,b,e),at(i,t,r),at(i-1,t,r),color,
        paint?id:null,paint?[[a,b/H],[u,b/H],[u,t/H],[a,t/H]]:undefined);
    }
  }
  function hood(t,b,r,warm){
    band(t,t,.0,r,0x646471);
    band(t,b,r,r,white,true);
    band(b,b+.081,r,r,warm?0xffe9bc:0xc1efff);
    band(b+.081,b+.081,r,0,0x2a2530);
    band(b+.088,b+.088,r*.81,r*.73,warm?0xffdaa1:0xeafaff);
  }
  function post(u,t,b,r,w,finish){
    let i=1;while(i<N&&s[i]<u*d)i++;
    const n=unit[i-1],k=(u*d-s[i-1])/(s[i]-s[i-1]);
    function pt(x,v,z){
      const a=at(i-1,v,z),p=at(i,v,z);
      return [a[0]+(p[0]-a[0])*k+x*n[1],p[1],a[2]+(p[2]-a[2])*k-x*n[0]];
    }
    function strip(l,m,q,g,color){quad(pt(l,b,q),pt(m,b,g),pt(m,t,g),pt(l,t,q),color)}
    const back=b===H&&id!=='nissan'?(closed?-.53:-.21):-.05;
    strip(-w,-w,back,r,0x353441);strip(w,w,r,back,0x504d54);
    strip(-w,w,r,r,finish);strip(-w,-w*.73,r+.007,r+.007,0xffefd3);
  }
  if(closed||id==='mitsukoshi'){
    // Set the entire ground-floor display behind the projecting columns.
    const lip=closed?40.8:29.24,recess=closed?-.32:-3.65;
    band(0,lip,0,0,white,true);
    band(lip,H,recess,recess,white,true);
    band(lip,lip,0,recess,0x211821);
    band(H-.06,H-.06,recess,.08,0x82736e);
    if(!closed)for(const i of [0,N])quad(at(i,H,0),at(i,H,recess),at(i,lip,recess),at(i,lip,0),0x463441);
  }
  if(closed){
    for(const t of [10.33,13.99,17.65,21.31,25.68,28.63,32.25,36.42]){
      band(t,t+.08,0,.205,0xc8cad1);band(t+.08,t+.25,.205,.205,0x656774);
      band(t+.25,t+.26,.205,0,0x151926);
    }
    // Glazed drum, with radial steel mullions and an illuminated crown.
    for(let i=0;i<38;i++){
     post((i+.5)/38,10.39,38.97,.118,.038,0xbed8e5)
     const p=at(i,37.8,.25)
     if(i%4===0)glow(...p,0xffdeb7,1.5)
    }
    for(const t of [.22,7.3,10.22,38.72]){
     band(t,t,0,.31,0x484556);band(t,t+.115,.31,.31,t<8?0xffb3b5:0xffeab4)
     band(t+.115,t+.13,.31,0,0x202431)
    }
    for(let i=1;i<=N;i++)quad(at(i-1,46.99,.03),at(i,46.99,.03),at(i,40.86,.03),at(i-1,40.86,.03),white,"sixPane")
    hood(38.98,40.8,.71,true);
    for(let j=0;j<10;j++)post((j+.022)/10,40.88,47,.215,.095,0xc0aa87);
  }else if(id==='mitsukoshi'){
    // Glass follows the five planes around the corner. Keep the back
    // of the entrance visible between the two rows of brass uprights.
    for(let i=1;i<=N;i++){
      const span=s[i]-s[i-1],count=Math.ceil(span/4.2)
      const pt=(u,t,r)=>at(i-1,t,r).map((x,j)=>x+(at(i,t,r)[j]-x)*u)
      for(let k=0;k<count;k++){
       const a=k/count,b=(k+1)/count
       quad(pt(a,34.98,0),pt(b,34.98,0),pt(b,29.26,0),pt(a,29.26,0),white,'sixPane')
       quad(pt(a,29.34,-2.6),pt(b,29.34,-2.6),pt(b,29.34,-2.35),pt(a,29.34,-2.35),0xffe7ad)
       quad(pt(a,34.94,-1.5),pt(a+.12/span,34.94,-1.5),pt(a+.12/span,29.3,-1.5),pt(a,29.3,-1.5),0xffd68a)
      }
      if(i>1&&i<N){
       quad(at(i-1,29.19,.92),at(i,29.19,.92),at(i,29.19,2.56),at(i-1,29.19,2.56),0x7c5842)
       quad(at(i-1,29.19,2.56),at(i,29.19,2.56),at(i,28.96,2.56),at(i-1,28.96,2.56),0xffebbb)
       quad(at(i-1,28.96,2.56),at(i,28.96,2.56),at(i,28.96,.92),at(i-1,28.96,.92),0x463b39)
      }
    }
    for(const t of [17.52,22.54,27.47]){
      band(t,t,0,.56,0x4e4246);band(t,t+.13,.56,.56,0xe7cdad);band(t+.13,t+.13,.56,0,0x443633)
    }
    for(let j=1;j<24;j++)if(j<9||j>15)post(j/24,5.4,27.45,.37,.115,0xe4d3bc)
    for(const u of [9,25,63,79]){
     for(let j=-5;j<=5;j++)post((u+j*.64)/88,8.2,25.12,.46,.071,j%2?0xcda978:0xf5d6a4)
    }
    for(let j=0;j<18;j++){
     const u=(j+.48)/18
     post(u,30.76,34.83,-1.07,.045,0xffedbd)
    }
    hood(27.72,29.24,1.13,true);
    for(let j=0;j<18;j++)post((j+.035)/18,29.32,35,.31,.17,0xb5a093);
    for(let j=0;j<=13;j++)post((34+20*j/13)/88,17.63,27.72,.24,.052,0xac9474);
    band(5.12,5.18,0,.22,0xb3a999);band(5.18,5.31,.22,.22,0xf8e6ca);
    band(5.31,5.34,.22,0,0x3d3a49);
  }else{
    band(0,49.76,0,0,white,true);
    // Folded aluminium, four facets surrounding each shadow pocket.
    // The curved cutouts follow the two terrace openings on the facade atlas.
    const profile=u=>Math.cos((57*u-28.5)*.125)
    for(let i=1;i<=N;i++){
     const count=Math.max(2,Math.round((s[i]-s[i-1])*48/d))
     const pt=(u,v,r)=>at(i-1,v,r).map((x,j)=>x+(at(i,v,r)[j]-x)*u)
     for(let j=0;j<count;j++){
      const a=j/count,b=(j+1)/count
      const cs=u=>profile((s[i-1]+u*(s[i]-s[i-1]))/d)
      const levels=c=>[[0,17.98-2.27*c,15],[20.53+.35*c,38.8-1.68*c,14],[40.65+.62*c,42.34+1.02*c,2]]
      const left=levels(cs(a)),right=levels(cs(b))
      for(let m=0;m<3;m++){
       const [A,B,n]=left[m],[C,D]=right[m]
       for(let k=0;k<n;k++){
        const p=(u,v,r)=>pt(a+(b-a)*u,A+(C-A)*u+((B-A)*(1-u)+(D-C)*u)*(k+v)/n,r)
        const corners=[p(.018,.018,.033),p(.982,.018,.033),p(.982,.982,.033),p(.018,.982,.033)]
        const rim=[p(.5,.32,.307),p(.884,.5,.27),p(.5,.68,.182),p(.116,.5,.27)]
        for(let l=0;l<4;l++){
         const h=(l+1)%4
         quad(corners[l],corners[h],rim[h],rim[l],[0xe2e4e9,0x8893aa,0x596684,0xb4bdd0][l])
        }
        quad(...rim,0x2e4059)
       }
      }
      for(const [m,r] of [[0,.83],[1,.52]]){
       const led=(u,h,t)=>pt(u,levels(cs(u))[m][1]+h,t)
       quad(led(a,0,.01),led(b,0,.01),led(b,0,r),led(a,0,r),0x898e99)
       quad(led(a,0,r),led(b,0,r),led(b,.09,r),led(a,.09,r),0xe3faff)
      }
     }
    }
    showroom({quad,texture,at,N,s,glow});
    hood(43.87,44.35,.63,false);hood(48.53,49.76,.43,false);
    for(let j=0;j<=27;j++){
      const u=(4+49*j/27)/57;
      post(u,44.43,48.53,.115,.038,0x7691af);
      if(j%3===0&&j!==12)post(u,49.84,55,.09,.035,0x889ab0);
    }
  }
 }
 function slab(path,y,c){
  const p=path.map(([x,z])=>[x,y,z]);
  for(let i=1;i<p.length-1;i++)quad(p[0],p[i],p[i+1],p[i+1],c)
 }
 function solid(front,back,y,h,tex){
  run(front,y-.32,y+h,tex);
  const r=[front.at(-1),...back,front[0]];
  for(let i=1;i<r.length;i++)wall(r[i-1],r[i],y-.42,y+h,'granite',0xbfc4dd);
  slab([...front,...back],y+h,0x333849)
 }
 function ring(x,z,r,n=24,theta=0){
  return Array.from({length:n+1},(_,i)=>[x+r*cos(theta-2*PI*i/n),z+r*sin(theta-2*PI*i/n)])
 }
 // Azuma-dori runs between the main store and its annex at street level.
 const main=[[6079,-1335.6],[6050,-1301],[6048.8,-1297],[6049.7,-1291.1],[6053,-1286.4],[6079,-1262],[6124,-1314],[6087,-1345]];
 const annex=[[6086.7,-1255.2],[6117.3,-1226.5],[6148.6,-1263.9],[6117,-1290]];
 solid(main.slice(0,6),main.slice(6),3.6,36,'mitsukoshi');
 solid(annex.slice(0,2),annex.slice(2),3.6,36,'granite');
 for(const wing of [main,annex])addPoly(wing,39.6);
 solid([[6041,-1247],[6027,-1261.3],[6023,-1263.2],[6018,-1263.3],[6014,-1261],[5995,-1240]],[[5986,-1227],[6018,-1203],[6052,-1237]],3.25,54,'nissan');
 // Bronze lion, facing the intersection on a stepped plinth.
 if(corner)corner(bronze);else bronze();
 function bronze(){
 const lion=local(6046.65,3.63,-1293.13,-.989,.148)
 function ell(x,y,z,w,h,r,color){
  const p=(i,j)=>[x+w*cos(i*PI/6)*sin(j*PI/7),y+h*cos(j*PI/7),z+r*sin(i*PI/6)*sin(j*PI/7)]
  for(let i=0;i<12;i++)for(let j=0;j<7;j++)lion.quad(p(i,j),p(i+1,j),p(i+1,j+1),p(i,j+1),j<3?color:j<5?0x584330:0x332c27)
 }
 for(const [y,w,r,h,c] of [[0,.66,1.12,.17,0x776555],[.17,.58,1,.43,0x4d4341],[.6,.63,1.07,.08,0xa0927f]]){
  const p=[[-w,y,r],[w,y,r],[w,y,-r],[-w,y,-r]],t=p.map(([x,b,z])=>[x,b+h,z])
  lion.quad(...t,0xae9272)
  for(let i=0;i<4;i++)lion.quad(p[i],p[(i+1)%4],t[(i+1)%4],t[i],c)
 }
 ell(0,1,-.19,.41,.34,.83,0x907248)
 ell(0,1.33,.31,.46,.52,.39,0x785333)
 for(const side of [-1,1]){
  ell(.23*side,.807,.56,.139,.133,.48,0xab8052)
  ell(.287*side,1.78,.36,.09,.105,.071,0x96724c)
  ell(.127*side,1.584,.714,.045,.031,.026,0xf8d38a)
 }
 ell(0,1.54,.5,.283,.295,.248,0x967044)
 ell(0,1.465,.733,.164,.115,.126,0xb3905c)
 ell(0,1.537,.838,.077,.05,.052,0x292527)
 }
 const cylinder=ring(5986,-1284.5,6.7,38,PI-.12);
 run(cylinder,3.18,46.4,'sanai');slab(cylinder,46.4,0x303745);
 const a=[5939.1,-1173.9],b=[5863.7,-1085.6],c=[5918.7,-1038.5],d=[6004,-1118.2];
 sixArcade({quad,texture,glow});
 for(const [P,Q] of [[b,c],[c,d],[d,a]])wall(P,Q,2.88,34.3,'granite',0xbfc4dd);
 slab([a,b,c,d],34.3,0x333849);
 const n=[.76,.65],step=(p,v)=>[p[0]+n[0]*v,p[1]+n[1]*v];
 for(const [p,q,u,v] of [[step(a,21),a,.0001,.188],[b,step(b,21),.824,.9999]]){
  wall([p[0]-.04,p[1]+.04],[q[0]-.04,q[1]+.04],3.3,34.3,'six',white,uv(u,v))
 }
 // The shopping galleries have a projecting gold-trimmed canopy,
 // deeper at the main entrance. Reuse the fascia strip from the atlas.
 const edge=(u,r=0)=>step([a[0]+(b[0]-a[0])*u/1150,a[1]+(b[1]-a[1])*u/1150],-r);
 for(const [lo,hi] of [[0,407],[407,591],[591,1150]]){
  const portal=lo===407,r=portal?1.65:.83;
  const l=edge(lo,r),h=edge(hi,r);
  const H=portal?8.79:9.15,L=portal?7.52:8.03;
  wall(l,h,L,H,'six',white,[[lo/1150,portal?.849:.838],[hi/1150,portal?.849:.838],[hi/1150,portal?.811:.801],[lo/1150,portal?.811:.801]]);
  for(const u of [lo,hi])wall(edge(u),edge(u,r),L,H,null,0x60442c);
  slab([l,h,edge(hi),edge(lo)],L,0xae7445);
  slab([l,h,edge(hi),edge(lo)],H,0x442a23);
  wall(l,h,H,H+.052,null,0xe5b868);
  wall(l,h,L-.101,L,null,0xffefb6);
  for(let t=.22;t<r;t+=.46)slab([edge(lo,t),edge(hi,t),edge(hi,t+.055),edge(lo,t+.055)],L-.026,0xffefb1);
  if(portal)for(let u=lo+8;u<hi;u+=21){
   const [x,z]=edge(u,r-.14);glow(x,L-.13,z,0xffc36b,2.25)
  }
 }
 for(const u of [0,216,407,591,714,835,948,1150]){
  for(const side of [-1,1])wall(edge(u+side*1.25),edge(u+side*1.25,.22),9.1,34.3,null,0xac793d);
  wall(edge(u-1.25,.22),edge(u+1.25,.22),9.1,34.3,null,0xffdb91);
  wall(edge(u-.64,.24),edge(u+.64,.24),9.1,34.3,null,0xfffcd5);
  const [x,z]=edge(u,.32);
  glow(x,9.25,z,0xffba51,4);glow(x,33.92,z,0xffda8a,3);
 }
 const top=[step(a,2.4),step(b,2.4),c,d];
 for(let i=0;i<4;i++)wall(top[i],top[(i+1)%4],34.28,63,'office',i?0x9faecb:white);
 slab(top,63,0x252c3c);
 // The horizontal stainless-steel eaves have thickness, a recessed
 // gasket, a reflective top edge and an underside, around the entire block.
 const outer=[step(a,.36),step(b,.36),[c[0]+.84,c[1]+.65],[d[0]+.84,d[1]+.65]];
 for(let k=0;k<8;k++){
   const h=34.3+4*k;
   for(let i=0;i<4;i++){
    const j=(i+1)%4,P=outer[i],Q=outer[j],A=top[i],B=top[j];
    wall(P,Q,h-.19,h+.19,null,0x949ba6);
    wall(P,Q,h+.14,h+.20,null,0xc1c6cd);
    wall(P,Q,h-.21,h-.16,null,k===0?0xe7ddc6:0x727c8b);
    slab([P,Q,B,A],h-.19,0x62636a);
    slab([P,Q,B,A],h+.2,0x9ca0a5);
   }
 }
 for(let i=0;i<4;i++){
  const P=top[i],Q=top[(i+1)%4],dx=Q[0]-P[0],dz=Q[1]-P[1],D=hypot(dx,dz);
  const nx=-dz/D,nz=dx/D,N=Math.round(D/1.65);
  for(let j=1;j<N;j++){
   const x=P[0]+dx*j/N,z=P[1]+dz*j/N,w=j%4===0?.055:.026;
   const A=[x-dx/D*w+nx*.065,z-dz/D*w+nz*.065],B=[x+dx/D*w+nx*.065,z+dz/D*w+nz*.065];
   wall(A,B,34.3,63,null,j%4===0?0x9ba3b0:0x657482);
  }
 }
 for(let i=0;i<15;i++)glow(a[0]-i*5.2-.9,5.9,a[1]+i*6.1-.8,0xffdda5,4);
 function blade(frame,x,y,text,color,bg,h=4){
  const id='sign'+text;texture(id,136,594,(g,w,H)=>{
   g.fillStyle=bg;g.fillRect(0,0,w,H);g.strokeStyle='#273343';g.lineWidth=9;g.strokeRect(0,0,w,H);
   g.fillStyle=color;g.textAlign='center';g.font='bold '+min(91,466/text.length)+'px serif';g.textBaseline='middle';
   if(text==='雨灯亭')g.font='bold 91px "Hiragino Mincho ProN","Yu Mincho","Noto Serif CJK JP",serif';
   Array.from(text).forEach((c,i)=>g.fillText(c,w/2,37+(i+.5)*460/text.length));
   g.fillStyle='#132236';g.fillRect(4,515,128,74);g.fillStyle='#ffdc94';g.font='bold 20px serif';g.fillText(text==='雨灯亭'?'AMATO':'KOYOMI',68,553)
  });
  for(const s of [-1,1]){
   let a=x+s*.082,f=s>0?1.27:.08,t=s>0?.08:1.27;
   frame.quad([a,y,f],[a,y,t],[a,y+h,t],[a,y+h,f],white,id)
  }
  frame.quad([x-.082,y,1.27],[x+.082,y,1.27],[x+.082,y+h,1.27],[x-.082,y+h,1.27],0xd2caae)
 }
 for(const [id,name,x,z,nx,nz,w,h,H] of shops){
  const base=ground(x,z),f=local(x,base,z,nx,nz),W=w/2;
  const full=id==='iwate'?20.8:id==='nair'?5.7:W+.06;
  const L=id==='iwate'?-19:-full,R=id==='iwate'?23:full;
  f.quad([L,-.5,-.23],[R,-.5,-.23],[R,h,-.23],[L,h,-.23],0x373741);
  f.quad([L,h,-.22],[R,h,-.22],[R,H,-.22],[L,H,-.22],white,'granite');
  for(const k of [L,R])f.quad([k,-.4,-.25],[k,-.4,-13],[k,H,-13],[k,H,-.25],0xb4bdda,'granite');
  if(id==='nair')nairFront(f,W,h,full);
  else f.quad([-W,-.09,.04],[W,-.09,.04],[W,h,.04],[-W,h,.04],white,id);
  f.quad([-W,h,-.27],[W,h,-.27],[W,h,.17],[-W,h,.17],0x938b7e);
  if(id==='iwate')for(const [a,b] of [[L,-W],[W,R]]){
    f.quad([a,.1,-.19],[b,.1,-.19],[b,h-.46,-.19],[a,h-.46,-.19],0x756664,'street6')
  }
  for(const u of [-.33,.33])f.glow(w*u,h-.67,.26,0xffdc97,1.6);
  if(id==='nair')blade(f,W-.12,4.2,'雨灯亭','#fff0bb','#b43121',4.23);
  if(id==='iwate')blade(f,W-.1,4.24,'山海こよみ市','#ffedc3','#254241',4.8)
 }
 // The theatre frames the views across Harumi-dori toward the Iwate shop.
 // Move the whole theatre 12 m along Harumi-dori to clear Kobikicho-dori.
 kabuki(local(6264-12*.669,3.12,-1067.2-12*.743,-.743,.669));
 kabukiTower({quad,texture});
 yaesuStand(local(6327,ground(6327,-2301),-2301,.914,.406));
}

// A slim canopy beside the taxi bay on the station side of the loop.
// All posts are outside the driving lane. Only the sign spans the approach.
function yaesuStand({quad,texture,glow}){
 texture('yaesuStop',960,208,(g,w,h)=>{
  g.fillStyle='#122737';g.fillRect(0,0,w,h);
  g.fillStyle='#136361';g.fillRect(0,0,259,h);
  g.fillStyle='#fff9db';g.textAlign='center';g.textBaseline='middle';
  g.font='bold 83px sans-serif';g.fillText('TAXI',129,81);
  g.font='bold 29px sans-serif';g.fillText('タクシー乗り場',129,155);
  g.font='bold 66px sans-serif';g.fillText('東京駅  八重洲中央口',606,77);
  g.font='36px sans-serif';g.fillText('Tokyo Station   /   Yaesu Central',606,151);
  g.fillStyle='#ade8db';g.fillRect(0,198,w,10)
 });
 const plane=(x,X,h,H,z,c)=>quad([x,h,z],[X,h,z],[X,H,z],[x,H,z],c);
 const end=(x,z,Z,h,H,c,id)=>quad([x,h,z],[x,h,Z],[x,H,Z],[x,H,z],c,id);
 const deck=(x,X,z,Z,h,c)=>quad([x,h,z],[X,h,z],[X,h,Z],[x,h,Z],c);
 for(let i=-13;i<6;i+=4.5){
   plane(i,i+.24,-.1,4.42,1,0x88959f);
   end(i,.72,1,-.1,4.42,0x495160);
   plane(i,i+.24,-.1,.49,1.01,0x313747);
   end(i,-2.45,1.9,3.85,4.27,0x657079);
   deck(i+.15,i+4.3,.88,1.53,4.12,0xfff3ce);
   glow(i+1.7,4,1.5,0xffdfaa,1.32)
 }
 plane(-13,6,4.23,4.59,2,0xe2e2dd);
 plane(-13,6,4.18,4.23,2,0xfff2c9);
 deck(-13,6,-2.7,2,4.24,0x929095);
 end(4.95,1.15,7.21,4.61,6.14,white,'yaesuStop');
 end(5.3,1.15,7.21,4.61,6.14,0x354656);
 deck(4.95,5.3,1.15,7.21,4.61,0xbebcb6);
 plane(4.95,5.3,4.61,6.14,7.21,0x3f4e58);
 plane(4.96,5.26,4.35,4.62,1.3,0x677278)
}
