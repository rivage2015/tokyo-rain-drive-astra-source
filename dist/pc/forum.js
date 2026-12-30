import {glassHall} from './atrium-model.js'
import {slicedPaint} from './facade-jobs.js'
// A lens-shaped glass hall beside Daimyo-koji. Metres along/across the road.
export function forumFront(x,z){
 x-=5837.5;z+=1899;
 if(Math.abs(x)>124||Math.abs(z)>300)return false;
 const u=.259*x-.966*z,v=.966*x+.259*z;
 // Leave the camera side of Daimyo-koji clear as well as the entrance.
 // The far camera can sweep 14 m behind a taxi 5 m left of the centre.
 // Generated buildings have up to 9 m of depth in front of their origins.
 return (u> -266&&u<145&&v> -28&&v<22)||(u> -99&&u<130&&v>4&&v<44)
}
function atrium(g,w,h){
 g.scale(w/1600,h/400);
 const box=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
 const gradient=(y,Y,...colors)=>{
  const t=g.createLinearGradient(0,y,0,Y);colors.forEach((c,i)=>t.addColorStop(i/(colors.length-1),c));return t
 };
 const line=(x,y,X,Y,c,d=1)=>{g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.strokeStyle=c;g.lineWidth=d;g.stroke()};
 box(0,0,1600,400,gradient(0,400,'#121f34','#75859b','#203852','#1d3247','#997e65','#f9ce8e'));
 // Interior galleries, vertical circulation and pools of warm light.
 let seed=881;const rand=()=>((seed=seed*16807%2147483647)/2147483647);
 for(let x=0;x<1600;x+=20){
  const y=110+80*rand();
  box(x,y,18,350-y,rand()>.67?'#1c293f':'#38455a');
  for(let j=0;j<6;j++)if(rand()>.4)box(x+2,y+25*j,16,9,rand()>.3?'#f6cf91':'#89b2be')
 }
 for(let x=0;x<1600;x+=80){
  box(x,270,80,125,gradient(270,392,'#4c5267','#ffe8a9','#ae7249','#ffe7ab','#675448'));
  for(let i=0;i<5;i++){
   box(x+i*16,280,2,120,'#283142');box(x+i*16+1,345,14,2,'#fffcdf');
   if(rand()>.4){
    const X=x+i*16+4;
    box(X-2,374,6,15,'#654738');box(X,371,3,4,'#473026');
    box(X-1,384,1.4,10,'#342b23');box(X+2,384,1.4,10,'#423023')
   }
  }
 }
 for(let i=0;i<4;i++){
  const y=200+i*43;
  box(0,y,1600,10,'#172739');box(0,y-1,1600,2,'#e3f2ff');
  for(let x=0;x<1600;x+=24)box(x,y+10,18,2,'#ffecbe');
  for(let x=0;x<1600;x+=400){
   line(x,y+3,x+135,y-42,'#1b3040',14);line(x,y,x+135,y-45,'#ffe4b2',4)
  }
 }
 // Suspended roof ribs follow the curved central keel.
 function keel(x){return 38+111*Math.sin(Math.PI*x/1600)}
 for(let x=0;x<1600;x+=40){
  const y=keel(x),X=x+(800-x)*.038;
  line(x,0,X,y,'#172539',15);line(x,0,X,y,'#fbefd0',8);
  line(x,0,X+40,keel(x+40),'#e3d5b2',2);
  line(X,y, X+38,keel(x+40),'#fff6d5',7);
  line(x,31,x+40,31,'#9caab1',8);
  line(x,40,x+40,40,'#fff3be',3)
 }
 for(const cx of [355,1245]){
  const y=keel(cx);
  box(cx-10,y,20,400-y,gradient(y,y+250,'#ffffde','#faf5d0','#98a3ab','#dacca7'));
  for(let i=-1;i<=1;i+=2)line(cx,y+89,cx+88*i,keel(cx+88*i),'#fff2cd',7);
 }
 box(0,0,1600,340,gradient(0,335,'#0e203655','#5e9dbe32','#2a668672','#0b1f4230'));
 for(let x=0;x<1600;x+=20){
  box(x,0,20,400,rand()>.55?'#8fd9ff12':'#080e260f');
  box(x,0,1.7,400,'#152637');box(x+2,0,.65,400,'#99b3bc');
  for(let y=0;y<400;y+=25)box(x,y,20,1.65,'#2a3a4a')
 }
}
function title(g,w,h){
 g.fillStyle='#152238';g.fillRect(0,0,w,h);
 g.textAlign='center';g.fillStyle='#fff7d6';g.shadowBlur=8;g.shadowColor='#ffc757';
 g.font='bold 64px "Hiragino Sans","Yu Gothic","Noto Sans CJK JP",sans-serif';g.fillText('東京国際フォーラム',w/2,75,w*.93);
 g.font='23px Arial,sans-serif';g.fillStyle='#dcf2ff';g.fillText('T O K Y O   I N T E R N A T I O N A L   F O R U M',w/2,111,w*.92)
}
export function forum({quad,texture,glow,ground},addPoly,plantTree){
 const pos=(u,v)=>[5837.5+.259*u+.966*v,-1899-.966*u+.259*v];
 promenade(quad,texture,ground,pos);
 const p=(u,y,v)=>{const [x,z]=pos(u,v);return [x,2.52+y,z]};
 // Preserve the curved glass ribs and catwalks as one rigid body.
 // A 12 m setback leaves a circulation slot behind the hall blocks.
 const back=(u,y,v)=>p(u,y,v+12)
 const rim=(t,s)=>[16+104*t,44+s*(2+24*(1-t*t))];
 const poly=[],N=20;
 glassHall({quad,texture,glow},back,rim,N);
 texture('forumGlass',1600,400,atrium);
 texture('forumName',640,128,title);
 for(const s of [-1,1]){
  for(let i=0;i<=N;i++){
   const t=2*i/N-1,[u,v]=rim(t,s),h=53-t*t*5;
   if(s<0)poly.push(pos(u,v+12));else poly.unshift(pos(u,v+12));
   if(!i)continue;
   const q=t-2/N,[U,V]=rim(q,s),H=53-q*q*5;
   const a=(y,d=0)=>back(u,y,v+d*s),b=(y,d=0)=>back(U,y,V+d*s);
   const l=s<0?1-i/N:i/N,r=l-s/N;
   if(s<0)quad(a(-.6),b(-.6),b(H),a(h),0xffffff,'atriumPane');
   else quad(a(-.6),b(-.6),b(H),a(h),0xdce4ff,'forumGlass',[[l,.9999],[r,.9999],[r,0],[l,0]]);
   // Deep roof edge and lit underside.
   quad(a(h,-3),b(H,-3),b(H,2),a(h,2),0x53687a);
   quad(a(h,2),b(H,2),b(H+2,2),a(h+2,2),0x27374b);
   quad(a(h-.45,2),b(H-.45,2),b(H,2),a(h,2),0xffedbe);
   if(s>0)continue;
   quad(a(7),b(7),b(7,4),a(7,4),0xba9869);
   quad(a(7,4),b(7,4),b(7.38,4),a(7.38,4),0xffefc6);
   quad(a(-.3,.25),back(u+.36,-.3,v-.25),back(u+.36,h,v-.25),a(h,.25),0x9eaeba);
   glow(...a(6.55,4),0xffbf73,2.8);
  }
 }
 addPoly(poly,57.5);
 for(const u of [-88,120])quad(back(u,-.6,42),back(u,-.6,46),back(u,48,46),back(u,48,42),0xabb6c7);
 hallBlocks({quad,texture,glow},p,pos,addPoly,plantTree);
 // Raised entrance canopy and wayfinding totem near the pedestrian plaza.
 const sign=(u,v,U,V,h,H)=>{
  quad(p(u,h,v),p(U,h,V),p(U,H,V),p(u,H,v),0xffffff,'forumName');
  quad(p(u,h-.24,v),p(U,h-.24,V),p(U,h-.24,V+7),p(u,h-.24,v+10),0x674d3c);
  quad(p(u,H,v),p(U,H,V),p(U,H,V+7),p(u,H,v+10),0x334c63);
  for(let i=0;i<=3;i++){
   const x=u+(U-u)*i/3,z=v+(V-v)*i/3;
   quad(p(x,-.5,z+.2),p(x-.54,-.5,z+.2),p(x-.54,h,z+.2),p(x,h,z+.2),0xb4ada7);
   quad(p(x,-.5,z+.2),p(x,-.5,z+.82),p(x,h,z+.82),p(x,h,z+.2),0x503e3c);
   quad(p(x,.3,z+.15),p(x-.12,.3,z+.15),p(x-.12,h-.44,z+.15),p(x,h-.44,z+.15),0xffdfac);
   glow(...p(x,h-.54,z+.21),0xffc872,2.2)
  }
  quad(p(u,h-.24,v),p(U,h-.24,V),p(U,h,V),p(u,h,v),0xffe6af);
 };

 sign(33,14,9,14,7.55,10.35);
 for(let u=-80;u<=115;u+=8){
  glow(...p(u,.8,10),0xffb54d,1.9);
  const a=p(u,.1,10),b=p(u+.4,.1,10);
  quad(a,b,p(u+.4,.87,10),p(u,.87,10),0xffcd89)
 }
}

// Keep the entire west approach clear for the orbiting camera. Lights and
// reflections are part of the stone texture, with no raised geometry.
function promenade(quad,texture,ground,pos){
 texture('forumStone',384,768,g=>{
  let seed=231;
  const rand=()=>((seed=seed*16807%2147483647)/2147483647);
  g.fillStyle='#191e2c';g.fillRect(0,0,384,768);
  for(let j=0;j<32;j++)for(let i=-(j%2)*24;i<384;i+=48){
   const k=Math.floor(rand()*12)+(j===4||j===24?10:0);
   g.fillStyle='rgb('+(40+k)+','+(48+k)+','+(63+k)+')';
   g.fillRect(i,j*24,47,23)
  }
  for(const [x,y] of [[192,122],[96,596],[288,596]]){
   const pool=g.createRadialGradient(x,y,0,x,y,93);
   pool.addColorStop(0,'#ffce79ca');pool.addColorStop(.23,'#ffcb764a');pool.addColorStop(1,'#ffcb7600');
   g.fillStyle=pool;g.fillRect(x-93,y-93,186,186);
   g.fillStyle='#ffcf8c';g.fillRect(x-4,y-14,8,28);
   g.fillStyle='#fffce0';g.fillRect(x-3,y-13,6,26)
  }
  for(let i=0;i<6200;i++){
   g.fillStyle=rand()<.5?'#badaff22':'#14182648';g.fillRect(rand()*384,rand()*768,1,1+rand()*7)
  }
 });
 const slab=(u,v)=>{const [x,z]=pos(u,v);return [x,ground(x,z)+.12,z]};
 // Break at every cross street.
 for(const [a,b] of [[-236,-199],[-189,-106],[-95,11],[25,131]]){
  const n=Math.round((b-a)/8);
  for(let i=0;i<n;i++){
   const u=a+(b-a)*i/n,U=a+(b-a)*(i+1)/n;
   quad(slab(u,-23.7),slab(U,-23.7),slab(U,-7.7),slab(u,-7.7),0xffffff,'forumStone')
  }
 }
}

// Only these planted positions may override the scenic-camera tree exclusion.
const planted=new Map()
export function forumTree(x,z){return x>=5810&&x<=5890&&planted.get(x)===z}

// West frontage. Order from the Yurakucho end and the three routes to the
// plaza follow TIF's 1F plan, 241-11-access-05. Dimensions are visual estimates.
function hallBlocks({quad,texture,glow},p,pos,addPoly,plantTree){
 texture('forumGranite',640,640,slicedPaint(function*(g){
  let seed=7941;const rand=()=>((seed=seed*16807%2147483647)/2147483647)
  g.fillStyle='#383c48';g.fillRect(0,0,640,640)
  for(let i=0;i<16;i++)for(let j=0;j<32;j++){
   const x=i*40,y=j*20,L=144+Math.floor(rand()*15)
   g.fillStyle='rgb('+L+','+(L+2)+','+(L+5)+')';g.fillRect(x,y,39.1,19.15)
   g.fillStyle='#e2dcd74d';g.fillRect(x,y,39,1)
   if(j===31&&i%8===7)yield;
  }
  for(let k=0;k<15500;k++){
   g.fillStyle=rand()<.5?'#13243c20':'#fff2df20';g.fillRect(640*rand(),640*rand(),1+rand()*3,1)
   if(k%512===511)yield;
  }
  const tint=g.createLinearGradient(0,0,0,640)
  for(const [y,c] of [[0,'#40516c6e'],[.63,'#42455842'],[1,'#ffcc935c']])tint.addColorStop(y,c)
  g.fillStyle=tint;g.fillRect(0,0,640,640)
  for(let i=0;i<4;i++){
   const x=80+i*160,lit=g.createRadialGradient(x,652,10,x,652,160)
   lit.addColorStop(0,'#ffe3afa8');lit.addColorStop(1,'#ffdb9b00')
   g.fillStyle=lit;g.fillRect(x-160,490,320,150)
  }
 }))
 texture('forumFoyer',640,256,g=>{
  const sky=g.createLinearGradient(0,0,0,256)
  for(const [y,c] of [[0,'#151e2f'],[.28,'#537287'],[.3,'#202d36'],[.68,'#cf9d69'],[.84,'#ffdc96'],[1,'#624d45']])sky.addColorStop(y,c)
  g.fillStyle=sky;g.fillRect(0,0,640,256)
  for(let i=0;i<16;i++){
   const x=i*40
   g.fillStyle=i%4?'#334a5b99':'#152339b3';g.fillRect(x,0,12,256)
   g.fillStyle='#121c27';g.fillRect(x,0,3,256)
   g.fillStyle='#f9d29a';g.fillRect(x+7,105,23,3)
   if(i%4===1){g.fillStyle='#2b2d32';g.fillRect(x+4,154,31,56);g.fillStyle='#fbe7c1';g.fillRect(x+6,157,27,48)}
  }
  for(const y of [72,135,238]){g.fillStyle='#263340';g.fillRect(0,y,640,5)}
 })
 const oxide=0x414b57,shadow=0x253041,cap=0x86949c,lit=0xffe6b8
 const wall=(a,b,d,y,Y,c,id)=>quad(p(b,y,d),p(a,y,d),p(a,Y,d),p(b,Y,d),c,id)
 const side=(a,d,D,y,Y,c,id)=>quad(p(a,y,d),p(a,y,D),p(a,Y,D),p(a,Y,d),c,id)
 const deck=(a,b,d,D,y,c)=>quad(p(a,y,d),p(b,y,d),p(b,y,D),p(a,y,D),c)
 function box(a,b,d,D,y,Y,c,k){
  wall(a,b,d,y,Y,c);wall(a,b,D,y,Y,k)
  for(const x of [a,b])side(x,d,D,y,Y,k)
  deck(a,b,d,D,y,k);deck(a,b,d,D,Y,c)
 }
 for(const [a,b,d,D,h,name] of [[-93,-65,15,32,29,'D'],[-50,1,14.4,24.5,43,'C'],[41,68,15.4,25,35,'B'],[79,129,14.8,33,50,'A']]){
  const front=d+1.65
  // Recessed glazing with a continuous fascia and a deep lit soffit.
  addPoly([pos(a,front),pos(b,front),pos(b,D),pos(a,D)],2.52+h)
  wall(a,b,front,-.55,9,0xffffff,'forumFoyer')
  wall(a,b,D,-.55,9,0xb2b8b8,'forumFoyer')
  for(const x of [a,b]){
   const dir=x===a?-1:1
   side(x,front,D,-.55,9,0xc0c7d3,'forumFoyer')
   side(x,d,D,9,h-3,0xbac7d4,'forumGranite')
   side(x-dir*.32,d,D,h-3,h-1,shadow)
   side(x,d,D,h-1,h,cap)
   for(const z of [d,D-.43])
    box(x-.23,x+.23,z-.15,z+.52,-.45,h+.15,cap,oxide)
   side(x,d+.08,front,-.5,9,0x69727e)
   // Turn the street canopy around the outside corner. Stone pilasters
   // stop at the lower foyer, leaving the sides of the hall visible.
   const edge=x+dir*2.76
   box(x-dir*.06,edge,d-.15,D+.08,5.08,5.62,oxide,0x785c46)
   side(edge+dir*.025,d-.15,D+.08,5.18,5.29,lit)
   deck(x+dir*2.13,x+dir*2.52,d,D,5.05,lit)
   for(const y of [8.8,9.16,h-3,h-.96,h])
    box(x-dir*.43,x+dir*.39,d-.09,D+.18,y,y+.19,y===9.16?lit:cap,shadow)
   const bays=Math.round((D-d)/4.6)
   for(let j=1;j<bays;j++){
    const z=d+j*(D-d)/bays
    box(x-.24,x+.24,z-.21,z+.21,-.42,8.86,0x908575,0x898681)
    side(x+dir*.095,z-.06,z+.06,9.33,h-3,oxide)
    box(x-.28,x+.28,z-.11,z+.11,h-3,h-1,cap,oxide)
   }
  }
  box(a-.45,b+.45,11.6,front+.15,5.08,5.62,oxide,0x785c46)
  wall(a-.45,b+.45,11.58,5.18,5.29,lit)
  deck(a,b,11.9,12.25,5.06,lit)
  const n=Math.round((b-a)/6.3)
  for(let j=1;j<n;j++){
   const u=a+(b-a)*j/n
   box(u-.22,u+.22,d-.12,d+.5,-.35,9,0xa89f91,oxide)
   if(j%2)glow(...p(u,4.92,d-.4),0xffce8a,1.75)
  }
  // Stone shells, recessed clerestory, shadow joints and set-back roof.
  deck(a,b,d,D,9,shadow)
  wall(a,b,d,9,h-3,0xffffff,'forumGranite')
  wall(a,b,D,9,h,0xadb8ca,'forumGranite')
  wall(a,b,d+.32,h-3,h-1,shadow)
  wall(a,b,d,h-1,h,cap)
  deck(a,b,d,D,h,oxide)
  for(const y of [8.8,9.16,h-3,h-.96,h])box(a-.24,b+.24,d-.44,d+.43,y,y+.19,y===9.16?lit:cap,shadow)
  for(let j=1;j<n;j++){
   const u=a+(b-a)*j/n
   wall(u-.062,u+.062,d-.105,9.27,h-3,oxide)
   box(u-.09,u+.09,d-.11,d+.42,h-3,h-1,cap,oxide)
  }
  // Small wayfinding plaques on the approach-facing corner.
  const id='forumHall'+name
  texture(id,128,160,g=>{
   g.fillStyle='#182632';g.fillRect(0,0,128,160)
   g.fillStyle='#ecf0e4';g.textAlign='center';g.font='22px sans-serif';g.fillText('HALL',64,34)
   g.font='bold 94px sans-serif';g.fillText(name,64,133)
  })
  box(a+1-.04,a+3.14,d-.475,front,5.8,8.51,oxide,shadow)
  wall(a+1,a+3.1,d-.5,5.84,8.47,0xffffff,id)
  box(a-.42,a+.04,d+.41,d+2.59,5.8,8.51,oxide,shadow)
  side(a-.45,d+.45,d+2.55,5.84,8.47,0xffffff,id)
 }
 // Maintain a clear view of the existing plaza name and the central walk.
 for(const u of [-89,-77,-66,-52,-41,-30,-18,-6,42,54,67,81,94,106,119,127]){
  const [x,z]=pos(u,9.2)
  planted.set(x,z);plantTree(x,z,7.1+1.25*Math.sin(2.1*u))
 }
}
