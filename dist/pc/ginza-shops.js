import {slicedPaint} from './facade-jobs.js';
// Window elevations. Painted once at atlas resolution, including light in the
// reveals, displays and reflected street lamps. All dimensions are local.
export const paintShop=slicedPaint(function*(g,id,w,h){
 const nair=id==='nair',iwate=id==='iwate';
 const [W,H]=nair?[1180,1520]:iwate?[2400,825]:[1240,880];
 g.save();g.scale(w/W,h/H);
 let seed=4511;
 const r=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 const rect=(x,y,a,b,c)=>{g.fillStyle=c;g.fillRect(x,y,a,b)};
 const grad=(x,y,a,b,c,d,e)=>{let p=g.createLinearGradient(x,y,a,b);p.addColorStop(0,c);if(e)p.addColorStop(.52,e);p.addColorStop(1,d);return p};
 const v=(y,h,a,b,c)=>grad(0,y,0,y+h,a,b,c),u=(x,w,a,b,c)=>grad(x,0,x+w,0,a,b,c);
 function oval(x,y,rx,ry,c){g.fillStyle=c;g.beginPath();g.ellipse(x,y,rx,ry,0,0,Math.PI*2);g.fill()}
 function glow(x,y,a,b,col){g.save();g.translate(x,y);g.scale(a,b);let q=g.createRadialGradient(0,0,0,0,0,1);q.addColorStop(0,col);q.addColorStop(1,col.slice(0,7)+'00');oval(0,0,1,1,q);g.restore()}
 function poly(col,...pts){g.fillStyle=col;g.beginPath();for(let i=0;i<pts.length;i+=2)g.lineTo(pts[i],pts[i+1]);g.closePath();g.fill()}
 function text(s,x,y,px,c,limit=1e4,f='sans-serif',bold=800){
   g.fillStyle=c;g.textAlign='center';g.textBaseline='middle';g.font=bold+' '+px+'px '+(f==='serif'?'"Hiragino Mincho ProN","Yu Mincho","Noto Serif CJK JP",serif':'"Hiragino Sans","Yu Gothic","Noto Sans CJK JP",sans-serif');g.fillText(s,x,y,limit);
 }
 function pane(x,y,w,h,draw){
   g.save();g.beginPath();g.rect(x,y,w,h);g.clip();g.translate(x,y);draw(w,h);g.restore()
 }
 function metal(x,y,w,h,brass=false){
   rect(x,y,w,h,u(x,w,'#14192b','#141627',brass?'#e7bd74':'#b5b8c2'));
   rect(x+1,y,2,h,brass?'#ffdda4':'#ebe6d7');rect(x+w*.69,y,w*.22,h,'#111222ae')
 }
 function lamp(x,y,s=1){
   oval(x,y,20*s,9*s,'#261c1c');glow(x,y,95*s,63*s,'#ffde8899');oval(x,y,14*s,5*s,'#fffdec')
 }
 function glass(x,y,w,h){
   pane(x,y,w,h,()=>{
     rect(0,0,w,h,v(0,h,'#181f358c','#090f22a0','#52718b31'));
     poly('#a9e1ff20',-.45*w,0,.2*w,0,.71*w,h,.48*w,h);
     poly('#d1ecff17',.3*w,0,.35*w,0,.85*w,h,.76*w,h);
     for(let i=0;i<11;i++){
       let x=r()*w,y=(.08+.60*r())*h;
       rect(x,y,4+r()*16,1+r()*4,r()<.6?'#ecfffa88':'#fdb8a16c');
     }
     rect(0,0,w,14,'#03091358');rect(0,0,3,h,'#fefde883');
   })
 }
 function bag(x,y,s,c){
   g.strokeStyle='#ffdd9a';g.lineWidth=2;g.beginPath();g.arc(x,y-s*.7,s*.22,Math.PI,Math.PI*2);g.stroke();
   rect(x-s*.5,y-s*.7,s,s*.7,v(y-s*.7,s*.7,c,'#372027',c));rect(x-s*.4,y-s*.52,s*.8,2,'#e7ba8c');rect(x-3,y-s*.55,6,7,'#ffe2aa')
 }
 function cane(x,y,h,angle,s){
   g.save();g.translate(x,y);g.rotate(angle);g.scale(s,s);
   const a=['#4f281b','#191626','#954626','#571d17','#1b161b','#60595a'][Math.floor(r()*6)];
   rect(-4,-h,8,h,u(-4,8,'#211217',a,'#ce9e6d'));rect(-5,-h+9,10,6,'#f4ce7e');rect(-5,-9,10,10,'#18111a');
   const stroke=(color,b)=>{g.lineWidth=b;g.strokeStyle=color;g.stroke()};
   g.lineCap='round';g.beginPath();g.moveTo(0,-h+6);g.bezierCurveTo(0,-h-19,-29,-h-17,-24,-h+2);
   stroke('#150e11',12);stroke(r()<.35?'#cc9955':a,9);g.translate(0,-3);stroke('#ffdca6',2);g.restore()
 }
 function rack(x,y,w,n,height,s){
   rect(x,y-height*s,w,height*s,v(y-height*s,height*s,'#edc78f','#3b2321','#8e5d40'));
   for(let i=0;i<n;i++)cane(x+(i+.5)*w/n,y,height*(.88+r()*.16),(r()-.5)*.15,s);
   for(let f of [.11,.62]){rect(x,y-height*s*f,w,8,'#3c251e');rect(x,y-height*s*f,w,3,'#daae6f')}
   rect(x-3,y,w+6,18,v(y,18,'#ffe6ab','#2b2020','#906745'))
 }
 function bloom(x,y,size,col){
   for(let i=0;i<6;i++)oval(x+Math.cos(i*1.047)*size*.48,y+Math.sin(i*1.047)*size*.48,size*.51,size*.46,col);
   oval(x,y,size*.32,size*.3,'#f7cd71')
 }
 function frame(x,y,w,h){
   for(let f of [x,x+w-13])metal(f,y,13,h);
   for(let f of [y,y+h-10])rect(x,f,w,10,v(f,10,'#afb4bf','#0e1721'))
 }
 function* takagen(){
   const top=263,bot=H-44;
   rect(0,0,W,H,v(0,H,'#202237','#625454','#f4d8ac'));
   rect(0,H-74,W,74,v(H-74,74,'#ceae84','#30313f','#716f72'));
   for(let k=0;k<W;k+=104)rect(k,H-64,1,64,'#151f2855');
   const divs=[111,406,668,927,1137];
   yield;
   pane(divs[0],top,divs[4]-divs[0],bot-top,(w,h)=>{
     rect(0,0,w,h,v(0,h,'#796245','#e2bc92','#fff3d7'));
     for(let j=0;j<5;j++)rect(0,20+j*31,w,2,'#c4905759');
     for(let i=0;i<10;i++){lamp(i*98+40,28,.95);lamp(i*98+12,92,.65)}
     rect(0,121,w,26,'#403127');rect(0,149,w,6,'#ffdf90');glow(w*.5,160,w*.86,140,'#fff3c4cf');
     for(let j=0;j<6;j++){
       let x=j*w/6;metal(x,155,10,242,true);rack(x+9,353,w/6-11,10,185,.89);
       for(let i=0;i<3;i++)bag(x+26+i*50,410,41,i%2?'#91544a':'#84422e')
     }
     poly('#432824',0,410,w,410,w,h,0,h);poly('#c3a377',w*.44,410,w*.63,410,w*.78,h,w*.27,h);
     rect(0,180,300,h-180,v(180,h-180,'#eac990','#6d4423','#ffc997'));
     rack(12,h-36,265,14,299,1.02);rack(w-188,h-33,184,8,316,1.02);
     for(let k of [0,150]){rect(k,390,120,62,'#eaebdf');text('GINZA',k+60,410,14,'#342126');text('雨音堂',k+60,435,18,'#342126')}
     for(let x=44;x<w;x+=195)glow(x,54,90,115,'#ffefd999')
   });
   for(let k=0;k<4;k++){
     const x=divs[k],w=divs[k+1]-x;
     glass(x,top,w,bot-top);frame(x,top,w,bot-top);
     if(k===1||k===2){
       const handle=k===1?x+w-43:x+32;
       metal(handle,top+218,10,128,true);rect(x+12,top+284,w-24,11,'#e5e2d5a1');
       text('自動',x+w*.5,top+291,10,'#3f3b3d');
     }
   }
   rect(divs[0],top+88,divs[4]-divs[0],8,'#252836');
   yield;
   for(let x of [0,1135]){
     rect(x,0,108,bot,u(x,108,'#514c50','#171d27','#8a7b72'));for(let i=0;i<bot;i+=113)rect(x,i,108,2,'#2b2832')
   }
   rect(0,0,W,246,v(0,246,'#121a27','#736b66','#44434b'));
   for(let i=0;i<4;i++)rect(0,21+i*33,W,2,'#14161ebe');
   rect(103,23,1034,141,'#2f3039');rect(111,31,1018,122,v(31,122,'#88a8b0','#a8c5c1','#e9edd4'));
   text('G I N Z A',625,53,26,'#31282e',370,'serif');text('雨 音 堂',620,110,72,'#1d1e24',575,'serif');
   for(let i=0;i<6;i++)lamp(155+i*180,220,1.05);
   rect(448,821,448,59,'#213958');text('GINZA　雨音堂',672,848,23,'#ddd9aa');
   yield;
   for(let x of [163,342,981,1094]){
     rect(x-38,692,76,130,v(692,130,'#c3934b','#4b3230'));
     for(let j=0;j<19;j++)oval(x+(r()-.5)*134,693-r()*112,12,42,'#335538');
     for(let j=0;j<32;j++)bloom(x+(r()-.5)*151,633-r()*146,11+r()*14,j%4?'#ece1dc':'#d08283')
   }
   rect(0,H-9,W,9,'#242532');
 }
 function* curry(){
   rect(0,0,W,H,v(0,H,'#99625e','#f4d6a1','#de9e71'));
   for(let y=0;y<H;y+=49){
     rect(0,y,W,3,'#36202473');rect(0,y+3,W,1,'#efb67b5f');
     for(let x=(y%98?0:48);x<W;x+=97)rect(x,y,2,49,'#432732a1');
   }
   for(let x of [17,1107]){
     rect(x,0,52,H,'#4f2f2b');metal(x+9,0,31,H,true);
     for(let y=18;y<H;y+=53)rect(x+3,y,44,7,'#b89355')
   }
   yield;
   // Recessed dining windows and the illuminated, tiered Indo-Saracenic arch.
   function arch(stroke,color){
     g.lineWidth=stroke;g.strokeStyle=color;
     g.beginPath();g.moveTo(132,662);g.lineTo(132,392);
     g.bezierCurveTo(128,368,160,333,251,282);
     g.bezierCurveTo(242,216,536,149,590,53);
     g.bezierCurveTo(653,149,938,216,929,282);
     g.bezierCurveTo(1020,333,1052,368,1048,392);g.lineTo(1048,662);
     if(!stroke){g.fillStyle=color;g.fill()}else g.stroke()
   }
   arch(0,'#3e201d');arch(70,'#492a2c');
   rect(219,293,742,323,v(293,323,'#ffcc80','#572221','#b84623'));
   for(let i=0;i<10;i++){
     let x=222+i*74;
     rect(x,291,8,320,'#2f1d1c');rect(x,347,72,231,u(x,72,'#431a20','#622220','#ffa44b'));
     lamp(x+38,322,.75)
   }
   yield;
   glass(208,286,766,324);frame(207,286,766,324);
   for(let k=0;k<4;k++){
     g.save();g.translate(590,630);g.scale(1-k*.032,1-k*.032);g.translate(-590,-630);
     arch(12,['#e24443','#45e99f','#5c9fee','#ff904c'][k]);arch(4,'#fff7cdb3');g.restore()
   }
   for(let i=0;i<5;i++){
     yield;
     let x=242+172*i;
     rect(x-33,560,66,57,'#72282a');
     for(let j=0;j<20;j++)oval(x+(r()-.5)*124,563-r()*69,14,20,j%2?'#375b3d':'#1b3226');
     for(let j=0;j<19;j++)bloom(x+(r()-.5)*118,552-r()*82,5+9*r(),['#ce4262','#f59475','#ffe09d'][j%3])
   }
   for(let i=0;i<33;i++)rect(160+i*27,537,7,90,'#251e25');
   rect(151,527,891,11,'#382c2d');rect(0,614,W,61,v(614,61,'#ea9a5d','#2d1520','#985031'));
   yield;
   function lantern(x,y,scale){
     g.save();g.translate(x,y);g.scale(scale,scale);
     rect(-2,-113,4,46,'#d5a35e');
     poly('#dfa04c',-41,-46,0,-81,41,-46,41,52,0,82,-41,52);
     rect(-36,-41,72,89,u(-36,72,'#dd7323','#e56d26','#fff4a2'));
     for(const side of [-1,1])rect(side*19-2,-43,4,92,'#ad5e25');
     poly('#8e381d',-10,16,0,-28,10,16,0,32);
     poly('#fff9ad',-5,14,0,-9,5,14,0,25);
     oval(0,88,6,8,'#ffe694');g.restore()
   }
   // The two awnings, shop windows and flanking service bays share the
   // existing 912 × 1175 sheet. Leave gutters for linear filtering.
   rect(0,614,W,14,'#573331');
   for(let k=0;k<32;k++){
     const x=k*W/32;
     rect(x,630,W/32+1,27,k%2?'#fff0c5':'#ad412d');
     rect(x,650,W/32+1,7,'#451b23a8')
   }
   rect(0,659,W,232,v(659,232,'#79212e','#b43121','#de4733'));
   for(let j=1;j<8;j++){
     const x=j*W/8;
     rect(x,660,2,224,'#460c214d');rect(x+2,660,1,224,'#ffd58552')
   }
   yield;
   for(let i=0;i<820;i++)rect(r()*W,665+r()*210,2,1,'#ffe9b01d');
   for(const x of [16,1160])rect(x,662,4,225,'#ffd695');
   yield;
   for(const d of [5,0])text('雨灯スパイス亭',588+d,766+d,92,d?'#612338':'#fff0bb',900,'serif');
   text('AMATO  SPICE  HOUSE',590,843,40,'#fff1c1',776,'serif');
   for(const x of [96,1084])lantern(x,770,.8);
   rect(0,870,W,4,'#ffdeb2');
   for(let j=0;j<44;j++)rect(j*W/44,875,W/44+.5,15,j%2?'#fff6d2':'#438049');

   yield;
   // A shop with one recessed entrance on the left and one lit notice
   // window on the right. Narrow brass rails stand in front of the glass.
   rect(0,896,851,624,'#412528');
   rect(10,900,839,602,v(900,602,'#27141e','#52322a','#f69b4c'));
   rect(128,936,697,42,'#402025');
   for(let j=0;j<7;j++)lamp(162+j*103,954,.86);
   for(let x=164;x<819;x+=53){
     rect(x,1003,4,224,'#ffe8a567');
     rect(x+6,1010,39,151,u(x,51,'#6c1b29','#a5462b','#fcaf5c'));
   }
   for(const x of [188,282,393,530,681,785]){
     glow(x,1046,85,132,'#ffb342bd');
     rect(x,987,3,58,'#451810');
     oval(x+1,1048,17,13,'#ffe393');oval(x,1050,12,8,'#fffadc');
     rect(x-60,1232,106,68,'#5f1f1e');rect(x-58,1233,102,5,'#ff9a49');
     rect(x-42,1252,94,10,'#ffe2a6');
     rect(x-29,1256,54,68,'#372334');
   }
   poly('#da874a',239,1288,302,1288,419,1453,154,1453);
   yield;
   for(const [x,w] of [[132,296],[440,380]]){
     glass(x,922,w,536);frame(x,922,w,536);
     for(const y of [977,1432])rect(x,y,w,10,'#463331')
   }
   text('HOUSE SPICES',279,1109,23,'#fffad7',246,'serif');
   text('AMATO',279,1155,48,'#fff1bd',191,'serif');
   rect(224,1204,117,53,'#ebcf94');rect(228,1208,109,45,'#892633');
   text('OPEN',281,1230,30,'#fffdde',96,'serif');
   rect(161,1371,230,42,'#453135b0');
   text('今月のカレー',276,1392,21,'#ffe9b4',204);
   rect(125,1457,305,60,v(1457,60,'#a44431','#3e1f24'));
   rect(445,1442,406,73,'#57262c');
   for(let x=450;x<835;x+=20)rect(x,1452,3,58,'#ad8356');

   yield;
   // The same brass spice lantern lights the door and the awning.
   rect(3,900,121,611,u(3,121,'#2a1e26','#5a2928','#e4ae63'));
   glow(65,1174,70,179,'#ffde75cd');
   oval(64,1206,49,128,'#71372a');oval(64,1204,44,120,'#3f232a');
   lantern(64,1207,1);
   rect(10,1331,109,118,u(10,109,'#452727','#673c32','#af6e42'));
   for(const y of [1331,1341,1420,1436])rect(10,y,109,6,'#d3a562');

   // Unframed notices, press clippings and a large illustrated menu.
   yield;
   function notice(x,y,w,h,c,n){
     rect(x+3,y+4,w,h,'#21131e77');rect(x,y,w,h,c);
     rect(x+6,y+8,w-12,7,'#9b3831');
     for(let j=0;j<n;j++)rect(x+7,y+22+j*7,(w-12)*(.6+.38*r()),2,'#633934')
   }
   notice(464,1036,87,114,'#fff3d4',11);
   notice(564,1063,115,82,'#efc58c',7);
   notice(688,1045,112,97,'#f9ebd9',9);
   notice(472,1164,132,177,'#efddbc',19);
   notice(713,1235,74,122,'#f4d88a',12);
   rect(615,1168,173,60,'#efaa5e');text('季節の味',701,1198,28,'#681922',153,'serif');
   for(let i=0;i<3;i++){
     const x=468+i*114;
     rect(x,1367,103,56,['#932a34','#316860','#e9d9b5'][i]);
     rect(x+11,1378,75,7,'#fff2cc');rect(x+9,1405,48,4,'#ffede1')
   }
   yield;
   // Keep the sandwich board on a separate atlas tile, off the glass.
   notice(613,1235,90,119,'#f8edcf',11);
   g.save();g.translate(261,-329);
   rect(612,1232,94,127,'#60232a');rect(616,1236,86,119,'#f5dfa9');
   text('今月',659,1249,17,'#502221',69);
   text('生姜の',659,1269,20,'#9e2528',79);
   text('カレー',659,1289,20,'#9e2528',70);
   oval(659,1325,36,22,'#fffaea');oval(659,1325,29,17,'#aa491f');
   oval(648,1320,16,11,'#f8d273');oval(671,1321,11,8,'#632d22');
   for(let j=0;j<6;j++)oval(647+j*4,1327+4*r(),2,2,'#64a142');

   g.restore();

   yield;
   // Utility duct, shutters and a narrow stairwell in the two margins.
   g.save();g.translate(0,1045);g.scale(1,.75);g.translate(0,-895);
   for(const x of [861,1022]){
     rect(x,895,158,625,u(x,158,'#171e2e','#242533',x===861?'#596071':'#92877e'));
     for(let y=905;y<1499;y+=82)rect(x,y,156,2,'#141620af');
     for(const y of [926,1143,1345]){
       const left=x===861,xx=x+(left?17:28);
       rect(xx,y,108,133,'#191924');
       rect(xx+5,y+5,98,123,v(y,133,'#283143','#171d30',left?'#667482':'#ad8359'));
       for(let yy=11;yy<126;yy+=left?8:27)rect(xx+6,y+yy,96,4,'#1519239e');
       metal(xx+51,y+2,6,128);
     }
     for(const xx of [x+4,x+140]){
       metal(xx,902,10,600);
       for(let y=930;y<1500;y+=79)rect(xx-1,y,12,4,'#302529')
     }
   }
   g.restore();
 }
 function* plaza(){
   rect(0,0,W,H,v(0,H,'#171e24','#59585b','#282835'));
   for(let i=0;i<14;i++){
     let x=i*189;
     rect(x,0,3,H,'#090f18');rect(x+4,0,2,H,'#798497')
   }
   for(let y=19;y<H;y+=130)rect(0,y,W,3,'#070c17');
   yield;
   for(let i=0;i<1100;i++)rect(r()*W,r()*H,1+r()*6,1+r()*4,r()<.5?'#99a7b129':'#0005134d');
   yield;
   for(const [x,w] of [[40,545],[715,970],[1815,545]]){
     pane(x,172,w,600,()=>{
       rect(0,0,w,600,v(0,600,'#695447','#ecbc85','#fff4c3'));
       for(let j=0;j<5;j++){
         let y=42+j*32;rect(0,y,w,3,'#68453a');
         for(let n=0;n<8;n++){let x=33+138*n;rect(x,y-14,93,10,'#fffac7');glow(x+40,y-11,90,46,'#fff0b281')}
       }
       for(let j=0;j<4;j++)for(let i=0;i<6;i++){
         let x=i*177,y=207+j*68;
         rect(x,y,169,51,'#785333');
         for(let k=0;k<10;k++){
           let h=22+r()*25;rect(x+3+16*k,y+49-h,12,h,['#a02e23','#766631','#d9b775','#997359','#ece4ac'][Math.floor(r()*5)]);
           rect(x+3+16*k,y+31,12,6,'#eaddb5')
         }
         rect(x,y+51,175,13,'#eecc95');rect(x,y+63,175,5,'#5f412c')
       }
       rect(0,482,w,118,v(482,118,'#b9a47e','#695043'));
       if(x===715)poly('#8c7053',207,600,356,355,606,355,773,600);
       else {
         rect(16,359,w-32,203,'#645348');
         for(let k=0;k<3;k++){
           let x=47+158*k;rect(x,262,144,215,['#d5ceab','#abdbe7','#eeaa7a'][k]);
           text(['山里','海辺','朝市'][k],x+72,295,31,'#302924');
           poly('#62796b',x+3,456,x+53,351,x+100,413,x+130,371,x+140,456);
           rect(x+6,455,132,18,'#b3dcd7')
         }
       }
       glass(0,0,w,600);frame(0,0,w,600);
       let n=x===715?4:3;
       for(let i=1;i<n;i++)metal(i*w/n-10,124,20,476);
       rect(0,112,w,15,'#1d202a');rect(0,358,w,14,'#e7edd8a8');
       if(x===715)for(let X of [312,638])text('自動ドア',X,365,15,'#534435');
       rect(0,565,w,35,'#121c2b');
     });
     for(let i=0;i<w/180;i++)lamp(x+95+i*168,169,.72)
   }
   rect(536,0,1328,163,'#131826');
   rect(548,8,1304,137,v(8,137,'#16303a','#254241','#427266'));
   yield;
   for(let y of [12,136])rect(554,y,1292,3,'#c29b6b');
   for(let x of [695,952,1200,1448,1705])glow(x,20,197,154,'#ffdaa167');
   for(let offset of [7,3,0])text('山海こよみ市',1196+offset,76+offset,115,offset===7?'#281c22':offset?'#ac6e44':'#ffedc3',1188,'serif',800);
   for(let x of [612,1709]){
     rect(x,220,95,184,'#e1cc96');rect(x+6,228,82,169,'#21504d');
     [...'こよみ'].forEach((s,i)=>text(s,x+47,264+i*48,37,'#fff9cc'))
   }
   rect(0,774,W,51,v(774,51,'#979395','#3d4351'));
   rect(846,773,714,42,'#31444a');
   rect(1514,544,171,238,'#8a5940');rect(1526,558,147,198,'#252932');
   text('里山の旬',1601,591,29,'#ffeeae',135,'serif');
   for(let k=0;k<7;k++)rect(1544,627+k*15,65+r()*43,3,k===3?'#ffed9b':'#c2d1d4');
   for(let k=0;k<2;k++){
     const X=680+1070*k;rect(X,374,5,404,'#d6b88e');rect(X-38,773,81,8,'#192029');
     rect(X-76,374,79,303,k?'#e8d6b3':'#25534d');
     [...(k?'海の幸':'こよみ')].forEach((s,i)=>text(s,X-36,428+i*59,49,k?'#204b4d':'#fff4d8',66,'serif'));
   }
 }
 if(nair)yield* curry();else if(iwate)yield* plaza();else if(id==='newtakagen')yield* takagen();
 rect(0,0,W,H,v(0,H,'#11163440','#05102755','#182a4803'));
 g.restore()
});

// Showa-dori, Higashi-Ginza. Frontage and camera stay on the existing
// street line. Awning radii, trim and the adjacent utility bays are
// estimates from the street photographs, including the 2019 dancyu feature.
export function nairFront({quad},W,h,full){
 const ink=0x28202a,gold=0xf6c680,stone=0xae7958;
 const uv=(a,b,c,d)=>[[a/1180,d/1520],[c/1180,d/1520],[c/1180,b/1520],[a/1180,b/1520]];
 const front=(x,X,y,Y,z,c,t)=>quad([x,y,z],[X,y,z],[X,Y,z],[x,Y,z],c,t?'nair':null,t);
 const end=(x,y,Y,z,Z,c)=>quad([x,y,z],[x,y,Z],[x,Y,Z],[x,Y,z],c);
 const ledge=(x,X,y,z,Z,c)=>quad([x,y,z],[X,y,z],[X,y,Z],[x,y,Z],c);
 function trim(x,X,y,Y,z,Z,c,side=ink,top=gold){
   front(x,X,y,Y,Z,c);end(x,y,Y,z,Z,side);end(X,y,Y,z,Z,side);
   ledge(x,X,Y,z,Z,top);ledge(x,X,y,z,Z,side)
 }
 // No additional texture or light. Keep both recessed glass panels
 // in front of the shared foundation at -0.23 m.
 front(-W,W,4.35,h,.04,0xffffff,uv(2,2,1178,620));
 front(-W,W,2.86,4.35,.035,0x452431);
 for(const s of [-1,1]){
   const x=s*W;
   end(x,-.12,h,-.23,.04,stone);
   front(s<0?-full:W,s<0?-W:full,-.14,h,-.185,0xffffff,s<0?uv(864,1050,1015,1501):uv(1025,1050,1176,1501));
   for(const y of [2.88,5.92])trim(s*(W+full)*.5-1.22,s*(W+full)*.5+1.22,y,y+.135,-.19,.03,0x756564);
   trim(x-s*.22-.13,x-s*.22+.13,-.06,4.37,-.20,.165,0xc69773,0x855a48);
   front(x-s*.22-.09,x-s*.22-.035,.13,2.89,.171,gold)
 }
 // Piers, entry mat, twin glass pulls and the window sill.
 front(-W+.34,-1.97,-.08,2.99,.018,0xffffff,uv(5,905,124,1510));
 front(-1.97,.03,-.08,2.99,-.156,0xffffff,uv(128,905,431,1510));
 front(.03,W-.34,-.08,2.99,-.018,0xffffff,uv(436,905,840,1510));
 for(const x of [-1.97,.03,W-.34])trim(x-.046,x+.046,-.05,2.96,-.17,.092,0x85523b);
 for(const x of [-.25,-.19])trim(x,x+.022,1.02,1.61,-.155,-.083,gold,0x9b6f47);
 trim(.02,W-.29,.15,.24,-.04,.21,stone);
 trim(-2.91,-1.99,.07,.25,.015,.23,0xa87f61);
 ledge(-1.92,-.025,.15,-.168,.29,0x7c2a26);
 front(-1.92,-.025,-.05,.15,.29,0x5b342e);
 // A legible street menu on a small angled stand, below the notices.
 for(const x of [1.08,1.784]){
   for(const z of [.16,.69])quad([x,.022,z],[x+.036,.022,z],[x+.036,1.28,.389],[x,1.28,.389],0x563832);
   end(x,.10,.15,.16,.67,ink)
 }
 quad([1.04,.25,.663],[1.86,.25,.663],[1.86,1.32,.40],[1.04,1.32,.40],0xffffff,'nair',uv(874,904,966,1029));
 trim(1.015,1.885,1.315,1.369,.32,.426,0x8a5b3b);

 // Barrel awning with closed end panels. Map each narrow strip onto
 // the same continuous lettered canvas once, from wall to valance.
 function hood(w,bottom,rise,depth,t,b,n){
   const arc=i=>[bottom+rise*Math.cos(i*Math.PI/(2*n)),.042+depth*Math.sin(i*Math.PI/(2*n))];
   for(let i=0;i<n;i++){
     const [Y,Z]=arc(i),[y,z]=arc(i+1);
     quad([-w,y,z],[w,y,z],[w,Y,Z],[-w,Y,Z],0xffffff,'nair',uv(3,t+(b-t)*i/n,1177,t+(b-t)*(i+1)/n));
     for(const x of [-w,w])quad([x,y,z],[x,Y,Z],[x,bottom,.042],[x,bottom,.042],0x9b1526);
   }
   ledge(-w,w,bottom,.042,.042+depth,0x6b1422)
 }
 hood(W-.035,2.958,1.372,1.115,663,889,12);
 hood(1.985,6.085,.51,.61,632,655,6);
 // The hanging fabric has a curved, piped edge rather than a rectangular lip.
 for(let j=0;j<22;j++){
   const x=-W+.035+(W-.035)*j/11,w=(W-.035)/11;
   const y=[2.898,2.845,2.845,2.898];
   for(let k=0;k<3;k++){
     const a=x+w*k/3,b=a+w/3;
     quad([a,y[k],1.157],[b,y[k+1],1.157],[b,2.958,1.157],[a,2.958,1.157],j%2?0xfaf5d2:0x40785a)
   }
 }
 for(const x of [-2.52,-.84,.84,2.52])ledge(x-.15,x+.15,2.945,.63,.755,0xffeabb);
 trim(-2.57,2.57,4.332,4.438,.04,.61,0xb77850);
 trim(-2.39,2.39,4.47,4.52,.04,.34,0x643934);
 trim(-2.39,2.39,4.94,4.983,.22,.31,0x392327,ink,0x9b6443);
 for(const x of [-2.36,-1.18,0,1.18,2.36])front(x-.018,x+.018,4.512,4.941,.292,ink);
}
