import {slicedPaint} from './facade-jobs.js';
import {address} from './ginza-night.js';
import {wells} from './ginza-openings.js';

// Chuo-dori at street level. One shared atlas for the stone, fabric, enamel
// and subway surfaces, including both the WebGL and the raster renderer.
const atlas='ginzaBoulevard', white=0xffffff;
function uv(x,y,w,h){
 const u=(x+2)/1024,v=(y+2)/1024,U=(x+w-2)/1024,V=(y+h-2)/1024;
 return [[u,V],[U,V],[U,v],[u,v]]
}
const stone=uv(0,0,1024,384),flags=[uv(0,384,256,640),uv(256,384,256,640)],
 signs=[uv(512,384,512,128),uv(512,512,512,128)],signal=uv(512,640,512,160),
 subway=uv(512,800,512,96);
// Stairway pictogram shared by the two station entrance textures.
function stationEntry(g,x,y,w,h){
 g.save();g.translate(x,y);g.scale(w/100,h/100);
 g.fillStyle='#31406b';g.fillRect(0,0,100,100);
 g.strokeStyle='#fff5d3';g.lineWidth=7;
 g.beginPath();g.moveTo(11,28);
 for(let i=0;i<3;i++){g.lineTo(30+i*18,28+i*18);g.lineTo(30+i*18,46+i*18)}
 g.lineTo(88,82);g.stroke();
 g.beginPath();g.moveTo(50,14);g.lineTo(81,45);g.lineTo(81,23);
 g.moveTo(81,45);g.lineTo(59,45);g.stroke();
 g.restore()
}
function* paint(c){
 let seed=529;
 const rand=()=>((seed=seed*16807%2147483647)/2147483647);
 const fill=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)};
 const line=(x,y,X,Y,col,w=1)=>{c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.lineWidth=w;c.strokeStyle=col;c.stroke()};
 const label=(t,x,y,font,col)=>{c.font=font;c.textAlign='center';c.textBaseline='middle';c.fillStyle=col;c.fillText(t,x,y)};
 const wash=(x,y,w,h,colors,across=false)=>{
  const g=c.createLinearGradient(x,y,across?x+w:x,across?y:y+h);
  colors.forEach((col,i)=>g.addColorStop(i/(colors.length-1),col));fill(x,y,w,h,g)
 };
 // Staggered granite courses, edge stones, slot drain and ribbed guidance tiles.
 fill(0,0,1024,384,'#292d3c');
 yield;
 for(let j=0;j<8;j++)for(let i=-1;i<11;i++){
  const x=i*96+(j%2)*48,y=j*48;
  fill(x,y,94,46,['#5d6170','#636776','#50586b','#495468','#4d5567'][Math.floor(rand()*5)]);
  fill(x,y,94,1,'#b3bbcb');fill(x,y,1,46,'#949cb0')
  if(i===10)yield;
 }
 for(let i=0;i<8;i++){
  fill(128*i,351,126,31,'#9096a4');fill(128*i,352,126,2,'#c4cfdb');
  if(i%4===2){
   fill(128*i+24,314,80,34,'#222a36');
   for(let j=0;j<11;j++)fill(128*i+27+7*j,317,3,28,'#667483')
  }
 }
 yield;
 for(let i=0;i<32;i++){
  const x=i*32;
  fill(x,208,31,32,'#ba9043');
  for(let j=0;j<4;j++)wash(x+1,211+j*7,30,4,['#eac36d','#b89252','#715326'])
  if(i%8===7)yield;
 }
 wash(0,0,1024,384,['#fdce8520','#ffd3ae05','#0b132443','#17203010']);
 yield;
 for(let i=0;i<12000;i++){fill(rand()*1024,rand()*381,1+rand()*2,1,i%2?'#ecf3ff30':'#08091338');if(i%192===191)yield;}
 for(let i=0;i<2;i++){
  // Fine fan of gold thread on a silk pennant.
  c.save();c.translate(i*256,384);c.beginPath();c.rect(0,0,256,640);c.clip();
  const ink=i?'#512023':'#edd4a7';
  wash(0,0,256,640,i?['#a8481d','#ffbb51','#e67c24','#c45e1e']:['#1a243f','#293c57','#152035','#2a374b'],true);
  yield;
  for(let j=0;j<36;j++){
   c.beginPath();c.moveTo(-10,305+j*10);
   c.bezierCurveTo(130,480+j*4,125,470+j*6,275,230+j*10);
   c.strokeStyle=i?'#82574580':'#d7b378a6';c.lineWidth=1.6;c.stroke()
   if(j%9===8)yield;
  }
  for(let j=0;j<28;j++){
   const a=j*Math.PI/14;
   c.beginPath();c.ellipse(128+Math.cos(a)*20,72+Math.sin(a)*20,19,4,a,0,Math.PI*2);
   c.lineWidth=1.5;c.strokeStyle=ink;c.stroke()
   yield;
  }
  label('銀',128,190,'bold 94px "Hiragino Mincho ProN","Noto Serif CJK JP",serif',ink);
  label('座',128,306,'bold 94px "Hiragino Mincho ProN","Noto Serif CJK JP",serif',ink);
  label('G I N Z A',128,569,'36px Georgia,serif',ink);
  fill(7,7,2,625,ink);fill(247,7,2,625,ink);fill(7,629,242,2,ink);
  c.restore();
  yield;
  const y=384+i*128;
  fill(512,y,512,128,'#eaf4fe');fill(518,y+6,500,116,'#154581');
  label(i?'銀 座 六 丁 目':'銀 座 五 丁 目',768,y+46,'bold 53px "Hiragino Sans","Noto Sans CJK JP",sans-serif','#ffffff');
  label(i?'Ginza 6':'Ginza 5',768,y+97,'bold 32px sans-serif','#e9f3ff')
  yield;
 }
 wash(512,640,512,160,['#7b8290','#272934','#1a1e27','#3a4353']);
 for(let j=0;j<3;j++){
  const x=598+170*j;
  c.beginPath();c.arc(x,720,67,0,Math.PI*2);c.fillStyle='#0e131e';c.fill();
  const g=c.createRadialGradient(x,720,2,x,720,57);
  g.addColorStop(0,['#b0ffdc','#504433','#522534'][j]);g.addColorStop(1,['#21e9a7','#271f16','#301e23'][j]);
  c.beginPath();c.arc(x,720,55,0,Math.PI*2);c.fillStyle=g;c.fill()
  yield;
 }
 fill(512,800,512,96,'#e4eef9');stationEntry(c,512,800,99,96);
 label('銀座駅',720,852,'bold 56px "Hiragino Sans","Noto Sans CJK JP",sans-serif','#102a41');
 label('Ginza',921,852,'bold 42px sans-serif','#152536');
}
function pole({quad:q,glow:g},style){
 // +u faces inwards over the road, v faces approaching traffic.
 function bar(x,X,y,Y,w,col,edge){
  q([x,y,w],[X,y,w],[X,Y,w],[x,Y,w],col);
  q([X,y,-w],[x,y,-w],[x,Y,-w],[X,Y,-w],edge);
  q([x,y,-w],[x,y,w],[x,Y,w],[x,Y,-w],edge);
  q([X,y,w],[X,y,-w],[X,Y,-w],[X,Y,w],0x939ead)
 }
 bar(-.15,.15,0,.67,.15,0x485367,0x232b38);
 bar(-.097,.097,.67,7.47,.084,0x657384,0x354354);
 bar(-.15,.15,.64,.71,.15,0xb4aa97,0x727685);
 q([-.033,.77,.086],[.033,.77,.086],[.033,7.42,.086],[-.033,7.42,.086],0xfff1ce);
 for(const side of [-1,1]){
  const x=side*.04,X=side*(side<0?1.1:1.95),y=7.22,Y=7.93;
  for(const b of [-.135,.135]){
   q([x,y,b],[X,Y,b],[X,Y+.26,b],[x,y+.26,b],0x8a96a1);
   q([x,y,b*1.02],[X,Y,b*1.02],[X,Y+.15,b*1.02],[x,y+.15,b*1.02],0xfff9e7)
  }
  q([x,y,-.135],[X,Y,-.135],[X,Y,.135],[x,y,.135],0xfff7e3);
  q([X,Y,-.135],[X,Y,.135],[X,Y+.26,.135],[X,Y+.26,-.135],0x607187);
  g(X*.85,7.77,0,0xffe3b1,side<0?1.52:2.35)
 }
 if(style>=0){
  bar(.03,1.13,5.96,6.02,.042,0x969eab,0x4a5363);
  for(const side of [1,-1]){
   const l=side>0?.147:1.06,r=1.207-l,z=side*.023;
   q([l,3.67,z],[r,3.67,z],[r,5.97,z],[l,5.97,z],white,atlas,flags[style])
  }
 }else{
  bar(.01,4.22,6.36,6.49,.06,0x989eac,0x49536b);
  bar(.14,2.56,5.72,6.35,.085,0xbfcad2,0x526073);
  bar(2.63,4.24,5.82,6.34,.15,0x51576a,0x2b3643);
  q([.15,5.73,.093],[2.55,5.73,.093],[2.55,6.34,.093],[.15,6.34,.093],white,atlas,signs[-style-1]);
  q([2.64,5.83,.155],[4.23,5.83,.155],[4.23,6.33,.155],[2.64,6.33,.155],white,atlas,signal);
  g(2.91,6.08,.23,0x53ffc6,1.3)
 }
}
// GINZA PLACE side. The closed glass end faces the crossing.
function entranceTextures(texture){
 texture('ginzaEntryGlass',384,384,slicedPaint(function*(g){
  const film=g.createLinearGradient(0,0,0,384);
  film.addColorStop(0,'#53829559');film.addColorStop(.55,'#70979f30');film.addColorStop(1,'#32536755');
  g.fillStyle=film;g.fillRect(0,0,384,384);
  let seed=49;const random=()=>((seed=seed*16807%2147483647)/2147483647);
  for(let j=0;j<770;j++){
   if(j%64===0)yield;
   const x=random()*384,y=random()*384,r=.3+random()**4*1.6;
   g.fillStyle='rgba(199,232,248,.53)';g.beginPath();g.ellipse(x,y,r,r*1.25,0,0,7);g.fill();
   if(j%23===0){g.fillStyle='#c2e3ff43';g.fillRect(x,y-18,.84,18)}
  }
 }));
 texture('ginzaEntrySign',512,128,g=>{
  g.fillStyle='#14252d';g.fillRect(0,0,512,128);
  stationEntry(g,0,0,120,128);
  g.textAlign='center';g.fillStyle='#f4fffa';
  g.font='bold 60px sans-serif';g.fillText('銀座駅',247,70);
  g.font='28px sans-serif';g.fillText('Ginza',247,108);
  g.fillStyle='#ffe288';g.fillRect(385,12,112,104);g.fillStyle='#1b2535';g.font='bold 64px sans-serif';g.fillText('A3',441,88)
 })
}
function pavilion(q,h){
 const glass='ginzaEntryGlass',stone=.94,top=2.88,metal=0x55646b;
 const wall=(a,b,l,r,t,c,tex,uv)=>q([a,l,t],[b,l,t],[b,r,t],[a,r,t],c,tex,uv);
 const side=(a,l,r,t,T,c,tex)=>q([a,l,t],[a,l,T],[a,r,T],[a,r,t],c,tex);
 const flat=(a,b,y,t,T,c,tex)=>q([a,y,t],[b,y,t],[b,y,T],[a,y,T],c,tex);
 function box(a,b,l,r,t,T,c,cap=0x9babb4){
  wall(a,b,l,r,t,c);wall(a,b,l,r,T,c);
  side(a,l,r,t,T,c);side(b,l,r,t,T,c);
  flat(a,b,r,t,T,cap);flat(a,b,l,t,T,0x37434d)
 }
 for(const s of [-1,1]){
  const t=s*.842;
  box(-h,h,-.15,stone,s*.74,s*.92,0x8b837b,0xc3bdb0);
  for(let i=0;i<8;i++){
   const a=-h+2*h*i/8;
   wall(a,a+.013,.14,stone,s*.922,0x544f51);
   wall(a+.065,a+.093,.78,.807,s*.923,0xbcb4a2)
  }
  box(-h,h,stone,stone+.047,s*.786,s*.899,metal);
  box(-h,h,top-.075,top,s*.788,s*.9,0x354551,0xb5c9cf);
  wall(-h,h,stone+.04,top-.06,t,white,glass);
  for(let j=0;j<=4;j++){
   const a=(h-.046)*(j/2-1),r=j===0||j===4?.044:.014;
   box(a-r,a+r,stone+.045,top-.074,t-.029,t+.029,0x44545c);
   wall(a-r,a-r+.009,stone+.05,top-.075,t+s*.031,0xc0d7da);
   for(const y of [1.055,2.71])wall(a-.042,a+.042,y,y+.041,t+s*.032,0xa5aca9)
  }
  // Recessed downlights along the inside of the eaves.
  for(const a of [-2.32,0,2.32])flat(a-.69,a+.69,2.801,s*.68,s*.769,0xffefca)
 }
 box(-h,-h+.145,-.18,stone,-.74,.74,0x857f79);
 side(-h+.054,stone,top,-.84,.84,white,glass);
 box(-h,-h+.12,stone,stone+.046,-.82,.82,metal);
 box(-h,-h+.135,top-.08,top,-.82,.82,metal);
 flat(-h,h,top,-.842,.842,white,glass);
 for(let j=1;j<=4;j++){
  const a=(h-.046)*(j/2-1);
  box(a-.035,a+.035,top-.055,top+.018,-.85,.85,metal)
 }
 box(h-.21,h,2.35,top,-.84,.84,0x233841);
 side(h+.003,2.37,2.85,.82,-.82,white,'ginzaEntrySign');
 side(h-.215,2.37,2.85,-.82,.82,white,'ginzaEntrySign');
 box(h-.73,h-.14,top,top+.51,-.32,.32,0x147998,0xa0c9d9);
 wall(h-.71,h-.16,top+.008,top+.50,.324,white,'ginzaEntrySign',[[.005,.99],[.23,.99],[.23,.01],[.005,.01]]);
 // Bronze chain posts along the curb, clear of the travel lane.
 const t=1.306;
 for(let j=0;j<=6;j++){
  const a=-h-.42+j*1.31;
  box(a-.025,a+.025,.035,.755,t-.025,t+.025,0x5b4c48);
  box(a-.049,a+.049,.716,.789,t-.049,t+.049,0x63544a,0xc2a887);
  if(j===6)break;
  for(let i=0;i<10;i++){
   const f=i/10,g=f+.1,y=k=>.645-.94*k*(1-k),A=a+1.31*f,B=a+1.31*g;
   q([A,y(f),t],[B,y(g),t],[B,y(g)+.018,t],[A,y(f)+.018,t],0x493f40);
   q([A,y(f)+.018,t],[B,y(g)+.018,t],[B,y(g)+.018,t+.014],[A,y(f)+.018,t+.014],0x9f907f)
  }
 }
}
function stairs(api,{id,x,z,u,v,h}){
 const {quad:draw}=api.local(x,api.ground(x,z),z,-v,u);
 const covered=id===234945946;
 const flip=([a,y,t])=>[-a,y,t];
 const q=covered?(a,b,c,d,...args)=>draw(flip(a),flip(b),flip(c),flip(d),...args):draw;
 const w=.74,lip=.19,first=-h+.64,count=18,run=(h-.99-first)/count,rise=.159;
 const end=first+run*count,bottom=lip-count*rise;
 const floor=(a,b,y,l,r,c)=>q([a,y,l],[b,y,l],[b,y,r],[a,y,r],c);
 const face=(a,y,Y,l,r,c)=>q([a,y,l],[a,y,r],[a,Y,r],[a,Y,l],c);
 const panel=(a,b,y,Y,t,c)=>q([a,y,t],[b,y,t],[b,Y,t],[a,Y,t],c);
 const fade=(c,f)=>[16,8,0].reduce((n,s)=>n+(Math.round(((c>>s)&255)*f)<<s),0);
 // Granite threshold, drainage channels and tactile warning studs.
 floor(-h,first,lip,-w,w,0x858790);
 face(-h,-.25,lip,-w,w,0x454957);
 floor(-h+.08,first-.14,lip+.005,-.68,.68,0xc79439);
 for(let i=0;i<3;i++)for(let j=0;j<13;j++){
  const a=-h+.13+i*.13,t=-.62+j*.10;
  floor(a,a+.046,lip+.011,t,t+.045,0xffda76)
 }
 for(let i=0;i<count;i++){
  const a=first+i*run,b=a+run,y=lip-(i+1)*rise,f=.22+.78*(1-i/count)**1.4;
  face(a,y,y+rise,-w,w,fade(0x575968,f));
  floor(a,b,y,-w,w,fade(0xa6a6a9,f));
  floor(a,a+.037,y+.003,-.69,.69,fade(0xffedbd,f));
  floor(a+.046,a+.068,y+.003,-.69,.69,fade(0x434553,f));
  for(const s of [-1,1]){
   const t=s*w;
   panel(a,b,y,.21,t,fade(0xc2c8ce,f));
   floor(a,b,y+.006,t,t-s*.048,fade(0x454851,f));
   if(i%4===0)panel(a+.026,b-.026,y+.17,y+.25,t-s*.01,fade(0xffe4ad,Math.min(1,f+.16)))
  }
 }
 floor(end,h,bottom,-w,w,0x292c38);
 face(h,bottom,-.18,-w,w,0x101625);
 floor(h-.58,h,-.15,-w,w,0x283142);
 floor(h-.56,h-.49,-.16,-.49,.49,0xc1b591);
 for(const s of [-1,1]){
  const t=s*w,o=s*.91;
  panel(-h,first,-.2,lip,t,0x485260);
  panel(end,h,bottom,.21,t,0x33394a);
  if(!covered){
  // Low granite plinth with open stainless railings for a view from the taxi.
  panel(-h,h,-.26,.42,o,0x424c60);
  panel(-h,h,.19,.42,t,0x88939e);
  floor(-h,h,.42,t,o,0xc6cbd1);
  face(-h,-.15,.42,t,o,0x596474);
  face(h,-.15,.42,t,o,0x596474);
  }
  function rail(a,b,y,Y,r,c){
   q([a,y,r-.024],[b,Y,r-.024],[b,Y+.043,r-.024],[a,y+.043,r-.024],c);
   q([a,y,r+.024],[b,Y,r+.024],[b,Y+.043,r+.024],[a,y+.043,r+.024],c);
   q([a,y+.043,r-.024],[b,Y+.043,r-.024],[b,Y+.043,r+.024],[a,y+.043,r+.024],0xe1d6bb)
  }
  if(!covered){
  for(let i=0;i<=6;i++){
   const a=(h-.052)*(i/3-1),Y=i===6?1.74:1.09;
   panel(a-.035,a+.035,.42,Y,s*.847,0x8594a3);
   panel(a-.035,a+.035,.42,Y,s*.777,0x657387);
   for(const b of [a-.035,a+.035])face(b,.42,Y,s*.777,s*.847,0xbac4cb)
  }
  for(const y of [.69,1.07])rail(-h,h,y,y,s*.81,0x778697);
  }
  rail(-h+.06,first,1.02,1.02,s*.64,0xaa814a);
  rail(first,end,1.02,bottom+.83,s*.64,0xc89b5e);
  rail(end,h,bottom+.83,bottom+.83,s*.64,0x41404a);
  for(let i=0;i<count;i+=3){
   const a=first+i*run,y=1.02-i*rise;
   face(a,y-.06,y,t,s*.64,0x878793)
  }
 }
 if(covered)return pavilion(draw,h);
 face(h,-.18,1.39,-.91,.91,0x404a5b);
 floor(h-.11,h+.05,1.75,-.91,.91,0xaab8c5);
 floor(h-.11,h+.05,1.39,-.91,.91,0xfff1cf);
 for(const s of [-1,1]){
  const a=h-.03+s*.08;
  q([a,1.39,s*.91],[a,1.39,-s*.91],[a,1.75,-s*.91],[a,1.75,s*.91],white,atlas,subway);
  panel(h-.11,h+.05,1.39,1.75,s*.91,0x456073)
 }
}
// Chuo-dori south of Ginza 4-chome. Each pair is [metres from the start
// of this one-way edge, banner style]. Negative styles carry the signals.
const blocks=[
 [5997,5,[[19,0],[72,0],[96,-1]]], [4014,5,[[3,1],[51,1],[78,0]]],
 [6001,6,[[17,1],[71,0]]],         [4010,6,[[24,0],[64.5,1],[105,-2]]],
 [6005,7,[[6,1],[43,0],[87,1]]],   [4006,7,[[14,1],[41,0],[90,1]]],
 [6009,8,[[15,0],[52,1],[87,0]]],  [4002,8,[[18,0],[62,1],[94,0]]]
];
const lighting=new Map(blocks.map(([id,,poles])=>[id,{poles,side:0}]));
// The Shimbashi approach has plain lamps. Keep their original midpoints
// and curb sides, leaving the two signal approaches clear.
for(const [id,side] of [[6683,1],[6684,-1],[6688,-1]])lighting.set(id,{poles:[],side});
const unlit={poles:[],side:0};
export function ginzaLighting(id){
 // Short links between blocks must not spawn random poles or reflections.
 if((id>=5996&&id<=6011)||(id>=4001&&id<=4016)||(id>=6680&&id<=6691)||
    id===4383||id===8125||id===4708||id===4709)return lighting.get(id)??unlit;
 return null;
}
export function ginzaStreet(api){
 if(api.corner)api.corner(()=>cornerBox(api));else cornerBox(api)
 const {quad,texture,local,net}=api;
 entranceTextures(texture);
 texture(atlas,1024,1024,slicedPaint(paint));
 for(const well of wells)stairs(api,well);
 // Follow each carriageway independently, including its elevation change.
 for(const [id,number,sites] of blocks){
  const e=net.edge(id),len=Math.hypot(e.X-e.x,e.Z-e.z),dx=(e.X-e.x)/len,dz=(e.Z-e.z)/len;
  const edge=e.width*.5+.075;
  const pt=(t,r,y)=>[e.x+dx*t+dz*r,e.y+(e.Y-e.y)*t/len+y,e.z+dz*t-dx*r];
  const n=Math.round(len/9);
  const well=wells.find(o=>o.id===(id===5997?234945946:id===4014?234945947:0));
  const along=well&&(well.x-e.x)*dx+(well.z-e.z)*dz;
  const lateral=well&&(well.x-e.x)*dz-(well.z-e.z)*dx;
  for(let j=0;j<n;j++){
   const a=j*len/n,b=(j+1)*len/n,y=j===0?.035:.14,Y=j===n-1?.035:.14;
   const slab=(l,r,c,d)=>{
    if(r<=l||d<=c)return;
    const height=t=>y+(Y-y)*(t-a)/(b-a);
    const uv=(t,k)=>[stone[0][0]+(stone[1][0]-stone[0][0])*(t-a)/(b-a),
     stone[0][1]+(stone[3][1]-stone[0][1])*(k-edge)/3.34];
    quad(pt(l,c,height(l)),pt(r,c,height(r)),pt(r,d,height(r)),pt(l,d,height(l)),
      white,atlas,[uv(l,c),uv(r,c),uv(r,d),uv(l,d)])
   };
   const far=edge+3.34;
   if(well&&a<along+well.h&&b>along-well.h){
    const l=Math.max(a,along-well.h+.05),r=Math.min(b,along+well.h-.05);
    slab(a,l,edge,far);slab(r,b,edge,far);
    slab(l,r,edge,lateral-.82);slab(l,r,lateral+.82,far)
   }else slab(a,b,edge,far);
   quad(pt(a,edge,0),pt(b,edge,0),pt(b,edge,Y),pt(a,edge,y),0x777e8d)
  }
  // Keep the posts on the curb side of the tactile paving and away
  // from station entrances. Rotate the reverse face for southbound cars.
  for(const t of [id===5997?16:11,len-12])address(local(...pt(t,edge+.59,.14),-dx,-dz),number);
  for(const [t,style] of sites)pole(local(...pt(t,edge+.52,.04),-dx,-dz),style)
 }
}

// Four-chome police box beside A1. Curved stainless returns catch the shop lights.
function cornerBox(api){
 const x=5997.52,z=-1275.64
 const {quad:q,glow,texture}=api.local(x,api.ground(x,z),z,.652,-.758)
 texture('koban103',512,132,(g,w,h)=>{
  g.fillStyle='#14243b';g.fillRect(0,0,w,h);g.fillStyle='#f8eecc';g.textAlign='center'
  g.font='bold 56px sans-serif';g.fillText('銀座四丁目交番',256,63)
  g.font='bold 37px sans-serif';g.fillText('P O L I C E',256,112)
 })
 const rect=(a,b,y,Y,d,c,id)=>q([a,y,d],[b,y,d],[b,Y,d],[a,Y,d],c,id)
 const pts=[[-.92,-2.38],[.92,-2.38],[.92,1.27]]
 for(let j=1;j<=18;j++)pts.push([.92*Math.cos(j*Math.PI/18),1.27+.92*Math.sin(j*Math.PI/18)])
 pts.push(pts[0])
 for(let j=1;j<pts.length;j++){
  const p=(i,y,r=1)=>[pts[i][0]*r,y,pts[i][1]*r]
  const band=(a,b,c,r=1)=>q(p(j-1,a,r),p(j,a,r),p(j,b,r),p(j-1,b,r),c)
  const col=[0x505971,0x90a8bf,0xc8c6b6,0x48526c,0x243d52,0x807571,0x8ca1a6]
  if(j!==2&&j!==pts.length-1){
   band(-.12,2.72,col[j%7]);band(.16,2.37,0x1b3141,1.003)
   band(1.08,1.12,0xbcac89,1.006)
  }else{
   const a=j===2?1:-1
   for(let k=0;k<10;k++){
    const u=-2.38+.365*k
    q([a*.92,-.12,u],[a*.92,-.12,u+.365],[a*.92,2.72,u+.365],[a*.92,2.72,u],k<4?col[k]:0x203349)
    q([a*.94,.03,u],[a*.94,.03,u+.021],[a*.94,2.72,u+.021],[a*.94,2.72,u],0xa3b4bd)
   }
  }
  band(2.69,2.85,0xffecc0,1.075);band(2.85,3.76,col[(j+2)%7],1.063)
  band(3.76,3.88,0x24304a,1.072);band(3.88,4.21,0x9badb7,1.033)
  q(p(j-1,4.21,1.033),p(j,4.21,1.033),[0,4.21,0],[0,4.21,0],0x354150)
 }
 rect(-.83,.83,2.98,3.48,2.34,white,'koban103')
 for(let k=0;k<12;k++){
  const u=(j,h,r)=>[r*Math.cos(Math.PI*j/6),h,1.69+r*Math.sin(Math.PI*j/6)]
  q(u(k,4.2,.16),u(k+1,4.2,.16),u(k+1,4.48,.12),u(k,4.48,.12),0xff2923)
 }
 glow(0,4.39,1.78,0xff2417,1.95)
}
