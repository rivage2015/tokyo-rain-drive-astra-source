import {slicedPaint} from './facade-jobs.js';
// Original enamel lettering and architectural finishes. One atlas is shared
// by the two renderers. No photos, external fonts or frame-time painting.
const sheet='ginzaNight',white=0xffffff;
function patch(x,y,w,h){
 const a=(x+2)/1024,b=(y+2)/1024,c=(x+w-2)/1024,d=(y+h-2)/1024;
 return [[a,d],[c,d],[c,b],[a,b]]
}
export function nightArt(texture){
 texture(sheet,1024,1024,slicedPaint(function*(g){
  const box=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
  const wash=(x,y,X,Y,...a)=>{const f=g.createLinearGradient(x,y,X,Y);a.forEach((c,i)=>f.addColorStop(i/(a.length-1),c));return f};
  const type=(s,x,y,h,c,w,face='sans-serif')=>{g.fillStyle=c;g.font='600 '+h+'px '+face;g.textAlign='center';g.textBaseline='middle';g.fillText(s,x,y,w)};
  const line=(x,y,X,Y,c,r=1)=>{g.strokeStyle=c;g.lineWidth=r;g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.stroke()};
  const mincho='"Hiragino Mincho ProN","Noto Serif CJK JP",serif';
  for(let n=0;n<4;n++){
   g.save();g.translate(n*256,0);
   box(0,0,256,256,wash(0,0,80,256,'#d1b694','#61554b','#2d2c31','#a1876a'));
   box(6,6,244,244,'#111923');
   yield;
   for(let i=0;i<4;i++){
    for(let k=0;k<9;k++){
     const x=20+k*27;
     line(x-13,24,x,9,'#8f8574',4);line(x,9,x+13,24,'#524943',5);
     box(x-2,17,4,5,'#e6d5aa')
    }
    g.translate(256,0);g.rotate(Math.PI/2)
    yield;
   }
   box(25,25,206,206,'#b29873');box(28,28,200,200,wash(0,30,80,220,'#394042','#131d22','#242327'));
   yield;
   for(const [off,col] of [[3,'#080e16'],[0,'#fff3d8']]){
    type('銀 座',128,72+off,71,col,175,mincho);
    type((n+5)+'丁目',128,148+off,63,col,174);
    type('GINZA ST.',128,202+off,30,col,169)
    yield;
   }
   g.restore()
  }
  // Individual upstairs tenants and their floor numbers.
  const names=[['月の音','椿 画廊','珈琲 澄','花こよみ','鳥 は る'],['北辰社','画房 青','鮨 あさぎ','錦 小路','銀糸灯'],['小 鈴','弦楽堂','沙 羅','花よし','綾 小町'],['銀の鈴','小夜曲','木の葉','月の庭','茶房 風']];
  const colors=['#f7e9d6','#b94738','#203c4b','#fff6e3','#4f303a','#fff0bf','#303043'];
  for(let i=0;i<4;i++)for(let j=0;j<5;j++){
   const x=i*128,y=256+102*j,k=(j+2*i)%7,ink=[0,3,5].includes(k)?'#342537':'#fff1c9';
   box(x,y,128,104,'#302733');box(x+5,y+4,118,94,colors[k]);
   box(x+5,y+4,118,94,wash(x,y,x+120,y,'#14092255','#fff9de21','#100a162b'));
   type((6-j)+'F',x+64,y+26,23,ink,75);
   line(x+25,y+42,x+103,y+42,ink);type(names[i][j],x+64,y+68,29,ink,108,mincho)
   yield;
  }
  let seed=131;
  const random=()=>((seed=seed*16807%2147483647)/2147483647);
  for(let n=0;n<2;n++){
   g.save();g.translate(512+256*n,256);g.beginPath();g.rect(0,0,256,512);g.clip();
   box(0,0,256,512,'#2d2633');
   if(n===0){
    // Faceted champagne metal shingles, dark at the crown.
    for(let j=-1;j<27;j++)for(let k=-1;k<8;k++){
     const x=k*40+(j%2)*20,y=j*20,b=Math.round(44+random()*100+75*j/27);
     g.save();g.translate(x,y);g.rotate(Math.PI/4);
     const c='rgb('+b+','+Math.round(b*.77)+','+Math.round(b*.51)+')';
     box(-14,-14,27,27,wash(-14,0,14,0,c,random()<.2?'#ffe2a5':c,'#775744'));box(-14,-14,26,1,'#ffedba');g.restore()
     if(k===7)yield;
    }
   }else{
    // Rippling edge highlights in the glass blocks along Harumi-dori.
    for(let i=0;i<16;i++)for(let j=0;j<32;j++){
     const x=i*16,y=j*16,k=Math.sin(i*.42+j*.19)+random()*.34;
     box(x,y,15,15,wash(x,y,x+9,y+15,k>.3?'#ffd697':'#817c79',k>.15?'#b38051':'#52454b',k>.8?'#fff3ce':'#c59a68'));
     box(x+1,y+1,13,1,'#fff7cc');box(x+1,y+2,1,11,'#fff6ce95')
     if(j%16===15)yield;
    }
   }
   g.restore()
  }
  // Glazed lanterns: the paper ribs and type read from across the road.
  for(let j=0;j<4;j++){
   const x=j*256;
   box(x,768,256,256,'#1e202a');
   for(let k=0;k<16;k++)for(let m=0;m<4;m++)box(x+k*16,768+m*64,14,62,wash(0,768,0,1024,'#2c2730','#754332','#36242a'));
   yield;
   for(let k=0;k<2;k++){
    const u=x+64+k*128;
    box(u-19,768,38,239,'#18151a');
    g.save();g.beginPath();g.ellipse(u,890,53,96,0,0,2*Math.PI);g.clip();
    box(u-54,790,108,201,wash(u-53,0,u+53,0,'#822018','#f9672a','#ffdc86','#f86a24','#95261a'));
    for(let a=0;a<24;a++)box(u-53,796+a*8,106,2,'#84212061');
    const s=['焼鳥','地酒','串焼','煮込','餃子','麦酒','炭火','酒場'][j*2+k];
    for(let a=0;a<2;a++)type(s[a],u,853+a*70,61,'#3b1720',72,mincho);
    g.restore()
    yield;
   }
  }
 }));
}

export function address({quad:q},number){
 const face=(a,b,h,H,z,c,t,u)=>q([a,h,z],[b,h,z],[b,H,z],[a,H,z],c,t,u);
 for(const [w,b,t,d,c] of [[.16,0,.18,.16,0x39333a],[.094,.18,1.12,.094,0x524844],[.145,.97,1.1,.12,0x96765a],[.42,1.1,1.94,.065,0x4a3c35]]){
  for(const s of [-1,1]){
   face(-s*w,s*w,b,t,s*d,c);
   q([s*w,b,-d],[s*w,b,d],[s*w,t,d],[s*w,t,-d],0x2c2730);
   if(t===1.94)face(-s*w,s*w,b,t,s*(d+.009),white,sheet,patch((number-5)*256,0,256,256))
  }
  q([-w,t,-d],[w,t,-d],[w,t,d],[-w,t,d],0xb49976)
 }
}
export function nightFront(q,id,n,L,R,y,H){
 const gold=id===159801868,glass=id===149161197;
 if(gold||glass){
  const texture=patch(gold?512:768,256,256,512);
  const top=H-.22,foot=y+(gold?2.8:0),span=R-L,panels=gold?6:4;
  for(let i=0;i<panels;i++){
   const a=L+span*i/panels,b=L+span*(i+1)/panels;
   const lo=.39+(i%2)*.19,hi=.39+((i+1)%2)*.19;
   const [u,v,U,V]=texture;
   const crop=(a,b)=>[a[0]+(b[0]-a[0])*i/panels,a[1]];
   const next=(a,b)=>[a[0]+(b[0]-a[0])*(i+1)/panels,a[1]];
   q([a,foot,lo],[b,foot,hi],[b,top,hi],[a,top,lo],white,sheet,[crop(u,v),next(u,v),next(V,U),crop(V,U)]);
   q([a,foot,0],[b,foot,0],[b,foot,hi],[a,foot,lo],0x614939);
   if(glass&&i%2===0){
    q([a,foot,lo+.01],[a+.095,foot,lo+.02],[a+.095,top,lo+.02],[a,top,lo+.01],0x4e3f38)
   }
   if(i===0||i===panels-1){
    const x=i?b:a;
    q([x,foot,0],[x,foot,.39],[x,top,.39],[x,top,0],0xb59b75)
   }
  }
 }else if(id===103509464||id===149314614){
  // Silver ribs return along one side of each fin. Vary their projection
  // so the highlights change with the direction of travel.
  for(let j=0;j<23;j++){
   const a=L+(j+.5)*(R-L)/23,d=.33+.18*Math.sin(j*.4),b=y+.9;
   q([a,b,0],[a,b,d],[a,H,d],[a,H,0],0x46566e);
   q([a,b,d],[a+.084,b,d],[a+.084,H,d],[a,H,d],j%4?0xabbacb:0xf6efda)
  }
 }else if([159801769,159801691,160074432,195551662,195551646,149314639,195551680,149314587,149161224,159801757,159801838].includes(id)&&R-L>6&&H>15){
  const x=R-.52,base=10.3,top=Math.min(18,H-.42),w=1.56;
  for(const s of [-1,1]){
   const a=s<0?.24:w,b=s<0?w:.24;
   q([x+s*.11,base,a],[x+s*.11,base,b],[x+s*.11,top,b],[x+s*.11,top,a],white,sheet,patch(128*((id+n)%4),256,128,510));
  }
  for(const z of [.24,w])q([x-.11,base,z],[x+.11,base,z],[x+.11,top,z],[x-.11,top,z],0x685655)
  for(const h of [base,top])q([x-.11,h,0],[x+.11,h,0],[x+.11,h,w],[x-.11,h,w],0xaf997d)

 }
}
export function lantern(q,x,h,z,i){
 const edge=[-.66,-.58,.58,.66],depth=[0,.12,.12,0];
 for(let j=0;j<3;j++){
  const a=x+edge[j],b=x+edge[j+1],u=z+depth[j],v=z+depth[j+1];
  q([a,h,u],[b,h,v],[b,h+1.23,v],[a,h+1.23,u],j===1?white:0x38222a,j===1?sheet:null,j===1?patch(256*i,768,256,256):undefined)
 }
}

// A short, lit promenade up to the existing Forum paving. Stop before the
// intersection and stay beyond the outer service lane on each side.
export function stationWalk({quad,local,ground,glow},plant){
 const at=(u,v,h=0)=>{
  const x=5758.6+.259*u+.966*v,z=-1599.7-.966*u+.259*v;
  return [x,ground(x,z)+h,z]
 };
 for(const side of [-1,1]){
  for(let i=0;i<6;i++){
   const u=13+8*i,v=side*10.25,V=side*17.5;
   quad(at(u,v,.12),at(u,V,.12),at(u+8,V,.12),at(u+8,v,.12),0xd6d5cb,'forumStone');
   quad(at(u,v),at(u+8,v),at(u+8,v,.12),at(u,v,.12),0x7a7781)
  }
  for(let i=0;i<4;i++){
   const u=16+i*14,v=side*11.6;
   const [x,y,z]=at(u,v,.12);
   const {quad:q}=local(x,y,z,.966,.259);
   const wall=(a,b,t,h,r,color)=>q([a,t,r],[b,t,r],[b,h,r],[a,h,r],color);
   for(const s of [-1,1]){
    wall(-1.7,1.7,0,.47,s*.64,0x454756);
    wall(-1.7,1.7,.47,.54,s*.64,0xcdad85);
    q([s*1.7,0,-.64],[s*1.7,0,.64],[s*1.7,.54,.64],[s*1.7,.54,-.64],0x333340);
   }
   q([-1.7,.54,-.64],[1.7,.54,-.64],[1.7,.54,.64],[-1.7,.54,.64],0x253328);
   plant(x,z,5.2+.37*((i+side+3)%3));
   for(const t of [-1,1]){
    q([t-.16,.56,-.16],[t+.16,.56,-.16],[t+.16,.56,.16],[t-.16,.56,.16],0xffedc7);
    glow(...at(u+t,v,.79),0xffc677,1.65)
   }
  }
 }
}
