import {train} from './yuraku-cars.js'
export {railPhase} from './yuraku-cars.js'

// The tracks cross Harumi-dori. +u runs towards Tokyo, +v faces Ginza.
export function railClear(x,z){
 x-=5774;z+=1500;
 return Math.abs(.795*x+.606*z+10)<19&&Math.abs(.606*x-.795*z)<64
}

// One static atlas for both sides of the bridge and the white office fins
// beyond it. Its pixel area fits inside the two former sign/stall textures.
const atlas='yurakuSpan',W=768,H=304;
function uv(x,y,w,h){
 const l=(x+1)/W,r=(x+w-1)/W,t=(y+1)/H,b=(y+h-1)/H;
 return [[l,b],[r,b],[r,t],[l,t]]
}
function paint(g){
 const box=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
 const wash=(x,y,w,h,...colors)=>{
   const m=g.createLinearGradient(x,y,x,y+h);
   colors.forEach((c,i)=>m.addColorStop(i/(colors.length-1),c));
   box(x,y,w,h,m)
 };
 // Flanges, bolted splices and shadows of the stiffeners.
 wash(0,0,480,72,'#253347','#495567','#526274','#374557');
 box(0,0,480,4,'#8296a7');box(0,5,480,6,'#162130');box(0,12,480,2,'#2c384b');
 box(0,63,480,3,'#172234');box(0,66,480,2,'#8092a3');box(0,68,480,4,'#354154');
 for(let i=0;i<480;i+=80){
   box(i+4,11,6,52,'#15213563');box(i+2,11,3,52,'#26384b');
   box(i,11,2,52,'#8899aa');
 }
 for(let i=0;i<=480;i+=240){
   box(i-7,11,17,52,'#344050');
   for(let j=16;j<63;j+=7)for(const k of [-4,5]){
     box(i+k,j,2,3,'#151e2b');box(i+k,j,2,1,'#8392a5')
   }
 }
 // A shadowed passage, a lit counter and a closed shutter, each with
 // its own fascia. Vary which units are visible along the road returns.
 box(0,72,480,232,'#131e2b');
 for(let j=0;j<3;j++){
   const x=160*j;
   const b=(u,y,w,h,c)=>box(x+u,y,w,h,c);
   wash(x+3,80,154,56,'#0c111c','#233246');
   b(4,99,152,3,'#0a1421');b(10,103,139,1,'#59616a');
   b(6,119,148,7,'#0d1620');
   wash(x+5,126,150,30,...[['#314050','#64778a'],['#8a2632','#d04042'],['#8a9ba6','#ebdfc4']][j]);
   b(6,155,148,3,'#151e2a');
   b(12,158,136,2,j===0?'#8ca7bb':'#ffe6b9');
   if(j===2){
     wash(x+3,161,154,127,'#878d97','#676670','#343744');
     for(let i=165;i<286;i+=5)b(6,i,148,1,'#262c39');
     b(29,164,2,125,'#2d3647');b(129,164,2,125,'#2d3647');
     b(109,195,14,27,'#ddd5bb');b(110,198,12,4,'#a63432');
     b(69,126,23,30,'#972b30');b(77,132,6,16,'#efe1b4');
   }else{
     wash(x+5,162,150,124,...(j?['#60443c','#e6af74','#7d4b36','#302431']:['#0a1220','#43536a','#303c48','#161e2c']));
     b(17,174,126,3,j?'#ffe5ba':'#94afcb');
     b(16,225,126,4,'#2a1b1c');
     for(let n=0;n<8;n++){
       const a=14+17*n;
       b(a,203+n%3*4,7,22-n%3*4,n%2?'#42292a':'#172635');
       b(a+2,214,4,6,j?'#e8b88e':'#546880')
     }
     for(let n=0;n<5;n++){
       b(9+n*28,162,4,127,'#192234');
       b(10+n*28,162,1,127,'#586475');
       b(14+n*28,165,10,104,'#c5eaff16');
       b(12+n*28,233,25,22,'#141922')
     }
     b(11,258,135,3,'#8f7357');b(5,274,150,15,'#202331');
     g.font='bold 16px sans-serif';g.textAlign='center';g.fillStyle='#ffeac6';
     g.fillText(j?'炭火　小夜灯':'Y U R A K U',x+80,147,122)
   }
   for(const k of [1,152]){
     b(k,94,7,196,'#202634');b(k+4,94,2,196,'#56616d');
   }
   b(3,289,154,2,'#8c8d89')
 }
 // Deep window reveals, alternating blinds and cool light along the
 // concrete fins. The upper edge and corner pilasters are real relief.
 box(480,0,288,H,'#263347');
 for(let j=0;j<12;j++)for(let i=0;i<8;i++){
   const x=480+36*i,y=2+25*j,k=(j*13+i*7+i*j)%17;
   box(x,y,36,25,'#3b495c');
   const top=k<4?'#ecd8ae':k<8?'#9ebdd6':'#3c4e6a';
   wash(x+5,y+3,29,17,top,k<8?'#655e5c':'#152034');
   box(x+6,y+3,28,3,'#0d172a5f');box(x+5,y+20,29,1,'#73829a');
   if(k<5)box(x+8,y+6,20,2,'#fff6db');
   for(const n of [14,24,33])box(x+n,y+2,1,19,'#142337');
   box(x,y+21,36,2,'#566379');box(x,y+23,36,2,'#222d40')
 }
 for(let i=0;i<8;i++){
   const x=480+i*36;
   wash(x,0,5,H,'#c2cee0','#8d9cad','#65798c');
   box(x+5,0,3,H,'#425367');box(x+8,0,2,H,'#11223970');
   box(x,0,1,H,'#d3e0e4')
 }
}

export function yurakucho({local,anchored},addPoly){
 // Keep the two office wings together, separate from the trains.
 const frame=emit=>local(5774,3.08,-1500,.795,.606,emit);
 const {quad:deck,glow,texture,point}=frame(anchored?.(5774,-1500));
 let q=frame(anchored?.(5690,-1512)).quad;
 texture(atlas,W,H,paint);
 const wall=(a,b,y,Y,c,map)=>q([a[0],y,a[1]],[b[0],y,b[1]],[b[0],Y,b[1]],[a[0],Y,a[1]],c,map?atlas:null,map);
 const face=(x,X,y,Y,z,c,map)=>wall([x,z],[X,z],y,Y,c,map);
 const cap=(x,y,Y,z,Z,c,map)=>wall([x,z],[x,Z],y,Y,c,map);
 const slab=(x,X,y,z,Z,c)=>q([x,y,z],[X,y,z],[X,y,Z],[x,y,Z],c);
 const chrome=0x8999af,black=0x0d1723;
 // Clad the exposed faces of the two adjoining surveyed lots (1156
 // and 1591). Keep the original ground floors and the corner setback.
 const corner=[[-40.1,-48.43],[-18.47,-33.66],[-16.04,-34.95],[-16.36,-47.77]];
 function office(a,b,cols,h,tint,tall=false){
   const pt=(u,d=0)=>{
     const l=Math.hypot(b[0]-a[0],b[1]-a[1]),x=(b[0]-a[0])/l,z=(b[1]-a[1])/l;
     return [a[0]+u*x*l-z*d,a[1]+u*z*l+x*d]
   };
   const mid=tall?5.12+(h-5.12)/3:5.12;
   if(tall)wall(a,b,5.12,mid,tint,uv(480,152,36*cols,152));
   wall(a,b,mid,h,tint,uv(480,0,36*cols,304));
   wall(a,b,h,h+1.12,0x65778a);
   wall(pt(0,.3),pt(1,.3),h+3.85,h+4.85,0x98a6b7);
   wall(pt(0,.3),pt(1,.3),h+3.66,h+3.85,0x354459);
   for(let i=0;i<=cols;i+=cols%2?1:2){
     const l=i/cols,r=l+(cols===1 ? .22 : .32/cols);
     wall(pt(l,.3),pt(r,.3),5.12,h+4.85,0x99aabc);
     wall(pt(r,.3),pt(r),5.12,h+4.85,0x48566c);
   }
 }
 office(corner[0],corner[1],8,46.2,0xdadfea);
 office(corner[1],corner[2],1,46.2,0xffffff);
 office(corner[2],corner[3],4,46.2,0xa8b7d3);
 office([-15.93,-49.68],[-16.28,-70.24],6,41.8,0x9faec7);
 // Beyond the side street, stagger the two crowns so they separate
 // in the moving lane view. Entire footprint is inside the empty block.
 function wing(x,X,z,h){
   const corners=[[x,z],[X,z],[X,-109],[x,-109]];
   addPoly?.(corners.map(([u,v])=>{
     const [a,,b]=point([u,0,v]);return [a,b]
   }),3.08+h+1.12);
   const tall=h>60;
   office(corners[0],corners[1],8,h,tall?0xe1e8f5:0xd6c7bd,tall);
   office(corners[1],corners[2],6,h,tall?0xa3b4cc:0xa6a2ad,tall);
   for(let i=0;i<4;i++){
     const a=corners[i],b=corners[(i+1)%4];
     wall(a,b,-.65,5.12,0x617387,uv(480,52,288,25));
     if(i>1)wall(a,b,5.12,h+1.12,0x8295b4,uv(480,0,288,304));
   }
   slab(x,X,h+1.12,-109,z,0x334358)
 }
 wing(-79,-46,-84,75.3);
 wing(-45,-13,-90,51.8);
 q=deck;
 // Deck edge, thin open handrails and overhead wire supports.
 const beam=uv(0,0,480,72),shop=uv(0,72,480,232);
 for(const side of [-1,1]){
   const z=-10+4.75*side;
   for(let x=-30;x<70;x+=20)face(x,x+20,6.14,8.48,z,0xffffff,beam);
   for(const y of [8.48,8.91,9.35])face(-30,70,y,y+.075,z+.06*side,chrome);
   for(let n=-30;n<=70;n+=4)face(n,n+.095,8.41,9.42,z+.07*side,0x697a8b);
   train({quad:q,texture},side)
   for(let n=-28;n<70;n+=18){
     face(n,n+.18,8.45,14.4,z-.45*side,0x263447);
     if(side>0)cap(n,14.21,14.34,-14.4,-5.6,chrome);
     face(n,n+.07,14.39,16.11,z-.45*side,black)
   }
   for(const y of [13.2,14.4,15.96])face(-30,70,y,y+.055,z-.45*side,black);
   // Four recessed units below the longer north span. Vary the
   // shutters and spacing so they do not read as a row of lamps.
   const x=side*16.4;
   face(side<0?-30:x,side<0?x:30,-.4,6.14,-6.05,0xffffff,shop);
   face(side<0?x:30,side<0?-30:x,-.4,6.14,-13.95,0xb2bfd2,shop);
   cap(x,-.4,6.14,-10+3.95*side,-10-3.95*side,0xedddcd,uv(side>0?160:0,72,320,232));
   for(const edge of [-1,1]){
     const z=-10+4.75*edge;
     for(const u of (side>0?[16.4,30,47,59]:[16.4,30])){
       const a=side*u,b=side*(u+1.15),v=z+.3*edge;
       face(a,b,-.4,5.45,v,0x4e5965);
       cap(a,-.4,5.45,v,z-.91*edge,0x2b3946);
       cap(b,-.4,5.45,v,z-.91*edge,0x2b3946);
       face(a,b,-.4,1.1,v+.025*edge,0x707581);
       face(a-.64,b+.64,5.44,6.12,v,0x202934);
       face(a-.64,b+.64,5.45,5.57,v+.02*edge,0x576679);
     }
   }
   slab(x,x-side*.48,3.9,-13.96,-6.04,0x1a1d26);
   cap(x-side*.48,3.9,4.1,-13.96,-6.04,0x312b37);
   for(const v of [-12,-8])glow(x-.12*side,3.65,v,0xffc483,.93);
   for(const k of [21,26])glow(side*k,3.7,-5.95,0xffcba4,1.2)
 }
 for(const z of [-6.05,-13.95]){
   for(let x=30;x<47;x+=8.5)face(x,x+8.5,-.4,6.14,z,0x798597,uv(320,72,160,232));
   face(47,59,-.4,6.14,z,0xa2a7b7,uv(0,72,320,232));
   face(59,70,-.4,6.14,z,0x7e8796,uv(320,72,160,232))
 }
 for(const x of [-30,70]){
   cap(x,6.15,8.45,-14.75,-5.25,0x495a6a);cap(x,8.45,12.55,-13.55,-6.45,black);
   cap(x,-.4,6.15,-14.75,-5.25,0x393c4a);
 }
 slab(-30,70,6.14,-14.75,-5.25,0x111927);slab(-30,70,8.47,-14.75,-5.25,black);
 slab(-30,70,12.56,-13.55,-10.62,0x39475b);
 // Deep transverse webs, lamp housings and lower flanges.
 for(let i=0;i<7;i++){
   const z=-14.55+1.5*i;
   face(-16.4,16.4,5.76,6.14,z,0x1c2835);
   slab(-16.4,16.4,5.75,z-.12,z+.12,0x12202e);
   face(-16.4,16.4,5.74,5.79,z+.12,0x455263)
 }
 for(const z of [-13.77,-5.96])for(const x of [-11.5,-4.5,4.5,11.5]){
   slab(x-.69,x+.69,5.7,z-.19,z+.19,0x353336);
   slab(x-.57,x+.57,5.68,z-.13,z+.13,0xffe5b9);
   glow(x,5.58,z,0xffca8b,1.31)
 }
}
