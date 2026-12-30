import {streetGlass} from './building-light.js';

// Each pair, eight slots apart, faces across the road. The odd stride
// visits all 16 addresses before repeating, even across streaming cells.
export function storefrontIndex(road,bay,side){
 const start=Math.imul(road,0x9e3779b1)>>>28;
 return (start+3*bay+(side>0?8:0))&15;
}

const shops=[
 ['雨宿り文庫','書店','books','#87d6ef','#1c384e'],
 ['焼鳥 路地星','焼鳥','grill','#ff9364','#592b30'],
 ['辰雨堂薬局','薬局','goods','#b1ddff','#245474'],
 ['RILL & CINDER','珈琲','cafe','#edc599','#422e2d'],
 ['CANAL MIST INN','ホテル','hotel','#ffd89e','#252d42'],
 ['銀滴珈琲室','珈琲','cafe','#ffc085','#392432'],
 ['花と雨音','生花','flowers','#ffbeb7','#563946'],
 ['麺処 月煙','麺処','noodles','#ff986f','#722e25'],
 ['炭火焼 凪鳥','焼鳥','grill','#ffb16c','#652c21'],
 ['夜更け市場','食品','goods','#a5cffe','#29465d'],
 ['洋食 薄明亭','洋食','cafe','#ffda92','#68462b'],
 ['灯窓書房','書店','books','#93c9ff','#20304b'],
 ['喫茶 水影灯','喫茶','cafe','#ffb799','#572638'],
 ['レコード','音楽','records','#b8adff','#39305a'],
 ['そば処','蕎麦','noodles','#f1d3ac','#433938'],
 ['藍雨花店','生花','flowers','#ffc7e3','#3a3356']
];
export const stores=shops.map(([name,label,kind,light,board])=>({
 name,label,kind,light,board,color:parseInt(light.slice(1),16)
}));

// Coordinates are shared by the WebGL atlas and the CPU ground-floor strip.
export function paintStore(g,id){
 const {name,kind,light,board}=stores[id];
 const retail=['books','goods','records'].includes(kind);
 const box=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
 function gradient(y,h,top,middle,bottom){
  const c=g.createLinearGradient(0,y,0,y+h);
  c.addColorStop(0,top);c.addColorStop(.44,middle);c.addColorStop(1,bottom);
  return c;
 }
 function text(value,x,y,size,width,color){
  g.fillStyle=color;g.textAlign='center';g.textBaseline='middle';
  g.font='bold '+size+'px "Hiragino Sans","Noto Sans CJK JP",sans-serif';
  g.fillText(value,x,y,width);
 }
 g.save();
 box(0,0,512,192,'#101725');
 box(6,42,500,135,gradient(42,135,retail?'#acccd8':'#f4cb95',retail?'#5b7182':'#a16941','#241e2a'));
 const doorway=id%2?1:4;
 for(let j=0;j<7;j++){
  const x=9+j*71;
  box(x+7,53,46,3,'#fff5d0');
  if(j===doorway||j===doorway+1)continue;
  if(retail){
   const width=kind==='records'?19:kind==='books'?5:10;
   box(x,82,70,80,'#232333');
   for(let y=85;y<150;y+=24){
    for(let u=3;u+width<70;u+=width){
     const index=(j*13+y+u*7+id)%5;
     const h=kind==='records'?18:11+index*2;
     box(x+u,y+20-h,width-1,h,['#ceb180','#9e584b','#b6cfda','#e2d5b9','#5f887c'][index]);
    }
    box(x,y+20,70,2,'#cfbaa1');
   }
   if(j===3){box(x+10,68,43,57,'#efdbba');box(x+14,73,35,33,board);box(x+14,111,28,3,'#775846')}
  }else if(kind==='hotel'){
   box(x+8,57,7,101,'#56352a');
   box(x+16,64,2,74,light);
   box(x+20,112,48,46,'#4a322b');
   box(x+17,110,53,3,'#ffe1a0');
   if(j===2)text('Reception',x+40,94,10,50,'#fff5dc');
  }else if(kind==='flowers'){
   for(let k=0;k<5;k++){
    const u=x+8+k*12,y=98+(j*17+k*7)%30;
    box(u,y,2,150-y,'#27443a');box(u-5,y-3,11,9,k%2?light:'#acb474');
   }
   box(x+3,142,60,19,'#493a36');
  }else{
   const lantern=kind==='grill';
   box(x+34,46,2,23,'#352335');
   box(x+23,69,24,lantern?27:9,lantern?'#dd5b32':light);
   box(x+26,70,5,lantern?21:7,'#ffe9bc');
   box(x+4,118,61,6,'#543125');box(x+4,118,61,2,light);
   box(x+29,124,6,35,'#271e21');
   for(const u of [7,48]){box(x+u,131,14,5,'#452c25');box(x+u+5,136,4,24,'#392228')}
   box(x+16,108,4,10,'#f2dec3');
  }
 }
 const door=9+doorway*71;
 box(door,45,142,131,'#27223965');
 box(door+5,53,132,118,gradient(53,118,'#ffe6b56b','#50403860','#2a253b92'));
 if(kind==='hotel'){
  // A lit lift lobby behind the entrance gives the eye a second plane.
  box(door+10,56,121,104,gradient(56,104,'#b37247','#ffdda2','#7a4935'));
  for(const x of [door+19,door+85]){
   box(x,76,38,79,'#533429');box(x+2,79,34,76,'#a16d48');
   box(x+18,79,2,76,'#432923');box(x+14,69,10,3,'#ffe6a4');
  }
  box(door+11,56,120,4,'#fff3c4');
  box(door+10,154,121,6,'#ffdaa4');
 }else if(kind==='cafe'||kind==='noodles'){
  box(door+14,88,112,40,'#704035');
  for(let j=0;j<7;j++){
   box(door+18+j*15,95+j%3*3,8,14,light);
   box(door+18+j*15,114,8,3,'#e5c19b');
  }
  box(door+6,126,128,4,'#ffe0ab');
 }else if(retail){
  box(door+18,73,41,50,'#ece3c9');box(door+21,77,35,30,board);
  box(door+25,112,25,3,'#68453c');
  box(door+81,88,36,15,board);
  text('OPEN',door+99,96,10,32,'#fff4d2');
 }
 if(kind==='grill'||kind==='noodles'){
  for(let i=0;i<4;i++)box(door+i*35,49,34,32,board);
  text(name,door+69,65,16,119,'#ffeac4');
 }
 box(6,42,500,58,gradient(42,58,'#101023db','#17202a55','#19152400'));
 streetGlass(g,6,44,500,132,id,true);
 for(let j=0;j<=7;j++){
  const x=7+j*71;
  box(x,43,4,134,'#121824');box(x+4,44,1,132,'#b6bdc2');
 }
 for(const x of [door+62,door+80])box(x,112,3,29,'#e8cdad');
 box(6,177,500,6,'#665c58');box(6,183,500,2,'#938983');
 box(5,4,502,36,board);box(6,4,500,2,light);
 text(name,256,23,29,362,'#fff3d5');
 for(const x of [33,479]){
  box(x-19,7,38,30,light);
  text(stores[id].label[0],x,23,23,29,board);
 }
 for(let j=0;j<7;j++)box(17+j*71,41,52,2,'#b5a38d');
 g.restore();
}
