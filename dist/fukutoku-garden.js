// Survey frame: x points from Fukutoku-jinja to the tea house, d towards
// Ukiyo-koji. All three axes here are metres. The red outline on the event
// plan describes usable space, not a kerb or a permanent outline in the stone.
import {mebukiHouse} from './mebuki-house.js';
import {slicedPaint} from './facade-jobs.js';
const {sin,cos,PI,hypot,abs}=Math;
const origin=[6870.7,-3064.3],angle=Math.atan2(.356,.935);
const point=(x,h,d)=>[origin[0]+cos(angle)*x+sin(angle)*d,4+h,origin[1]-sin(angle)*x+cos(angle)*d];
function look(key,name,from,to,fov){
 const [x,y,z]=point(...from),[tx,ty,tz]=point(...to);
 return {key,name,x,y,z,tx,ty,tz,span:27,angle:fov,road:[6913.4,-3063.1],area:'日本橋室町二丁目　福徳の森'};
}
export const gardenViews=[
 look('fukutoku-forest','福徳の森',[33.3,8.7,18.2],[29.4,1.3,-.6],[60,87]),
 look('kagura','福徳の森　神楽殿広場',[19.3,1.84,4.25],[39.3,2.42,-2.54],[56,81]),
 look('yakuso','薬祖神社',[40.37,1.62,3.2],[40.4,2.16,-6.25],[50,70])
];
function generator(seed){
 return ()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
}
const leaves=shrub=>slicedPaint(function*(g,w,h){
 const rnd=generator(shrub?87:116);
 // Branch silhouettes are alpha-tested. Depth is provided by the layered
 // crowns and separate forked limbs, not a billboard facing the camera.
 const c=shrub?['#152619','#324124','#4c6028','#708237','#a0a847']:['#16251d','#253a26','#3f522d','#627b36','#8c9a43','#c7ba5e'];
 const stroke=(x,z,X,Z,d,col)=>{
   g.lineWidth=d;g.strokeStyle=col;g.beginPath();g.moveTo(x,z);g.lineTo(X,Z);g.stroke();
 };
 for(let i=0;i<85;i++){
   const a=rnd()*PI*2,r=.39*Math.sqrt(rnd()),x=w*(.5+r*cos(a)),y=h*(.5+r*sin(a));
   const X=w*.50+(x-w*.5)*.65,Y=h*.67+(y-h*.67)*.52;
   if(i%3===0){stroke(w*.5,h*.94,X,Y,2.5,'#54402d');stroke(X,Y,x,y,1.2,'#694c2d')}
   const lit=rnd()-.45*y/h+.35;
   for(let j=0;j<53;j++){
     const b=rnd()*2*PI,k=.115*Math.sqrt(rnd()),dx=k*w*cos(b),dy=k*h*sin(b);
     g.fillStyle=c[Math.min(c.length-1,Math.max(0,Math.floor((lit+.65*rnd()-dy/h*4)*3.1)))];
     g.beginPath();g.ellipse(x+dx,y+dy,(.008+.018*rnd())*w,(.003+.007*rnd())*h,b,0,PI*2);g.fill();
   }
   if(i%4===3)yield;
 }
});
function* stonework(g,w,h){
 const rnd=generator(404);
 // Granite squares, dark joints, rain sheen and the irregular pools of
 // light reflected from the grove on either side of the woven pattern.
 g.fillStyle='#211f25';g.fillRect(0,0,w,h);
 const nx=24,ny=18,s=w/nx;
 for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){
   const l=(i+j)%2?67:109,n=l+Math.floor(13*rnd());
   g.fillStyle='rgb('+n+','+(n-1)+','+(n+1)+')';g.fillRect(i*s+1,j*s+1,s-1,s-1);
   g.fillStyle='#fffff936';g.fillRect(i*s+2,j*s+1,s-3,1);
   if(i===nx-1&&j%9===8)yield;
 }
 for(let i=0;i<42000;i++){
   g.fillStyle=i%2?'#080c211e':'#dce5ff1b';g.fillRect(rnd()*w,rnd()*h,1+rnd()*4,rnd()*1.85);
   if(i%512===511)yield;
 }
 function pool(x,y,rx,ry,color){
   g.save();g.translate(x,y);g.scale(rx,ry);
   const gradient=g.createRadialGradient(0,0,0,0,0,1);
   gradient.addColorStop(0,color);gradient.addColorStop(1,'#00000000');
   g.fillStyle=gradient;g.fillRect(-1,-1,2,2);g.restore();
 }
 for(let i=0;i<18;i++){
   const x=rnd()*w,y=i%2?h:0;
   pool(x,y,160,220,'#11121395');
   pool(x+20,y,33+35*rnd(),110+rnd()*340,'#ffb35385');
 }
 for(let i=0;i<1800;i++){
   g.fillStyle=rnd()>.5?'#fff5d224':'#11143126';
   g.fillRect(w*rnd(),h*rnd(),1+22*rnd(),.55+rnd()*.88);
   if(i%600===599)yield;
 }
 // Occlusion at the base of benches, and shafts of amber in the rain.
 for(const [x,z,r,o] of [[36.78,.1,1.4,3.8],[35.88,4.04,3,1.3],[21.18,8.94,3,1.4],
  [32.4,8.94,3.1,1.4],[37.35,8.94,3.1,1.4],[24.15,-7.61,3,1.35],[32.32,-7.61,3,1.4],
  [40.4,-5.5,6.1,4.65],[19.5,-3,1.6,5.2]]){
   pool((x-19.4)*w/25.2,(z+8.38)*h/18.9,r*w/25.2,o*h/18.9,'#090d19e4');
 }
 for(const x of [113,280,449,527,753,913,1002,1171,1268,1321]){
   const y=10+rnd()*254;
   pool(x,y,70,440,'#f7af573d');
   for(let j=0;j<290;j++){
     const b=rnd();
     g.fillStyle='rgba(255,210,134,'+(.26*(1-b))+')';
     g.fillRect(x+(rnd()-.5)*(35+b*40),y+489*b,4+13*rnd(),1.2);
   }
   yield;
 }
 // Leaf-shaped pools from the approach lamps.
 for(let i=0;i<40;i++){
   let x=rnd()*w,y=rnd()*h;
   if(y>150&&y<h-134)continue;
   pool(x,y,26,26,'#ffbc5940');
   for(let k=0;k<5;k++){
     const a=2*PI*k/5;
     g.fillStyle='#ffd58882';g.beginPath();g.ellipse(x+5*cos(a),y+5*sin(a),6,3.2,a,0,PI*2);g.fill()
   }
 }
}
function precinct({p,box,wall,col,texture,quad,lamp}){
 const cx=40.4,cz=-6.12;
 const q=(x,y,d)=>p(cx+x,y,cz+d);
 const b=(x,l,h,w,d,z,c,t=null)=>box(cx+x,l,h,w,d,cz+z,c,t);
 const brass=0xd6a65f,cedar=0xb58859,pale=0xf2cc8b,iron=0x282321;
 const dark=0x614430,granite=0x99948b,plaster=0xe9ded0;
 texture('yakusoFront',640,440,(g,w,h)=>{
   g.fillStyle='#2a201e';g.fillRect(0,0,w,h);
   for(let i=0;i<14;i++){
     const x=20+i*43;
     g.fillStyle=i%2?'#80593a':'#936c43';g.fillRect(x,24,41,404);
     g.fillStyle='#eec485';g.fillRect(x,24,1.5,392)
   }
   g.fillStyle='#392c23';g.fillRect(106,46,428,359);
   for(let i=0;i<19;i++){g.fillStyle=i%4===0?'#eecd8c':'#ac7744';g.fillRect(115+i*22,66,7,327)}
   for(let j=0;j<5;j++){g.fillStyle='#d19d62';g.fillRect(104,55+j*84,431,9)}
   g.fillStyle='#392138';g.fillRect(0,8,w,112);
   for(let i=0;i<5;i++){
     g.fillStyle='#180f1d';g.fillRect(i*128,9,3,111);
     g.fillStyle='#fff3d0';g.font='bold 74px serif';g.textAlign='center';g.fillText('✿',i*128+64,91);
   }
 });
 texture('yakusoSign',128,512,(g,w,h)=>{
   g.fillStyle='#fff5d4';g.fillRect(0,0,w,h);g.fillStyle='#30291e';g.textAlign='center';
   g.font='bold 92px "Yu Mincho",serif';
   Array.from('薬祖神社').forEach((v,i)=>g.fillText(v,64,124+104*i,112))
 });
 // Pale stone foundation, steps and posts of the tamagaki fence.
 b(0,.15,.41,6.42,5.14,2.42,0x56514f);
 for(let j=0;j<3;j++)b(0,.15,.24+j*.1,3.5,.54,3.42-j*.43,0xb0a99f);
 b(0,.41,.66,3.68,2.98,1.14,0x948475);
 for(let i=-9;i<=9;i++)b(i*.36,.34,1.57,.27,.29,-2.34,granite);
 b(0,1.57,1.7,7.05,.38,-2.29,0xccc4b8);
 for(const k of [-1,1]){
   for(let j=0;j<=12;j++)b(k*3.23,.40,1.58,.28,.26,2.24-j*.36,j%2?0x928777:0xc0b7a4);
   b(k*3.23,1.58,1.69,.38,4.77,2.37,0xaca596);
   b(k*2.95,.21,.62,.56,.63,2.73,0x696864);
   b(k*2.95,.62,1.96,.245,.27,2.56,granite);
   b(k*2.95,1.93,2.08,.65,.65,2.75,pale);
   b(k*2.95,2.08,2.66,.46,.48,2.67,0xffedc2);
   b(k*2.95,2.66,2.77,.75,.79,2.79,iron);
   lamp(cx+k*2.95,2.32,cz+2.74,0xffb662,1.25);
 }
 b(0,.66,3.32,3.03,2.63,1.03,0x75513b);
 quad(q(-1.51,.66,1.035),q(1.51,.66,1.035),q(1.51,3.32,1.035),q(-1.51,3.32,1.035),0xffffff,'yakusoFront');
 for(const k of [-1,1]){
   for(let i=0;i<=12;i++)b(k*1.535,.75,3.2,.075,.065,.97-i*.21,0xa1714c);
   for(const y of [.85,1.96,2.99])b(k*1.57,y,y+.115,.131,2.85,1.09,cedar);
 }
 for(const s of [-1,1]){
   for(const k of [-1,1])b(s*2.95+k*.21,2.06,2.68,.038,.5,2.69,0x664e39);
   b(s*2.95,2.26,2.29,.5,.5,2.683,0x76533b);
   b(s*2.95,2.49,2.52,.5,.5,2.683,0x76533b);
 }

 for(const k of [-1,1]){
   for(const d of [1.18,2.16]){
     b(1.34*k,.55,3.25,.163,.17,d,cedar);
     b(1.34*k,.48,.78,.24,.28,d+.055,dark);
     b(1.34*k,2.83,3.14,.39,.38,d+.12,pale)
   }
   b(k*1.6,.7,1.19,.12,2.99,1.36,dark);
   b(k*1.6,1.19,1.32,.16,2.98,1.34,brass);
   // White paper lanterns with narrow black caps and vertical lettering.
   let bottom=2.04;
   for(const [r,R,H] of [[.11,.22,.09],[.22,.24,.14],[.24,.24,.37],[.24,.205,.12],[.205,.12,.09]]){
     col(cx+k*.96,cz+2,bottom,bottom+H,r,R,[0xffe5ae,0xfff5d4,0xfff6d6,0xfff5d4,0xffe5ae],12);
     bottom+=H
   }
   for(const h of [2,2.85])b(k*.96,h,h+.06,.28,.27,2.135,iron);
   wall(cx+k*.96-.101,cx+k*.96+.101,2.12,2.76,cz+2.247,0xffffff,'yakusoSign');
   lamp(cx+k*.96,2.49,cz+2.26,0xffbf61,.84)
 }
 for(let j=0;j<3;j++)b(0,2.9+j*.145,2.99+j*.145,3.67,.39,2.29,j===1?dark:pale);
 for(let j=-6;j<7;j++)b(j*.295,3.19,3.31,.127,4.02,2.47,cedar);
 // Wooden offering chest and layered concave roof with upturned tips.
 b(0,.42,1.14,1.66,.71,2.43,dark);
 for(let i=-7;i<=7;i++)b(i*.108,.55,1.09,.055,.09,2.47,cedar);
 b(0,1.08,1.22,1.75,.84,2.53,0xdeba7b);
 for(let j=0;j<4;j++)b(0,1.225,1.23,1.53,.096,2.38-j*.168,iron);
 for(let side of [1,-1]){
   for(let i=-12;i<12;i++){
     const at=(j,t,h=0)=>q(j/12*(2.45-1.03*t),3.22+1.7*t*t+.34*t+.206*(j/12)**4*(1-t)+h,side*(2.41*(1-t))+.19);
     const trim=(t,k,c)=>quad(at(i,0,t),at(i+1,0,t),at(i+1,0,k),at(i,0,k),c);
     trim(-.12,0,0x986849);trim(0,.13,0x2b3737);trim(.13,.163,0x93a9a0);
     for(let j=0;j<5;j++){
       const t=j/5,u=t+.2;
       quad(at(i,t,.16),at(i+1,t,.16),at(i+1,u,.16),at(i,u,.16),j%2?0x3d534d:0x485e56)
     }
   }
   const edge=(x,d,h)=>q(side*x,h,d+.19);
   quad(edge(2.45,2.41,3.58),edge(2.45,-2.41,3.58),edge(1.42,0,5.42),edge(1.42,0,5.42),0x465750);
 }
 // Subtle standing seams on the metal roof.
 for(let i=-10;i<=10;i++){
   const ridge=(j,t)=>q(j/12*(2.45-1.03*t),3.387+1.7*t*t+.34*t+.206*(j/12)**4*(1-t),2.41*(1-t)+.19);
   for(let k=0;k<5;k++){
     const a=k/5,b=(k+1)/5;
     quad(ridge(i,a),ridge(i+.07,a),ridge(i+.07,b),ridge(i,b),0x7a8979);
   }
 }
 b(0,5.37,5.51,3.36,.23,.305,0x445154);
 for(let i=-2;i<=2;i++)b(i*.56,5.51,5.69,.105,.66,.52,0x92714a);
 b(-2.15,.16,2.64,.48,.34,3.32,plaster);
 wall(cx-2.334,cx-1.966,.85,2.44,cz+3.328,0xddd4c6,'yakusoSign');
}
export function garden(api){
 const {p,box,col,texture,quad,lamp}=api;
 const rnd=generator(8630);
 texture('gardenLeaves',512,424,leaves(false));
 texture('gardenFern',320,240,leaves(true));
 texture('gardenStone',1344,1008,slicedPaint(stonework));
 const flat=(l,r,z,d,y,c,t)=>quad(p(l,y,d),p(r,y,d),p(r,y,z),p(l,y,z),c,t);
 // 14.5 x 13m main opening and the 7.6m apron leading to the shop.
 // The stone pattern continues under the movable planter seats.
 flat(19.4,44.6,-8.38,10.52,.161,0xffffff,'gardenStone');
 for(const [x,z,X,Z] of [[19.34,-8.44,44.66,-8.38],[19.34,10.52,44.66,10.58],[19.34,-8.38,19.4,10.52],[44.6,-8.38,44.66,10.52]]){
   flat(x,X,z,Z,.163,0x2e3030)
 }
 function crown(x,y,z,w,h,a,col,id='gardenLeaves'){
   const dx=.5*w*cos(a),dz=.5*w*sin(a);
   quad(p(x-dx,y-h*.5,z-dz),p(x+dx,y-h*.5,z+dz),p(x+dx,y+h*.5,z+dz),p(x-dx,y+h*.5,z-dz),col,id)
 }
 function stem(x,y,z,X,Y,Z,r,R){
   const dx=X-x,dz=Z-z,k=hypot(dx,dz)||1;
   const ux=dz/k,uz=-dx/k;
   for(const [u,v,t] of [[ux,uz,0x917251],[uz,-ux,0x654833]]){
     quad(p(x-u*r,y,z-v*r),p(x+u*r,y,z+v*r),p(X+u*R,Y,Z+v*R),p(X-u*R,Y,Z-v*R),t)
   }
 }
 function tree(x,z,h,r,base=.22){
   const a=rnd()*PI*2;
   col(x,z,base,h*.32,r*.057,r*.039,[0x665348,0xaf8456,0x84633b,0x3b302c,0x554231],7);
   for(let j=0;j<6;j++){
     const b=a+2.39*j,l=r*(.42+.35*rnd()),u=x+cos(b)*l,v=z+sin(b)*l,
       y=h*(.65+j*.059),m=x+(u-x)*.33,n=z+(v-z)*.33;
     stem(x,h*.23,z,m,y*.7,n,r*.042,r*.021);
     stem(m,y*.7,n,u,y,v,r*.023,.024);
     const width=r*(.94+rnd()*.7),height=width*(.66+rnd()*.26);
     for(let k=0;k<2;k++){
       crown(u,y,v,width,height,b+k*1.44,[0xe6c78b,0x95b9ba,0xdadaac,0xd6b978,0x8a9c8d,0x7c9b94][j])
     }
   }
   lamp(x+.13,base+.13,z+.16,0xffae47,.88)
 }
 function bush(x,z,r,y){
   const a=rnd()*3.14;
   for(const k of [0,1.55])crown(x,y+r*.43,z,r*1.95,r*1.1,a+k,0xdcd19e,'gardenFern')
 }
 function bed(x,z,w,d){
   box(x,.15,.32,w,d,z+d/2,0x53514a);
   flat(x-w/2+.07,x+w/2-.07,z-d/2+.07,z+d/2-.07,.325,0x263021);
   const n=Math.floor(w*d*.72);
   for(let i=0;i<n;i++)bush(x+(rnd()-.5)*(w-.5),z+(rnd()-.5)*(d-.5),.46+.58*rnd(),.32)
 }
 // Groupings follow the plan: a broad planting strip on the north, two
 // garden islands at the shrine, and open gateways onto the lane.
 for(const a of [[13.5,-9.6,9.9,9.2],[12.5,1.25,7.4,6.2],[14.3,9.1,9.8,5.4],
 [27.1,-11.91,17.1,4.6],[20.4,-9.04,3.55,1.76],[42.1,-12.5,12.8,3.58],
 [47.0,-5.35,3.8,9.4],[26.35,11.75,5,2.8],[43.2,11.54,4.25,2.94],[58.1,9.2,5.9,5.6]])bed(...a);
 for(const a of [[-6.6,-10.4,6.4,2.4,.15],[9.6,-8.6,7.3,2.76],[14.5,-11.7,9.4,3.54],
 [16.1,-6.9,7.6,3.22],[10.35,2.64,7.25,3.17],[14.52,.32,10.6,3.96],
 [10.5,10.26,8.4,3.22],[16.9,8.34,7.54,3.46],[20.4,-9.4,9.41,4.18],
 [25.07,-12,8.3,3.32],[30.54,-10.65,9.4,4.16],[35.25,-11,6.74,3.0],
 [38.05,-12.7,9.6,3.72],[43.13,-12.71,8.56,3.48],[46.63,-6.55,8.6,2.96],
 [46.35,-1.6,6.5,2.67],[25.68,11.69,7.37,3.16],[43.26,11.77,7.82,3.21],
 [56.3,10.67,7.3,2.87],[59.56,8.87,6.7,2.73]])tree(...a);
 // Modular dark planter benches. The seating caps are wider than their bases.
 function seat(x,z,len,along=false){
   const w=along?1.44:len,d=along?len:1.44;
   box(x,.165,.5,w,d,z+d/2,0x332e2c);
   box(x,.5,.59,w+.13,d+.13,z+d/2+.065,0x968878);
   const ew=along?.76:len-.67,ed=along?len-.67:.76;
   box(x,.59,.73,ew,ed,z+ed*.5,0x4b443a);
   const num=Math.ceil(len/.62)-1;
   for(let i=0;i<num;i++){
     const u=(i-(num-1)/2)*.58;
     bush(x+(along?0:u),z+(along?u:0),.53+.13*rnd(),.68)
   }
   for(let k=0;k<2;k++){
     const t=(k-.5)*(len-.6);
     box(x+(along?0:t),.23,.45,along?w+.01:.125,along?.125:d+.01,z+(along?t+.0625:d/2+.005),0xffeabc)
   }
 }
 for(const a of [[19.41,-5.68,3.5,true],[19.41,-1.75,3.5,true],[24.15,-7.61,4.3],
 [32.32,-7.61,4.3],[36.78,-1.03,2.08,true],[36.78,1.45,1.95,true],
 [35.88,4.04,3.16],[21.18,8.94,3.4],[32.4,8.94,3.8],[37.35,8.94,3.8]])seat(...a);
 // Tsukubai with a rim, shallow water and a meandering stone stream bed.
 const rock=(x,z,r,h)=>{
   const v=(i,y,b)=>p(x+r*b*cos(i*PI/3),y,z+.79*r*b*sin(i*PI/3));
   for(let i=0;i<6;i++){
     quad(v(i,.18,1),v(i+1,.18,1),v(i+1,h,.68),v(i,h,.68),i%2?0x7c6656:0x66564f);
     quad(v(i,h,.68),v(i+1,h,.68),p(x,h+.03,z),p(x,h+.03,z),0xa19079)
   }
 };
 for(let j=0;j<55;j++){
   const z=.265*j-8.9,x=17.54+.67*sin(j*.12);
   rock(x+rnd()*.89,z,.18+.28*rnd(),.29+.115*rnd());
   if(j%6===2)rock(x+1.07,z,.61,.36)
 }
 col(17.09,4.93,.17,.75,.43,.53,[0x786451,0x706862,0x9f9281],10);
 for(let j=0;j<10;j++){
   const v=(i,r,y)=>p(17.09+r*cos(i*PI/5),y,4.93+r*sin(i*PI/5));
   quad(v(j,.53,.75),v(j+1,.53,.75),v(j+1,.348,.75),v(j,.348,.75),0xb9aa96);
   quad(v(j,.35,.735),v(j+1,.35,.735),p(17.09,.735,4.93),p(17.09,.735,4.93),0x374c52)
 }
 for(const [x,z] of [[8.9,11.6],[18.4,6.25],[22.9,10.94],[29.6,11.82],[40.12,11.61],[15.91,-2.54],[21.9,-7.5],[28.6,-9.17],[34.93,-8.72],[45.4,.24],[56.8,12.5],[61,5.8]]){
   box(x,.155,.26,.49,.49,z+.245,0x252326);
   box(x,.26,.89,.306,.306,z+.153,0xffe5a2);
   for(const k of [-1,1])for(const j of [-1,1])box(x+k*.164,.24,.98,.038,.038,z+.019+j*.162,0x382f25);
   box(x,.89,.986,.456,.456,z+.228,0x3d352b);
   lamp(x,.62,z+.17,0xffad46,1.21)
 }
 mebukiHouse(api);precinct(api);
}
