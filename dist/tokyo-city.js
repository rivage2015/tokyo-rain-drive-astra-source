import {stores,storefrontIndex,paintStore} from './storefront.js';
import {wallGain,streetGlass,linkOfficeLights,officeReflection} from './building-light.js';
import {crossesMoat} from './moat-bank.js';
import {kasumigaseki,officeWing} from './kasumi-office.js';
import {levelAt,lowEdge,grassHeight} from './moat-level.js'
import {shiba,towerMesh} from './shiba-steel.js'
import {grove} from './gaien-grove.js';
import {avenueTrees} from './route-blocks.js';
import {glazing,treeArt,ginzaKatsura,streetTreeKind,gaien,banks,masonry} from './garden-night.js';
import {darumaClear} from './daruma.js'
import {ginzaLighting} from './ginza-street.js';
import {keepClear,protectView,inBuilding,glDistrict} from './district.js?v=club2';
// Road-aligned procedural streetscape. This is illustrative architecture,
// built from road setbacks and neighbourhood types, not surveyed footprints.
import * as T from './three.js';
import {ground} from './altitude.js';
const {abs,ceil,floor,hypot,max,min,imul,cos,sin,PI}=Math;
const hash=k=>{k=imul(k^(k>>>16),0x7feb352d);k=imul(k^(k>>>15),0x846ca68b);return (k^(k>>>16))>>>0};
const seed=n=>()=>((n=(imul(n,1664525)+1013904223)>>>0)/4294967296);
const choose=(r,a)=>a[floor(r()*a.length)];
const palette=[0x8be7fc,0xff9073,0xface87,0x79b8ff,0xf788b4,0xc6ffe7];
const pos=(p,x,z)=>[p.x+p.u*x+p.v*z,p.z+p.v*x-p.u*z];
const up=([x,z],y)=>[x,y,z];
const clamp=t=>max(0,min(1,t));
const tile=112,half=tile/2;

// One shared atlas. All architecture, signs, trees and lamps in each tile
// are batched into a single indexed mesh with prelit vertex tints.
function atlas(){
 const canvas=document.createElement('canvas'),W=2048,H=1408;
 canvas.width=W;canvas.height=H;
 const c=canvas.getContext('2d'),r=seed(1327392);
 const rect=(x,y,w,h,t)=>{c.fillStyle=t;c.fillRect(x,y,w,h)};
 const ink=a=>choose(r,a);
 const uv=(x,y,w,h,p=2)=>[(x+p)/W,1-(y+h-p)/H,(x+w-p)/W,1-(y+p)/H];
 const fronts=[],signs=[],shops=[],trees=[],bars=[];
 rect(0,0,W,1024,'#0f162a');
 const colors=['#f5deaf','#adceff','#ffcea9','#edfdff','#ffcb85','#89d8ff'];
 const cols=[9,6,9,12,8,9,6,8];
 for(let i=0;i<8;i++){
   const x=i*256;
   c.save();c.translate(x,0);
   const warm=i===1||i===6;
   const base=['#1a273a','#63505a','#172339','#343549','#131f38','#253446','#504958','#1e2134'][i];
   const g=c.createLinearGradient(0,0,0,384);
   g.addColorStop(0,'#405572');g.addColorStop(.3,base);g.addColorStop(.84,'#141d32');g.addColorStop(1,'#403952');
   rect(0,0,256,384,g);
   const n=cols[i],w=256/n;
   for(let j=0;j<12;j++){
     const Y=j*32,band=(i===2||i===5||i===7)&&r()<.25;
     const fluorescent=ink(colors),dark=r()<.15;
     if(warm){
       rect(0,Y+31,256,1,'#070719ae');
       rect(0,Y,256,1,'#9cb0d453');
     }else{
       // Prelight the slab edge and its underside across the glass bays.
       // The shadow continues at the top of the next 32px storey.
       rect(0,Y+29,256,2,'#a7c3df87');
       rect(0,Y+31,256,1,'#060d1df2');
       rect(0,Y,256,2,'#060d1dcb');
     }
     // Draw the original random sequence first, including blinds and desks.
     const row=[];
     for(let k=0;k<n;k++){
       const lit=band||(!dark&&r()<(warm?.47:.29)),tint=band?fluorescent:warm?ink(['#ffb77e','#ffcc93','#f6dfbb']):ink(colors);
       const lamp=lit&&r()<.78,desk=lit&&r()<.56?r()*.4:-1;
       row.push({lit,tint,lamp,desk,blind:lit&&r()<.27,glint:!lit&&r()<.7});
     }
     if(!warm&&!band&&!dark){
       linkOfficeLights(row,(i+j)%2);
       // Share colour temperature within a room, retaining the row's RGB sum.
       for(let k=0;k<n;){
         if(!row[k].lit){k++;continue}
         let end=k+1;
         while(end<n&&end<k+3&&row[end].lit)end++;
         if(end>k+1){
           let tone='#';
           for(const at of [1,3,5]){
             let sum=0;
             for(let u=k;u<end;u++)sum+=parseInt(row[u].tint.slice(at,at+2),16);
             tone+=Math.round(sum/(end-k)).toString(16).padStart(2,'0');
           }
           for(let u=k;u<end;u++)row[u].tint=tone;
         }
         k=end;
       }
     }
     for(let k=0;k<n;k++){
       const a=k*w,dx=warm?6:1.2,dh=warm?7:i===3?4:2.5;
       const b=a+dx,h=32-2*dh,v=w-2*dx;
       const {lit,tint,lamp,desk,blind,glint}=row[k];
       rect(b,Y+dh,v,h,lit?tint:'#081127a3');
       if(lit){
         rect(b,Y+dh+2,v,h-2,'#10091b69');
         rect(b,Y+dh+h*.55,v,.45*h,'#130f2562');
         if(lamp)rect(b+v*.2,Y+dh+2,v*.6,2,'#fffbea');
         if(desk>=0){
           const z=desk*v;
           rect(b+z,Y+dh+h-7,v*.3,6,'#1c2441');
           rect(b+v*.1,Y+dh+h-3,v*.8,3,'#20223a');
         }
         if(blind)for(let l=1;l<h;l+=3)rect(b,Y+dh+l,v,1,'#1a1b357d');
       }else if(glint)rect(b+1,Y+dh+1,v*.36,h-2,'#6c92be21');
       glazing(c,b,Y+dh,v,h,lit,1024*i+32*j+k);
       if(warm||i===3)rect(b+v/2,Y+dh,1,h,base);
       if(i===6){
         rect(a,Y+21,w,9,'#212a45bb');rect(a,Y+21,w,1,'#cabda4');rect(a,Y+28,w,3,'#353645');
       }
       if(i===5||i===7)rect(a,Y,1.6,32,'#7c9ab96b');
     }
   }
   if(!warm)officeReflection(c,256,384,i,{cols:n,rows:12,inset:3.2,top:i===3?5:3,bottom:i===3?7:6,split:i===3});
   streetGlass(c,0,0,256,384,i);
   // Group dimmed offices without changing the shared random sequence.
   if(!warm){
     const bay=(i*5+2)%6;
     rect(0,32*((i*7+3)%11),256,32,'#060e1e57');
     rect(bay*32,32*((i+2)%8),72,96,'#0912243b');
   }
   const g2=c.createLinearGradient(0,0,256,0);
   ['#23538921','#070e293c','#83ddff12','#19245234','#ef7b9f21'].forEach((t,k)=>g2.addColorStop(k/4,t));
   rect(0,0,256,384,g2);c.restore();fronts.push(uv(x,0,256,384));
 }
 const font='"Hiragino Kaku Gothic ProN", "Noto Sans CJK JP", sans-serif';
 function lettering(text,x,y,size,w,color,light){
   c.font='bold '+size+'px '+font;
   c.textAlign='center';c.textBaseline='middle';c.fillStyle=color;
   c.shadowBlur=7;c.shadowColor=light;c.fillText(text,x,y,w);c.shadowBlur=0;
 }
 // Keep all 16 shop fronts in the original 2048 x 384 atlas band.
 for(let i=0;i<stores.length;i++){
   const x=(i%8)*256,y=384+floor(i/8)*192;
   c.save();c.translate(x,y);c.scale(.5,1);
   paintStore(c,i);
   c.restore();shops.push(uv(x,y,256,192));
 }
 const words=['花雲電器','SILK RAIN FM','雨夜坂銀行','宵色写真室','花筏紀行','月舟便','夜更け市場','銀灯保険'];
 for(let i=0;i<8;i++){
   const x=i*211,y=768,sign=stores[i].light,bg=['#203058','#922239','#275064','#403047'][i%4];
   rect(x+3,y+3,205,58,bg);
   for(const v of [4,58])rect(x+3,y+v,205,2,sign);
   lettering(words[i],x+105,y+32,31,192,'#fff8ec',sign);signs.push(uv(x,y,211,64));
 }
 for(let i=0;i<stores.length;i++){
   const u=1280+i*32,{label,board,light}=stores[i];
   rect(u+1,835,30,186,board);
   rect(u+2,837,28,3,light);
   for(let k=0;k<label.length;k++){
     lettering(label[k],u+16,844+166*(k+.5)/label.length,30,26,'#fff2dc',light);
   }
   bars.push(uv(u,832,32,192));
 }
 // Cutout canopies. A crossed pair of cards preserves volume while turning.
 c.clearRect(0,832,1278,192);
 for(let i=0;i<4;i++){
   treeArt(c,i*192,832,192,192,i,true);
   trees.push(uv(i*192,832,192,192));
 }
 for(let i=0;i<6;i++){
   const x=i<4?384*i:1536+(i-4)*256,w=i<4?384:256;
   treeArt(c,x,1024,w,384,i<4?i+4:(i-4)*2);
   trees.push(uv(x,1024,w,384));
 }
 // Existing gap between the tree canopies and the stonework in the atlas.
 for(let k=0;k<2;k++){
   const x=772+k*188;
   officeWing(c,x,836,184,184,k);
   fronts.push(uv(x,836,184,184));cols.push(8);
 }
 masonry(c,1154,836,120,48);
 // Warm, recessed foyer below the office floors. Keep the general shop
 // signs out of the ministries, using the spare patch below the stonework.
 const lobby=uv(1154,892,120,112);
 c.save();c.translate(1154,892);
 rect(0,0,120,112,'#273245');
 const lobbyLight=c.createLinearGradient(0,22,0,104);
 lobbyLight.addColorStop(0,'#fff2c8');lobbyLight.addColorStop(.44,'#82756c');lobbyLight.addColorStop(1,'#17243b');
 rect(0,22,120,82,lobbyLight);
 for(let i=0;i<8;i++){
   const a=15*i;
   rect(a,20,2,85,'#131d2c');
   rect(a+3,26,10,3,'#fffce2');
   rect(a+2,43,13,59,i===3||i===4?'#18243e70':'#18243ebb');
   rect(a+3,46,1,52,'#adc8e64a');
 }
 rect(0,13,120,5,'#101b2b');rect(31,18,58,2,'#ffdb98');
 rect(0,103,120,3,'#897d76');c.restore();
 // Marunouchi brickwork, cream stone courses and glowing arched windows.
 c.save();c.translate(1792,768);
 c.beginPath();c.rect(0,0,256,256);c.clip();
 rect(0,0,256,256,'#572d33');
 for(let y=0;y<172;y+=4)for(let x=y%8?0:-6;x<256;x+=12)
   rect(x,y,11,3,ink(['#ba3627','#9d261d','#cb4628','#ad3024','#81211d']));
 // Grazing light from the foot of each pier. Bake the falloff into
 // the shared atlas so the masonry still reads through the rain at a distance.
 function wash(x,y,w,h,tint){
   c.save();c.translate(x,y);c.scale(w,h);
   const g=c.createRadialGradient(0,0,0,0,0,1);
   for(const [d,a] of [[0,'ff'],[.18,'c9'],[.6,'48'],[1,'00']])g.addColorStop(d,tint+a);
   rect(-1,-1,2,2,g);c.restore();
 }
 for(let j=0;j<=6;j++){
   const u=j*256/6;
   wash(u,5,24,45,'#ff7442');
   wash(u,108,16,56,'#f85b2c');
   wash(u,161,17,57,'#ff9d58');
   rect(u-3.5,6,7,151,j%2?'#dc9358':'#ffda96');
   rect(u-2,6,2.2,151,'#fff3cb');
   rect(u+3,6,1.5,151,'#6b312d');
 }
 for(const y of [2,7,53,56,101,105,160,166]){
   rect(0,y,256,3,y%2?'#ddba8a':'#f2d899');
   rect(0,y+3,256,2,'#682e28');
 }
 for(let j=0;j<3;j++)for(let i=0;i<6;i++){
   const x=21+i*43,y=13+j*48;
   const arch=(w,h,top,tint)=>{
     c.fillStyle=tint;c.beginPath();c.moveTo(x-w,y+h);c.lineTo(x-w,y+10);
     c.arc(x,y+10,w,PI,2*PI);c.lineTo(x+w,y+h);c.fill();
   };
   const H=j===2?48:36;
   arch(12.7,H+2,0,'#ffedd0');arch(11,H,0,'#402128');
   const pane=ink(['#ffb963','#ffa446','#ffe898','#fff6cf']);
   const light=c.createLinearGradient(0,y,0,y+H);
   light.addColorStop(0,'#ffefb7');light.addColorStop(.32,pane);
   light.addColorStop(.53,!j&&i%3===1?'#684447':j===2?'#fff7cb':'#eb8643');
   light.addColorStop(1,j===2?'#ffda86':'#a34c2b');
   arch(8.5,H-2,0,light);
   rect(x-1,y+3,2,H-5,'#512c32');rect(x-9,y+12,18,2,'#603137');
   rect(x-10,y+22,20,1,'#6d4942');rect(x-14,y+H,28,3,'#ffe3b1');
   if(!j)rect(x-3,y-4,6,7,'#ffcc8f');
 }
 const fade=c.createLinearGradient(0,0,0,172);
 fade.addColorStop(0,'#fff0b545');fade.addColorStop(.26,'#752e2708');fade.addColorStop(.55,'#69212334');fade.addColorStop(.62,'#ff963a17');fade.addColorStop(1,'#ff82244a');
 rect(0,0,256,172,fade);
 for(let i=0;i<=6;i++){
   const x=i*256/6;
   wash(x,157,10,40,'#fff9c8');
   wash(x,51,8,32,'#ffe28b');
   rect(x-4,156,8,3,'#fffdf1');
 }
 rect(0,172,256,84,'#30212b');
 lettering('東  京  駅',128,191,29,187,'#fff2cf','#ff9023');
 lettering('T I D E G L A S S',128,221,20,239,'#ffe9b1','#e48140');
 lettering('H  O  T  E  L',128,243,16,193,'#ffecd3','#e48140');
 c.restore();
 rect(1744,776,44,47,'#fff');
 // Drink dispensers for shop entrances.
 rect(1691,769,46,62,'#234665');
 rect(1695,773,38,28,'#d3fbff');
 for(let j=0;j<3;j++)for(let k=0;k<7;k++){
   const x=1697+5*k,y=774+9*j;
   rect(x,y,3,6,ink(['#b52d3b','#e9793e','#63522f','#428a77','#447699']));
   rect(x,y+2,3,1,'#fff');rect(x,y+7,3,1,'#5387e2');
 }
 rect(1720,805,12,9,'#102439');rect(1722,806,7,2,'#63d78f');
 rect(1696,817,35,7,'#0f1823');rect(1696,817,35,1,'#8bb1b8');
 rect(1696,806,19,3,'#ceebff');
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=2;
 return {stone:uv(1154,836,120,48),lobby,map,fronts,signs,shops,trees,bars,cols,white:uv(1756,790,20,20),drinks:uv(1690,768,48,64),brick:uv(1792,768,256,172),tokyo:uv(1792,940,256,36),hotel:uv(1792,976,256,48)};
}

// Stable placement on each segment. The road renderer shares these anchors
// for its illumination pass. Junction clearances are checked in the tile.
export function collectLamps(e,add){
 if(e.tunnel||e.rank===0)return;
 const a=e.X-e.x,b=e.Z-e.z,L=hypot(a,b),plan=ginzaLighting(e.id);
 if(plan){
   if(plan.side){
     const r=plan.side*(e.width*.5+.66)/L;
     add(e.x+a*.5-b*r,e.z+b*.5+a*r,.5);
   }
   // The district mesh already contains these poles. Register just their
   // wet-road reflections at the same curb positions.
   const curb=(e.width*.5+.075+.52)/L;
   for(const [m] of plan.poles){
     const t=m/L;
     add(e.x+a*t+b*curb,e.z+b*t-a*curb,t,true);
   }
   return;
 }
 const h=hash(e.id+771);
 const pitch=e.rank>=3?24:e.rank===2?33:45;
 const n=floor(L/pitch+(h&65535)/65536);
 if(!n||L<5)return;
 const side=e.width*.5+.66;
 for(let k=0;k<n;k++){
   const t=(k+.5)/n,s=((k+(h>>>16))%2?side:-side)/L;
   add(e.x+a*t-b*s,e.z+b*t+a*s,t);
 }
}

// The ceremonial approach follows Gyoko-dori. The wide pedestrian median
// and station plaza are deliberately kept clear of random commercial lots.
const axis={x:6109,z:-2415,u:-sin(.26),v:cos(.26)};
function plaza(x,z){
 const a=x-axis.x,b=z-axis.z;
 const d=b*axis.u-a*axis.v,t=abs(a*axis.u+b*axis.v);
 return d>-85&&((d<145&&t<150)||(d<650&&t<41));
}
function palace(x,z){
 if(x<3660||x>5680||z>-1690||z<-3510)return false;
 const u=(x-4745)/915,v=(z+2650)/790;
 return u*u+v*v<1||x>4950&&x<5570&&z<-1910&&z>-3060;
}
function grounds(x,z){
 return plaza(x,z)||palace(x,z)||(x-4247)**2+(z-113)**2<80**2;
}
const centres=[
 [6109,-2415,1070,1],[6200,-1550,1050,1],[6320,-3100,885,.96],
 [5350,-800,940,.88],[5490,-220,790,.93],[4630,-845,810,.86],
 [4000,-1020,655,.82],[4640,200,690,.61],[4200,-1800,590,.68],
 [5340,-1570,590,.87],[5510,-3220,660,.88],[6700,-1850,480,.94]
];
function centre(x,z){
 let best=0;
 for(let i=0;i<centres.length;i++){
   const a=centres[i],u=abs(x-a[0]);if(u>a[2])continue;
   const v=abs(z-a[1]);if(v>a[2])continue;
   best=max(best,a[3]*min(1,1.36-hypot(u,v)*1.36/a[2]));
 }
 return best;
}
const own=(c,x,z,m=0)=>x>=c.x-half-m&&z>=c.z-half-m&&x<c.x+half+m&&z<c.z+half+m;
function contains(p,x,z,r=0){
 const a=x-p.x,b=z-p.z;
 return abs(a*p.u+b*p.v)<p.w+r&&abs(a*p.v-b*p.u)<p.l+r;
}
function overlap(a,b){
 const x=a.x-b.x,z=a.z-b.z;
 if(abs(x)>a.r+b.r||abs(z)>a.r+b.r)return false;
 const dot=abs(a.u*b.u+a.v*b.v),cross=abs(a.u*b.v-a.v*b.u);
 return abs(x*a.u+z*a.v)<a.w+b.w*dot+b.l*cross+.22&&
        abs(x*a.v-z*a.u)<a.l+b.l*dot+b.w*cross+.22&&
        abs(x*b.u+z*b.v)<b.w+a.w*dot+a.l*cross+.22&&
        abs(x*b.v-z*b.u)<b.l+a.l*dot+a.w*cross+.22;
}
function clearance(segments){
 const list=[];
 for(const e of segments){
   const ax=e.X-e.x,az=e.Z-e.z,rr=1/(ax*ax+az*az||1);
   const w=e.width*.5;
   list.push({x:e.x,z:e.z,ax,az,rr,w,
    x0:min(e.x,e.X)-w,x1:max(e.x,e.X)+w,z0:min(e.z,e.Z)-w,z1:max(e.z,e.Z)+w});
 }
 // An expanded oriented plot rectangle around the building conservatively
 // covers the full road capsule, including both end caps at intersections.
 return (x,z,r,p=null)=>{
   for(let k=0;k<list.length;k++){
     const e=list[k];
     if(x+r<e.x0||x-r>e.x1||z+r<e.z0||z-r>e.z1)continue;
     const a=x-e.x,b=z-e.z;
     if(!p){
       const u=clamp((a*e.ax+b*e.az)*e.rr),dx=a-e.ax*u,dz=b-e.az*u;
       if(dx*dx+dz*dz<(r+e.w)**2)return false;
     }else{
       const w=p.w+e.w+1.12,l=p.l+e.w+1.12;
       const A=a*p.u+b*p.v,B=a*p.v-b*p.u;
       const du=p.u*e.ax+p.v*e.az,dv=p.v*e.ax-p.u*e.az;
       if((A>w&&A-du>w)||(A<-w&&A-du<-w)||(B>l&&B-dv>l)||(B<-l&&B-dv<-l))continue;
       if(abs(A*dv-B*du)<=w*abs(dv)+l*abs(du))return false;
     }
   }
   return true;
 };
}
function ring(p,w,l){
 return [pos(p,-w,-l),pos(p,w,-l),pos(p,w,l),pos(p,-w,l)];
}

function batch(A){
 const glow=[];
 const positions=[],uv=[],rgb=[],indices=[],color=new T.Color();
 function quad(a,b,c,d,tone=0xffffff,t=A.white,gain=1){
   const n=positions.length/3;
   positions.push(a[0],a[1],a[2],b[0],b[1],b[2],c[0],c[1],c[2],d[0],d[1],d[2]);
   const [u,v,U,V]=t;uv.push(u,v,U,v,U,V,u,V);
   color.setHex(tone);
   for(let j=0;j<4;j++)rgb.push(color.r*gain,color.g*gain,color.b*gain);
   indices.push(n,n+1,n+2,n,n+2,n+3);
 }
 function panel(a,b,y,Y,c,t,g){quad(up(a,y),up(b,y),up(b,Y),up(a,Y),c,t,g)}
 function box(p,w,l,y,Y,c,top=c){
   const q=ring(p,w,l);
   for(let k=0;k<4;k++)panel(q[k],q[(k+1)%4],y,Y,k%2?top:c);
   quad(up(q[0],Y),up(q[1],Y),up(q[2],Y),up(q[3],Y),top);
 }
 function lamp(e,x,z,y){
   const a=e.X-e.x,b=e.Z-e.z,L=hypot(a,b);
   const side=(x-e.x)*b-(z-e.z)*a>0?-1:1;
   const p={x,z,u:a/L*side,v:b/L*side};
   const height=e.rank>=3?7.5:5.6,Y=y+height;
   const col=plaza(x,z)?0xffd497:e.rank>=3?0xcaf1ff:e.rank===2?0xffd99e:0xffbc7a;
   panel(pos(p,-.068,0),pos(p,.068,0),y-.68,Y,0x697488);
   panel(pos(p,0,-.068),pos(p,0,.068),y-.68,Y,0x3e526a);
   panel(pos(p,-.021,.002),pos(p,.021,.002),y-.52,Y,0x889dbc);
   const tip=e.rank>=3?1.5:.93;
   panel(pos(p,0,.05),pos(p,0,tip),Y-.03,Y+.07,0x7b8495);
   panel(pos(p,0,tip-.5),pos(p,0,tip+.23),Y-.15,Y-.03,col,A.white,2.6);
   panel(pos(p,-.24,tip-.2),pos(p,.24,tip-.2),Y-.15,Y-.03,col,A.white,2.7);
   quad(up(pos(p,-.18,tip-.5),Y-.15),up(pos(p,.18,tip-.5),Y-.15),
        up(pos(p,.18,tip+.23),Y-.15),up(pos(p,-.18,tip+.23),Y-.15),col,A.white,2.5);
   const q=pos(p,0,tip-.22);
   return {x:q[0],z:q[1],y:Y-.15,color:col};
 }
 function tree(x,z,y,h,r,pine,avenue=false,street,katsura=false){
   if(darumaClear(x,z)){r();r();r();return} // preserve the tree seed sequence
   if(avenue){
     const pave={x,z,u:cos(.26),v:-sin(.26)};
     box(pave,.53,.53,y-.34,y+.12,0x303443,0x89909c);
     box(pave,.465,.465,y+.12,y+.145,0x171b22,0x171b22);
     const warm=x>5510&&x<6100&&z< -1630&&z> -2980;
     if(warm){
       for(let i=0;i<11;i++){
         const k=i*2.4,a=(i<6?.098:(i-4)*.147);
         const u=x+cos(k)*a,v=z+sin(k)*a,t=y+.57+i*h*.058;
         panel([u-.036,v],[u+.036,v],t,t+.072,0xffd793,A.white,3.1);
         panel([u,v-.036],[u,v+.036],t,t+.072,0xffd793,A.white,3.1);
       }
       glow.push({x,z,y:y+h*.42,color:0xffbf6c,gain:.38});
     }
   }
   pine=pine||gaien(x,z);
   const a=r()*PI,w=h*(pine?.68:.44),p={x,z,u:cos(a),v:sin(a)};
   // Always consume the original draw so the next tree keeps its location.
   const variant=r(),form=pine?4+floor(variant*4):palace(x,z)?8+floor(variant*2):
     streetTreeKind(street)??[0,0,1,2,2,3][floor(variant*6)];
   // Reuse the upright, open crown. Offset the second silhouette so
   // its top leaves do not fill every gap in the first.
   const map=A.trees[katsura?0:form];
   const col=choose(r,[0x96a5c5,0xdaf9ff,0xffebce,0xdefcff]);
   if(pine){
     // A narrow three-dimensional trunk anchors the crossed needle sprays.
     const trunk=ring(p,.097,.094);
     for(let j=0;j<4;j++)panel(trunk[j],trunk[(j+1)%4],y-.46,y+h*.235,j%2?0x242031:0x554134);
   }
   panel(pos(p,-w,0),pos(p,w,0),y-.33,y+h,col,map);
   panel(pos(p,0,-w),pos(p,0,w),y-.33,y+(katsura?h*.93:h),pine?0xb1ccdc:katsura?0xb7cbd7:col,pine||katsura?[map[2],map[1],map[0],map[3]]:map);
 }
 function station(p,free){
   const y=p.y,pnt=(x,z,h)=>up(pos(p,x,z),y+h);
   const block=(x,z,w,l,h,H,c,t)=>{
     const [X,Z]=pos(p,x,z);
     box({x:X,z:Z,u:p.u,v:p.v},w,l,y+h,y+H,c,t);
   };
   function shine(u,d,h,gain=1.5,color=0xffbf69){
     const [x,z]=pos(p,u,d);
     glow.push({x,z,y:y+h,color,gain});
   }
   function section(x,w,d,h){
     // Subtle depth changes along the hotel façade cast strong silhouettes.
     // Leave clearance for the oblique reflection camera depth buffer.
     block(x,1,w,d-1.14,-2,h,0x944533,0x64373b);
     const count=max(1,Math.round(2*w/20));
     const width=w*2/count;
     for(let j=0;j<count;j++){
       const left=x-w+j*width;
       panel(pos(p,left,.94-d),pos(p,left+width,.94-d),y+.16,y+h-.3,0xfffaf6,A.brick,1.13);
       for(let k=0;k<6;k+=2){
         const X=left+width*k/6;
         // Recessed lamp, pale stone pier, projecting cap and bronze reveal.
         block(X,.68-d,.19,.16,.18,h-.42,0xffe4a5,0xaf5731);
         block(X,.58-d,.34,.24,h-.85,h-.5,0xffefbc,0xd27f4f);
         panel(pos(p,X-.34,.21-d),pos(p,X+.34,.21-d),y+.38,y+.77,0xffefbd,A.white,2.4);
         shine(X,.15-d,.77,2.45);
         if(k===0)shine(X,.24-d,h-.84,.95);
       }
       const edge=pos(p,left,.85-d);
       panel(edge,pos(p,left+.25,.85-d),y+.31,y+h-.2,0xffde9c);
     }
     for(const H of [h/3,h*.66,h-.71,h-.22])
       panel(pos(p,x-w,.8-d),pos(p,x+w,.8-d),y+H,y+H+.16,0xfdd8a0);
     const a=x-w,b=x+w;
     quad(pnt(a,.65-d,h),pnt(b,.65-d,h),pnt(b,.5,h+4.5),pnt(a,.5,h+4.5),0x314a60);
     quad(pnt(a,.5,h+4.5),pnt(b,.5,h+4.5),pnt(b,d+1.35,h),pnt(a,d+1.35,h),0x273447);
     panel(pos(p,a,.53-d),pos(p,b,.53-d),y+h-.33,y+h+.12,0xffe3a1,A.white,1.62);
     panel(pos(p,a,.49-d),pos(p,b,.49-d),y+h-.68,y+h-.37,0x793828);
     panel(pos(p,a,.43-d),pos(p,b,.43-d),y+h/3-.24,y+h/3+.13,0xffdb87,A.white,1.38);
     for(let X=x-w+4;X<x+w-2;X+=8){
       const z=2.4-d;
       block(X,z+.48,1.02,.51,h+.36,h+1.96,0x874735,0x503637);
       block(X,z+.41,1.28,.64,h+1.96,h+2.09,0x77879e,0x394859);
       panel(pos(p,X-1,z),pos(p,X+1,z),y+h+.4,y+h+2,0x9c875c);
       panel(pos(p,X-.57,z-.08),pos(p,X+.57,z-.08),y+h+.5,y+h+1.83,0xffca6d,A.white,1.36);
       quad(pnt(X-1.34,z-.12,h+1.85),pnt(X+1.34,z-.12,h+1.85),pnt(X,z-.12,h+2.85),pnt(X,z-.12,h+2.85),0x658291);
     }
   }
   // The imperial entrance sits forward of two recessed galleries. Local z
   // decreases towards the plaza. Keep the glazing behind the masonry returns.
   const pale=0xffdfaa,shade=0x693332,roof=0x162030;
   function face(x,z,w,h,H,c,g=1){
     panel(pos(p,x-w,z),pos(p,x+w,z),y+h,y+H,c,A.white,g);
   }
   // Vertex light gradients retain the shadow under each projection.
   function washFace(x,z,w,h,H,base,cap){
     face(x,z,w,h,H,base);
     color.setHex(cap);
     for(let j=rgb.length-6;j<rgb.length;j+=3){
       rgb[j]=color.r;rgb[j+1]=color.g;rgb[j+2]=color.b;
     }
   }
   function lightwell(x,z,w,h,H,lit){
     face(x,z+.36,w+.03,h,H,0x271f2a);
     washFace(x,z+.29,w-.09,h+.12,H-.13,lit?0xffab35:0x181c2b,lit?0xfff6bd:0x596277);
     face(x,z+.24,.049,h,H,0x44292a);
     face(x,z+.21,w,H-.82,H-.72,0x422c2c);
     for(const s of [-1,1]){
       const u=x+s*w;
       quad(pnt(u,z,h),pnt(u,z+.39,h),pnt(u,z+.39,H),pnt(u,z,H),s>0?0x58312d:0xae7855);
       face(u,z-.04,.07,h,H,0xffd99e);
     }
     block(x,z+.07,w+.24,.32,h-.17,h,pale,0xad704b);
     face(x,z-.11,w+.17,H,H+.19,pale);
   }
   function gallery(a,b,z,n){
     const mid=(a+b)/2,w=(b-a)/2,step=2*w/n;
     block(mid,1,w,-z-.5,-1,15.6,0x81211b,shade);
     for(const [h,H] of [[0,1],[4.68,6.6],[10.4,11.85],[14.65,15.8]])
       block(mid,z+.25,w,.25,h,H,0x98231b,shade);
     for(let i=0;i<n;i++){
       const x=a+step*(i+.5);
       for(const s of [-1,1]){
         const t=step/4+.38;
         for(const [l,r,c,C] of [[0,5.44,0xe75016,0x581216],[5.44,6.55,0x541520,0x832017],[6.55,10.88,0xe74113,0x821311],[10.88,15.64,0xb51c11,0x5a1016]])
           washFace(x+s*t,z,step/2-t,l,r,c,C);
       }
       lightwell(x,z,.76,1,4.68,i%3!==1);
       lightwell(x,z,.76,6.6,10.4,i%3!==0);
       lightwell(x,z,.76,11.85,14.65,i%4===2);
       const X=x-step/2;
       block(X,z-.14,.28,.29,5.66,15.65,0xffd197,0xa7603b);
       washFace(X,z-.47,.28,6.42,15.61,0xfffbc9,0xc77540);
       block(X,z-.23,.43,.35,5.57,6.28,0xffefd0,0xc38a62);
       for(let h=.68;h<5;h+=.79)face(X,z-.08,step/2-.81,h,h+.14,pale);
       face(X,z-.55,.24,6.19,6.56,0xfff9b1,2);
       shine(X,z-.64,6.46,1.92);shine(X,z-.54,.6,1.14);
       if(i%3===1){
         block(x,z+1.3,.64,.7,16,17.66,roof);
         face(x,z+.51,.39,16.28,17.32,0xffea99);
         block(x,z+1.3,.8,.88,17.64,17.87,0x504142);
       }
     }
     for(const h of [.22,5.42,5.83,15.35,15.8])block(mid,z-.05,w,.39,h,h+.18,pale,shade);
     quad(pnt(a,z-.35,16),pnt(b,z-.35,16),pnt(b,1,19.64),pnt(a,1,19.64),roof);
     quad(pnt(a,1,19.64),pnt(b,1,19.64),pnt(b,10,16),pnt(a,10,16),0x263249);
   }
   function turret(x,z){
     block(x,z+3.6,2.65,3,-1,16.1,0x822520,shade);
     for(const s of [-1,1]){
       block(x+s*1.74,z+.36,.96,.36,-1,16,0x9f251a,0x541e24);
       for(let h=.6;h<15.6;h+=.93)face(x+s*2.05,z-.08,.6,h,h+.15,pale);
     }
     for(const [h,H] of [[0,1],[4.5,6.4],[10.15,11.4],[14.6,16]])block(x,z+.35,.78,.35,h,H,0x8e2319);
     for(const [h,H] of [[1,4.5],[6.4,10.15],[11.4,14.6]])lightwell(x,z,.78,h,H,h!==6.4);
     for(const h of [5.41,10.65,15.38,15.88])block(x,z+2.7,2.79,3,h,h+.2,pale,0xb18b70);
     block(x,z+3,2.78,3,16,19.44,0xc79a82,0x5f4141);
     washFace(x,z-.08,2.78,16,19.44,0xffdb9a,0x886064);
     block(x,z+3,2.94,3.23,18.98,19.26,0xa36137,shade);
     for(const i of [-1,0,1]){
       face(x+i*1.52,z-.14,.44,16.52,18.86,0x665153);
       face(x+i*1.52,z-.21,.27,16.64,18.72,0xffda83);
     }
     block(x,z+3,3.04,3.34,19.34,19.72,roof);
     for(let i=0;i<4;i++){
       const q=k=>pnt(x+4.4*cos(PI/4+k*PI/2),z+3+4.4*sin(PI/4+k*PI/2),19.7);
       const top=pnt(x,z+3,21.1);
       quad(q(i),q(i+1),top,top,0x232338);
     }
     block(x,z+3,.055,.055,20.9,23.4,roof);
     shine(x,z-.65,1,1.85);
   }
   gallery(-11,11,-10,8);
   for(const s of [-1,1]){
     gallery(26*s-10,26*s+10,-7.8,7);
     turret(13.42*s,-13.5);turret(38.57*s,-10.7);
     section(65.3*s,24.2,9,15.7);
     section(s*102,12.5,12,17);
     section(s*120.5,6,8.6,14.5);
     // Two copper-slate domes, each topped by a lantern and fine finial.
     const X=102*s;
     const stack=[[17,12.8],[19,12.8],[19.4,13.1],[23,12.1],[27.5,10],[30,6.3],[30.8,2.3],[33.6,2],[35.2,.31]];
     for(let k=0;k<16;k++){
       const at=(i,w,h)=>pnt(X+w*cos(i*PI/8),w*sin(i*PI/8),h);
       for(let j=1;j<stack.length;j++){
         const [a,w]=stack[j-1],[b,W]=stack[j];
         const slate=[0x394669,0x526887,0x879ab0,0x465a77][(k+1)%4];
         const tint=j===1?0xd7753c:j===2?0xffedbe:j===7?0xfff2bf:j===6?0xc3905d:slate;
         quad(at(k,w,a),at(k+1,w,a),at(k+1,W,b),at(k,W,b),tint);
         if(j>2&&j<7)quad(at(k,w+.096,a),at(k+.079,w+.096,a),at(k+.079,W+.096,b),at(k,W+.096,b),0xffdb95,A.white,1.49);
         if(j===1){
           quad(at(k+.21,w+.18,a+.24),at(k+.79,w+.18,a+.24),at(k+.79,w+.18,b-.32),at(k+.21,w+.18,b-.32),0xffda81,A.white,1.95);
           shine(X+13.2*cos((k+.5)*PI/8),13.2*sin((k+.5)*PI/8),b-.56,1.44);
         }
       }
     }
     block(X,0,.13,.13,35,38.4,0xffd994);
     block(X,0,2.48,2.48,30.55,31.1,0xffe292);
     shine(X,-2.66,32.45,3.22,0xffdb8a);shine(X,-.4,38.24,1.28);
     for(let k=-1;k<=1;k++)shine(X+k*7,-16.2,4.36,2.6);
     block(X,-13.5,9.25,2.5,4.5,4.8,0xfad38b,0x845743);
     for(const u of [-8,-4,0,4,8])block(X+u,-15.5,.14,.14,-1,4.5,0xe9cea6);
     panel(pos(p,X-6.5,-12.36),pos(p,X+6.5,-12.36),y+5.3,y+7.5,0xffffff,A.tokyo,1.75);
   }
   // Round pediment, stone archivolts and glazed fanlight above the porte-cochère.
   block(0,-9,5.08,5.14,-1,16.45,0x8e291b,0x501e22);
   for(const s of [-1,1]){
     quad(pnt(s*5.1,-14.16,16.4),pnt(s*2.8,-13,20.16),pnt(s*2.8,0,20.16),pnt(s*5.1,0,16.4),roof);
   }
   quad(pnt(-5.1,-14.16,16.4),pnt(5.1,-14.16,16.4),pnt(2.8,-13,20.16),pnt(-2.8,-13,20.16),roof);
   block(0,-7,2.85,6.2,19.97,20.26,0x804639,roof);
   for(const s of [-1,1]){
     const x=s*3.78;
     block(x,-14.41,1.24,.61,0,16.52,0xb2381c,shade);
     washFace(x,-15.08,1.23,6.2,16.42,0xe73b0a,0x7e1810);
     block(x,-15.14,.49,.33,6,15.83,0xffdd8c,0xbc7139);
     washFace(x,-15.5,.49,6.38,14.93,0xfffccc,0xffae45);
     for(const h of [6,14.93,15.77,16.36])block(x,-15.18,.94,.54,h,h+.29,pale,shade);
     block(x,-13.3,.57,.86,18.1,19.79,roof);
     face(x,-14.26,.31,18.44,19.43,0xffe591);
     block(x,-13.3,.049,.05,19.67,22.5,roof);
     shine(x,-15.75,7.54,2.35);shine(x,-15.75,15.6,1.63);
   }
   for(let i=0;i<24;i++){
     const at=(k,r,z)=>pnt(r*cos(k*PI/24),z,16.14+r*sin(k*PI/24));
     for(const [r,R,z,c] of [[0,2.78,-15,0xd45a22],[2.78,3.05,-15.2,pale],[3.05,3.43,-15.4,roof]])
       quad(at(i,r,z),at(i,R,z),at(i+1,R,z),at(i+1,r,z),c);
     quad(at(i,3.43,-15.4),at(i+1,3.43,-15.4),at(i+1,3.43,-13.7),at(i,3.43,-13.7),roof);
     const circle=(k,r)=>pnt(r*cos(k*PI/12),-15.36,16.4+r*sin(k*PI/12));
     for(const [r,R,c] of [[0,.91,0xfff9c2],[.91,1.11,0x8b431b],[1.11,1.48,i%2?pale:0xffb543]])
       quad(circle(i,r),circle(i,R),circle(i+1,R),circle(i+1,r),c);
   }
   for(const i of [-1,0,1]){
     lightwell(i*1.52,-14.62,.69,7.18,12.68,true);
     lightwell(i*1.52,-14.62,.69,.16,4.81,false);
   }
   for(const s of [-1,1]){
     for(let h=7;h<13;h+=.86)face(s*2.7,-15.22,.36,h,h+.2,pale);
     block(3.32*s,-18.9,.74,.66,6.06,6.44,roof);
     block(3.32*s,-18.9,.42,.37,6.42,6.94,0x6d4e3b);
   }
   for(const h of [6.52,12.89,13.42,14.43])block(0,-14.63,2.68,.77,h,h+.28,pale,0x8f5539);
   for(const [h,w,c] of [[4.73,4.18,pale],[5.04,4.46,roof],[5.4,4.65,0x493432],[5.74,4.4,pale]])
     block(0,-16.76,w,2.94,h,h+.34,c,0x392739);
   for(const s of [-1,1])for(const z of [-19.04,-15.92]){
     const x=s*3.21;
     block(x,z,.46,.51,0,4.85,0xb54422,shade);
     for(const h of [0,.46,3.95,4.4])block(x,z,.64,.65,h,h+.32,pale,shade);
     shine(x,z-.69,4.18,1.8);
   }
   shine(0,-15.87,16.4,2.92);shine(0,-19.92,4.6,1.71);
   // Small pools of amber along the far edge of the station forecourt.
   for(let u=-126;u<=126;u+=9){
     if(Math.abs(u)<50)continue;
     const [x,z]=pos(p,u,-74),base=ground(x,z)-y;
     if(!free(x,z,.66))continue;
     block(u,-74,.31,.31,base-.16,base+.84,0x4b4544,0x373136);
     block(u,-74,.36,.36,base+.84,base+1.18,0xffe499);
     shine(u,-74.43,base+1.07,2.15,0xffbd63);
   }
   p.top=y+38;
 }
 function tower(p){
   towerMesh((a,b,c,d,t)=>quad(a,b,c,d,t,A.white,t===0xffd579?1.55:1.08));
   p.top=shiba.y+333;
   for(const h of [150,250,330])glow.push({x:shiba.x,z:shiba.z,y:shiba.y+h,color:h>300?0xff2118:0xff812c,gain:1.65});
 }
 function building(p){

   const r=seed(p.code),trim=choose(r,palette),base=p.y,w=p.w,l=p.l;
   const late=kasumigaseki(p.x,p.z);
   const accent=p.store&&!late?stores[p.shopId].color:trim;
   const scale=p.biz,shop=p.store,house=!late&&!shop&&scale<.27&&r()<.67;
   const floors=house?1+floor(2*r()):max(1,floor(1+(3+scale*8)*r()**1.45));
   const tower=scale>.63&&w>4.41&&l>4.65&&r()<.09;
   const height=house?2.85:3.28;
   const Y=base+(shop?3.85:0)+(tower?15+floor(r()*14):floors)*height;
   p.top=Y+(house?2:1);
   const corners=ring(p,w,l),bank=late?8+(p.code%2):house?choose(r,[1,1,6]):floor(8*r());
   const plinth=min(base,...corners.map(q=>ground(q[0],q[1])))-1.45;
   const arms=ring(p,w+.04,l+.04);
   const step=tower&&r()<.72,roof=step?base+(Y-base)*.69:Y;
   const mass=house||late?0:.9*clamp((Y-base-9)/19);
   for(let k=0;k<4;k++){
     const a=corners[k],b=corners[(k+1)%4];
     const tint=k===0?0xfffcf6:k===1?0xc5e1fc:k===2?0x9cb5dd:0xe8cadb;
     panel(a,b,plinth,base+.12,k%2?0x292a3e:0x37374b);for(let j=rgb.length-12;j<rgb.length-6;j++)rgb[j]*=.67;
     const low=base+(shop?3.88:.12);
     if(shop){
       // Preserve the existing upper-storey random sequence on side walls.
       if(k%2&&!late)r();
       if(late)panel(a,b,base+.12,low,tint,A.lobby);
       else if(k===0){
         // A recessed window with a projecting fascia and two side returns.
         const [u,v,U,V]=A.shops[p.shopId],split=V-(V-v)*.22;
         const left=pos(p,-w,-l+.46),right=pos(p,w,-l+.46);
         const sill=base+.12,lintel=base+3.05;
         panel(a,b,lintel,low,tint,[u,split,U,V],1.13);
         panel(left,right,sill,lintel,tint,[u,v,U,split],1.25);for(let j=rgb.length-12;j<rgb.length-6;j++)rgb[j]*=.72;
         panel(a,left,sill,lintel,0x393342);
         panel(right,b,sill,lintel,0x423842);
         quad(up(a,sill),up(b,sill),up(right,sill),up(left,sill),0x655b57);
         quad(up(left,lintel),up(right,lintel),up(b,lintel),up(a,lintel),0x231e2b);
       }else{
         // Continue the glazing around corners without repeating the shop sign.
         const [u,v,U,V]=A.shops[p.shopId];
         panel(a,b,base+.12,low,tint,[u,v,U,V-(V-v)*.23],k===2?.42:.78);
       }
     }
     // Side and rear walls receive less street light than the frontage.
     const shade=k===0?.015:k===2?.19:.115;
     const exposure=y=>wallGain((y-low)/(Y-low),mass,shade);
     function windows(a,b,y,Y,halfWidth){
       const [x,z,X,Z]=A.fronts[bank],n=A.cols[bank];
       const count=max(1,Math.round((Y-y)/height)),span=late?8:12,rounds=ceil(count/span);
       const width=min(n,max(1,Math.round(halfWidth*.87)));
       const u=(X-x)/n,du=floor(r()*(n-width+1))*u;
       for(let j=0;j<rounds;j++){
         const h=min(span,count-j*span),a0=floor(r()*(span+1-h));
         const y0=y+(Y-y)*j*span/count,y1=y+(Y-y)*min(1,(j+1)*span/count);
         panel(a,b,y0,y1,tint,[x+du,z+(Z-z)*a0/span,x+du+width*u,z+(Z-z)*(a0+h)/span],late?1.33:1);
         if(mass){
           const bottom=exposure(y0),top=exposure(y1);
           for(let k=rgb.length-12;k<rgb.length;k++)rgb[k]*=k<rgb.length-6?bottom:top;
         }
       }
     }
     windows(a,b,low,roof,k%2?l:w);
     if(step){
       const q=ring(p,w*.82,l*.82);
       windows(q[k],q[(k+1)%4],roof,Y,(k%2?l:w)*.82);
     }
     // Shallow returns and the shadow below the coping break up flat rooflines.
     if(!house&&k===0){
       const lip=ring(p,w+.13,l+.13);
       panel(lip[0],lip[1],roof-.29,roof-.19,0x121d2e);
       panel(lip[0],lip[1],roof-.19,roof-.14,0x77879b);
       if(shop&&w>4){
         for(const side of [-1,1]){
           const d=(w-.12)*side;
           panel(pos(p,d-.105,-l-.09),pos(p,d+.105,-l-.09),base,roof-.3,0x526078);
           panel(pos(p,d,-l-.105),pos(p,d+.036,-l-.105),base,roof-.3,0x9aacba);
         }
       }
     }
     if(tower||shop&&p.rank>2)panel(arms[k],arms[(k+1)%4],roof-.16,roof,late?0xcedced:accent);
   }
   const cap=(q,y)=>quad(up(q[0],y),up(q[1],y),up(q[2],y),up(q[3],y),0x2f374b);
   if(house){
     const peak=Y+min(2.3,.39*l);
     const a=up(pos(p,-w-.21,0),peak),b=up(pos(p,w+.21,0),peak),q=ring(p,w+.24,l+.24);
     const col=choose(r,[0x343548,0x523b48,0x293d52,0x443d52]);
     quad(up(q[0],Y),up(q[1],Y),b,a,col);quad(a,b,up(q[2],Y),up(q[3],Y),0x282837);
     quad(up(q[0],Y),a,a,up(q[3],Y),0x554b52);quad(up(q[1],Y),b,b,up(q[2],Y),0x434458);
     panel(pos(p,-w*.59,-l-.03),pos(p,-w*.59+1,-l-.03),base+.03,base+2.22,0x352c35);
     panel(pos(p,-w*.59+.14,-l-.05),pos(p,-w*.59+.29,-l-.05),base+.78,base+1.88,0xffd19b);
   }else{
     cap(corners,roof);
     if(step)cap(ring(p,w*.82,l*.82),Y);
     if(tower||r()<.45)box(p,w*.47,l*.45,Y,Y+1.3+r()*2,0x212638,0x343d52);
     if(tower){
       box(p,.21,.21,Y,Y+9,0x777f94);
       box(p,.3,.3,Y+9,Y+9.55,0xfe442d);
     }
   }
   if(shop&&!late){
     const sign=A.bars[p.shopId];
     const shelf=base+3.8,lip=r()<.66?.56:.24;
     const a=pos(p,-w,-l-lip),b=pos(p,w,-l-lip);
     quad(up(a,shelf),up(b,shelf),up(corners[1],shelf),up(corners[0],shelf),0x344054);
     panel(a,b,shelf-.045,shelf+.04,accent,A.white,.83);
     if(scale>.37&&r()<.76){
       const P=pos(p,w-.19,-l-.68),Q=pos(p,w-.19,-l-.04);
       const y=base+4.03;
       panel(P,Q,y,y+2.75,0xffffff,sign,1.08);
       const R=pos(p,w-.31,-l-.68),S=pos(p,w-.31,-l-.04);
       panel(S,R,y,y+2.75,0xffffff,sign,1.08);
       panel(P,R,y,y+2.75,accent);
       glow.push({x:P[0],z:P[1],y:y+1.45,color:accent,gain:.75});
     }
     if(r()<.22&&w>3){
       const x=w-.87,v=-l-.68,Y=base+1.82;
       const a=pos(p,x-.56,v),b=pos(p,x+.56,v);
       panel(a,b,base-.29,Y,0xffffff,A.drinks,1.35);
       panel(a,pos(p,x-.56,-l),base-.3,Y,0x395878);
       panel(b,pos(p,x+.56,-l),base-.3,Y,0x1c3553);
       quad(up(a,Y),up(b,Y),up(pos(p,x+.56,-l),Y),up(pos(p,x-.56,-l),Y),0x6a829f);
     }
     if(scale>.48&&r()<.48){
       const b=min(w*.87,6.8);
       // Close the back and sides so the roof advertisement never reads in reverse.
       const rearLeft=pos(p,-b,-l+.63),rearRight=pos(p,b,-l+.63)
       panel(rearRight,rearLeft,Y,Y+b*.57,0x303949)
       panel(rearLeft,pos(p,-b,-l+.45),Y,Y+b*.57,0x596274)
       panel(pos(p,b,-l+.45),rearRight,Y,Y+b*.57,0x596274)
       panel(pos(p,-b,-l+.45),pos(p,b,-l+.45),Y,Y+b*.57,0xffffff,A.signs[hash(p.code+44)%8],1.8);
     }
   }
 }
 function* geometrySteps(origin){
   if(!indices.length)return null;
   const points=new Float32Array(positions.length);
   const box=new T.Box3(),point=new T.Vector3();
   for(let i=0;i<points.length;i+=3){
     if(i&&i%6144===0)yield;
     points[i]=positions[i]-origin.x;points[i+1]=positions[i+1];points[i+2]=positions[i+2]-origin.z;
     box.expandByPoint(point.fromArray(points,i));
   }
   const center=box.getCenter(new T.Vector3());
   let radiusSq=0;
   for(let i=0;i<points.length;i+=3){
     if(i%6144===0)yield;
     radiusSq=max(radiusSq,point.fromArray(points,i).distanceToSquared(center));
   }
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.BufferAttribute(points,3));
   yield;
   g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
   yield;
   g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
   yield;
   g.setIndex(indices);
   g.boundingSphere=new T.Sphere(center,Math.sqrt(radiusSq));
   return g;
 }
 function geometry(origin){
   const steps=geometrySteps(origin);
   let step;
   do{step=steps.next()}while(!step.done);
   return step.value;
 }
 function bank(a,b){
   const y=grassHeight(...a,ground(...a)),Y=grassHeight(...b,ground(...b));
   const floor=lowEdge(...a)||lowEdge(...b)||Math.min(y,Y)-1.35
   quad(up(a,floor-.5),up(b,floor-.5),up(b,Y+.94),up(a,y+.94),a[0]<4560?0x60865d:0xe3eeff,A.stone);
   quad(up(a,y+.94),up(b,Y+.94),up(b,Y+1.03),up(a,y+1.03),0x8494a4);
 }
 return {building,tree,lamp,geometry,geometrySteps,tower,station,glow,bank};
}

function* populate(net,c){
 const streets=net.near(c.x,c.z,half+67),free=clearance(streets),b=batch(c.atlas);
 const land=(x,z)=>net.land?net.land(x,z):1;
 const cap=centre(c.x,c.z);
 const restricted=(x,z,r)=>keepClear(x,z)||grounds(x,z)||c.anchors.some(p=>contains(p,x,z,r));
 const candidates=[],blocks=[],lamps=[];
 let load=0;
 function consider(p){
   if(crossesMoat(p.x,p.z,p.u,p.v,p.w,p.l))return;
   if(!own(c,p.x,p.z,31)||land(p.x,p.z)!==1||restricted(p.x,p.z,13))return;
   p.r=hypot(p.w,p.l);
   if(!free(p.x,p.z,p.r+2,p))return;
   const y=ground(p.x,p.z);
   if(abs(y-p.y)>3.7)return;
   p.y=max(p.y-.55,min(p.y+.55,(p.y+y)*.5));
   candidates.push(p);
 }
 for(let k=0;k<streets.length;k++){
   if(k&&k%16===0)yield;
   const e=streets[k],dx=e.X-e.x,dz=e.Z-e.z,L=hypot(dx,dz);
   if(L<.1||e.tunnel)continue;
   const ux=dx/L,uz=dz/L;
   collectLamps(e,(x,z,t,modeled)=>{
     if(modeled||darumaClear(x,z)||protectView(x,z)||!own(c,x,z)||!free(x,z,.3))return;
     for(let j=0;j<lamps.length;j++)if((x-lamps[j].x)**2+(z-lamps[j].z)**2<13**2)return;
     lamps.push(b.lamp(e,x,z,e.y+t*(e.Y-e.y)));
   });
   if(e.bridge||e.rank===5)continue;
   const mx=(e.X+e.x)/2,mz=(e.Z+e.z)/2;
   if(own(c,mx,mz,23))load+=min(75,L);
   if(L<4.2)continue;
   const key=hash(e.id+3218),r=seed(key);
   const count=max(1,Math.round(L/(e.rank>=3?14.3:11.8))),spacing=L/count;
   const heat=centre(mx,mz);
   const biz=min(1,heat*.88+.18+.063*e.rank);
   const fill=clamp(.86+biz*.31);
   const trees=seed(hash(key+191));
   for(const s of [-1,1]){
     for(let j=0;j<count;j++){
       if(r()>fill)continue;
       const t=(j+.48+r()*.04)/count;
       const w=min(9.4,(spacing-.55)*(.41+.07*r())),l=3.3+r()*(3.05+biz*2.12);
       const gap=(e.rank>1?2.15:1.63)+r()*(biz>.46?.88:2.1);
       const d=s*(l+gap+e.width*.5),x=e.x+dx*t-uz*d,z=e.z+dz*t+ux*d;
       const code=hash(key+2*j+(s>0?1:0));
       const store=r()<min(.97,biz*.79+e.rank*.081);
       const score=e.rank*.64+r()+w*.13;
       if(w<2.1)continue;
       consider({x,z,y:e.y+t*(e.Y-e.y),u:-s*ux,v:-s*uz,w,l,code,rank:e.rank,biz,store,score,shopId:storefrontIndex(e.id,j,s)});
     }
     if(e.rank>=2&&L>=11){
       const n=max(1,Math.round(L/18));
       for(let j=0;j<n;j++){
         const pick=(j+.18+trees()*.59)/n,h=4.3+trees()*3;
         const site=ginzaKatsura(e.id,s,pick*L),t=site==null?pick:site/L;
         const d=s*(e.width*.5+1.05),x=e.x+dx*t-uz*d,z=e.z+dz*t+ux*d;
         if(trees()<(x>5510&&x<6100&&z< -1630&&z> -2980?.14:.38)||gaien(x,z)||inBuilding(x,z,-100)||protectView(x,z)||plaza(x,z)||!own(c,x,z)||!free(x,z,.79)||!land(x,z))continue;
         // Preserve the two open planting slots formerly held by poles.
         // Planting here would also shift the subsequent tree seeds.
         if(s===-1&&((e.id===4014&&j===0)||(e.id===4002&&j===1)))continue;
         if(lamps.some(p=>(x-p.x)**2+(z-p.z)**2<6))continue;
         b.tree(x,z,e.y+t*(e.Y-e.y),h,trees,false,true,e.name,site!=null);
       }
     }
   }
 }
 // Inner plots between adjacent streets, also tested against all road edges.
 const rand=seed(c.seed);
 if(load>64){
   const angle=streets.find(e=>e.rank>=2&&own(c,e.x,e.z,18))||streets[0];
   const a=angle?Math.atan2(angle.Z-angle.z,angle.X-angle.x):0;
   for(let i=0;i<9;i++){
     const x=c.x+(i%3-1)*27+rand()*8-4,z=c.z+(floor(i/3)-1)*27+rand()*8-4;
     const w=4.5+rand()*5,l=4+rand()*4,y=ground(x,z);
     consider({x,z,y,w,l,u:cos(a),v:sin(a),score:-1,rank:0,biz:cap,store:false,code:hash(c.seed+i)});
   }
 }
 // Resolve close and crossing frontages by stable local priority, not by
 // the order that streets appear on screen. Chunks share a 31 m apron.
 candidates.sort((a,b)=>b.score-a.score||a.code-b.code);
 for(let i=0;i<candidates.length;i++){
   if(i%8===0)yield;
   const p=candidates[i];if(!own(c,p.x,p.z))continue;
   let reject=false;
   for(let j=0;j<i;j++)if(overlap(candidates[j],p)){reject=true;break}
   if(reject)continue;
   b.building(p);blocks.push(p);
 }
 for(let x=c.x-half;x<c.x+half;x+=16){
   banks(net,x,c.z-half,tile,b.bank,16);
   yield;
 }
 let treeCount=0;
 for(const [x,z,h] of avenueTrees(c.x,c.z)){
   if(++treeCount%8===0)yield;
   if(free(x,z,.44)&&!protectView(x,z))b.tree(x,z,ground(x,z),h,seed(hash(floor(x*39+z*17))),false);
 }
 // Infer the planted patches from aerial imagery. Keep the open plaza
 // and the view toward the station clear, including the taxi camera.
 if(c.x>4890&&c.x<5820&&c.z< -1780&&c.z> -2800){
   for(const [x,z] of grove){
     if(++treeCount%32===0)yield;
     if(!own(c,x,z)||plaza(x,z)||!free(x,z,3)||protectView(x,z))continue;
     const shape=seed(hash(x*113+z*37));
     b.tree(x,z,ground(x,z),5.1+3.4*shape(),shape,true);
   }
 }
 const wild=land(c.x,c.z)===2||palace(c.x,c.z);
 const count=gaien(c.x,c.z)?37:wild?82:load<75?19:11;
 for(let i=0;i<count;i++){
   if(i%8===0)yield;
   const x=c.x+(rand()-.5)*tile,z=c.z+(rand()-.5)*tile;
   const t=land(x,z);if(!t||keepClear(x,z)||protectView(x,z)||plaza(x,z)||c.anchors.some(p=>contains(p,x,z,3))||!free(x,z,2.85))continue;
   if(candidates.some(p=>contains(p,x,z,1.8)))continue;
   const garden=gaien(x,z);
   if(garden)continue;

   const h=4.9+rand()*(wild?9.8:4.75);
   b.tree(x,z,grassHeight(x,z,ground(x,z)),h,rand,wild&&rand()<.39);
 }
 c.blocks=blocks;c.lamps=lamps;c.glow=b.glow;
 return yield* b.geometrySteps(c);
}

// Soft, depth-tested lamp blooms. One capped draw, shared across the city.
// Refill on movement, never allocate per light or run a second render pass.
function blooms(city,live,anchors,extra){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=64;
 const c=canvas.getContext('2d'),g=c.createRadialGradient(32,32,0,32,32,32);
 for(const [r,a] of [[0,.9],[.08,.57],[.24,.18],[.5,.052],[.75,.017],[1,0]])g.addColorStop(r,'rgba(255,255,255,'+a+')');
 c.fillStyle=g;c.fillRect(0,0,64,64);
 const map=new T.CanvasTexture(canvas),capacity=340;
 const mat=new T.PointsMaterial({map,size:4.25,sizeAttenuation:true,vertexColors:true,
   transparent:true,blending:T.AdditiveBlending,opacity:.69,depthWrite:false,fog:false});
 const geom=new T.BufferGeometry(),tint=new T.Color();
 const pos=new T.BufferAttribute(new Float32Array(3*capacity),3).setUsage(T.DynamicDrawUsage);
 const rgb=new T.BufferAttribute(new Float32Array(3*capacity),3).setUsage(T.DynamicDrawUsage);
 geom.setAttribute('position',pos);geom.setAttribute('color',rgb);geom.setDrawRange(0,0);
 const points=new T.Points(geom,mat);points.frustumCulled=false;points.name='夜の灯り';city.add(points);
 let ox=-1e6,oz=-1e6,prior=0;
 function update(s){
   const {x,z}=s.car;
   mat.opacity=s.rain?.74:.50;
   if((x-ox)**2+(z-oz)**2<4**2&&prior===live.size)return;
   ox=x;oz=z;prior=live.size;
   let n=0;
   const draw=(list)=>{
     for(let i=0;i<list.length&&n<capacity;i++){
       const a=list[i],d=(x-a.x)**2+(z-a.z)**2;
       if(d>=240**2)continue;
       const fade=clamp((240**2-d)/37000);
       tint.setHex(a.color).multiplyScalar((a.gain||1)*fade);
       pos.setXYZ(n,a.x,a.y-.075,a.z);rgb.setXYZ(n,tint.r,tint.g,tint.b);n++;
     }
   };
   extra.glow(draw);for(const p of anchors)draw(p.glow);
   for(const c of live.values())if(own(c,x,z,220))draw(c.lamps);
   for(const c of live.values())if(own(c,x,z,104))draw(c.glow);
   geom.setDrawRange(0,n);pos.needsUpdate=rgb.needsUpdate=true;
 }
 update.dispose=()=>{city.remove(points);geom.dispose();mat.dispose();map.dispose()};
 return update;
}

export function makeTokyoCity(scene,net){
 const A=atlas(),material=new T.MeshBasicMaterial({map:A.map,vertexColors:true,alphaTest:.44,side:T.DoubleSide});
 const city=new T.Group(),live=new Map();
 // Landmark geometry is independent of tile lifetime. Even a long
 // façade must not disappear when its centre falls outside the tile ring.
 const anchors=[];
 function landmark(id,name,where,sizes,angle){
   const free=clearance(net.near(where.x,where.z,180));
   for(const [w,l] of sizes){
     const p={x:where.x,z:where.z,u:angle.u,v:angle.v,w,l,y:ground(where.x,where.z),icon:id};
     if(id===1&&!free(p.x,p.z,hypot(w,l)+2,p))continue;
     const b=batch(A);
     if(id===1)b.station(p,free);else b.tower(p);
     p.glow=b.glow;
     // Floodlit surfaces retain more contrast in the mist. Keep the same
     // distance fog on the rest of the city and the rear-view reflections.
     const finish=material.clone();
     finish.onBeforeCompile=shader=>{
       shader.vertexShader=shader.vertexShader.replace('#include <fog_vertex>',
         '#include <fog_vertex>\n#ifdef USE_FOG\n vFogDepth *= .60;\n#endif');
     };
     const m=new T.Mesh(b.geometry(p),finish);
     m.position.set(p.x,0,p.z);m.name=name;m.matrixAutoUpdate=false;m.updateMatrix();
     city.add(m);p.mesh=m;anchors.push(p);break;
   }
 }
 // Marunouchi is provided by the shared district model in both renderers.
 landmark(2,'東京タワー',shiba,[[44.34,44.34]],{u:cos(.56),v:sin(.56)});
 city.name='TokyoCity';scene.add(city);
 const extra=glDistrict(net,city),light=blooms(city,live,anchors,extra);
 const key=(i,j)=>i*65536+j;
 function* build(i,j){
   const id=key(i,j);
   const c={x:(i+.5)*tile,z:(j+.5)*tile,seed:hash(id),atlas:A,anchors};
   const g=yield* populate(net,c);
   if(g){
     const m=new T.Mesh(g,material);
     m.name='東京街区 '+i+','+j;m.position.set(c.x,0,c.z);
     m.matrixAutoUpdate=false;m.updateMatrix();
     city.add(m);c.mesh=m;
   }
   live.set(id,c);
 }
 function drop(id,c){
   if(c.mesh){city.remove(c.mesh);c.mesh.geometry.dispose()}
   live.delete(id);
 }
 city.userData.inside=(x,z,y=0)=>{
   if(inBuilding(x,z,y))return true;
   for(const p of anchors)if(y<p.top&&contains(p,x,z,.25))return true;
   const i=floor(x/tile),j=floor(z/tile);
   for(let u=i-1;u<=i+1;u++)for(let v=j-1;v<=j+1;v++){
     const c=live.get(key(u,v));if(!c||!own(c,x,z,24))continue;
     for(let k=0;k<c.blocks.length;k++){
       const p=c.blocks[k];if(y<p.top&&contains(p,x,z,.31))return true;
     }
   }
   return false;
 };
 city.userData.lamp=(x,z,offer)=>{
   const i=floor(x/tile),j=floor(z/tile);
   let best=32**2,point=null;
   for(let u=i-1;u<=i+1;u++)for(let v=j-1;v<=j+1;v++){
     const c=live.get(key(u,v));if(!c||!own(c,x,z,35))continue;
     for(let k=0;k<c.lamps.length;k++){
       const p=c.lamps[k],d=(x-p.x)**2+(z-p.z)**2;
       if(offer)offer(p.x,p.y,p.z,p.color);
       if(d<best){best=d;point=p}
     }
   }
   return point;
 };
 // Feed nearest geometry first, pace uploads for mobile GPUs and hold a
 // small hysteresis band so stopping on a tile boundary causes no thrash.
 let ox=-1e9,oz=-1e9,radius=0,queue=[],paused=false;
 function update(s,dt,busy=false){
   const detail=extra(s,busy);
   const {x,z}=s.car,R=[248,306,343,380][s.qualityLevel??1]||306;
   if((x-ox)**2+(z-oz)**2>14**2||radius!==R){
     const jobs=new Map();
     for(const p of queue)if(p.job)jobs.set(key(p.i,p.j),p.job);
     radius=R;ox=x;oz=z;queue=[];
     for(const [id,c] of live)if((c.x-x)**2+(c.z-z)**2>(R+107)**2)drop(id,c);
     for(let i=floor((x-R-half)/tile);i<=floor((x+R+half)/tile);i++){
       for(let j=floor((z-R-half)/tile);j<=floor((z+R+half)/tile);j++){
         const dist=((i+.5)*tile-x)**2+((j+.5)*tile-z)**2;
         if(dist<=(R+41)**2&&!live.has(key(i,j)))queue.push({i,j,dist,job:jobs.get(key(i,j))});
       }
     }
     const a=s.car.a||0,dx=sin(a),dz=-cos(a);
     for(const p of queue){
       const ahead=((p.i+.5)*tile-x)*dx+((p.j+.5)*tile-z)*dz;
       const r=Math.sqrt(p.dist);
       p.order=r<136||s.sight?r:Math.max(136,r-clamp(ahead/320)*44);
     }
     queue.sort((a,b)=>b.order-a.order);
   }
   if(!queue.length){light(s);return detail}
   // Prioritise the near field on a scene cut. Do not stack distant
   // uploads on a frame that is already assembling detailed façades.
   if(detail&&queue.at(-1).dist>=136**2&&!s.sight){light(s);return true}
   if(busy&&!paused&&!s.sight&&queue.length<10&&queue.at(-1).dist>215**2){
     paused=true;light(s);return true
   }
   paused=false;
   const until=performance.now()+1.25;
   do{
     const p=queue.at(-1);
     p.job??=build(p.i,p.j);
     while(!p.job.next().done){
       if(performance.now()>=until){light(s);return true}
     }
     queue.pop();
   }while(queue.length&&performance.now()<until&&(queue[queue.length-1].dist<136**2||s.sight));
   light(s);return true;
 }
 update.dispose=()=>{
   for(const [id,c] of live)drop(id,c);
   for(const p of anchors){city.remove(p.mesh);p.mesh.geometry.dispose();if(p.mesh.material!==material)p.mesh.material.dispose()}
   extra.dispose();light.dispose();anchors.length=0;scene.remove(city);A.map.dispose();material.dispose();queue.length=0;
 };
 return update;
}
