import {skyWash} from './building-light.js';
import {slicedPaint} from './facade-jobs.js';
import {parcels} from './route-survey.js';
// Measured footprint anchors from route-survey (PLATEAU). Dimensions above
// the podium and facade articulation are approximations in local metres.
// x,z, azimuth, half width/depth, podium, roof, facade, corner, horizontal offsets
const plans=[
 // Moat frontage. Keep upper floors behind the continuous stone street wall.
 // PLATEAU measured heights, approximate setbacks and roof screens.
 [2208,5708,-2012,.266,39,26,31,148.6,5,2.2],
 [2214,5759,-2151,.264,40,16,31,148.4,6,1.3],
 [2352,5846,-2149,.26,27,35,31,172.1,7,3],
 [2580,5800,-2381,.26,15,32,32,116.2,4,.9],
 [2332,5835,-2557,.25,17,17,31,114.2,2,2],
 [2746,5884,-2693,.26,28,30,31,150.5,3,2.3],
 [2650,5706,-2828,.26,20,18,32,121.7,6,3],
 [2652,5689,-2767,.22,14,29,30,117,4,1.1],
 [2620,5749,-2941,.25,28,20,34,120.1,5,1.6],
 [2703,5808,-3004,.21,22,18,33,147.8,0,1.4],
 [2666,5859,-3113,.21,45,19,33,198.6,7,2.1],
 [2653,5709,-3245,.1,16,15,33,110,1,1.4],
 [2645,5775,-3230,.1,23,18,32,160.4,6,1.7],
 [2738,5856,-3224,.1,21,44,31,184.4,4,2],
 [2456,6376,-2448,.303,31,21,52,205,0,1.5,1,0], // GranTokyo North
 [2587,6235,-2115,.47,32.5,20,25,205,1,1.5], // GranTokyo South
 [2411,6407,-2540,.30,36,16.5,30,178,3,1.1,-1,1], // Trust
 [2275,6391,-2162,.46,48,33,34,240,2,4,0,-7], // Midtown Yaesu
 [2749,6343,-2676,.31,19.5,25.5,26,167,4,1.6], // Sapia
 [2503,6193,-2040,.46,22,22,30,149,5,2.5], // Pacific Century Place
 [2255,5955,-2550,.26,39,28,34,198,6,4], // Shin-Marunouchi
 [2588,5910,-2381,.26,34,28,34,180,5,5], // Marunouchi
 [2343,6091,-2613,.26,23,30,31,166,4,2.2,0,-2], // Marunouchi Oazo
 [2555,6643.4,-2124.6,.46365,14.3,30,26,144.3,4,2.5], // distant east block
 // TOFROM is newer than the survey. Keep the service streets on both sides clear.
 [-1,6327+.406*113+.914*160,-2301-.914*113+.406*160,.418,45,26,35,250,7,2.9]
];
const podiums=new Map(plans.map(p=>[p[0],p[6]]));
export const stationPodium=i=>podiums.get(i);
const tile='stationWindows',N=2048;
const white=Array(4).fill([.998,.998]);
const coord=(id,u,v)=>[(id%4*512+4+504*u)/N,((id>>2)*1024+4+1008*v)/N];
function* windows(c){
 let s=5803;
 const rand=()=>((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296);
 const paint=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)};
 const shade=(y,h,...colors)=>{
  const g=c.createLinearGradient(0,y,0,y+h);
  colors.forEach((t,i)=>g.addColorStop(i/(colors.length-1),t));return g;
 };
 const count=[31,39,42,34,35,35,36,44];
 for(let id=0;id<8;id++){
  c.save();c.translate(id%4*512,(id>>2)*1024);
  const bays=[36,36,48,39,26,30,37,46][id],rows=count[id],w=504/bays,h=1008/rows;
  const spandrel=['#233955','#253956','#172736','#3b3941','#233043','#393c50','#433f48','#244556'][id];
  paint(0,0,512,1024,spandrel);
  for(let j=0;j<rows;j++){
   const hotel=id===2&&j<7||id===3&&j<8, plant=j===0||j===Math.floor(rows*.51);
   const occupancy=plant?.04:.25+rand()*.6;
   const y=4+h*j;
   paint(4,y,504,h,shade(y,h,'#101a31',spandrel,'#0c1425'));
   for(let i=0;i<bays;){
    const group=hotel?2:2+Math.floor(rand()*11);
    const lit=rand()<occupancy,amber=hotel||rand()<(id===6?.6:.24);
    const t=rand();
    const top=lit?(amber?'#ffe3a6':t>.5?'#e1f6ff':'#a6dbf8'):t<.7?'#294369':'#476488';
    const mid=lit?(amber?'#bd8759':t>.5?'#94b4c6':'#628eac'):'#152842';
    const b=shade(y,h*.87,top,mid,lit?'#2d3747':'#0c192d');
    for(let k=0;k<group&&i<bays;i++,k++){
     const x=4+i*w;
     paint(x+.55,y+1,w-1,h*.8,b);
     if(lit){
      paint(x+1,y+2,w-2,1.7,amber?'#fff3cd':'#efffff');
      if(rand()<.21)paint(x+1,y+1,w-2,h*(.28+.5*rand()),'#57657aba');
      if(rand()<.67)paint(x+2,y+h*.53,w*.41,h*.25,'#162034aa');
      if(k===0||hotel)paint(x+1,y+1,2,h*.78,'#1a2437a8');
     }
     paint(x,y,1,h,'#0c1525');paint(x+1,y,.7,h,'#a6d5f46a');
     if(id===3||id===6)paint(x,y,w,3,'#918576');
    }
   }
   // Keep the lip and its shadow within the gap below each row of glass.
   paint(4,y+h*.82,504,h*.07,id===7?'#97b4c6':'#72879e');
   paint(4,y+h*.89,504,h*.11,'#081123db');
   if(j%3===2)yield;
  }
  const refl=c.createLinearGradient(0,0,512,20);
  ['#02091c55','#96ceff10','#00122d19','#83c2ff29','#1726420a','#04133055'].forEach((v,i)=>refl.addColorStop(i/5,v));
  paint(0,0,512,1024,refl);
  for(let j=0;j<14;j++)paint(rand()*492,0,2+rand()*14,1024,'#adcfff0c');
  // Larger groups of dark offices stay legible after mip filtering.
  const band=4+h*(5+(id*7)%(rows-11));
  paint(4,band,504,h*2,'#06102058');
  paint(4+(id%3)*w*5,band-4*h,w*6,4*h,'#0a122538');
  skyWash(c,512,1024);
  c.restore();
  yield;
 }
 paint(N-10,N-10,10,10,'#fff');
}
// One independently culled mesh per building. All glass, fins, crowns and
// rooftop equipment share a single texture and therefore one draw call.
export function stationSkyline(texture,ground,addPoly){
 texture(tile,N,N,slicedPaint(windows));
 return plans.map(([index,x,z,angle,W,D,base,H,id,corner,U=0,V=0])=>{
  const q=[],y0=ground(x,z),sn=Math.sin(angle),cs=Math.cos(angle);
  const p=(u,y,v)=>[x+sn*(u+U)+cs*(v+V),y+y0,z-cs*(u+U)+sn*(v+V)];
  // Apply the 40% increase only to the Yaesu backdrop. Cap each channel
  // separately so a bright crown cannot overflow into a different colour.
  const behind=x>6150;
  const emit=(a,b,c,d,tint,uv=white)=>{
   if(behind){
    const crown=Math.min(a[1],b[1],c[1],d[1])-y0>=H-15;
    const k=1.4*(crown ? .89 : .65);
    tint=(Math.min(255,Math.round((tint>>16)*k))<<16)|
         (Math.min(255,Math.round((tint>>8&255)*k))<<8)|
          Math.min(255,Math.round((tint&255)*k));
   }
   q.push([[a,b,c,d].map((v,i)=>[...v,...uv[i]]),tint,tile,0]);
  };
  const trim=index===2411?0xa1bfdc:index===2749?0xc4cacc:[0x749bb9,0x769eb9,0xb4b3ae,0xae956f,0x63768c,0xb5aa95,0xa3917c,0x9dafbe][id];
  const light=[0xbadfff,0xd4f3ff,0xffda8b,0xffc773,0xb4dbff,0xffe1af,0xffd48c,0xe6faff][id];
  const ring=(w,d,c)=>[[-w+c,-d],[w-c,-d],[w,-d+c],[w,d-c],[w-c,d],[-w+c,d],[-w,d-c],[-w,-d+c]];
  function layer(w,d,lo,hi,tint,glass=false,c=Math.min(corner,w*.4,d*.4),taper=0,shift=0){
   const bottom=ring(w,d,c),top=ring(w-taper,d-taper,c);
   const roof=[];
   for(let j=0;j<8;j++){
    const k=(j+1)%8;
    const at=(r,i,h)=>p(r[i][0]+shift,h,r[i][1]);
    const a=at(bottom,j,lo),b=at(bottom,k,lo),e=at(top,k,hi),f=at(top,j,hi);
    roof.push(f);
    let uv=white;
    if(glass){
     const width=Math.hypot(a[0]-b[0],a[2]-b[2]);
     const l=Math.min(1,width/(2*W)),left=(1-l)*(j===2?.6:.15);
     const get=(u,y)=>coord(id,u,Math.max(0,Math.min(1,1-(y-base)/(H-base-10))));
     uv=[get(left,lo),get(left+l,lo),get(left+l,hi),get(left,hi)];
    }
    const side=[1,.86,.66,.69,.92,.76,.59,.8][j];
    const rgb=[16,8,0].reduce((a,n)=>a+(Math.round((tint>>n&255)*side)<<n),0);
    emit(a,b,e,f,rgb,uv);
   }
   for(let j=1;j<7;j++)emit(roof[0],roof[j],roof[j+1],roof[j+1],0x32455d)
  }
  // Keep the base visible beyond the range of detailed street-level shops.
  // Follow the survey polygon just inside its facade to avoid depth flicker.
  if(index>=0){
   const lot=parcels[index].slice(4);
   const at=(i,h)=>[x+(lot[i]*.1-x)*.983,y0+h,z+(lot[i+1]*.1-z)*.983];
   for(let i=0;i<lot.length;i+=2){
    const j=(i+2)%lot.length;
    const width=Math.hypot(lot[j]-lot[i],lot[j+1]-lot[i+1])*.001;
    const right=Math.min(.99,width+.01);
    emit(at(i,-1),at(j,-1),at(j,base-.05),at(i,base-.05),0x8293a8,
      [[.01,.95],[right,.95],[right,.95-base/184],[.01,.95-base/184]].map(t=>coord(id,...t)))
   }
  }
  if(index===-1){
   const footprint=ring(W+1,D+1,3).map(([a,b])=>{const [X,,Z]=p(a,0,b);return [X,Z]});
   addPoly(footprint,y0+H);
   layer(W+1,D+1,-1,base,0x203c50);
   for(const side of [-1,1]){
    for(let j=0;j<6;j++){
     const a=j*5.6,b=a+5.2,v=side*(D+1.05),l=W-2;
     emit(p(-l,a,v),p(l,a,v),p(l,b,v),p(-l,b,v),0xffdeb5,
       [[0,.82],[1,.82],[1,.79],[0,.79]].map(t=>coord(5,...t)))
    }
   }
  }
  // Setbacks retain the deep street cornices on the Marunouchi side.
  if(index===2255||index===2588){
   layer(W+4,D+5,base,base+7,0x202c40);
   layer(W+4.6,D+5.6,base+6,base+7,light);
   base+=7;
  }
  const cap=H-(id<2?13:id===2?15:id===6?18:10);
  const hotel=id===2||id===3;
  const split=hotel?cap-32:cap;
  // The cool, glassy eastern elevation and the finer silver grid behind
  // the north gate keep their separate silhouettes on a rainy night.
  layer(W,D,base,split,index===2456?0xbbdbff:index===2411?0xc8e9ff:0xffffff,true);
  if(hotel){
   layer(W+.25,D+.25,split,split+1.4,light);
   layer(W-1,D-1,split+1.4,cap,0xffebcd,true);
  }
  // Projecting mullions have a lit edge and a return at right angles to the glass.
  for(let j=0;j<4;j++){
   const wide=j%2?D:W,deep=j%2?W:D,sign=j<2?-1:1;
   const at=(u,h,r)=>j%2?p(sign*(deep+r),h,u):p(u,h,sign*(deep+r));
   const n=Math.round(2*(wide-corner)/(id===2?3.4:id===7?10:index===2749?4:7));
   for(let k=0;k<=n;k++){
    const u=(wide-corner-.2)*(2*k/n-1);
    const len=id===2?.8+.6*Math.cos(u*.15):.58;
    const thick=index===2749?.85:index===2411?.73:id===6||id===3?.64:.39;
    emit(at(u,base,0),at(u,base,len),at(u,split,len),at(u,split,0),0x21334a);
    emit(at(u,base,len),at(u+thick,base,len),at(u+thick,split,len),at(u,split,len),trim);
   }
  }
  const bands=id===7?[.23,.46,.69,.92]:id<2?[.49]:[.32,.65];
  for(let t of bands){
   const y=base+(split-base)*t;
   layer(W+.36,D+.36,y,y+1.1,0x19273c);
   layer(W+.48,D+.48,y+1.1,y+1.48,trim);
  }
  layer(W+.3,D+.3,cap,cap+1,light);
  if(id<2){
   // Clear lantern collars on the two GranTokyo towers.
   layer(W,D,cap+1,H-1,0x405c7c);
   for(let j=0;j<3;j++)layer(W+.2,D+.2,cap+2+j*3.5,cap+2.94+j*3.5,0x89a9c1);
   layer(W+.35,D+.35,H-1,H,light);
  }else if(id===6||id===5){
   layer(W-1,D-1,cap+1,H-4,0x514f52,false,corner,5);
   layer(W-6,D-6,H-4,H,0x293343);
   layer(W-5.8,D-5.8,H-2,H-1,light);
  }else{
   layer(W-1,D-1,cap+1,H-1,id===2?0x675a4a:0x3e5267);
   layer(W-.6,D-.6,H-1,H,light);
   if(id===7)layer(W+.3,D+.3,H-5,H-4,trim)
  }
  if(id!==5&&id!==6){
   // Ribbed translucent crown. Two-sided louvres are visible from Yaesu too.
   const edge=W-corner-1.2,lanes=Math.ceil(edge/(hotel?1.5:2.45));
   for(let side of [-1,1]){
    const v=(D+(id<2?.32:-.48))*side;
    for(let j=0;j<=lanes;j++){
     const u=-edge+j*2*edge/lanes;
     emit(p(u-.3,cap+1,v),p(u+.3,cap+1,v),p(u+.3,H-1,v),p(u-.3,H-1,v),j%3?trim:light)
    }
   }
  }
  layer(W*.48,D*.55,H,H+2,0x283446);
  for(let k of [-1,1]){
   const a=k*(W-7),b=-D+.2;
   emit(p(a-.17,H,b),p(a+.17,H,b),p(a+.17,H+3,b),p(a-.17,H+3,b),0x718498);
   emit(p(a-.76,H+2.6,b),p(a+.76,H+2.6,b),p(a+.76,H+4.1,b),p(a-.76,H+4.1,b),0xff4433);
  }
  return {x,z,r:Math.hypot(W,D)+10,q,glow:[],sky:true};
 });
}
