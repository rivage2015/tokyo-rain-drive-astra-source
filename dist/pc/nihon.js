import {paintMoonCrest} from './moon-crest.js';
import {sideShops,edoWalk} from './edo-sakura.js';
import {bankFront,shaftOffset} from './mitsui-view.js';
import {garden,gardenViews} from './fukutoku-garden.js';
// Central Nihonbashi. Plans and curb positions adapted from OpenStreetMap
// contributors (ODbL). Elevations are original studies drawn in night colours.
export const omitIDs=[187748905,187748936,172599549,1058355141,1178732428,187748880,181930209,629051414,629051415,590193406,449621789];
// Each pose is absolute in the same metric frame as the road graph.
const shot=(key,name,tx,tz,ty,x,z,y,span,a,b,rise)=>({key,rise,name,tx,tz,ty,x,z,y,span,road:[a,b]});
export const views=[
 shot('mitsukoshi','四越 日本橋本店',6832,-2906,16,6857.2,-2914.7,6.9,39,6846.8,-2911,30),
 shot('mitsui','雨夜坂銀行',6805,-2981,16.3,6830.6,-2986.1,7,39.8,6820.6,-2986.5,31),
 shot('towerjp','日本橋 四井タワー',6786.2,-3037.2,17.4,6813,-3031,7,42,6800.4,-3042.2,35),
 shot('coredo1','雨織 灯',6831,-2997.5,15.4,6808.4,-2988.8,6.7,36,6818.3,-2992.8,28),
 shot('coredo2','雨織 波',6918.5,-3005.6,13.7,6923.8,-2990,6,27,6913.1,-2991.8,24.6),
 shot('coredo3','雨織 紺',6853,-2935,15.2,6831,-2926,6.7,35,6840.5,-2929.5,28),
 {...shot('fukutoku','福徳神社',6871.9,-3058.2,7.3,6881.2,-3048.9,6.55,17,6871.2,-3047,9.5),angle:[55,81],area:'日本橋室町二丁目　仲通り'},
 ...gardenViews,
 shot('terrace','雨織 庭',6732.48,-3161.67,17,6761.5,-3155.5,7.2,40,6764.9,-3143.8,35)
];
const {PI,cos,sin,hypot,abs,min,max}=Math;
const shrineSite={x:6870.7,z:-3064.3,e:.356,n:.935};
export function muromachiForecourt(x,z){
 const dx=x-shrineSite.x,dz=z-shrineSite.z;
 const across=dx*.935-dz*.356,depth=dx*.356+dz*.935;
 return across>-9&&across<63&&depth>-16&&depth<15;
}
const jfont='"Hiragino Mincho ProN","Yu Mincho","Noto Serif CJK JP","Noto Sans CJK JP",serif';
function brush(g,W,H,w,h){
 g.scale(W/w,H/h);
 function f(x,y,a,b,c){g.fillStyle=c;g.fillRect(x,y,a,b)}
 function grad(x,y,a,b,c){
  const s=g.createLinearGradient(x,y,a,b);c.forEach((col,i)=>s.addColorStop(i/(c.length-1),col));return s
 }
 const v=(y,t,...colors)=>grad(0,y,0,t,colors),u=(x,t,...colors)=>grad(x,0,t,0,colors);
 function ellipse(x,y,a,b,c){g.fillStyle=c;g.beginPath();g.ellipse(x,y,a,b,0,0,2*PI);g.fill()}
 function shine(x,y,w,h,c='#ffbc58'){
  const s=g.createRadialGradient(x,y,0,x,y,w);s.addColorStop(0,c+'9f');s.addColorStop(.32,c+'43');s.addColorStop(1,c+'00');
  g.save();g.translate(x,y);g.scale(1,h/w);g.translate(-x,-y);f(x-w,y-w,2*w,2*w,s);g.restore()
 }
 function t(text,x,y,size,c,maxw=1e5,font=jfont,weight=700){
  g.font=weight+' '+size+'px '+font;g.textAlign='center';g.textBaseline='middle';g.fillStyle=c;g.fillText(text,x,y,maxw)
 }
 function molding(y,height,col='#f8e2ac'){
  f(0,y,w,height,v(y,y+height,col,'#aa8261','#403445','#282633'));f(0,y+height*.25,w,1,'#fff2c9')
 }
 // Warm lamp tracks, oak lattice, displays, silhouettes and reflected strips.
 function shop(x,y,a,b,i){
  const warm=i%5!==3;
  f(x,y,a,b,'#100f1e');f(x+2,y+3,a-4,b-5,v(y,y+b,'#100f16',warm?'#d6954b':'#537087',warm?'#594034':'#293042','#c18149'));
  f(x+4,y+12,a-8,1,'#ffe8a8');
  for(let k=0;k<3;k++){
   const X=x+(k+.5)*a/3,Y=y+b*.14;
   ellipse(X,Y,2,.95,'#fff6bb');shine(X,Y,a*.34,b*.53);
   const high=(.4+.4*abs(sin(i+k*9)))*b*.42;
   f(X-a*.095,y+b*.79-high,a*.19,high,'#3b2a29');
   f(X-a*.09,y+b*.79-high,a*.032,high,'#eec79c');
   if((i+k)%3===0)ellipse(X,y+b*.78-high,a*.063,a*.071,'#48272c');
   f(X-a*.135,y+b*.79,a*.28,3,'#fcdaa5')
  }
  f(x+1,y+1,a-2,b-2,u(x,x+a,'#9bb3e836','#6775b811','#bddbff35','#617e9e15'));
  f(x+a/2-1,y+2,2,b-4,'#342624');f(x+2,y+1,1,b-3,'#b9c2bd')
 }
 return {f,u,v,t,ellipse,shine,molding,shop}
}
function classical(g,W,H,bank){
 const w=bank?880:1600,h=700,{f,u,v,t,ellipse,shine,molding,shop}=brush(g,W,H,w,h);
 f(0,0,w,h,v(0,h,'#6e6472','#b89e83','#a27d61','#ac8259','#f5cb92','#86614a'));
 for(let r=0;r<56;r++){
  const y=r*13;f(0,y,w,1,'#472e3054');
  for(let x=(r%2)*16;x<w;x+=32)f(x,y,1,13,'#52455726')
 }
 const N=bank?9:23,a=w/N;
 for(let i=0;i<N;i++){
  const x=i*a,m=x+a*.5,b=a*(bank?.63:.54),X=m-b*.5;
  f(X-4,111,b+8,474,'#7c543b90');
  for(let j=0;j<6;j++){
   const y=j?125+(j-1)*90:37,l=j?(bank?69:61):40;
   f(X-3,y-3,b+6,l+8,'#66514a');
   f(X,y,b,l,v(y,y+l,'#12111e','#2a2531',sin(i*4+j*5)>.34?'#d38e4f':'#524751'));
   if(j===5||!bank&&i%4===0)f(X+1,y+l-9,b-2,1.6,'#ffe7ab');
   for(let k=1;k<4;k++)f(X+k*b/4-1,y,1.8,l,'#150f19');
   f(X,y+l*.38,b,2,'#130f1d');
   f(X-6,y+l+3,b+12,7,v(y+l+3,y+l+10,'#ffedba','#563f35'))
  }
  if(!bank){
   const x0=x-8;
   f(x0,100,16,462,u(x0,x0+16,'#664c40','#fad3a0','#b08a6b','#eabc8b','#5f4c3e'));
   for(let k=0;k<4;k++)f(x0+2+4*k,108,1,432,'#caa277');
   f(x0-4,112,24,10,'#f6ce95');
   shine(x,519,31,135)
  }
  shop(x+6,590,a-12,105,i+10);
  if(!bank){
   f(x+5,581,a-10,15,v(581,596,'#122742','#28476a','#688497','#142640'));
   for(let k=0;k<8;k++)ellipse(x+6+(a-12)*(k+.5)/8,595,(a-12)/16,3.8,'#1e3857')
  }
 }
 for(let x=0;x<w;x+=9)f(x,89,5,7,'#ffe3a8');
 for(const [y,b]of[[0,13],[29,7],[81,8],[95,17],[551,18],[572,7],[692,8]])molding(y,b);
 const x=w/2;
 if(bank){
  for(const m of [x-a,x,x+a]){
   f(m-a*.4,554,a*.8,146,'#d2ae7b');f(m-a*.34,559,a*.68,141,'#372b2a');
   f(m-a*.31,566,a*.62,49,'#131627');
   for(let k=-1;k<=1;k++)f(m+k*14-4,572,8,36,'#fada90');
   f(m-29,617,58,77,'#72604b');f(m-26,620,52,73,'#251b1c');
   for(let k=-2;k<=2;k++)f(m+k*10,622,1.4,71,'#dfa86b')
  }
  f(x-122,524,244,32,'#193b3c');
  for(const sign of [-1,1]){
   ellipse(x+98*sign,540,5,5,'#d59959');
   ellipse(x+98*sign,540,2,2,'#ffeec7')
  }
  t('雨 夜 坂 銀 行',x,540,23,'#ffe9bb',165);
  for(let k=0;k<10;k++)shine(k*a,485,66,190)
 }else{
  // The central stepped shaft, triple portal and canopy on Chuo-dori.
  for(const s of [-1,1]){
   for(let j=0;j<4;j++){
    const m=x+s*(130+j*12);f(m-6,38+j*16,12,526-j*16,u(m-6,m+6,'#725541','#f6d696','#dca76b','#553f3b'));
   }
  }
  f(x-116,27,232,548,v(0,578,'#ac8e64','#c79e67','#f5ce89'));
  for(const k of [-1,0,1]){
   const m=x+72*k;f(m-29,152,58,303,'#584539');f(m-24,155,48,298,'#1c1b28');
   for(let i=-2;i<=2;i++)f(m+i*9,155,1.4,298,'#b89457');
   for(let j=0;j<5;j++)f(m-26,155+j*60,52,8,'#d6aa74');
   shine(m,438,42,110)
  }
  paintMoonCrest(g,x,92,58);
  f(x-168,470,336,223,'#ffc775');
  for(const k of [-1,0,1]){
   const m=x+109*k;ellipse(m,524,46,47,'#282022');f(m-46,525,92,162,'#201b27');shop(m-41,595,82,95,k+2);
   for(let j=-3;j<=3;j++)f(m+j*11,527,2.6,65,'#e3b571')
  }
  f(x-180,535,360,45,'#152c49');
  for(const y of [538,575])f(x-173,y,346,1.5,'#e7b36e');
  t('YOSTUKOSHI',x,558,30,'#ffdc91',316,'Georgia,serif');
  for(const k of [-1,1]){
   const m=x+199*k;f(m-23,462,46,130,'#152c49');
   f(m-21,466,42,3,'#e7b36e');f(m-21,585,42,3,'#e7b36e');
   for(let i=0;i<2;i++)t('四越'[i],m,507+i*41,31,'#ffdc91');
   shine(m,481,17,36)
  }
 }
}
function mall(g,W,H,n){
 const {f,u,v,t,ellipse,shine,molding,shop}=brush(g,W,H,1100,700);
 const tw=n===0,terrace=n===4;
 const hall=['','灯','波','紺','庭'][n],cloth=['#142541','#793f3e','#124446','#273850','#385344'][n];
 const cement=n===2?'#a58b73':n===3?'#918e81':tw?'#b0a18f':'#b9aa94',count=tw||terrace?15:11,bay=1100/count;
 f(0,0,1100,700,'#141e31');
 for(let i=0;i<count;i++){
  const x=i*bay;
  for(let k=0;k<5;k++){
   const y=30+k*98;
   f(x+3,y,bay-6,83,v(y,y+85,'#211e29',sin(i+k*7)>.24?'#9a7149':'#23304a',n===2?'#856142':'#2a3343'));
   if((i+2*k)%4!==0)f(x+6,y+6,bay-12,2,'#ffdda3');
   for(let j=1;j<6;j++)f(x+bay*j/6,y,j===3?2:1,83,'#10101a');
   f(x+3,y+55,bay-6,2,'#151f2e')
  }
  if(!tw&&n!==2){
   f(x-12,12,24,494,u(x-12,x+12,'#352f34',cement,'#e9d5af','#8c715b','#211b22'));
   shine(x,479,34,185);
  }else{
   for(let l=0;l<5;l++)f(x+bay*l/5,32,2.5,450,l%3?'#655450':'#ae9176')
  }
  const ht=terrace?206:153;
  shop(x+4,695-ht,bay-8,ht,i+n);
  f(x+6,573,bay-12,17,'#281e1d');
  if(!tw)t(['和  茶','宵の菓','十 六 夜','江 戸','匠','にほんばし'][i%6],x+bay/2,582,11,'#fff3ce',bay-15);
  f(x-6,510,12,190,u(x-6,x+6,'#3b3433',cement,'#665349'));
  for(const s of [-1,1]){
   const m=x+bay/2+s*bay*.35;ellipse(m,567,5,2,'#fff8ca');shine(m,566,24,47)
  }
 }
 for(const [y,b] of [[0,12],[21,5],[476,12],[510,19],[695,5]])molding(y,b);
 const cx=550,bar=tw?354:344;
 f(cx-bar*.5,416,bar,79,'#211f20');f(cx-bar*.5+4,420,bar-8,71,cloth);
 for(const y of [423,487])f(cx-bar*.5+9,y,bar-18,1.5,'#cfaa72');
 if(tw){
  t('日本橋 四井タワー',cx,445,29,'#fff2d0',302);
  t('YOTSUI TOWER',cx,475,17,'#ebc887',305,'Georgia,serif')
 }else{
  // Each hall has its own dyed cloth and stitched diamond medallion.
  const mark=cx-123;
  g.save();g.translate(mark,456);g.rotate(PI/4);
  for(let j=-1;j<=1;j++){
   f(-17,j*10-1.5,34,3,'#ffd998');f(j*10-1.5,-17,3,34,'#ffd998')
  }
  g.restore();
  t('AMAORI',cx-18,456,39,'#fff4d0',149,'Georgia,serif',500);
  t('雨織　'+hall,cx+111,456,22,'#ffeac4',82)
 }
 if(tw||terrace){
  for(let i=-3;i<=3;i++){
   const m=cx+bay*i;f(m-5,35,10,385,'#c8b49a');f(m-2,35,3,385,'#374750')
  }
 }else{
  // Vertical indigo/vermilion cloths beside the continuous eaves.
  for(const s of [-1,1]){
   const m=cx+s*bay*3;
   f(m-24,289,48,182,cloth);
   for(let j=0;j<3;j++)t(('雨織'+hall)[j],m,328+40*j,28,'#fff8e0');
   shine(m,460,27,43);
  }
 }
}
function office(g,W,H){
 const {f,u,v,shine}=brush(g,W,H,700,1024);
 f(0,0,700,1024,v(0,1024,'#18223c','#45516c','#142035'));
 for(let y=0;y<32;y++)for(let x=0;x<28;x++){
  const a=25*x,b=32*y,t=sin(x*185.632+y*6.2661+cos(y*32))*239.507,z=t-Math.floor(t),lit=z>.67;
  f(a,b,24,26,v(b,b+26,lit?'#f0d59f':'#0f1525',lit?(z>.89?'#a5a3a9':'#a99270'):'#293450',lit?'#4d4854':'#121a30'));
  if(lit)f(a+1,b+1,23,1.5,'#fff5cb');
  f(a+1,b,1,26,'#88899888');if(x%4===0)f(a-2,b,4,32,'#656c7b');
  f(a,b+22,24,1,'#131f34')
 }
 for(let i=0;i<4;i++)shine(100+i*190,2,66,250,'#8592ae')
}
function shrineArt(g,W,H){
 const {f,u,v,t,ellipse,shine}=brush(g,W,H,980,490);
 f(0,0,980,490,v(0,490,'#281615','#925324','#e2994b','#5c2b17'));
 for(let x=0;x<980;x+=14)f(x,80,2,380,'#492717');
 for(let x=0;x<980;x+=49){
  f(x,32,13,390,u(x,x+13,'#4f2114','#eaa65e','#8c461e'));f(x,48,42,3,'#f8b865')
 }
 f(225,52,530,410,'#331a19');
 for(let i=0;i<6;i++){
  const x=236+i*85;
  f(x,116,80,307,v(116,414,'#5f2717','#d99040','#995622','#482421'));
  for(let j=0;j<9;j++)f(x+6+j*8,117,3,285,'#39221d')
 }
 for(let x=0;x<980;x+=90)f(x,20,34,34,'#f5d6aa');
 for(let i=0;i<5;i++){
  const x=172+i*128;
  f(x,114,124,129,u(x,x+122,'#271334','#4c244f','#3c1543','#5c3065','#200f2d'));f(x,114,124,5,'#b5845a');
  const m=x+62;
  for(let k=0;k<6;k++)ellipse(m+16*cos(k*PI/3),179+16*sin(k*PI/3),10,10,'#ffedbd');
  ellipse(m,179,9,9,'#f9dca4')
 }
 f(408,45,164,60,'#39261f');t('福 徳 神 社',490,74,30,'#ffe3a2',149);
 for(const m of [129,851]){
  ellipse(m,222,38,78,'#ffe1a8');shine(m,222,135,192);
  for(let i=0;i<4;i++)t('福徳神社'[i],m,177+i*31,29,'#48221e');
  f(m-24,144,48,11,'#31221c');f(m-24,289,48,11,'#31221c')
 }
 f(0,441,980,49,'#74462f');
}
export function nihon({quad,texture,glow,ground},plantTree=()=>{}){
 texture('nbStore',1650,725,(g,w,h)=>classical(g,w,h,false));
 texture('nbBank',920,730,(g,w,h)=>classical(g,w,h,true));
 for(let i=0;i<5;i++)texture('nbMall'+i,1024,652,(g,w,h)=>mall(g,w,h,i));
 texture('nbOffice',700,1024,office);
 texture('nbShrine',980,490,shrineArt);
 texture('nbPlaque',168,360,(g,w,h)=>{
  const {f,t}=brush(g,w,h,168,360);
  f(0,0,168,360,'#362c23');f(6,6,156,348,'#e6ac4b');f(11,11,146,338,'#172436');
  for(let k=0;k<4;k++)t('福徳神社'[k],84,65+k*76,70,'#ffdf90')
 });
 texture('nbSlate',768,384,(g,w,h)=>{
  const {f,v}=brush(g,w,h,768,384);
  f(0,0,w,h,v(0,h,'#697b73','#374844','#293b38'));
  for(let y=0;y<h;y+=14){
   f(0,y,w,2,'#172a2b');
   for(let x=0;x<w;x+=16){
    const u=x+(y%28?8:0);
    f(u,y+2,1,12,'#182d2f');f(u+1,y+2,2,10,'#a9b7a655');
   }
  }
 });
 texture('nbCourt',672,336,(g,w,h)=>{
  const {f,v}=brush(g,w,h,672,336);
  f(0,0,w,h,v(0,h,'#464645','#8a7665','#62564e','#48444a'));
  for(let y=0;y<h;y+=21)for(let x=-42;x<w;x+=42){
   const u=x+(y%42?21:0),seed=(x+68)*17+y*13;
   f(u,y,42,1,'#28272c');f(u,y,1,21,'#2f2d32');
   f(u+1,y+1,40,19,'rgba(26,20,25,'+(.16+.14*sin(seed))+')');
   f(u+2,y+1,38,1,'#b5aea54a');
  }
 });
 // Local fronts are parameterised along the actual footpaths. Positive d is
 // towards the street and positive x to the viewer's right.
 function front(cx,cz,nx,nz,scale=1){
  let base=ground(cx,cz),k=hypot(nx,nz);nx/=k;nz/=k;
  const p=(x,y,d)=>[cx+nz*x+nx*d,base+y*scale,cz-nx*x+nz*d];
  function wall(l,r,b,t,d,c,id=null){quad(p(l,b,d),p(r,b,d),p(r,t,d),p(l,t,d),c,id)}
  function rim(x,y,w,D,d,c){
   quad(p(x-w/2,y,d),p(x+w/2,y,d),p(x+w/2,y,d-D),p(x-w/2,y,d-D),c,null)
  }
  function box(x,b,t,w,D,d,c,id=null,side=null,top=true){
   const l=x-w/2,r=x+w/2;wall(l,r,b,t,d,c,id);
   wall(r,l,b,t,d-D,c,side);
   for(let j of [l,r]){
    const a=p(j,b,d),z=p(j,b,d-D),A=p(j,t,d),Z=p(j,t,d-D);
    if(j===r)quad(a,z,Z,A,c,side);else quad(z,a,A,Z,c,side);
   }
   if(top)rim(x,t,w,D,d,id?0x293344:c)
  }
  function col(x,d,b,t,r,R,hues,n=8){
   for(let i=0;i<n;i++){
    const a=2*PI*i/n,beta=2*PI*(i+1)/n,pt=(m,y,f)=>p(x+cos(m)*f,y,d+sin(m)*f);
    quad(pt(a,b,r),pt(beta,b,r),pt(beta,t,R),pt(a,t,R),hues[i%hues.length],null)
   }
  }
  function lamp(x,y,d,c,m){glow(...p(x,y,d),c,m)}
  return {p,box,wall,rim,lamp,col}
 }
 // Staggered wet granite, recessed drain and textured warning strip.
 texture('nbPaving',576,288,(g,w,h)=>{
  const {f,shine,v}=brush(g,w,h,576,288);
  f(0,0,w,h,'#171c25');
  for(let j=0;j<12;j++){
   for(let i=-1;i<12;i++){
    const x=i*48+(j%2)*24,y=j*24;
    f(x+.6,y+.6,46.8,22.8,['#44404a','#393844','#464650','#383943','#3e3e4a'][(i+5+j*j)%5]);
    f(x+1,y+1,46,1,'#636169');
   }
  }
  f(0,0,w,h,v(0,h,'#11101cb0','#cf977b18','#d7c5ac19'));
  for(let i=0;i<4;i++)shine(i*144+72,6,70,233,'#da913b');
  f(0,221,w,20,'#9c753d');
  for(let i=0;i<4;i++)f(0,222+i*5,w,2,'#caa062');
  f(0,258,w,7,'#151620');
  for(let i=0;i<w;i+=4)f(i,258,1,7,'#87817b');
  for(let i=0;i<w;i+=48){f(i+1,266,46,22,'#777175');f(i+1,286,46,2,'#b6ab9e')}
 });
 function pavement(p,w,d=4.5){
  const n=Math.ceil(w/9);
  for(let i=0;i<n;i++){
   const l=w*(i/n-.5),r=w*((i+1)/n-.5);
   quad(p(l,.15,d),p(r,.15,d),p(r,.15,-.78),p(l,.15,-.78),0xffffff,'nbPaving')
  }
  quad(p(-w/2,-.27,d),p(w/2,-.27,d),p(w/2,.15,d),p(-w/2,.15,d),0x50484a)
 }
 // Return the stone courses into the wall at the edges of an open bay.
 // Keep the original corner profiles on both side elevations.
 function wings(box,halfWidth,opening,b,t,depth,d,stone){
  for(const side of [-1,1])box(side*(halfWidth+opening)/2,b,t,halfWidth-opening,depth,d,stone)
 }
 const {box:B,wall:W,col:C,lamp:L,p:storePoint}=front(6832.11,-2906.265,.94,-.34);
 pavement(storePoint,81);
 B(0,-.45,34.4,80.6,107.1,0,0xffffff,'nbStore','nbStore');
 // The entrance banners extend to ±11.18 m. Higher up the central
 // stepped shaft carries the circular crest between the two wings.
 wings(B,40.6,11.84,7.03,7.4,107.6,.36,0xc8a478);
 wings(B,40.6,8.75,28.93,29.3,107.6,.36,0xc8a478);
 for(const h of [33.6,34.5])B(0,h-.37,h,81.2,107.6,.36,0xc8a478);
 B(0,34.5,38.7,15,18,-.65,0xc9976b);
 B(0,35,42,10,12,-.77,0xa26d4c);
 B(0,36.2,43,6,9,-.91,0xcca97e);
 for(const x of [-5,-2.5,0,2.5,5])B(x,35,39.8,1.18,1,-.49,0x443437);
 B(0,5.24,5.55,18,3.08,3,0x4b2c1f);
 B(0,5.27,5.37,18.1,.12,3.06,0xffd89e);
 for(let x=-38.5;x<40;x+=3.5){
  if(abs(x)>9)B(x,5,5.21,3.55,1.32,1.18,0x1e3857);
  else L(x,5.04,2.94,0xffce77,1.2)
 }
 // The entrance terrace and window recesses share the stone facade line.
 for(const [y,d,w] of [[.13,2.94,18.8],[.24,2.66,18.3],[.35,2.37,17.9]])
   B(0,-.16,y,w,.64,d,0x948174);
 for(let i=0;i<14;i++){
   const x=(i-6.5)*5.65;
   if(abs(x)>10){
      for(const y of [11.42,15.47,19.54,23.57,27.45])
        B(x,y-.17,y,4.57,.54,.35,0xb6a288);
      B(x,0,5.04,.26,.56,.62,0x9c856e);
      B(x,.43,.56,4.36,.40,.42,0x94806a);
   }
 }
 for(const x of [-8,-4,0,4,8]){
  B(x,.03,5.23,.19,1.51,1.49,0xb69866)
  B(x,.03,.41,.49,1.69,1.67,0x685147)
  if(x<8)W(x+.12,x+3.88,.4,5.15,1.39,0xffffff,'sixPane')
 }
 // Two small bronze lions and their granite plinths.
 for(const x of [-6.68,6.68]){
  B(x,.02,.69,1.24,2.31,2.93,0x8f796c);
  B(x,.69,.78,1.37,2.48,3.03,0xc1a270);
  const bronze=[0x583f29,0x95774f,0x8d6945,0x4a3425,0x2b2723];
  C(x,1.46,.79,1.28,.48,.36,bronze);
  C(x,1.94,.86,1.77,.42,.37,bronze);
  C(x,2.15,1.61,2.12,.42,.34,bronze);
  C(x,2.15,2.12,2.25,.34,.08,bronze);
  B(x,1.77,1.98,.41,.41,2.65,0x986c45);
  for(const side of [-1,1])B(x+side*.225,.79,.96,.19,.81,2.9,0x735436)
 }
 const bank=front(...bankFront);
 pavement(bank.p,42);
 bank.box(0,-.39,31.1,40.9,104.7,-.64,0xffffff,'nbBank','nbBank');
 // The three doors occupy the three centre bays. Stop the stone
 // plinth inside the fourth and seventh column bases, leaving all
 // three thresholds clear and supporting the outer sill from below.
 const jamb=shaftOffset(6);
 wings(bank.box,21.15,jamb,.02,1.28,105.81,.60,0xa48666);
 wings(bank.box,21.15,jamb,1.28,1.48,106,.79,0xdcb789);
 for(const h of [26.57,27.3,30.77])bank.box(0,h-.47,h,42.3,106,.79,0xdcb789);
 const shaft=[0xdec5a3,0xffe1ad,0xe7be88,0xb28a61,0x78614f,0x84654c,0x9f7d60,0xb69871];
 for(let i=0;i<10;i++){
  const a=shaftOffset(i);
  bank.box(a,-.1,1.8,2.23,2.3,1.45,0xa48666);
  bank.col(a,.43,1.8,2.47,1.04,.94,shaft);
  bank.col(a,.43,2.47,24.83,.91,.759,shaft);
  bank.col(a,.43,24.83,26.15,.82,1.28,shaft);
  bank.box(a,26.15,26.5,2.57,2.51,1.71,0xf4d39e);
  for(const side of [-1,1]){
   bank.col(a+side*.63,.74,25.22,25.80,.14,.30,[0xd6b789,0xb79972,0xa78762],8);
   bank.col(a+side*.84,.92,25.68,25.94,.31,.30,[0xffe0aa,0xd9b585,0xc4996a],8);
  }
  bank.lamp(a,2.1,1.35,0xffba6a,2.3)
 }
 for(const h of [2.23,24.73,25.71]){
  for(let i=0;i<10;i++)bank.col(shaftOffset(i),.43,h,h+.18,1.01,1.06,shaft)
 }
 // Broadly stepped curtain walls behind 31m stone cornices.
 function high(cx,cz,nx,nz,w,d,h,n){
  const {box,wall,lamp,p}=front(cx,cz,nx,nz), id='nbMall'+n;
  pavement(p,w,n===4?9:n===2?3.4:4.5);
  box(0,-.45,30.9,w,d,-.14,0xffffff,id,id);
  if(n===1||n===3)sideShops(quad,glow,p,w,d,n);
  for(const a of [7.42,9.36,29.97,30.94]){
   const width=a===7.42?2.04:.57;
   box(0,a-.21,a,w+width,d+width,width*.48,0x9a8169);
   wall(-w/2,w/2,a-.11,a-.04,width*.48+.01,0xffdd98)
  }
  // Real openings pull the storefronts back under the eaves. Project
  // lintels, stone mullions and sills beyond each of the glazed bays.
  const bays=n===0||n===4?15:11,step=w/bays;
  const bayWidth=step*(n===2?.25:.15),stone=n===2?0x8c644d:n===3?0xa89e8f:0xaf987b;
  for(let i=0;i<bays;i++){
   const x=(i+.5)*step-w/2;
   if(i===0||i===bays-1||i%2===0){
    const edge=x-step*.46,lower=Math.abs(edge)<w*.164?12.95:7.33;
    box(edge,lower,30.94,bayWidth,.61,.47,stone);
   }
   for(let j=0;j<4;j++){
    const y=9.6+j*4.72;
    if(j===0&&Math.abs(x)<w*.168)continue; // Keep the entrance sign readable.
    // The two cloths hang in the third bay either side of the doorway.
    if(bays===11&&Math.abs(i-5)===3&&j===1)continue
    box(x,y-.13,y,step*.86,.53,.363,0x766555);
   }
   if(n===1||n===2||n===3){
    for(let j=-1;j<=1;j++){
     box(x+j*step*.23,.15,4.8,.083,.31,.32,0x806344);
    }
    box(x,4.79,5.12,step*.82,.41,.65,0x7b5840);
    box(x,5.12,5.22,step*.83,.46,.70,0xd6a273);
   }
  }
  const canopy=n===4?6.5:2.35
  box(0,6.89,7.24,w-.31,canopy+.13,canopy,0x604c3f)
  wall(-w/2+.2,w/2-.2,6.92,7.01,canopy+.02,0xffdfaa)
  for(let k=0;k<12;k++){
   const x=(k-6)*w/12
   box(x+.15,0,6.9,.25,.63,.48,0xa39079)
   wall(x+.29,x+w/12,.14,6.85,.41,0xffffff,'sixPane')
   if(n===4||n===0){
    box(x+.2,abs(x+.2)<w*.17?13:9.42,29.8,.29,.82,.66,0xbda084)
    box(x+.2,6.67,6.89,.15,canopy,canopy,0x9e7c54)
    if(k%3===0)box(x+.54,0,6.88,.42,.42,canopy-.5,0x796859)
   }
  }
  const offset=n===0?12:3.6;
  const bw=w-(n===0?14:5),bh=d-offset-3;
  box(0,30.9,h-3,bw,bh,-offset,0xe4e5fa,'nbOffice','nbOffice');
  box(0,h-3,h,bw,bh,-offset,0x39405a);
  box(0,h-3.1,h-2.8,bw+.2,bh+.2,-offset+.1,0xffd596);
  for(const s of [-1,1]){
   const a=s*(bw/2-.82);
   box(a,30.9,h,1.77,1.78,-offset+.48,n?0x5f5a62:0xaf9783);
   lamp(a,h,-offset,0xff3030,2.5);
  }
  const officeFloor=n===0?4.1:n===4?3.95:4.18,facade=-offset+.06;
  for(let y=32.8;y<h-3.2;y+=officeFloor)
   wall(-bw*.5,bw*.5,y,y+.115,facade,n===0?0x8e939d:0x7b777c);
  for(let j=1;j<14;j++){
   const x=bw*(j/14-.5),bold=j%4===0;
   box(x,31.1,h-3.0,bold?.24:.10,.28,facade+.11,bold?0xa3a0a4:0x636772);
  }
  if(n===4){
   // The terrace canopy is a thin plane with a warm slatted underside.
   for(let j=0;j<37;j++){
    const x=(j-18)*(w-.6)/37;
    box(x,6.78,6.9,.075,canopy-.28,canopy-.18,0xc2a076);
   }
  }
  for(let i=0;i<9;i++)lamp((i-4)*w/9,7.08,1.04,0xffcd7b,.96);
  if(n&&n<4){
   for(const k of [-1,1]){
    const a=k*(w*.5-.91);
    box(a,0,30.94,1.21,1.3,.48,0x756354);
    wall(a-.08,a+.08,2.8,29,.5,0xffd599)
   }
  }
 }
 edoWalk(quad,plantTree);
 high(6786.2,-3037.2,.947,-.322,75.8,67.8,194.69,0);
 high(6831.14,-2996.66,-.942,.336,46.4,42.8,99.0,1);
 high(6918.55,-3005.60,.334,.943,56.9,44.44,116.05,2);
 high(6853.7,-2934.36,-.944,.33,35.4,42.15,104.99,3);
 high(6732.48,-3161.67,.934,-.357,53.85,83.36,141.16,4);
 // Mebuki Inari. The small shrine sits between planted public space and a
 // lane, facing the shop lanterns to the south. A rising tiled roof over a
 // second gable covers the purple curtains and the offering box.
 const {x:siteX,z:siteZ,e:siteEast,n:siteNorth}=shrineSite;
 const {box,wall,p,rim,lamp,col}=front(siteX,siteZ,siteEast,siteNorth,.73);
 // Model the full plot inside the mapped back lane and west footpath.
 // Court geometry remains inside the kerbs and clear of the taxi route.
 const flat=(l,r,back,d,h,c,id=null)=>quad(p(l,h,d),p(r,h,d),p(r,h,back),p(l,h,back),c,id);
 for(let j=-2;j<2;j++)for(let i=-1;i<7;i++){
   const left=max(-8.6,9*i),right=min(63,9*(i+1));
   const back=max(-14.6,8*j),forward=min(13.58,8*(j+1));
   if(right>left&&forward>back)flat(left,right,back,forward,.15,0xffffff,'nbCourt');
 }
 for(const x of [-8.45,62.2])box(x,-.12,.145,.40,28.18,13.55,0x80746b);
 garden({...front(siteX,siteZ,siteEast,siteNorth),quad,texture});
 const stone=0x524b4a,lightStone=0x9a8c7c,cream=0xd5b590;
 for(const x of [-7.7,7.7]){
   box(x,.17,.46,.8,17.2,8.2,stone);
   for(let j=0;j<7;j++){
     const d=-8+j*2.48;
     box(x,.44,1.92,.62,.64,d,lightStone);
     box(x,1.92,2.03,.74,.75,d+.05,0xb4a68c);
   }
   for(const h of [.94,1.55])box(x,h,h+.17,.24,15.3,7.35,cream);
 }

 const verm=[0xd04728,0xff623a,0xea4422,0xac2615,0x721811,0x762012];
 const gold=[0xc5964a,0xffe58d,0xb57732,0x884e25],steel=[0x272124,0x1e1517,0x3a2d2b];
 box(0,-.23,.08,16.3,25.7,12.6,0x4b4444);
 for(let j=0;j<7;j++)box(0,.05,.145+j*.006,5,1.12,12.42-j*1.18,j%2?0x726562:0x665c5b);
 box(0,.08,.91,11.6,11.34,4.12,0x58493c);
 for(let j=0;j<6;j++)box(0,.12,.22+j*.135,7.52,.42,6.1-.35*j,0xb19679);
 box(0,.91,5.91,10,10.2,2.82,0xffffff,'nbShrine','nbShrine');
 for(const x of [-5,-3.35,-1.68,1.68,3.35,5]){
  box(x,.87,5.44,.31,.54,3.56,0xb38251);
  box(x,.88,1.15,.44,.56,3.61,0x655344);
  box(x,5.04,5.44,.58,.72,3.73,0xc6925d);
  box(x,5.44,5.71,.75,.83,3.78,0xe0b680);
 }
 for(const h of [1.32,3.65,4.82,5.35])box(0,h,h+.17,10.08,.44,3.41,0xc39867);
 for(const [x,n] of [[-4.14,7],[-2.51,7],[0,12],[2.51,7],[4.14,7]]){
   const width=x===0?2.96:1.38;
   for(let j=0;j<n;j++){
     box(x+(j/(n-1)-.5)*width,1.4,3.67,.042,.10,3.075,j%3===0?0x7d573a:0xc2935e);
   }
 }
 for(let j=0;j<23;j++){
   const x=(j-11)*.44;
   box(x,5.48,5.77,.15,1.77,4.88,0x8e6239);
 }
 box(0,.92,1.72,2.9,1.02,4.57,0xb3763f);
 for(let j=-6;j<=6;j++)box(j*.21,1.11,1.7,.09,.09,4.63,0x60361c);
 for(const x of [-3.2,3.2])lamp(x,4.95,3.92,0xff972e,2.5);
 function roof(rad,frontZ,backZ,y,riseHeight,ridge){
   // Curved front and rear roof planes, with a separate hipped end.
   const line=(j,t,edge)=>{const u=j/24;
     return p(u*rad*(1-.29*t),y+riseHeight*(.67*t+.33*t*t)+.52*u**4*(1-t)-.18*sin(PI*t),edge+(ridge-edge)*t)};
   const down=(point,h)=>[point[0],point[1]-h,point[2]];
   for(const edge of [frontZ,backZ]){
    for(let j=-24;j<24;j++){
     for(let k=0;k<5;k++){
      const lo=k/5,hi=(k+1)/5;
      const a=line(j,lo,edge),b=line(j+1,lo,edge),c=line(j+1,hi,edge),d=line(j,hi,edge);
      quad(a,b,c,d,j%2?0xadbeb3:0x8e9f9b,'nbSlate',[[j/48+.5,1-lo],[(j+1)/48+.5,1-lo],[(j+1)/48+.5,1-hi],[j/48+.5,1-hi]]);
     }
     const a=line(j,0,edge),b=line(j+1,0,edge);
     quad(a,b,down(b,.22),down(a,.22),0x9c7750);
     quad(down(a,.22),down(b,.22),down(b,.33),down(a,.33),0x52422f);
    }
   }
   for(const side of [-1,1]){
     const x=side*24;
     for(let k=0;k<5;k++){
      const lo=k/5,hi=(k+1)/5;
      quad(line(x,lo,frontZ),line(x,lo,backZ),line(x,hi,backZ),line(x,hi,frontZ),0x466057);
     }
   }
   box(0,y+riseHeight,y+riseHeight+.21,rad*1.51,.50,ridge+.25,0x3b524e);
 }
 roof(6.64,5.08,-8.22,5.65,3.25,-2);
 // The projecting worship canopy and triangular chidorihafu at its front.
 for(const sign of [-1,1]){
   const lip=j=>p(sign*j*.62,7.12-1.47*j/6+.36*(j/6)**4,5.94);
   for(let j=0;j<6;j++){
    const a=lip(j),b=lip(j+1),down=v=>[v[0],v[1]-.20,v[2]],back=v=>[v[0],v[1]+.45,v[2]-2.22];
    quad(a,b,back(b),back(a),0x7a9386,'nbSlate');quad(a,b,down(b),down(a),0xdcbc90);
    quad(down(a),down(b),p(sign*(j+1)*.62,5.43,5.89),p(sign*j*.62,5.43,5.89),j%2?0x765238:0x896244);
   }
 }
 for(const x of [-2.0,2.0]){
   col(x,5.22,.81,5.79,.153,.16,[0xa3704a,0xe1b587,0xaa7448],10);
   box(x,.73,1.03,.53,.57,5.51,0x6d6054);
   box(x,5.56,5.75,.48,.49,5.46,0xc49767);
   lamp(x,4.83,5.24,0xffc58a,1.45);
 }
 for(const s of [-1,1]){
  const a=s*2.64;
  box(a,.16,.68,1.1,1.15,8.42,0x878184);
  box(a,.68,1.02,.9,.94,8.33,0x58515a);
  col(a,7.87,1,1.59,.31,.16,[0xb9ac94,0xe0d1b1,0x897968],6);
  box(a,1.53,1.91,.42,.45,8.24,0xe6d6c1);
  for(let k of [-1,1])col(a+.14*k,8,1.9,2.1,.098,0,[0xd4b7a1],4);
  box(a,1.48,1.56,.44,.48,8.27,0x941a12);
  const x=4.22*s;
  box(x,.12,.53,.94,.98,9.77,0x63595a);
  box(x,.53,1.99,.38,.38,9.46,0x8e826e);
  box(x,1.99,2.67,.68,.68,9.62,0xffd68b);
  box(x,2.65,2.8,1.13,1.19,9.87,0x2c2c2f);
  lamp(x,2.34,9.84,0xffb456,1.72);
  col(a,11.54,.1,6.09,.4,.3,verm,10);
  col(a,11.54,.08,1.08,.513,.435,steel,10);
  col(a,11.54,1.09,1.18,.439,.43,gold,10);
  col(a,11.54,5.51,5.7,.49,.55,steel,10)
 }
 box(0,4.34,4.75,7.56,.34,11.72,0xcb2a14);
 box(0,5.65,6.02,8.26,.55,11.84,0xff4f20);
 for(let j=-6;j<6;j++){
  const curve=(j,t)=>p(j*.746,6.04+.44*(j/6)**4+t,11.9);
  quad(curve(j,-.16),curve(j+1,-.16),curve(j+1,.1),curve(j,.1),0xc63617,null);
  quad(curve(j,.1),curve(j+1,.1),curve(j+1,.39),curve(j,.39),0x212125,null)
 }
 wall(-.454,.454,4.25,6.04,11.97,0xffffff,'nbPlaque');
}
