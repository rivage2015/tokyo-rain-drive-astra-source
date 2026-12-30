// Three landscaped sites. Only the footprinted volumes replace PLATEAU buildings.
// Cell indices correspond to the Shibuya 2025 subset packed in shibuya.js.
import * as T from './three.js';
import {canopyBatch} from './streets.js';
import {ground,isRoad,isBuilding} from './geo.js';
export const replace=[5366,5375,5379,3147,6449];

export function greenPlaces(scene){
 const {sin,cos,PI}=Math,tau=2*PI;
 let seed=702224;
 const rnd=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
 const mats=new Map();
 function mat(color){
   if(typeof color!=='number')return color;
   if(!mats.has(color))mats.set(color,new T.MeshLambertMaterial({color,flatShading:true}));
   return mats.get(color);
 }
 function glow(color){return new T.MeshBasicMaterial({color})}
 const lamp=glow(0xffdd95),white=glow(0xfff7d0),brass=0xd5a552,bark=0x533832;
 const cube=new T.BoxGeometry(),rock=new T.IcosahedronGeometry(1,0);
 const canopies=new Map();
 let root,X,Z,C,S,Y;
 function site(name,x,z,a,y){
   root=new T.Group();root.name=name;root.position.set(X=x,Y=y,Z=z);root.rotation.y=a;scene.add(root);C=cos(a);S=sin(a);
 }
 const real=(x,z)=>[X+C*x+S*z,Z+C*z-S*x],hill=(x,z)=>ground(...real(x,z))-Y;
 function mesh(g,m,x=0,y=0,z=0){
   const o=new T.Mesh(g,mat(m));o.position.set(x,y,z);root.add(o);return o;
 }
 function box(x,y,z,w,h,d,m,ry=0,rz=0){
   const o=mesh(cube,m,x,y,z);o.scale.set(w,h,d);o.rotation.set(0,ry,rz,'YXZ');return o;
 }
 function drum(x,y,z,r,h,color,n=8,top=r){
   return mesh(new T.CylinderGeometry(top,r,h,n),color,x,y,z)
 }
 function beam(a,b,w,m,d=w){
   const start=new T.Vector3(...a),end=new T.Vector3(...b),v=end.clone().sub(start);
   const o=box(...start.lerp(end,.5).toArray(),w,v.length(),d,m);
   o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());return o
 }
 function patch(pts,ids,m){
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pts.flat(),3));
   g.setIndex(ids);g.computeVertexNormals();return mesh(g,m)
 }
 function painted(w,h,paint){
   const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
   const c=canvas.getContext('2d',{alpha:false});paint(c,w,h);
   const t=new T.CanvasTexture(canvas);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;
   return new T.MeshBasicMaterial({map:t,side:T.DoubleSide})
 }
 function sign(str,bg,ink,vertical=false,serif=false){
   return painted(vertical?96:512,vertical?512:100,(c,w,h)=>{
     c.fillStyle=bg;c.fillRect(0,0,w,h);c.strokeStyle=ink;c.lineWidth=3;c.strokeRect(5,5,w-10,h-10);
     c.fillStyle=ink;c.textAlign='center';c.textBaseline='middle';
     c.font='bold '+(vertical?Math.min(72,435/str.length):68)+'px '+(serif?'"Hiragino Mincho ProN",serif':'"Hiragino Kaku Gothic ProN",sans-serif');
     if(vertical)[...str].forEach((ch,i)=>c.fillText(ch,w/2,20+(i+.5)*(h-40)/str.length,78));
     else c.fillText(str,w/2,52,w-32);
   })
 }
 function panel(x,y,z,w,h,m,ang=0){
   const o=mesh(new T.PlaneGeometry(w,h),m,x,y,z);o.rotation.y=ang;return o
 }
 function leaves(x,y,z,w,h,d,shade,pink=false){
   if(!canopies.has(root))canopies.set(root,canopyBatch());
   canopies.get(root).spray(x,y,z,w,h,d,shade*(.93+rnd()*.14),pink)
 }
 function tree(x,z,h,pink=false){
   const pos=real(x,z);if(isRoad(...pos)||isBuilding(...pos))return;
   const y=hill(x,z);
   drum(x,y+h*.29-.1,z,h*.035,h*.62,bark,5,h*.016);
   for(let i=0;i<4;i++){
     const a=i*2.39,l=i===3?0:h*.215,dx=cos(a)*l,dz=sin(a)*l;
     const q=y+h*(.57+i*.12);
     if(i<3)beam([x,y+h*.32,z],[x+dx,q,z+dz],h*.029,bark);
     leaves(x+dx,q,z+dz,h*(.26+rnd()*.12),h*.24,h*.32,.62+.16*i,pink);
   }
 }
 function pathStrip(a,b,w,color,step=.9){
   const dx=b[0]-a[0],dz=b[1]-a[1],d=Math.hypot(dx,dz),n=Math.ceil(d/step),ux=dz*w*.5/d,uz=-dx*w*.5/d;
   const pts=[],idx=[];
   for(let i=0;i<=n;i++){
     const x=a[0]+dx*i/n,z=a[1]+dz*i/n;
     for(const k of [-1,1])pts.push([x+ux*k,hill(x+ux*k,z+uz*k)+.065,z+uz*k]);
     if(i){const j=2*i;idx.push(j-2,j,j-1,j,j+1,j-1)}
   }
   patch(pts,idx,color)
 }

 // Shibuya Konno Hachimangu. The long axis meets the road to the southwest.
 site('金王八幡宮',702,224,-.585,24.15);
 const verm=0xb82717,bright=0xed4727,wood=0x60251e,black=0x301f24,stone=0x9a9891;
 const roofColor=0x28625b,copper=0x4f9180;
 function roof(x,y,z,w,d,rise){
   // Two concave copper slopes with upswept corners and gilded end caps.
   for(const side of [-1,1]){
     const pts=[],ids=[];
     for(let i=0;i<=12;i++){
       const k=i/6-1,up=k**4*.065*d;
       for(let j=0;j<=3;j++){
         const t=j/3;
         pts.push([x+k*w*(.47+.03*t),y+up*(.62+.38*t)+rise*(1-t)**1.4,z+side*t*d/2]);
         if(i&&j){
           const q=pts.length-1;ids.push(...(side===1?[q-5,q-4,q-1,q-1,q-4,q]:[q-5,q-1,q-4,q-1,q,q-4]))
         }
       }
       if(i){
         const a=pts.at(-5),b=pts.at(-1);
         beam(a,b,.15,copper,.21);
         beam([a[0],a[1]-.18,a[2]],[b[0],b[1]-.18,b[2]],.18,black,.19);
       }
     }
     patch(pts,ids,roofColor);
   }
   box(x,y+rise+.14,z,w*.97,.3,.37,copper);
   for(const s of [-1,1])box(x+s*w*.47,y+rise+.32,z,.23,.45,.45,brass);
   box(x,y-.09,z,w*.90,.31,d*.94,black)
 }
 // Office buildings and precinct wall behind the main sanctuary.
 for(const [x,z,w,d,h]of [[9.7,-20,40.9,13.2,7],[-17.35,-18.4,10.6,15,8.5]]){
   box(x,h/2+.55,z,w,h+1,d,0xb0a89a);
   for(let i=-w/2+1;i<w/2-.6;i+=1.48)box(x+i,4.5,z+d/2+.02,1.24,2,.1,0x36485c);
   box(x,h+1.15,z,w+1.3,.6,d+1.45,roofColor)
 }
 const screen=painted(256,256,(c,w,h)=>{
   c.fillStyle='#d09360';c.fillRect(0,0,w,h);
   for(let i=0;i<256;i+=8){c.fillStyle='#481318';c.fillRect(i,0,5,256);c.fillRect(0,i*3,256,3)}
   c.fillStyle='#a12619';c.fillRect(0,185,256,71);
   for(let i=0;i<256;i+=64){c.fillStyle='#5e171a';c.fillRect(i,0,8,256)}
 });
 box(0,2.7,-7,6.4,7.6,9,verm);roof(0,7,-7,9.7,11,3);
 box(.2,2.2,.65,17,5.6,10.9,wood);box(.2,.43,.8,18.8,1.1,12.5,stone);
 panel(.2,3,6.12,16.8,3.65,screen);
 roof(.2,5.9,1,21,14.4,3.5);
 for(const x of [-8,-5.5,-3,0,3,5.5,8]){
   drum(x,2.97,6.3,.24,4.42,bright);
   for(let j=0;j<3;j++)box(x,4.8+j*.27,6.48,1+j*.32,.21,.61+j*.5,[brass,verm,copper][j]);
 }
 box(0,4.52,6.6,17.7,.3,.42,verm);
 box(0,4.74,6.72,17.9,.09,.25,brass);
 for(let i=0;i<4;i++)box(0,.84-.235*i,7+i*.36,6.35,.25,.7,stone);
 roof(0,4.95,7.6,7.6,5.35,1.72);
 for(const s of [-1,1]){
   drum(2.72*s,2.4,9,.21,5.1,bright);
   drum(2.72*s,4.38,9,.25,.22,brass);
   drum(s*1.05,2.62,8.4,.044,3.45,0xfcdba8);
   drum(s*1.05,4.22,8.4,.22,.44,brass,8,.08);
   box(6.4*s,1.66,7.27,6.22,.12,.19,bright);
   for(let i=0;i<7;i++)box(s*(3.65+.89*i),1.2,7.27,.11,.91,.12,verm)
 }
 box(0,.9,8.7,3.42,.82,.78,wood);
 // Shinmon with red lattice gates, a shimenawa and folded white paper.
 const crest=sign('金王八幡宮','#171f26','#ffd990',false,true);
 for(const s of [-1,1]){
   const x=s*2.44;
   drum(x,1.84,16.9,.27,5.12,bright,10);
   drum(x,-.13,16.9,.37,.54,stone);
   box(x,3.92,16.9,1.1,.46,1.05,verm);
   box(x,4.21,16.9,1.68,.2,1.68,brass);
   box(x,1.49,15.68,.21,3.9,2.3,verm);
   panel(x-s*.11,1.62,15.68,2.3,3.72,screen,-s*PI/2);
   box(s*5.1,.4,16.75,4.7,2.5,.3,0xc1b5a6);
   box(s*5.1,1.71,16.75,4.9,.2,.61,roofColor);
 }
 roof(0,4.61,16.9,8.9,4.9,1.56);
 box(0,3.49,16.9,6.5,.55,.54,verm);
 box(0,4.06,16.94,5.9,.16,.63,bright);
 panel(0,3.93,17.52,2.75,.73,crest);
 for(let i=-4;i<4;i++){
   const y=t=>2.83+.018*t*t;
   beam([i*.55,y(i),17.2],[(i+1)*.55,y(i+1),17.2],.07,0xe6ccb0);
   if(i%2)for(let j=0;j<3;j++)box(i*.55+(j%2)*.09,y(i)-.12-j*.14,17.22,.15,.19,.036,0xefece1,0,.28)
 }
 // Front stone torii and the two illuminated stone lanterns.
 pathStrip([0,8],[0,28.4],4.25,0x84776a);
 const banner=sign('八幡大神','#512148','#f6dbc2',true,true);
 for(const s of [-1,1]){
   drum(3.04*s,1.62,24.3,.35,6.2,stone,12,.265).rotation.z=s*.034;
   drum(3.14*s,-.87,24.3,.49,.57,0x686673);
   drum(2.94*s,4.33,24.3,.43,.22,stone);
   const x=s*3.63;
   for(const z of [11.4,20.5,26.7]){
     let y=hill(x,z);
     box(x,y+.11,z,.83,.32,.83,0x72717a);
     drum(x,y+.72,z,.23,1,stone,8,.16);
     box(x,y+1.28,z,.72,.16,.73,stone);
     box(x,y+1.61,z,.47,.54,.47,lamp);
     for(const k of [-1,1])box(x+.24*k,y+1.62,z+.24,.058,.55,.06,black);
     drum(x,y+2.06,z,.78,.42,0x565f62,4,.13).rotation.y=PI/4;
     drum(x,y+2.33,z,.14,.21,stone,6,.07)
   }
   for(const z of [13,22,25.9]){
     const x=4.95*s,y=hill(x,z);
     box(x,y+1.82,z,.05,3.64,.05,bark);
     panel(x+.38*s,y+2.12,z,.7,2.7,banner,s*.16)
   }
 }
 box(0,3.49,24.3,8.44,.27,.33,stone);box(0,4.57,24.3,9.85,.43,.65,stone);
 for(const s of [-1,1])beam([0,4.83,24.3],[s*5.2,5.03,24.3],.27,0x666774,.73);
 box(0,4.12,24.3,.83,1.38,.5,stone);
 panel(0,4.06,24.58,.71,1.2,sign('八幡宮','#35363a','#ebd7ae',true,true));
 box(-5.8,.52,26.5,.98,4.85,.86,stone);panel(-5.8,.67,26.95,.87,4.1,sign('金王八幡宮','#ada8a0','#211c25',true,true));
 for(const [x,z,h]of [[7,13,9],[-8,10,11],[-9,15,9],[-8,21,8],[10,18,10],[7.2,23,9],[15,7,11],[17,1,8],[15,-7,9],[-12,8,12],[6,10,7]])tree(x,z,h,x===6);

 // Nabeshima Shoto. The water garden follows the elevation grid
 // so the playable ground and the pool surface never diverge in the rain.
 site('鍋島松濤公園',-663.7,-17.3,2.39,26.2);
 const pool=glow(0x194452),gleam=glow(0x4a8290),timber=0x875637,rail=0x4d3630;
 const pond=(a,r)=>[9.8*sin(a)*r,10+7.55*cos(a)*r];
 const pts=[[0,hill(0,10)+.12,10]],ids=[];
 for(let j=1;j<=9;j++){
   for(let i=0;i<44;i++){
     const [x,z]=pond(i*tau/44,j/9),q=pts.length,n=i===43?q-43:q+1;
     pts.push([x,hill(x,z)+.12,z]);
     if(j===1)ids.push(0,q,n);else ids.push(q-44,q,n,n,n-44,q-44);
     if(j===9){
       const stone=mesh(rock,0x504c4d,x,hill(x,z)+.13,z);
       stone.scale.set(1,.32,.7);stone.rotation.y=rnd()*tau;
     }else if(rnd()<.26){
       box(x,hill(x,z)+.185,z,rnd()*.6+.12,.024,.035,gleam,.23)
     }
   }
 }
 patch(pts,ids,pool);
 const planks=painted(192,192,(c,w,h)=>{
   for(let j=0;j<18;j++){c.fillStyle=['#5c3b2c','#7a4e35','#75412b','#593f35'][j%4];c.fillRect(j*11,0,11,h);c.fillStyle='#382326';c.fillRect(j*11,0,1,h)}
   c.fillStyle='#d3ad6d';c.fillRect(64,42,68,72);c.fillStyle='#2d2220';
   for(let i=0;i<6;i++)c.fillRect(64+i*13,42,4,72);
   for(let i=0;i<4;i++)c.fillRect(64,42+i*23,68,4);
 });
 box(0,1.31,0,5.28,4.65,5.24,rail);
 panel(0,1.62,2.63,5.26,3.84,planks);
 for(const s of [-1,1]){
   panel(s*2.66,1.88,0,5.22,3.33,planks,s*PI*.5);
   box(s*1.63,4.15,0,3.79,.22,6.27,0x413637,0,-s*.39);
   beam([0,4.82,3.2],[3.34*s,3.45,3.2],.2,timber);
   box(s*2.48,1.72,2.74,.22,4.1,.17,timber);
 }
 box(0,4.82,0,.31,.35,6.5,rail);
 const axle=1.49,R=1.91;
 for(const z of [3.01,4.14]){
   mesh(new T.RingGeometry(1.69,R,28),new T.MeshLambertMaterial({color:0x87522f,side:T.DoubleSide}),0,axle,z);
   for(let i=0;i<8;i++)box(0,axle,z,.089,3.64,.105,timber,0,i*PI/8)
 }
 for(let i=0;i<28;i++)box(R*sin(i*tau/28),axle+R*cos(i*tau/28),3.56,.15,.31,1.25,i%2?0x916044:0x704732,0,-i*tau/28);
 drum(0,axle,3.51,.23,1.99,rail).rotation.x=PI/2;
 box(2.62,3.4,3.69,4.86,.19,.75,timber,0,.096);
 for(let j=0;j<6;j++)box(.59+j*.055,3.05,3.44+j*.08,.034,.42,.035,gleam);
 for(let j=0;j<4;j++)box(2.29+j*.073,1.45,3.42+j*.14,.066,3.2,.047,gleam);
 // Low wooden rail bridge beside the wheel.
 for(let i=-6;i<=6;i++){
   const z=10+i*1.27,y=hill(-5.9,z)+.48;
   box(-5.9,y,z,2.45,.19,1.32,timber);
   for(const s of [-1,1]){
     const x=-5.9+s*1.13;
     box(x,y+.39,z,.1,1.06,.1,rail);
     if(i> -6)beam([x,y+.91,z],[x,hill(-5.9,z-1.27)+1.39,z-1.27],.12,timber);
   }
 }
 for(let i=0;i<21;i++){
   const [x,z]=pond(tau*i/21,1.35+rnd()*.42);
   if((z>6&&Math.abs(x+z*.41)<6.3)||Math.hypot(x,z)<4)continue;
   tree(x,z,6.5+rnd()*4.3,i%5===0)
 }
 for(let i=0;i<48;i++){
   const [x,z]=pond(tau*i/48,1.19);
   if(Math.abs(x)<4||isRoad(...real(x,z)))continue;
   leaves(x,hill(x,z)+.4,z,1.6,.5+rnd()*.55,.83,i%2?.74:1)
 }
 // Entrance on the eastern park lane.
 site('鍋島松濤公園 東口',-642.55,-25,2.155,ground(-642.55,-25));
 for(const s of [-1,1]){
   box(3.56*s,.54,0,2.52,1.55,.69,0x726960);
   box(3.56*s,1.34,0,2.69,.13,.8,stone);
   box(3.56*s,1.418,0,2.36,.038,.09,lamp);
   for(let j=0;j<6;j++){
     const x=s*(5+j*1.7);
     if(isRoad(...real(x,0)))continue;
     box(x,hill(x,0)+.5,0,.082,1.12,.084,rail);
     if(j&& !isRoad(...real(x-1.7*s,0)))beam([x,hill(x,0)+1,0],[x-1.7*s,hill(x-1.7*s,0)+1,0],.07,rail)
   }
 }
 panel(-3.56,.86,.37,2.38,.56,sign('鍋島松濤公園','#21332b','#fff6ce',false,true));
 pathStrip([0,.6],[0,-6],3.8,0x988276);

 // Fureai Botanical Center. Curved corner follows the 14.4 m building mask.
 site('渋谷区ふれあい植物センター',831.3,696.6,-.914,14.17);
 const silver=0x9b9e9b,iron=0x3a4548,cream=0xc3b9a7;
 function garden(seed){
   return painted(512,576,(c,w,h)=>{
     const g=c.createLinearGradient(0,0,0,h);
     ['#354354','#bca776','#2f554c','#94b073','#3e704a','#95ad65','#284331'].forEach((s,i)=>g.addColorStop(i/6,s));
     c.fillStyle=g;c.fillRect(0,0,w,h);
     for(let i=0;i<28;i++){
       const x=rnd()*w,y=160+rnd()*h*.76;
       c.fillStyle='#284431';c.fillRect(x,y-99,4,180);
       for(let j=0;j<92;j++){
         const a=rnd()*tau,r=Math.sqrt(rnd()),b=Math.sin(a)*r;
         c.fillStyle=['#22513c','#275f47','#467439','#578747','#839d5c','#c3bd67'][Math.max(0,Math.min(5,Math.floor(2.8-b*2.5+rnd())))];
         c.beginPath();c.ellipse(x+cos(a)*r*50,y-76+b*69,3+rnd()*6,4+rnd()*12,a,.01,tau);c.fill()
       }
     }
     for(let i=0;i<6;i++){
       c.fillStyle='#292f33';c.fillRect(0,i*96,512,6);c.fillStyle='#899c96';c.fillRect(0,i*96+1,512,2);
       for(let j=0;j<4;j++){
         c.fillStyle='rgba(163,209,255,.15)';c.fillRect(j*128+3,i*96+6,124,91);
         c.fillStyle='#424b4b';c.fillRect(j*128,i*96,4,96);
         c.fillStyle='rgba(220,246,255,.21)';c.beginPath();c.moveTo(j*128+4,i*96+6);c.lineTo(j*128+53,i*96+6);c.lineTo(j*128+4,i*96+85);c.fill();
       }
     }
     for(let i=0;i<3;i++){c.fillStyle='#ffeeaa';c.fillRect(20+seed*40,192*i+8,364,3)}
   });
 }
 const glass=[garden(0),garden(1)];
 box(-6.55,3.8,-.73,13.1,8.35,3.2,cream);
 box(2.18,5.75,-7.63,16.7,12.3,14.89,cream);
 box(12.8,5.75,-10.35,5.68,12.3,9.3,iron);
 const skin=[];
 for(let j=0;j<=4;j++)skin.push([-6+j*4.05,0]);
 for(let j=1;j<=6;j++)skin.push([10.2+5.4*sin(j*PI/12),-5.4+5.4*cos(j*PI/12)]);
 skin.push([15.6,-10.2],[15.6,-15.1]);
 for(let i=1;i<skin.length;i++){
   const [x,z]=skin[i-1],[x1,z1]=skin[i],cx=(x+x1)*.5,cz=(z+z1)*.5;
   const w=Math.hypot(x1-x,z1-z),a=Math.atan2(z-z1,x1-x);
   if(i>1)panel(cx,6.45,cz,w+.02,13.05,glass[i%2],a);
   box(x,6.67,z,.15,13.6,.17,silver,a);
   for(const y of [.21,4.43,8.79,12.95]){
     box(cx,y,cz,w+.12,.2,.22,silver,a);
     if(y>1)box(cx+sin(a)*.11,y-.1,cz+cos(a)*.11,w,.04,.045,lamp,a)
   }
   box(cx,13.6,cz,w+.02,1.15,.16,cream,a);box(cx,14.23,cz,w+.09,.13,.25,silver,a);
   if(i>2&&i<9){
     const u=cx+sin(a)*.48,v=cz+cos(a)*.48;
     box(u,.29,v,w*.96,.64,.68,0x897464,a);
     for(let j=-1;j<=1;j++)leaves(u+cos(a)*j*w*.28,.9+rnd()*.35,v-sin(a)*j*w*.28,w*.31,.66,.57,[.85,1.22,1][j+1]);
   }
 }
 for(let i=0;i<5;i++){
   const x=-12.2+i*2.63;
   panel(x,3.75,.897,2.49,7.48,glass[i%2]);box(x-1.28,3.85,.94,.11,7.83,.24,iron);
   if(i<3)for(let j=0;j<3;j++){
     box(x,.46+j*.57,1.43,2.51,.058,.68,iron);
     for(let k=-1;k<=1;k++){
       drum(x+k*.8,.62+j*.57,1.44,.165,.28,0xb38361,6,.218);
       leaves(x+k*.8,.94+j*.57,1.44,.41,.31,.39,1.06)
     }
   }
 }
 box(-2.42,3.51,1.4,7.5,.21,2.65,cream);
 box(-2.42,3.39,2.56,7.41,.055,.07,white);
 box(-2.42,4.2,2.44,8.45,1.32,.31,cream);
 const mark=painted(640,104,(c,w,h)=>{
   c.fillStyle='#eceacb';c.fillRect(0,0,w,h);c.fillStyle='#19382e';c.textBaseline='middle';c.textAlign='center';c.font='bold 37px sans-serif';c.fillText('渋谷区ふれあい植物センター',364,37,532);
   c.font='bold 17px sans-serif';c.fillText('S H I B U Y A   C I T Y    B O T A N I C A L   G A R D E N',356,79,517);
   for(let i=0;i<6;i++){
     c.fillStyle=['#35934c','#ea8548','#66882e','#daa536','#4e9851','#8e5742'][i];
     c.beginPath();c.arc(51+23*sin(i*PI/3),52+23*cos(i*PI/3),15,0,tau);c.fill()
   }
 });
 panel(-2.42,4.2,2.61,8.28,1.24,mark);
 for(const x of [-4.35,-2.42,-.49])box(x,1.69,1,.111,3.36,.19,iron);
 for(const x of [-3.32,-1.52])box(x,1.23,1.06,.06,.82,.07,brass);
 box(-7,8,0,12.92,.16,2.25,iron);
 box(-7,8.96,.64,12.7,1.71,.18,cream);
 for(const [group,canopy] of canopies)canopy.finish(group,group.name+'の樹冠');
}
