// Four shopfronts in the PLATEAU block coordinate system. The performance
// posters, record covers and lit interiors are drawn locally on a single atlas.
import * as T from './three.js';
import {buildings,ground} from './geo.js';
export const replace=[873,525,2235,1053];
const W=2048,H=1152;
function paint(){
 const a=document.createElement('canvas');a.width=W;a.height=H;
 const c=a.getContext('2d',{alpha:false}),tiles={};
 let seed=744;const r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 function rect(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
 function disc(x,y,d,col){c.beginPath();c.arc(x,y,d,0,2*Math.PI);c.fillStyle=col;c.fill()}
 function title(str,x,y,w,h,col,font='900',family='Arial,sans-serif'){
   c.save();c.translate(x,y);c.fillStyle=col;c.textBaseline='middle';c.textAlign='center';
   c.font=font+' '+h+'px '+family;c.scale(w/Math.max(1,c.measureText(str).width),1);c.fillText(str,0,0);c.restore()
 }
 function wash(x,y,w,h,...colors){
   const g=c.createLinearGradient(x,y,x,y+h);
   colors.forEach((col,i)=>g.addColorStop(i/(colors.length-1),col));rect(x,y,w,h,g)
 }
 function tile(key,x,y,w,h,background,fn){
   tiles[key]=[x+2,y+2,w-4,h-4];c.save();c.translate(x,y);c.beginPath();c.rect(0,0,w,h);c.clip();
   rect(0,0,w,h,background);fn?.();c.restore()
 }
 // Recessed display windows, racks of jackets, shelving and reflections.
 tile('lobby',0,0,1024,384,'#141425',()=>{
   wash(0,0,1024,384,'#130e23','#764e44','#f4ce92','#8b6967','#343660');
   for(let i=0;i<12;i++){
     let x=i*86;
     rect(x,17,65,6,'#fff7ce');rect(x+7,32,52,4,'#ffeed2');rect(x+12,46,43,3,'#ffe3bf');
     if(i%4===0||i%4===3){
       rect(x,96,85,172,'#241832');
       for(let j=0;j<4;j++)for(let k=0;k<6;k++){
         rect(x+j*21,99+28*k,18,22,'hsl('+Math.floor(r()*360)+',36%,'+(r()*60+24)+'%)');
         rect(x+j*21,101+28*k,14,2,'#ddd5cd');rect(x+j*21,123+28*k,22,2,'#ffe6bd');
       }
     }else{
       rect(x+8,110,80,155,'#412f42');rect(x+10,115,75,4,'#f0bc6b');
       for(let j=0;j<10;j++)rect(x+j*7.6+12,127,6.7,66+r()*38,['#d8b898','#54405a','#a67272','#111b28'][j%4]);
     }
     rect(x,290,83,4,'#dfbb92');
     rect(x,0,83,384,i%2?'#23185444':'#3d6c9844');
     rect(x,0,4,384,'#101420');rect(x+4,0,1,384,'#afb7be');
   }
   for(let i=0;i<8;i++){let x=r()*1024;rect(x,64,r()*50,248,'#abbcff18')}
   rect(0,66,1024,6,'#222339');rect(0,355,1024,28,'#111422');
 });
 tile('office',0,384,1024,256,'#0c172a',()=>{
   for(let i=0;i<18;i++)for(let j=0;j<4;j++){
     const x=i*57,y=j*64,l=r()>.56;
     wash(x+2,y+4,54,51,l?'#b3d1de':'#28334c',l?'#58677a':'#182338','#111830');
     if(l){rect(x+8,y+11,40,3,'#ffefcf');rect(x+19,y+20,29,2,'#dcdacf')}
     for(let j=0;j<4;j++)rect(x+4+r()*39,y+27+r()*12,7,16,'#1217337f');
     rect(x+27,y+4,2,53,'#0d1730');rect(x+2,y+56,55,3,'#45516a')
   }
 });
 tile('stone',0,640,1024,256,'#414459',()=>{
   for(let i=0;i<32;i++)for(let j=0;j<8;j++){
     const n=Math.floor(r()*13);rect(32*i,32*j,31.5,31.5,'rgb('+(166+n)+','+(166+n)+','+(180+n)+')');
   }
   wash(0,0,1024,256,'#edf6ff20','#d5d9fa42','#52567945','#34375080');
 });
 tile('rib',0,896,1024,256,'#171722',()=>{
   for(let i=0;i<128;i++)rect(8*i,0,5,256,i%3?'#333745':'#292f39');
   wash(0,0,1024,256,'#030618a0','#38446108','#adadb52f')
 });
 const banner=(k,x,y,w,h,bg,t,ink,font='900',family,scale=.77)=>tile(k,x,y,w,h,bg,()=>{
   wash(0,0,w,h,'#00000055','#eeeeee05','#ffffff16','#00000042');
   c.shadowBlur=6;c.shadowColor=ink;title(t,w/2,h*.55,w*.895,h*scale,ink,font,family)
 });
 banner('record',1024,0,512,128,'#ffdc21','TOWER MUSIC','#cd1428','italic 900');
 banner('east',1536,0,512,128,'#090d15','Spotify  O-EAST','#c6ffef','bold',undefined,.6);
 banner('parco',1024,128,512,128,'#222530','P A R K O','#fffaf5','bold');
 banner('bunka',1536,128,512,128,'#3b3c52','文化の丘','#fff7e2','500','Georgia,serif');
 tile('disc',1024,256,256,256,'#151623',()=>{
   disc(128,128,124,'#ffe52d');disc(128,128,116,'#ce1226');disc(128,128,110,'#ffdb00');
   title('NO MUSIC,',128,97,195,54,'#b30a19','italic 900');
   title('NO LIFE.',128,155,178,54,'#b30a19','italic 900');
 });
 tile('eastArt',1280,256,256,256,'#10121a',()=>{
   for(let i=0;i<56;i++){
     c.save();c.translate(128,128);c.rotate(i*2.4);rect(35,-7,32+55*r(),3+14*r(),['#fc4a68','#1840f5','#e48029','#666783','#1edc7a'][i%5]);c.restore()
   }
   disc(128,128,74,'#11151b');title('Spotify',128,104,102,28,'#35e477');title('O-EAST',128,142,132,39,'white');
 });
 tile('live',1536,256,512,256,'#060925',()=>{
   for(let i=0;i<11;i++){
     c.save();c.translate(20+46*i,0);c.rotate((r()-.5)*.96);wash(-12,5,26,270,i%2?'#fc317f':'#14bfff','#3d1f9566');c.restore()
   }
   title('T O K Y O    L I V E',256,102,428,67,'white');title('MIDNIGHT  •  SHIBUYA',256,166,272,27,'#bffeff');
   for(let i=0;i<100;i++){let x=r()*512,y=218+r()*35;disc(x,y,11,'#081124');rect(x-10,y,20,45,'#081124')}
 });
 tile('fashion',1024,512,512,512,'#612c41',()=>{
   wash(0,0,512,512,'#14162c','#fa644a','#f0ac78');
   disc(303,245,201,'#fbd495');
   for(let i=0;i<12;i++){
     c.save();c.translate(320,344);c.rotate(i/5-1.3);wash(-40,-214,73,265,'#751839','#161527');c.restore()
   }
   title('É C L A T',252,365,416,80,'#fffcee','500','serif');title('S H I B U Y A',253,430,188,22,'white')
 });
 tile('posters',1536,512,512,512,'#090c1c',()=>{
   ['WAVE','JAZZ','echo','TOKYO','BLOOM','STAGE','DUO','RAIN'].forEach((s,i)=>{
     c.save();c.translate(i%4*128,Math.floor(i/4)*256);c.beginPath();c.rect(6,6,116,244);c.clip();
     let hue=37*i;wash(0,0,128,256,'#0d1825','hsl('+hue+',65%,53%)','#151525');
     for(let j=0;j<9;j++){disc(49+5*j,50+7*j,53-4*j,j%2?'#151531':'hsl('+(hue+67)+',77%,73%)')}
     title(s,64,158,98,35,'white');title('SHIBUYA',64,186,82,15,'#fffdd5');
     for(let j=0;j<6;j++)rect(21,206+4*j,r()*31+48,1,'#f7e8db');c.restore()
   })
 });
 banner('theatre',1024,1024,384,128,'#211b2b','PARKO 劇場','#fffaf1','700',undefined,.59);
 banner('duo',1408,1024,288,128,'#102347','duo MUSIC EXCHANGE','#deebff','bold',undefined,.46);
 banner('hall',1696,1024,304,128,'#282539','オーチャードホール','#fff0cc','500',undefined,.47);
 tile('solid',2000,1024,48,128,'#ffffff');
 // Letter tiles share the bottom margin of the ribbed wall swatch.
 'TOWERRECORDS'.split('').forEach((s,i)=>tile('char'+i,41*i,1112,39,39,'#ffd514',()=>title(s,19.5,21,29,37,'#bb1524','italic 900')));
 tiles.rib[3]-=43;
 const map=new T.CanvasTexture(a);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
 return {map,tiles}
}
const white=0xffffff;
function block(scene,mat,tiles,name,index){
 // Recess the lobby on the diagonal approach to the PARCO stop.
 const p=index===873?buildings[index].p.map(([x,z],i)=>[x,i===11||i===12?z-1.35:z]):buildings[index].p;
 const y0=ground(...p[0]);
 const verts=[],uv=[],color=[],idx=[],tint=new T.Color();
 function wall(a,b,c,d,t='solid',col=white){
   const n=verts.length/3;
   verts.push(...a,...b,...c,...d);
   let [x,y,w,h]=tiles[t];
   if(t==='solid'){x+=18;y+=52;w=h=2}
   const s=x/W,e=(x+w)/W,q=1-(y+h)/H,r=1-y/H;
   uv.push(s,q,e,q,e,r,s,r);
   idx.push(n,n+1,n+2);if(c!==d)idx.push(n,n+2,n+3);
   tint.set(col);for(let j=0;j<4;j++)color.push(tint.r,tint.g,tint.b);
 }
 // A local right-handed frame for each wall. U goes to the viewer's
 // right, V is the offset from the surveyed shop line towards the street.
 function face(A,B,base=y0){
   const dx=A[0]-B[0],dz=A[1]-B[1],L=Math.hypot(dx,dz),u=dx/L,v=dz/L;
   const pt=(x,y,z=0)=>[B[0]+x*u-v*z,base+y,B[1]+x*v+u*z];
   const panel=(x,y,w,h,z,t,col)=>wall(pt(x,y,z),pt(x+w,y,z),pt(x+w,y+h,z),pt(x,y+h,z),t,col);
   function box(x,y,w,h,z,d,col,t='solid',edge=0x373849){
     const a=pt(x,y,z),b=pt(x+w,y,z),c=pt(x+w,y+h,z),f=pt(x,y+h,z);
     const g=pt(x,y,z-d),i=pt(x+w,y,z-d),j=pt(x+w,y+h,z-d),k=pt(x,y+h,z-d);
     wall(a,b,c,f,t,col);wall(a,g,k,f,'solid',edge);wall(b,i,j,c,'solid',edge);
     wall(f,c,j,k,'solid',edge);wall(a,b,i,g,'solid',0x171c2d);
   }
   function cut(x,y,w,h,z,thick,col,t='solid'){
     wall(pt(x,y,z),pt(x+w,y+h,z),pt(x+w,y+h+thick,z),pt(x,y+thick,z),t,col)
   }
   // Warm downlights above deep, blue-tinted display glazing.
   function lobby(y,h,z=.1,shade=white){
     const n=Math.max(1,Math.round(L/14));
     for(let i=0;i<n;i++)panel(i*L/n,y,L/n,h,z,'lobby',shade);
     box(0,y+h-.23,L,.28,z+.51,.61,0x494759);
     const m=Math.round(L/3.75);
     for(let i=0;i<=m;i++)box(i*L/m-.085,y,.17,h,z+.15,.21,0x606675);
     for(let i=0;i<m;i++)panel((i+.12)*L/m,y+h-.36,L/m*.76,.068,z+.27,'solid',0xffe6ad)
   }
   function boards(x,y,w,h,z){
     box(x-.13,y-.12,w+.26,h+.24,z,.2,0x070c19);
     panel(x,y,w,h,z+.023,'posters')
   }
   return {pt,L,panel,box,cut,lobby,boards}
 }
 function edge(i,base=y0){return face(p[i],p[(i+1)%p.length],base)}
 function hull(poly,bottom,top,col,t='solid',roof=0x2a2f43){
   const list=poly.map(a=>new T.Vector2(...a));
   const lift=([x,z])=>[x,y0+top,z];
   for(let [i,j,k] of T.ShapeUtils.triangulateShape(list,[])){
     const a=lift(poly[i]),b=lift(poly[j]),c=lift(poly[k]);wall(a,b,c,c,'solid',roof)
   }
   const faces=[];
   for(let i=0;i<poly.length;i++){
     const F=face(poly[i],poly[(i+1)%poly.length]),{panel,L}=F;
     const n=t==='office'?Math.max(1,Math.round(L/31)):1;
     for(let j=0;j<n;j++)panel(j*L/n,bottom,L/n,top-bottom,0,t,col);
     faces.push(F)
   }
   return faces
 }
 function finish(){
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(verts,3));
   g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
   g.setAttribute('color',new T.Float32BufferAttribute(color,3));
   g.setIndex(idx);g.computeBoundingSphere();
   const m=new T.Mesh(g,mat);m.name=name;scene.add(m)
 }
 return {p,edge,face,hull,wall,finish,y0}
}

function parco(b){
 const {p,edge,face,hull}=b;
 // The glass office tower is inset from the multi-level shopping terrace.
 const tower=[[-8,-288],[44,-291],[47,-251],[4,-243]];
 const base=hull(p,-3,36.5,0x283044,'rib');
 for(let j=0;j<2;j++){
   const y=40+j*19,faces=hull(tower,y,y+19,0xc4d4eb,'office');
   for(const {L,panel,box} of faces){
     for(let i=0;i<5;i++)panel(0,i*4.75+y-.16,L,.28,.03,'solid',0x424959);
     for(let i=0;i<15;i++)box(i*L/15,y,.09,19,.11,.15,0x606674);
   }
 }
 hull([[-4,-285],[42,-287],[43,-255],[8,-248]],78,80.4,0x495369,'rib');
 hull([[-11,-289],[48,-292],[56,-268],[40,-249],[2,-237]],36,40,0x596874,'office');
 // The glowing terrace lines climb in opposite directions around
 // staggered chalk-white projecting volumes.
 const levels=[[6.7,14.4],[15.9,24.5],[25.8,36.1]];
 function stack(F,sign,stairs,flip=false){
   const {L,panel,box,cut}=F;
   F.lobby(-.45,6.95);
   for(let j=0;j<3;j++){
     const [y,top]=levels[j],h=top-y,z=.5+j*.16;
     const right=Boolean(j%2)!==flip;
     const w=L*(j===1?.69:.84),x=right?L-w:0;
     panel(0,y-.22,L,h+1.32,.06,'office',0x97c3e0);
     box(x,y,w,h,z,z+.13,j===1?0xe0ddf6:0xfffdff,'stone',0x666a78);
     if(w>18){
       box(x+w*.54,y+.1,.13,h-.2,z+.02,.085,0x525665);
       panel(x+.03,y+h*.58,w-.06,.044,z+.025,'solid',0x888799)
     }
     const end=right?0:w;
     if(j<2){
       box(end,top-.12,L-w,.24,z+.07,z+.1,0x636776);
       panel(end,top-.02,L-w,.08,z+.09,'solid',0xffdeb5);
       for(let k=.4;k<L-w;k+=1.6)panel(end+k,top,.07,1,z+.08,'solid',0x97aab3);
       panel(end,top+.94,L-w,.08,z+.08,'solid',0xb6becd);
     }
     if(j===0&&sign){
       const labelW=Math.min(w*.84,15.5);
       box(x+(w-labelW)/2,y+1.4,labelW,Math.min(4,labelW*.28),z+.16,.2,white,'parco');
     }
     if(j===2&&sign)panel(x+w*.18,y+2,w*.64,4.5,z+.046,'parco');
     if(j===1&&stairs&&L>=24){
       const sx=L*.12,sw=L*.55;
       cut(sx,y-.9,sw,h+.46,z+.18,1.9,0x494f5c);
       cut(sx,y-.21,sw,h+.46,z+.21,.19,0xffd89b);
       cut(sx,y+.8,sw,h+.46,z+.22,.085,0xcfd2da);
       for(let i=0;i<25;i++)panel(sx+i*sw/25,y-.2+i*(h+.46)/25,.064,1,z+.216,'solid',0xa6b0b4)
     }
   }
   if(stairs&&L>30){
     const x=L*.6;
     box(x,7.05,Math.min(9,L*.27),10.9,1.005,1.05,white,'fashion');
     box(.2,4.93,11,1.24,.74,.7,white,'theatre');
   }
   box(0,36.2,L,.3,.71,.86,0xaca9bd);
   panel(0,36.15,L,.093,.73,'solid',0xfce0bf);
 }
 for(const i of [0,3,4,5,7,11,13])stack(base[i],i!==0&&i!==7,i===0||i===3||i===4||i===13,i===3||i===5);
 // Corner and return lights extend out of sight of the main junction.
 for(let i of [1,2,6,8,9,10,12]){
   const {panel,L}=edge(i);
   panel(0,-.4,L,6.85,.07,'lobby',0xb1bdcd);
   for(const [y,top] of levels)panel(0,y,L,top-y,.08,'stone',0xafb6c5)
 }
 b.finish()
}

function records(b){
 const {p,hull}=b;
 const faces=hull(p,-1.8,33.4,0x687084,'rib');
 hull([[226,-265],[243,-265],[243,-246],[226,-246]],33.4,39.6,0x474862,'rib');
 const yellow=0xffd21c;
 for(const i of [6,11,14,15]){
   const F=faces[i],{L,box,panel}=F;
   F.lobby(-.4,4.86);
   for(let j=0;j<7;j++){
     panel(0,4.6+4.04*j,L,3.1,.09,'office',j%3===0?white:0x9bacc0);
     box(0,7.65+4.04*j,L,.85,.24,.28,i===15||i===6?0xa2a1a5:0x71747f)
   }
   if(i===11)continue;
   box(.05,4.32,L-.1,1.84,.57,.62,white,'record');
   box(.06,30,L-.12,3.52,.5,.54,white,'record');
   for(let x of [.1,L-1.1])box(x,.08,.95,33.4,.38,.43,yellow,'solid',0x8b5c1a);
 }
 const {L,panel,box,boards}=faces[15];
 // Irregular mirrored west front, banner wall, yellow marquee and the
 // characteristic round NO MUSIC, NO LIFE. medallion at the junction.
 box(1.1,6.18,6.3,23.8,.43,.48,0xffd414);
 box(7.36,6.15,20.25,23.85,.47,.55,0xf7c713);
 box(8.21,7.36,13.92,9.38,.62,.28,0x161923);
 panel(8.4,7.57,13.53,8.99,.65,'live');
 panel(8.48,17.34,13.27,12.11,.51,'posters');
 panel(22.7,6.85,4.17,22.34,.51,'office');
 for(let i=0;i<5;i++)panel(22.51,7.7+4*i,4.45,.29,.57,'solid',0xffd81a);
 box(.47,12.39,7.3,7.3,.72,.5,white,'disc');
 panel(1.92,7.18,4.66,4.7,.45,'posters');
 box(.72,21.06,6.22,7.67,.59,.21,white,'fashion');
 for(let i of [1.5,18.4,23.05])boards(i,.46,3.55,3.45,.32);
 box(5.64,3.84,11.77,.4,1.19,1.24,yellow);
 for(let i=0;i<5;i++)panel(6.1+i*2.26,3.69,1.45,.135,1.1,'solid',0xfff3bd);
 // Projecting double-sided blade visible looking up the street.
 const blade=b.face([222,-242],[220.19,-242]);
 const back=b.face([220.19,-242.34],[222,-242.34]);
 blade.box(0,6.7,blade.L,15,.03,.37,yellow);
 const words='TOWERRECORDS';
 for(let i=0;i<words.length;i++){
     blade.panel(.15,20.36-i*1.16,1.53,1.08,.06,'char'+i);
     back.panel(.15,20.36-i*1.16,1.53,1.08,.06,'char'+i);
 }
 b.finish()
}

function liveHouse(b){
 const {p,hull,face}=b;
 const mass=p.map(s=>s.slice());
 // Two entrances in a narrow L-shaped court. Set the concrete wall
 // behind the line of balconies to give the steel stair its own recess.
 const inner=face(p[3],p[4]);
 const recess=(x,z)=>{const [u,,v]=inner.pt(x,0,z);return [u,v]};
 mass.splice(4,0,recess(inner.L,-2.25),recess(0,-2.25));
 const f=hull(mass,-1.6,18.45,0x9794aa,'rib');
 hull([[-267,89],[-243,96],[-250,114],[-267,111]],18,19.8,0x191f32);
 for(const {L,panel,box} of f){
   if(L<3)continue;
   panel(0,-1.1,L,8.6,.05,'stone',0x3b3d4b);
   for(let i=0;i<L;i+=2.96)panel(i,3,.1,15.25,.104,'solid',0x161d2a);
   box(.024,17.94,L-.048,.45,.19,.28,0x333c47);
   panel(.1,17.86,L-.2,.055,.15,'solid',0x636578)
 }
 function mainFront(F,isCourt){
   const {L,panel,box,boards,cut}=F;
   panel(.3,0,L-.6,5.15,.125,'rib',0x444555);
   box(.35,5.26,L-.7,.5,isCourt?2.26:.54,isCourt?2.28:.63,0x36374c);
   const signWidth=Math.min(12,L*.86),offset=(L-signWidth)/2;
   box(offset,5.78,signWidth,2.07,isCourt?2.25:.35,isCourt?2.26:.4,white,'east');
   for(let i=0;i<7;i++){
     const x=.6+(L-1.2)*i/7;
     panel(x,5.15,.4,.09,isCourt?2.16:.46,'solid',i%2?0x25f5a8:0xe4edff);
   }
   if(isCourt){
     for(let j=0;j<21;j++){
       const x=.46+j*.37,y=j*.222;
       box(x,y,.367,.24,1.98,1.86,0x595c6d);
       panel(x,y+.19,.37,.024,2.01,'solid',0xbfc1c3)
     }
     for(let j=0;j<3;j++){
       let z=.33+.8*j;
       cut(.33,1.27,7.86,4.54,z,.08,0xe3e4d9);
       for(let k=0;k<11;k++)panel(.33+k*.73,.1+k*.427,.045,1.21,z,'solid',0xb5b5be)
     }
     boards(L-5.4,.78,4.7,3.63,.42);
     box(.35,8.23,L-.7,8.28,.32,.54,white,'eastArt');
     for(let i of [.07,8.35,L-.34])box(i,-.08,.23,5.24,2.1,1.95,0x5c6075);
   }else{
     boards(.54,.53,L*.42,3.78,.4);
     panel(L*.51,.05,L*.46,4.45,.27,'lobby',0x7f87a1);
     box(1.2,8.42,L*.48,8.87,.32,.43,white,'eastArt');
     boards(L*.59,8.41,L*.355,8.42,.23)
   }
 }
 mainFront(f[4],true);
 // The club below occupies the other face of the same building.
 const flank=f[6];
 flank.lobby(.54,4.62,.19,0x878aa6);
 flank.box(.4,4.62,flank.L-.8,1.85,.48,.52,white,'duo');
 flank.boards(.53,7,flank.L*.51,5.9,.21);
 flank.panel(flank.L*.59,7.05,6.55,6,.2,'live');
 flank.box(2.2,13.62,flank.L-4.4,2.98,.31,.38,white,'east');
 // The dark side wall is visible for several seconds on the approach.
 const west=f[8];
 west.boards(2,1.49,8.8,5.3,.2);
 west.box(12,4.6,14,2.72,.31,.38,white,'east');
 west.panel(25.82,7.64,9.95,9.84,.16,'eastArt');
 f[1].boards(4,2.59,10,5.7,.22);
 b.finish()
}

function culture(b){
 const {p,hull,edge,wall}=b;
 // The supplied footprint also contains the former Tokyu department
 // store. Keep that wing visibly distinct from the concert hall.
 // Street widening on the east side overlaps the original department
 // store eaves. Recess those bays behind the current kerb.
 const shell=p.map(([x,z],i)=>{
   if(i<23||i>35)return [x,z];
   const d=i>=29&&i<=32?3.65:1.85;
   return [x-d*.86,z+d*.51];
 });
 const outer=hull(shell,-1.5,26,0x8d8a92,'stone');
 hull([[-267,-170],[-227,-185],[-200,-147],[-247,-112]],26,35,0x858a9d,'stone');
 hull([[-314,-128],[-267,-161],[-243,-122],[-281,-90]],26,37.4,0xa9aaba,'stone');
 for(let i=0;i<outer.length;i++){
   const F=outer[i],{L,panel,box}=F;
   if(i>22&&i<40){
     panel(0,5.52,L,20.6,.04,'rib',0x918289);
     for(let x=.22;x<L;x+=1.56)box(x,5.64,.36,20.07,.3,.32,0x8f8382);
     if(L>4){
       F.lobby(-.6,5.83,.15,0xbdafa4);
       box(.01,5.12,L-.02,.53,.84,.93,0x635453);
       panel(.06,5,L-.12,.07,.74,'solid',0xffdfad)
     }
   }else{
     const curve=i>0&&i<10;
     panel(0,6,L,20,.065,'stone',curve?0xb4bccd:0xb7b6bc);
     for(let y of [6,9.38,14.81,20.14,25.8]){
       panel(0,y-.22,L,.19,.21,'solid',0x46465a);
       if(L>.83)box(.01,y,L-.02,.12,.29,.33,0xa7b0be)
     }
     if(L>1.7){
       panel(0,.35,L,5.45,.088,'office',0x99a5b3);
       for(let x=.36;x<L;x+=2.6)box(x,.19,.25,5.86,.36,.41,0xa5a4a9);
     }
   }
 }
 const front=outer[11],{panel,box,L}=front;
 // Orchard Hall's north side overlooks a narrow road sloping along
 // the ribbed silver wall. The blade and marquee sit above driver height.
 front.lobby(1.52,4.83,.44);
 for(let i=0;i<8;i++){
   const x=3.3+8.7*i;
   box(x,1.55,.43,20.8,.66,.72,0xb5bac5);
   panel(x+.58,7.34,7.06,13.2,.18,'rib',0x838599);
   if(i!==0&&i!==1&&i!==2)front.boards(x+1.31,2.46,5.61,2.9,.83)
 }
 box(.2,5.82,23.52,.55,1.91,1.96,0xbbb8be);
 for(let i=0;i<19;i++)panel(.87+1.15*i,5.7,.55,.09,1.8,'solid',0xffd7a7);
 box(.44,6.44,16.16,3.16,.81,.88,white,'bunka');
 box(16.75,6.44,9.7,2.2,.81,.88,white,'hall');
 box(L-15.84,6.36,15.08,3.19,.84,.89,white,'bunka');
 box(L-11.15,4.4,10.12,1.77,.89,.92,white,'hall');
 // A curved marquee above glass doors and vertical mullions.
 function canopy(F,x,w,y,reach){
   const pt=F.pt;
   for(let j=0;j<18;j++){
     const t=j/18,u=(j+1)/18,lo=x+w*t,hi=x+w*u,z=.53+reach*Math.sin(t*Math.PI),k=.53+reach*Math.sin(u*Math.PI);
     const a=pt(lo,y,z),d=pt(hi,y,k);
     wall(a,d,pt(hi,y+.49,k),pt(lo,y+.49,z),'solid',0xb2b4bf);
     wall(a,d,pt(hi,y,.09),pt(lo,y,.09),'solid',0x484b5d);
     wall(a,d,pt(hi,y-.09,k),pt(lo,y-.09,z),'solid',0xffe4ab);
   }
 }
 canopy(front,0,24,6,2.32);canopy(front,L-16.4,16.16,6,1.88);
 // Southern entrance: two convex, finely jointed pearl-tile wings
 // flank the glazed central spine. Each segment follows an arc in plan.
 const south=outer[0];
 south.lobby(.14,6.46,.45);
 for(const side of [-1,1]){
   const x=25.8+side*6.84;
   for(let i=0;i<16;i++){
     const a=i*Math.PI/32,b=(i+1)*Math.PI/32;
     const curve=(angle,h)=>south.pt(x+side*15*(1-Math.cos(angle)),h,.41+3.21*Math.sin(angle));
     for(let j=0;j<4;j++){
       const y=5.82+5.52*j;
       const col=new T.Color(0xf1eff3).multiplyScalar(.39+Math.cos(a-.85)*.51).getHex();
       wall(curve(a,y),curve(b,y),curve(b,y+5.38),curve(a,y+5.38),'stone',col);
       wall(curve(a,y+5.38),curve(b,y+5.38),curve(b,y+5.52),curve(a,y+5.52),'solid',0x404556)
     }
   }
 }
 south.panel(18.85,6.8,13.91,19.46,.47,'rib');
 for(let x=19.18;x<32.61;x+=.45)south.box(x,6.59,.091,19.7,.74,.29,0x98959f);
 canopy(south,11.35,29.35,6,3.47);
 south.box(17.72,6.55,16,3.12,1.06,.62,white,'bunka');
 south.boards(3.96,.71,7.68,4.62,.7);
 south.boards(39.85,.71,7.68,4.62,.7);
 const shop=outer[38];
 shop.box(2,5.98,17.94,3.18,.83,.92,white,'bunka');
 shop.boards(22.66,6.12,11.67,6.8,.83);
 b.finish()
}

export function retailFronts(scene){
 const {map,tiles}=paint(),mat=new T.MeshBasicMaterial({map,vertexColors:true,side:T.DoubleSide});
 const names=['渋谷PARKO','タワー音楽館','音の館 EAST','文化の丘'];
 [parco,records,liveHouse,culture].forEach((build,i)=>build(block(scene,mat,tiles,names[i],replace[i])));
}
