import {updateWindshieldWiper} from '../pc-quality.js';
import {mirrorColor} from './liora-mirrors.js?v=380';
import {bodyPaint} from './liora-paint.js?v=380';
const mirrorFinish=()=>mirrorColor==='black'?'black':bodyPaint.id;
import {revLimit,shiftLight} from './elise-sound.js';
import {streetLimit} from './street-at.js';
// 東京雨景 — driver view. The interior has its own resolution budget, independent of the street renderer.
const TAU = Math.PI*2, rad = Math.PI/180;
const clamp = (n,a=0,b=1)=>Math.min(b,Math.max(a,n));
function pen(c) {
  const paint=(shape,fill,stroke,b=1)=>{
    if(fill) {c.fillStyle=fill;c.fill(shape)}
    if(stroke){c.strokeStyle=stroke;c.lineWidth=b;c.stroke(shape)}
  };
  function path(d,...args){paint(new Path2D(d),...args)}
  function rect(x,y,w,h,r,...args){let p=new Path2D();p.roundRect(x,y,w,h,r);paint(p,...args)}
  function arc(x,y,r,s,e,...args){let p=new Path2D();p.arc(x,y,r,s,e);paint(p,...args)}
  function disc(x,y,r,...args){arc(x,y,r,0,TAU,...args)}
  function grad(x1,y1,x2,y2,...stops){
    const g=c.createLinearGradient(x1,y1,x2,y2);
    stops.forEach((s,i)=>g.addColorStop(i/(stops.length-1),s));
    return g;
  }
  function txt(t,x,y,size,color,weight=600,font='Arial, sans-serif'){
    c.fillStyle=color;c.font=weight+' '+size+'px '+font;c.textAlign='center';
    c.textBaseline='middle';c.fillText(t,x,y);
  }
  return {path,rect,disc,arc,grad,txt};
}
// Left-hand-drive Elise. Coordinates relative to the steering shaft.
// The fixed leather, metalwork and instrument scales are painted once per resize.
function eliseDash(c,W,H,U,X,Y){
 const {path,disc,rect,arc,grad,txt}=pen(c);
 const l=-X/U-2,r=(W-X)/U+2,t=-Y/U-2,b=(H-Y)/U+2;
 const steel=grad(0,-213,42,-94,'#38475b','#ecffff','#626f7d','#151b26','#a6bfcd');
 c.save();c.translate(X,Y);c.scale(U,U);
 rect(l,t,r-l,110,0,grad(0,t,0,t+110,'#06576370','#0e426323','#162c4100'));
 const post=Math.max(l+68,-324+(l+490)*.21), roof=post-132;
 // Driver's mirror, selectable shell and reflective glass
 const finish=mirrorFinish();
 const shell=finish==='black'?grad(0,-30,0,59,'#303946','#191f2a','#10141c','#090b12')
   :finish==='yellow'?grad(0,-30,0,59,'#fff2a4','#dfa314','#553110','#151323')
   :grad(0,-30,0,59,'#d1d9e4',bodyPaint.hex,'#242739','#0f1121');
 c.save();c.translate(post,-216);c.scale(Math.min(1.3,(post-l)/182),1);
 // Open triangular support. The reversed inner loop leaves the road visible.
 const brace=finish==='black'?shell:grad(0,6,0,61,'#e8eff5',bodyPaint.hex,bodyPaint.hex,'#171826');
 path('M-44 5L12 9L3 64L-8 64L-44 19Z M-29 17L-6 46L0 19Z',brace,'#080d16',1.5);
 path('M-37 7L9 10M-37 20L-8 56',null,'#ffffff38',2);
 rect(-55,1,19,24,5,grad(0,1,0,25,'#414958','#10141c','#060810'),'#080c12',1.5);
 c.translate(9,0);
 path('M-55 2Q-71-47-174-25Q-201-18-182 43Q-163 70-67 32Q-55 26-55 2Z',shell);
 path('M-178-19Q-149-32-82-14Q-65-6-72 23Q-104 48-169 47Q-189 33-178-19Z',grad(0,-20,0,46,'#182433','#415569','#141c2a','#445370'),'#080c12',6);
 path('M-172 41L-93 9L-146 42M-81 15L-92 12L-86 31','#c7ecff4a');c.restore();
 path(`M${roof-60} ${t} L${roof+179} ${t} Q${roof+43} ${t+32} ${roof+60} ${t+110} L${post+44} -224 L${post+4} -78Z`,grad(roof,t,post+84,t-39,'#06080e','#242833','#090c13','#536675'));
 path(`M${roof+60} ${t+110} L${post+44} -224`,null,'#a9d9f458',3);
 path(`M${r} ${t}h-53Q${r-9} ${t+33} ${r-29} ${t+120}L${r-69} -180H${r}Z`,'#10121a');
 // Footwell and sill
 path(`M${l} ${-90+(post-l)*.47}L${post} -112L${post+36} -216L${r} -220V${b}H${l}Z`,'#070912');
 path(`M${l} ${-90+(post-l)*.47} L${post} -112L-275 -52L${l} ${100+(post-l)*.6}Z`,grad(l,-112,l+78,46,'#151727','#495569','#111726','#030509'),'#485064',4);
 c.save();c.translate(post,-87);c.scale(Math.max(.5,(post-l)/360),Math.max(1,(b+87)/360));
 path('M-389 265 Q-265 95 -19 6 Q4 2 48 126L-180 400H-390Z',grad(-230,80,-135,265,'#864b28','#f2be74','#93603c','#412316','#b17448'),'#321f1b',5);
 path('M-368 306Q-242 120-44 51Q-16 40 19 125L-250 373Z',grad(-224,203,-39,57,'#ae6936','#c28a56','#885230','#583320'),'#4a291a',5);
 path('M-345 290Q-191 100-40 58',null,'#ffd79799',2);
 path('M-250 351L2 141L29 148L-158 386Z',grad(-95,222,-65,254,'#63371e','#f5c384','#81482a'));
 c.translate(-59,117);c.scale(.62,1);disc(0,0,26,'#080d16',steel,5);disc(7,0,17,'#202534');c.restore();
 // Passenger shelf and brushed alloy tub
 path(`M-221 -184H${r}L${r-110} 50L360 87L-213 36Z`,grad(0,-86,12,64,'#8493a4','#131721','#050610','#43475a','#171c2a'));
 path(`M301 31L${r-95} -18L${r-108} -6L302 47Z`,steel);
 path(`M${r-133} 43L${r} 16V${b}L${r-49} ${b}Z`,grad(r-122,54,r,31,'#373d49','#a4a9ac','#333a4a'));
 // Moulded dashboard
 const dash=`M${post+3} -84Q${post-28} -190 ${post+48} -227 C-111 -251 ${r*.64} -274 ${r-21} -239Q${r+16} -187 ${r-41} -98Q${r*.67} -54 37 -44L-242 -48Z`;
 path(dash,grad(0,-260,6,-45,'#101624','#384657','#1e2633','#425269','#212735','#0c101a','#080911'),'#060911',4);
 c.save();c.clip(new Path2D(dash));
 path(`M-410 -185Q47 -221 ${r} -200`,null,'#a1bdcd48',2);
 path(`M335 -65L${r} -106`,null,'#d2eeff99',3);
 let seed=93;const rand=()=>((seed=seed*16807%2147483647)/2147483647);
 for(let k=0;k<25000;k++){c.fillStyle=k%2?'#ffffff10':'#00000030';c.fillRect(post+rand()*(r-post),-254+rand()*209,1.6,1)}
 c.restore();
 for(const x of [-165,r-183]){
  c.save();c.translate(x,-222);c.scale(.98,.215);
  disc(0,0,56,'#0c1017','#687486',3);
  for(let j=8;j<54;j+=6)arc(0,0,j,0,TAU,null,'#273043',3);c.restore();
 }
 // Radio and climate stack
 c.save();c.translate(275,0);c.rotate(-.055);
 path('M-117 -179H108Q125 -80 79 0Q54 18 -84 20Z',grad(-103,-45,95,-60,'#141927','#565563','#161b26','#090c13'),'#090b11',4);
 rect(-86,-113,170,60,6,'#090c11',steel,6);rect(-77,-106,153,45,3,grad(0,-101,0,-69,'#5e6269','#161b21','#454a53'),'#a2b6bd',1);
 rect(-49,-101,85,25,2,'#111a23');txt('FM  81.3',-6,-88,13,'#ffb887',500,'monospace');
 for(let i=0;i<7;i++)rect(-47+i*12,-72,9,5,1,'#9c978b','#030409',.6);
 for(const [x,y,d] of [[56,-85,14],[-62,-92,9],[-47,-24,17],[0,-24,17],[47,-24,17]]){
  disc(x,y,d+3,'#080911');disc(x,y,d,grad(x-d,y-d,x+d,y+d,'#222933','#d1d7d9','#555157','#12171d','#c4d3e1'));
  disc(x,y,d*.67,'#212632','#83878d',1);rect(x-1,y-d,2,d*.58,1,'#ffe0a2');
 }
 c.restore();
 for(const [x,y,a] of [[-229,-153,-.8],[218,-161,.43],[327,-165,-.14],[r-82,-172,.23]]){
  if(x>350&&x<425)continue;
  c.save();c.translate(x,y);c.rotate(a);
  disc(0,2,48,'#0b1018');disc(0,0,45,grad(-34,-40,36,42,'#435161','#c2dbeb','#364454','#111420','#7e939f'));
  disc(0,0,37,'#04070b','#26303b',4);
  for(const y of [-17,3,23]){const w=Math.sqrt(32**2-y*y);rect(-w,y-4,w*2,7,3,grad(0,y-4,0,y+3,'#7a8890','#252c33','#080b12'))}
  c.restore();
 }
 // Instrument pod
 path('M-199 -101Q-188 -231 -12 -236Q158 -241 203 -118L169 -45H-162Z',grad(0,-236,0,-145,'#64869d','#1b2838','#030509','#0b1019'),'#0d1623',4);
 rect(-138,-183,276,141,55,'#090c13','#293240',6);
 for(let side of [-1,1]){
  c.save();c.translate(side*61,-124);
  disc(0,0,59,'#161922','#6b7279',2);
  disc(0,0,55,grad(-11,-54,1,55,'#acaa9d','#fff4d9','#e0e4df','#a0a9ac'));
  const count=side<0?13:9;
  for(let i=0;i<=count*5;i++){
   const a=(150+240*i/(count*5))*rad, col=side>0&&i>=40?'#c32419':'#191d26';
   c.save();c.rotate(a);rect(i%5?47:42,-1,i%5?5:10,i%5?1:2.5,0,col);c.restore();
   if(!(i%5))txt(side<0?i*4:i/5,36*Math.cos(a),36*Math.sin(a),side<0?8:11,col,700);
  }
  txt(side<0?'km/h':'×1000',0,14,7,'#292932');
  rect(side*8-29,24,58,19,3,'#101923','#777876',1);c.restore();
 }
 // Denim, gaiter and polished ball
 for(const i of [-1,1]){
  c.save();c.scale(i,1);path(`M33 ${b}L57 99Q61 33 123 30Q208 26 231 ${b}Z`,grad(44,70,219,116,'#0b1321','#3b5570','#1c304a','#0b1322'));c.restore();
 }
 c.save();c.translate(281,132);
 path(`M-56 ${b}L-58 27Q-42 -33 43 -16L86 ${b}Z`,grad(-52,0,75,0,'#262934','#85858b','#454852','#171924'));
 path('M-42 49L-9 -6H11L49 49L16 43L3 54L-13 38Z',grad(-39,0,37,0,'#13161e','#434857','#06070d','#383d45','#08080b'));
 rect(-9,-47,18,53,3,grad(-9,0,9,0,'#494d5a','#e6edf4','#252834','#889caf'));
 const ball=c.createRadialGradient(-9,-63,1,0,-53,27);['#fff','#b6cce0','#4e5869','#171522','#98929a'].forEach((v,i)=>ball.addColorStop(i/4,v));
 disc(0,-53,27,ball);c.restore();c.restore();
}
function eliseWheel(c){
 const {path,disc,arc,grad,txt}=pen(c);
 const metal=grad(-131,-83,136,56,'#343d4d','#94acbe','#effaff','#777d87','#c6cbd1','#505867');
 const rim=grad(-99,-207,101,211,'#566478','#0f141e','#252935','#06070b','#363842','#0d1017');
 arc(0,0,210,0,TAU,null,'#05060a',46);arc(0,0,210,0,TAU,null,rim,42);
 arc(0,0,225,0,TAU,null,grad(0,-224,0,218,'#a8c7da','#00000000','#111522','#545660'),2.6);
 arc(0,0,193,0,TAU,null,'#c4aa9166',1.5);
 for(let j=0;j<6;j++)for(let i=0;i<230;i++){
  let a=(i+.5*(j%2))*TAU/230;
  if(Math.abs(Math.sin(a))>.72)continue;
  const x=(197+j*5)*Math.cos(a),y=(197+j*5)*Math.sin(a);
  disc(x,y+1,1.45,'#ffffff20');disc(x,y,1.55,'#03050a');
 }
 path('M-209 -49L-104 -48L-46 -76H56L113 -38L211 -45V30L109 28L42 93L33 206H-33L-42 96L-112 31L-210 30Z','#101218');
 path('M-151 -40L-89 -56Q0 -151 89 -56L151 -40L162 20L122 20Q92 20 81 54L42 85L30 190L-30 190L-42 85L-81 54Q-92 20 -122 20L-162 20Z',metal,'#606b76',2);
 c.save();c.scale(.86,.86);disc(0,0,96,metal);disc(0,3,84,'#0a0c13','#59626a',3);
 disc(0,6,80,grad(-24,-75,15,80,'#393e49','#191b22','#101116','#17161b'));
 path('M-77 13Q-14 19 77 13',null,'#65646a',1.5);
 disc(0,10,30,'#090d11');disc(0,9,28,grad(-8,-18,12,38,'#fff79c','#efb900','#ae6815'),'#9a8d52',1);
 disc(0,9,25,'#10233a');
 txt('F',0,5,23,'#ffdb80',900);txt('FoKus',0,22,10,'#fff7c4',700);c.restore();
}
function eliseDials(c,speed,gear,rpm,brake){
 const {path,disc,txt}=pen(c);
 for(const s of [-1,1]){
   c.save();c.translate(61*s,-124);c.rotate((150+240*clamp(s<0?Math.abs(speed)/260:rpm/revLimit))*rad);
   path('M-11 0L51 3L-11 5Z','#2d121246');
   path('M-11 -2L51 -1V1L-11 2Z','#eb301d','#a7200e',.55);
   disc(0,0,5,'#222027','#565053',1);c.restore();
 }
 txt(Math.round(Math.abs(speed)),-69,-90,16,'#ffb475',700,'monospace');
 txt((speed<-.3||gear<0?'R':gear)+' '+Math.round(rpm),69,-90,12,'#ffb475',700,'monospace');
 if(brake)disc(-109,-100,3.5,'#ff3221');
 for(let i=0;i<3;i++)disc((i-1)*11,-169,4,rpm>=shiftLight-400*(2-i)?'#ff4124':'#453336','#121621',1);
}
// Wrist pivots with the grip. Keep the forearm directed down towards the driver.
function grip(c,side,angle,reach){
 const {path,grad}=pen(c),a=angle+.07*side;
 let x=side*207*Math.cos(a),y=side*207*Math.sin(a);
 x+=(282-x)*reach;y+=(70-y)*reach-28*Math.sin(reach*Math.PI);
 c.save();c.translate(x,y);c.scale(side,1);
 const skin=grad(-37,-28,48,12,'#68382e','#c38363','#db9e7e','#9e6353','#4c3335');
 path('M-23 28Q-34 73 -54 157L-90 660H80L32 34Z',skin);
 c.rotate((angle*side-.13)*(1-reach)-.64*reach);
 for(let i=0;i<4;i++){
  c.save();c.translate(-21+i*.9,-25+i*18);
  path('M-2 -9Q-24 -12 -21 2Q-19 13 -2 8L13 5V-9Z',grad(-20,-8,-19,9,'#b67457','#985d49','#402123'));c.restore();
 }
 path('M-27 57C-28 38 -18 30 -24 13Q-28 1 -39 -15Q-54 -33 -45 -45Q-35 -54 -23 -39L-4 -15Q9 -30 5 -45Q5 -58 18 -55Q40 -53 44 -26Q53 -15 46 7Q45 26 32 57L19 82L-18 74Z',skin);
 path('M-45 -41Q-39 -51 -30 -40L-24 -32Q-26 -24 -35 -25Z','#e6aa9199');
 path('M-4 -15Q4 -6 4 11M17 -51Q35 -43 36 -28M40 -22L43 -7M-25 42Q-17 50 -9 50',null,'#693d364d',1.6);c.restore();
}
function eliseMirror(c,mirror,W,H,U){
 const {rect,path,grad}=pen(c);
 const w=Math.min(W*.26,324*U),u=w/310;
 c.save();c.translate(W*.54,H*.052);c.rotate(.034);c.scale(u,u);
 rect(124,-240,40,265,5,'#070913');rect(-7,-8,324,107,25,'#090c12','#3f515f',2);
 const p=new Path2D();p.roundRect(0,0,310,91,18);c.clip(p);
 rect(0,0,310,91,0,grad(0,0,0,91,'#182534','#364453','#131925','#344757'));
 if(mirror?.width&&mirror.height){
  const scale=Math.max(310/mirror.width,91/mirror.height);
  c.save();c.translate(310,0);c.scale(-1,1);c.drawImage(mirror,(310-mirror.width*scale)/2,(91-mirror.height*scale)/2,mirror.width*scale,mirror.height*scale);c.restore();
 }
 rect(0,0,310,91,0,grad(0,0,310,91,'#67c5e343','#18405238','#020711ed'));
 path('M174 100L180 47Q185 10 224 13Q271 14 271 57L276 102Z',grad(182,21,267,76,'#cfa376','#775640','#413333'),'#222027',4);
 path('M185 64Q184 16 219 20Q261 20 263 57',null,'#d6ac8877',2);c.restore();
}
function bezierOverlay(c,W,H,U,X,Y) {
  const {path,rect,disc,grad,txt}=pen(c);
  c.save();c.translate(X,Y);c.scale(U,U);
  const left=-X/U, right=(W-X)/U,top=-Y/U,bottom=(H-Y)/U;
  // Windshield surround. The roots of both pillars spread to the edge of the dash.
  for(const sign of [-1,1]) {
    c.save();c.translate(sign<0?left:right,0); c.scale(-sign,1);
    const a=Math.min(215,(right-left)*.143), b=Math.min(a*0.24,56);
    const end=-182, tint=sign<0?'#365065':'#4b344c';
    path('M-5 '+top+' H'+a+' Q'+(a*.14)+' '+(top*.49-104)+' '+b+' '+end+' H-5 Z',
      grad(0,top,a*.55,-190,'#050813','#121526','#151520','#080912'), '#02040a',7);
    path('M'+(a-7)+' '+top+' Q'+(a*.14-6)+' '+(top*.49-104)+' '+(b-5)+' '+end,null,
      grad(0,top,0,end,'#0d1322',tint,'#242334','#0a0d18'),4);
    path('M'+(a*.66)+' '+top+' Q'+(a*.025)+' '+(top*.49-56)+' -14 '+end,null,'#04050d',5);
    path('M'+(a*.66-5)+' '+top+' Q'+(a*.025-4)+' '+(top*.49-56)+' -16 '+end,null,'#2a2b3b',1);
    path('M-1 -280 Q'+(b+18)+' -272 '+(b+31)+' -196 H-1Z','#090c15','#242d3b',1.5);
    c.restore();
  }
  path('M'+left+' '+top+' h'+(right-left)+' v34 Q10 '+(top-6)+' '+left+' '+(top+32)+' Z',
    grad(0,top,0,top+34,'#05070c','#080a15','#181b2b'),'#02040b',4);
  const sun=grad(0,top+12,0,top+128,'#02051a77','#12284713','#0e2d5800');
  rect(left,top+8,right-left,120,0,sun);
  // Sculpted dash shelf, passenger speaker and continuous vent.
  const roadEdge='M'+left+' -218 Q'+(left*.55)+' -201 -145 -216 Q0 -222 167 -218 Q'+(right*.7)+' -202 '+right+' -213';
  path(roadEdge+' V'+bottom+' H'+left+' Z',grad(0,-219,0,bottom,'#141f31','#181925','#070c13','#05060b','#090e19'),'#05060b',6);
  path(roadEdge,null,grad(left,0,right,0,'#2b3e5a','#78a8bd','#2e4160','#6f3c63','#233454'),2);
  path('M'+left+' -217 Q-300 -189 -190 -177 L-204 -137 L'+left+' -155Z',grad(left,-211,-155,-175,'#263247','#1e273b','#101828'));
  path('M'+right+' -211 Q321 -196 208 -174 L211 -144 L'+right+' -157Z',grad(right,-206,188,-154,'#261e33','#261f32','#0d1423'));
  for(const sign of [-1,1]){
    c.save();c.scale(sign,1);const edge=sign===1?right:-left;
    const shape='M186 -165 Q344 -182 '+edge+' -157 V-95 Q371 -118 202 -103Z';
    path(shape,'#050611','#212b3e',3);
    for(let i=0;i<6;i++) path('M203 '+(-151+i*6)+' Q347 '+(-169+i*6)+' '+edge+' '+(-145+i*6),null,i%2?'#111724':'#222632',1.8);
    const strip='M177 -166 Q333 -184 '+edge+' -159';
    c.shadowBlur=8;c.shadowColor='#11c5d6';path(strip,null,'#05cbe3',3.5);c.shadowBlur=0;
    path(strip,null,grad(178,0,edge,0,'#354a63','#89fff5','#11c8da','#105066'),1.7);
    path('M211 -102 Q345 -113 '+edge+' -93',null,'#363d4b',3);
    path('M222 -92 Q336 -102 '+edge+' -82',null,'#101521',3);
    c.setLineDash([4,3]);path('M243 -78 Q354 -89 '+edge+' -69',null,'#424452',1.2);c.setLineDash([]);
    c.restore();
  }
  // Passenger-side console, angled toward the driver.
  c.save();c.translate(-357,-138);c.transform(.96,-.038,.09,.9,0,0);
  path('M-137 -45 L129 -42 L111 267 H-166 Z',grad(-142,-31,130,230,'#06060e','#080b17','#181b29','#050713'),'#030611',7);
  rect(-126,-31,231,122,9,grad(-22,-33,77,93,'#171b29','#050712','#0c101d'),'#474c5e',2.5);
  rect(-116,-24,210,108,6,'#020711','#00030a',2);
  for(let q=0;q<2;q++) {
    let x=-110+q*99;
    for(let j=0;j<6;j++) rect(x,-19+j*7,96,2.7,1,grad(x,-22,x+96,-22,'#151c2e','#465366','#151c2e'));
    rect(x+34,-5,23,6,2,'#090c19','#474e60',1.7);
  }
  rect(-109,26,195,52,4,grad(-110,26,86,78,'#0b2637','#0a1927','#141628'));
  txt('東京雨景',-50,48,16,'#96f8f8',700,'"Hiragino Kaku Gothic ProN", "Noto Sans CJK JP", Meiryo, sans-serif');txt('TOKYO RAIN DRIVE',-50,65,7.6,'#4592a8');
  for(let i=0;i<11;i++)rect(5+i*6,47-(i%4+1)*2.3,2,7+(i%4+1)*4.1,1,i<7?'#25878e':'#a4527b');
  for(let q of [-94,73]){
    disc(q,133,27,'#030511','#394456',3);disc(q,133,20,'#121b28','#0cbbcf',1.8);
    path('M'+q+' 115 v9',null,'#b9fbfb',2.5);
  }
  path('M-10 122 l11 18 h-22 Z',null,'#fb4e7d',2);
  c.restore();
  // Hand-stitched binnacle and shrouded instrument cluster.
  path('M-265 -111 Q-253 -169 -222 -210 Q-182 -246 -118 -248 Q-8 -257 122 -249 Q188 -243 218 -214 Q249 -187 260 -115 L213 48 L-233 48Z',
    grad(-243,-190,235,-90,'#111c27','#2a3645','#172236','#182034','#201c2c','#11131d'),'#080b16',3);
  path('M-250 -130 Q-220 -224 -154 -233 Q-50 -248 114 -236 Q216 -236 249 -133',null,grad(-205,-190,229,-194,'#2d5165','#59768c','#182438','#60485d'),2);
  c.setLineDash([3,3]);path('M-249 -119 Q-212 -217 -148 -224 Q-52 -239 114 -227 Q215 -226 244 -123',null,'#465061',1.6);c.setLineDash([]);
  path('M-210 -70 Q-187 -178 -145 -192 Q-94 -204 0 -202 Q127 -204 164 -175 Q190 -157 220 -51 V51 H-215Z','#03050e','#29364d',3);
  rect(-160,-168,320,143,28,'#070d17','#161e2b',4);
  for(const d of [-1,1]){
    c.save();c.scale(d,1);
    path('M157 -39 L254 -74 Q270 -74 275 -63 L275 -44 Q273 -34 248 -34 L170 -10Z',grad(249,-72,255,-32,'#37465a','#0c121e','#02040b'),'#010408',2.5);
    path('M252 -70 Q265 -61 259 -39 M243 -69 Q256 -58 250 -37',null,'#354157',2);
    path('M148 8 L146 -99 Q156 -120 171 -119 L194 -38 L167 15Z',grad(166,-119,189,0,'#1b222f','#495165','#151c29'),'#050812',4);
    c.restore();
    txt(d<0?'−':'+',161*d,-89,14,'#aabbd4');
  }
  const {arc}=pen(c);
  for(const sign of [-1,1]) {
    const x=sign*90,y=-103;
    disc(x,y,61,grad(x-43,y-42,x+45,y+49,'#1d2532','#8392a3','#07080d','#142034','#373647'),'#020405',3);
    disc(x,y,57,grad(x-12,y-59,x+17,y+51,'#0d1d2a','#050915','#0a0e1c'),'#040813',3);
    const start=137*rad;
    c.shadowColor='#0ccee0';c.shadowBlur=5;
    arc(x,y,53,start,start+218*rad,null,'#17b6bb',1.6);
    c.shadowColor='#fa3683';
    arc(x,y,53,start+220*rad,start+266*rad,null,'#e8407d',2.2);
    c.shadowBlur=0;
    for(let i=0;i<=40;i++) {
      const a=start+266*rad*i/40,m=Math.cos(a),n=Math.sin(a),k=i%5===0;
      const r=k?41:46;
      path('M'+(x+50*m)+' '+(y+50*n)+' L'+(x+r*m)+' '+(y+r*n),null,i<33?(k?'#b9f9fc':'#557990'):'#ff5180',k?1.7:1);
      if(k)txt(sign<0?i/5:i*5,x+33*m,y+33*n,10.3,i>=35?'#ff6989':'#c1ddea');
    }
    txt(sign<0?'×1000':'km/h',x,y+17,8,'#6e9cb8');
  }
  c.restore();
}
function wheelArtwork(c,elise=false) {
  if(elise)return eliseWheel(c);
  else {
  const {path,disc,arc,grad,txt}=pen(c);
  // Metal spokes, black leather, waxed thread, and race stripe.
  path('M-215 -45 L-50 -32 L50 -32 L215 -45 L198 21 L70 40 L33 78 L27 213 H-27 L-33 78 L-70 40 L-198 21Z',
       grad(0,-45,0,60,'#43515e','#111925','#060913','#262e40'),'#050916',5);
  for(const s of [-1,1]) {
    c.save();c.scale(s,1);
    path('M90 -28 L180 -34 L174 14 L87 22 Z',grad(82,-12,180,4,'#46515f','#29394b','#505c6f'),'#05060a',4);
    path('M98 -22 L169 -28 L160 10 L99 14 Z','#0a0c18');
    disc(117,-6,13,'#111727','#394458',2);
    path('M111 -5 H123 M144 -17 H154 M142 -4 H152 M140 6 H150',null,'#89ccdb',1.5);
    c.restore();
  }
  disc(0,0,77,grad(0,-73,0,53,'#050813','#333748','#060812'),'#020306',4);
  disc(0,0,65,grad(-10,-45,12,20,'#1a2232','#141622','#090d13'),'#3f4858',2);
  disc(0,0,53,'#10121c','#050711',1.5);
  path('M-25 -17 H-6 L2 -7 L-4 2Z M-1 -17 H26 L0 18 L-8 8 L11 -10Z',grad(-18,-14,15,17,'#defbff','#748698','#d4e5e9'));
  txt('T  O  K  Y  O',0,28,6.8,'#747f90');
  // Concentric rim lighting only on the outside edge.
  for(const [thick,col] of [[51,'#03050a'],[45,grad(-212,-141,208,96,'#456079','#182537','#191927','#443140')],[40,'#0c101b'],[34,grad(0,-226,0,28,'#171b27','#0d111d','#10141c')],[26,grad(-189,-110,150,213,'#111624','#080a0f','#14131a')]])disc(0,0,212,null,col,thick);
  c.setLineDash([3.4,2.7]);disc(0,0,196,null,'#66535a',2.4);c.setLineDash([]);
  for(const [n,v] of [[.064,'#02050b'],[.048,grad(0,-235,0,-190,'#ffd57d','#f66124','#ffad65','#68251d')]])arc(0,0,212,-Math.PI/2-n,-Math.PI/2+n,null,v,45);
  arc(0,0,232,3.57,4.54,null,'#3e4e64',2);
  arc(0,0,232,4.9,5.69,null,'#463044',2.5);
  }
  const {path,grad}=pen(c);
  // Gloves wrap the rim with thumbs hooking around its inner edge.
  for(const sign of [-1,1]){
    c.save();c.scale(sign,1);c.rotate(-.295);c.translate(211,0);
    const tint=sign<0?'#556073':'#644553';
    path('M-13 69 Q-22 49 -20 16 L-23 -22 Q-21 -47 -3 -47 L24 -45 Q35 -44 39 -25 Q50 -12 45 8 L35 65Z',
      grad(-18,-23,44,11,'#141b2a','#202a3a','#121926',tint),'#03060d',3);
    for(let i=0;i<4;i++){
      const k=-34+i*17;path('M-13 '+k+' q24 -9 53 -3',null,'#050915',3);
      path('M-9 '+(k+2)+' q27 -8 45 -2',null,'#313a4a',2);
    }
    path('M-2 -24 L26 -25 Q41 -15 36 14 L25 42 L-11 27 Z',
         grad(-4,-17,30,26,'#141c2a','#222735','#0c0f19'),'#090e19',2);
    path('M8 -14 l11 -1 l6 21 l-11 5 Z M10 16 l16 -5 l-7 12 l-8 2 Z','#ef6428');
    path('M6 37 Q-12 44 -27 20 Q-45 3 -39 -17 Q-36 -31 -24 -24 Q-17 -21 -13 -9 Q-4 -2 3 1 Q11 4 13 13',
         grad(-34,-12,5,13,tint,'#1f2735','#0e1420','#222938'),'#070a12',3);
    path('M-37 -11 Q-31 -20 -16 -14 M-32 2 Q-21 -4 -15 -4 M-21 18 L-7 8',null,'#333a48',1.7);
    path('M-22 37 L44 43 L40 71 L-21 67Z','#0d111d','#04050a',3);
    path('M-16 44 L35 48 L30 58 L-16 54Z',grad(-12,45,40,55,'#ac3c1e','#ff7026','#fc9f45','#862927'));
    c.restore();
  }
}
function dials(c,speed,gear,rpm,brake){
  const {arc,path,disc,txt,rect}=pen(c);
  const km=Math.min(999,Math.round(Math.abs(speed)));
  for(const sign of [-1,1]){
    const a=137*rad,b=a+266*rad*(sign<0?rpm:clamp(Math.abs(speed)/200));
    c.save();c.translate(90*sign,-103);
    arc(0,0,54,a,b,null,'#56f9ff',2.4);
    c.rotate(b);path('M-10 -2 L46 -1 L46 1 L-10 2 Z','#ff5868');disc(0,0,5,'#182333','#98a9bf',1);
    c.restore();
  }
  txt(String(km),0,-103,km>99?28:31,'#d9fbff',800);
  txt('km/h',0,-83,10,'#72b9d3',600);
  txt(speed<-.3?'R':speed<=0?'N':'D'+gear,0,-135,15,'#75ffef',700);
  for(let i=0;i<9;i++)rect(-24+i*5.6,-156,4,3,1,i<rpm*9?(i<6?'#57edee':'#ff486d'):'#233343');
  if(brake)txt('BRAKE',0,-65,9,'#ff6574',700);
}
function rearView(c,mirror,W,H,U,elise){
  if(!mirror?.width||!mirror.height)return;
  const {rect,path,grad}=pen(c);
  // Keep the reflection clear of the left-hand navigation square.
  const portrait=elise&&H>W*1.37;
  const map=Math.min(Math.sqrt(W*H*.118),Math.min(W,H)*.468);
  const w=Math.min(W*(portrait?.36:.31),306*U),h=w*.28;
  const x=elise?(portrait?W*.087:Math.max(map+35,W*.47-w*.5)):Math.max(W*.116,W*.235-w/2);
  const y=elise?(portrait?Math.max(map+78,H*.305):Math.max(H*.06,31*U)):Math.max(H*.12,56*U);
  const border=Math.max(3,6*U);
  c.save();c.translate(x,y);c.rotate(-.025);
  path('M'+(w*.6)+' 4 l'+(w*.075)+' '+(-y-12)+' h'+(w*.066)+' L'+(w*.69)+' 6Z','#080b14','#202433',1);
  rect(-border,-border,w+2*border,h+2*border,13*U,'#090b12','#262838',1.6);
  const crop=new Path2D();crop.roundRect(0,0,w,h,9*U);c.clip(crop);
  const scale=Math.max(w/mirror.width,h/mirror.height);
  c.translate(w,0);c.scale(-1,1);
  c.drawImage(mirror,(w-mirror.width*scale)*.5,(h-mirror.height*scale)*.5,mirror.width*scale,mirror.height*scale);
  rect(0,0,w,h,0,grad(0,0,w,h,'#91dbf342','#2583a62b','#05223956'));
  c.restore();
}
function wiper(c,x,y,u,ang,rx,ry) {
  const dx=Math.cos(ang)*rx,dy=Math.sin(ang)*ry;
  c.save();c.translate(x,y);c.rotate(Math.atan2(dy,dx));
  const l=Math.hypot(dx,dy);
  c.lineJoin='round';
  c.strokeStyle='#050911';c.lineWidth=6*u;
  c.beginPath();c.moveTo(0,0);c.lineTo(l*.42,7*u);c.lineTo(l*.67,0);c.stroke();
  c.strokeStyle='#485567';c.lineWidth=1.25*u;c.stroke();
  c.rotate(.008);c.beginPath();c.moveTo(l*.345,-2*u);c.quadraticCurveTo(l*.67,-8*u,l,-3*u);
  c.strokeStyle='#030710';c.lineWidth=6*u;c.stroke();
  c.strokeStyle='#344154';c.lineWidth=1.4*u;c.stroke();
  c.fillStyle='#040813';c.fillRect(l*.62,-8*u,l*.08,11*u);
  c.restore();
}
function arm(c,s,turn,bottom){
  const wristX=228*s, wristY=-18;
  const x=wristX*Math.cos(turn)-wristY*Math.sin(turn), y=wristX*Math.sin(turn)+wristY*Math.cos(turn);
  const dx=228*s-x, dy=bottom+95-y, len=Math.hypot(dx,dy);
  const {path,grad}=pen(c);
  c.save();c.translate(x,y);c.rotate(Math.atan2(-dx,dy));
  path('M-28 -10 H27 L51 '+len+' H-52Z',grad(-47,-3,55,11,'#191d2b','#0c0e19','#232330','#13131f','#373546'),'#090810',3);
  path('M-34 34 L31 26 L35 49 L-36 58Z',grad(-42,37,41,37,'#872914','#c54c21','#fc8230','#8c3319'),'#090810',2);
  path('M-32 68 L26 59 L-21 80',null,'#04060e',3);
  c.restore();
}
export function makeCockpit(container) {
  const newCanvas=()=>document.createElement('canvas');
  const glass=newCanvas(), fixed=newCanvas(), wheel=newCanvas(), droplet=newCanvas();
  glass.setAttribute('aria-hidden','true');glass.className='driver-windscreen';
  glass.style.cssText='position:absolute;inset:0;width:100%;height:100%;display:none;pointer-events:none;z-index:1;background:transparent';
  container.appendChild(glass);
  const c=glass.getContext('2d');
  const drops=Array.from({length:310},(_,j)=>({
    x:(j*.754877666+.19)%1,y:(j*.569840296+.41)%1, seed:(j*.33631)%1, birth:-5,life:1,resume:-1
  }));
  droplet.width=droplet.height=24;
  const dc=droplet.getContext('2d'), dp=pen(dc);
  dp.disc(12,12,9,dp.grad(4,4,16,21,'#141929b5','#0c143466','#3e577413','#d0effd8e'),'#0e14345a',1);
  dp.arc(12,12,8,3.5,4.61,null,'#d8f5ffdf',2.2);
  let W,H,U,X,Y,visible=false,last=-3,phase=0,turn=0,prevAngle=0;
  let rpm=.11, currentKind=-1,prevSpeed=0;
  let fittedMirror,fittedElise=false,shiftAt=-10,lastGear=null;
  function fit(w,h,elise) {
    fittedElise=elise;fittedMirror=mirrorFinish();
    W=w;H=h;U=Math.min(W/660,H/675,Math.max(W/1280,H/720));
    X=W*(elise?.532:.52);Y=Math.min(H-(elise?43:13)*U,H*.8+132*U);
    if(elise){U=Math.min(W/868,H/888);X=W*.46;Y=H-Math.max(130*U,H*.18)}
    const dpr=Math.min(2,window.devicePixelRatio||1,Math.sqrt(1800000/(W*H)));
    fixed.width=glass.width=Math.ceil(W*dpr);fixed.height=glass.height=Math.ceil(H*dpr);
    c.setTransform(dpr,0,0,dpr,0,0);
    const fc=fixed.getContext('2d');fc.scale(dpr,dpr);
    (elise?eliseDash:bezierOverlay)(fc,W,H,U,X,Y);
    wheel.width=wheel.height=Math.ceil(552*U*dpr);
    const wc=wheel.getContext('2d');wc.scale(wheel.width/552,wheel.width/552);
    wc.translate(276,276);wheelArtwork(wc,elise);
  }
  return function update({active,time=0,speed=0,steer=0,kind=0,power=null,transmission=null,wipers=true,brake=false,mirror=null,rain=true,covered=false,gas,drift=false}) {
    if(!active){
      updateWindshieldWiper(null);
      if(visible)glass.style.display='none';
      visible=false;currentKind=-1;lastGear=null;shiftAt=-10;return;
    }
    if(!visible){glass.style.display='block';last=time;turn=steer*.65;visible=true}
    const width=container.clientWidth||window.innerWidth, height=container.clientHeight||window.innerHeight;
    const elise=kind===4;
    if(width!==W||height!==H||fittedElise!==elise||(elise&&fittedMirror!==mirrorFinish()))fit(width,height,elise);
    const dt=clamp(time-last,0,.15);last=time;
    c.clearRect(0,0,W+1,H+1);
    const edge=Y-(elise?247:211)*U,py=edge+17*U;
    if(covered)wipers=false;
    if(wipers||phase>.0001)phase+=dt*(.91+.003*clamp(Math.abs(speed),0,140));
    if(phase>=1)phase=wipers?phase%1:0;
    const sweep=(elise?2.83:1.42)*(.5-.5*Math.cos(TAU*phase)), angle=Math.PI+.055+sweep;
    const rx=W*(elise?.479:.448),ry=elise?py*.86:clamp(py*.84,rx*.57,rx*1.66), minAng=Math.min(prevAngle,angle), maxAng=Math.max(prevAngle,angle);
    updateWindshieldWiper({W,H,py,rx,ry,angle,time,sport:elise});
    if(rain)for(const d of drops){
      let t=time-d.birth;
      if(t>d.life||t<0){
        // Let existing beads drain, then stagger fresh impacts on exit.
        if(covered){d.resume=time+.55*d.seed;continue}
        if(time<d.resume)continue;
        d.life=.7+2.3*d.seed;d.birth=time;d.x=(d.x+.6180339887)%1;d.y=(d.y+.732050808)%1;t=0;
      }
      const x=d.x*W, y=d.y*edge+(d.seed>.775?14*U*t*t:1.4*U*t);
      if(y>edge)continue;
      if(angle!==prevAngle){
        for(let k=0;k<(elise?1:2);k++){
          const pole=elise?.51:k ? .907 : .487;
          const a=(pole*W-x)/rx,b=(py-y)/ry,r=a*a+b*b;
          if(r<.117||r>1)continue;
          const rel=Math.PI+Math.atan2(b,a);
          if(rel>=minAng-.009&&rel<=maxAng+.009){d.life=t+.085;break}
        }
      }
      const size=(1.5+5*d.seed*d.seed)*U*clamp(t*4)*clamp((d.life-t)*5);
      if(size>.6)c.drawImage(droplet,x-size*.5,y-size*.5,size,size*1.24);
    }
    prevAngle=angle;
    wiper(c,W*(elise?.51:.487),py,U,angle,rx,ry);
    if(!elise)wiper(c,W*.907,py,U,angle,rx,ry);
    c.save();c.setTransform(1,0,0,1,0,0);c.drawImage(fixed,0,0);c.restore();
    if(elise)eliseMirror(c,mirror,W,H,U);else rearView(c,mirror,W,H,U,false);
    c.save();c.translate(X,Y);c.scale(U,U);
    const v=Math.abs(speed), accelerating=gas ?? (v>prevSpeed && !brake);
    const gear=power?.gear??transmission?.gear??1;
    const demand=(transmission?.rpm??(864+clamp(v/streetLimit(gear))*4980+(accelerating?544:0)+(drift?630:0)))/8000;
    rpm=currentKind===kind ? rpm+(demand-rpm)*(1-Math.exp(-dt*9)) : demand;
    currentKind=kind;prevSpeed=v;
    if(elise)eliseDials(c,speed,gear,power?.rpm??(rpm*revLimit),brake);
    else dials(c,speed,gear,rpm,brake);
    turn+=(clamp(steer,-1,1)*.65-turn)*(1-Math.exp(-12*dt));
    if(elise){
      if(lastGear!=null&&lastGear!==gear)shiftAt=time;
      lastGear=gear;
      c.save();c.rotate(turn);c.drawImage(wheel,-276,-276,552,552);c.restore();
      grip(c,-1,turn,0);grip(c,1,turn,Math.sin(Math.PI*clamp((time-shiftAt)/.54))**2);
      c.restore();return;
    }
    arm(c,-1,turn,(H-Y)/U);arm(c,1,turn,(H-Y)/U);
    c.rotate(turn);c.drawImage(wheel,-276,-276,552,552);
    c.restore();
  };
}
