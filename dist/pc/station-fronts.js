// Local coordinates: along the frontage, above pavement, towards the street.
export function stationClear(x,z){
 const a=x-6327,b=z+2301,v=.914*a+.406*b;
 // Reserve only the rail yard, east of the two carriageways.
 if(z< -2510&&z> -2722&&x+.4*(z+2558)>6199&&x+.4*(z+2558)<6264)return true;
 return (Math.abs(.406*a-.914*b)<205&&v>-99&&v<55)||
        (Math.abs(x-5425)<29&&Math.abs(z+799)<88||
        (Math.abs(x-5461)<23&&Math.abs(z+790)<14))
}
const white=0xffffff,ink=0x18243a,metal=0x768da5,warm=0xffe4ad;
function builder({quad:q,glow,point},addPoly){
 const face=(l,r,y,h,z,c,id)=>q([l,y,z],[r,y,z],[r,h,z],[l,h,z],c,id);
 const side=(x,a,b,y,h,c,id)=>q([x,y,a],[x,y,b],[x,h,b],[x,h,a],c,id);
 const slab=(l,r,a,b,y,c)=>q([l,y,a],[r,y,a],[r,y,b],[l,y,b],c);
 function block(l,r,a,b,y,h,c,d=ink,id){
  face(l,r,y,h,b,c,id);face(r,l,y,h,a,d,id);
  side(l,a,b,y,h,d,id);side(r,b,a,y,h,d,id);slab(l,r,a,b,h,metal)
 }
 function solid(l,r,a,b,h){
  addPoly([[l,a],[r,a],[r,b],[l,b]].map(([x,z])=>{const p=point([x,0,z]);return [p[0],p[2]]}),point([0,h,0])[1])
 }
 function beam(x,y,z,X,Y,Z,w,c){
  q([x-w,y,z],[x+w,y,z],[X+w,Y,Z],[X-w,Y,Z],c);
  q([x,y,z-w],[x,y,z+w],[X,Y,Z+w],[X,Y,Z-w],c)
 }
 function group(x,z,n){
  for(let i=0;i<n;i++){
   const p=x+i*1.78,h=1.56+(i%3)*.09,t=i%2?-.4:.23;
   const coat=[0x62405a,0x172136,0x947866,0x28516b][i%4];
   block(p-.14,p+.14,z-.11,z+.11,h-.29,h,0x3b2e34);
   block(p-.22,p+.22,z-.15,z+.15,.54,h-.28,coat);
   for(let k of [-1,1])beam(p+k*.11,.6,z,p+k*.14,.04,z+k*t*.26,.068,ink);
   if(i%2===0){
    beam(p+.26,1,z,p+.56,.45,z,.025,metal);
    block(p+.35,p+.78,z-.12,z+.16,.04,.61,i%4?0xaa7051:metal)
   }
  }
 }
 return {q,glow,face,side,slab,block,solid,beam,group}
}
function materials(texture){
 function sign(id,name,sub,bg,fg,w=1024){
  texture(id,w,192,(g,W,H)=>{
   g.fillStyle=bg;g.fillRect(0,0,W,H);
   g.textAlign='center';g.textBaseline='middle';g.fillStyle=fg;
   g.shadowColor=fg;g.shadowBlur=5;
   g.font='bold 91px sans-serif';g.fillText(name,W/2,68,W-38);
   g.font='bold 35px sans-serif';g.fillText(sub,W/2,151,W-32);
   g.shadowBlur=0;g.fillStyle='#dbad67'
   g.fillRect(12,8,W-24,3);g.fillRect(12,H-11,W-24,3)
   for(const x of [10,W-16])g.fillRect(x,8,6,H-16)
  })
 }
 sign('yaesuGate','東京駅　八重洲中央口','TOKYO STATION    Yaesu Central Entrance','#122338','#fff9d8');
 sign('shimbashiGate','新 橋 駅','Shimbashi Station　 銀座口','#143348','#fff6dd',768);
 sign('departures','高速バスのりば','Expressway Bus Terminal','#173866','#fef6e2',768);
 sign('yaesuShop','八重洲 茜堂','AKANEDO    •    YAESU','#582e3c','#ffeed1',640);
 // Multiple layers behind the curtain wall: office blinds, soffits, gates and railing.
 for(const tall of [false,true])texture(tall?'eastGlass':'ticketHall',768,tall?960:320,(g,w,h)=>{
  const cols=tall?16:10,rows=tall?15:1,W=w/cols,H=h/rows;
  const fill=(c,...r)=>{g.fillStyle=c;g.fillRect(...r)};
  fill('#142035',0,0,w,h);
  for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
   const x=i*W,y=j*H,f=Math.abs(Math.sin(j*192+i*42+13)),lit=!tall||f<.43;
   const a=g.createLinearGradient(x,y,x,y+H);
   a.addColorStop(0,lit?(tall?'#adc3da':'#ffecc3'):'#405476');
   a.addColorStop(.53,lit?(tall?'#5c738e':'#ab8161'):'#172742');
   a.addColorStop(1,lit?'#35445a':'#0c1829');
   fill(a,x+2,y+2,W-4,H-7);
   if(lit){
    fill(tall?'#fff8df':'#fff7d0',x+5,y+H*.15,W-9,tall?2:9);
    fill('#28334988',x+W*.66,y+H*.3,W*.15,H*.6);
    for(let k=0;k<4;k++)fill('#1a263859',x+W*.23*k+3,y+H*(.59+f*.16),W*.14,H*.24);
   }
   if(!tall){
    fill('#162438',x+1,91,W,46);fill(i%4?'#ffd452':'#60cca1',x+7,102,W-15,13);
    fill('#567693',x,245,W,6);fill('#10192d',x+3,210,5,108);
    fill('#d8e2dc',x+12,186,42,4);
   }
   fill('#92bed45e',x,y,2,H);
  }
 });
 texture('commuterWindows',1024,160,(g,w,h)=>{
  const fill=(c,...r)=>{g.fillStyle=c;g.fillRect(...r)};
  fill('#a9b7c4',0,0,w,h);fill('#33445b',0,4,w,9);
  for(let i=0;i<4;i++){
   const x=i*256;
   fill('#5a6874',x+14,15,80,142);fill('#a2abb4',x+18,17,72,140);
   for(const [a,b] of [[20,30],[56,30],[104,141]]){
    fill('#16233b',x+a,24,b,67);fill('#ffefc3',x+a+3,28,b-6,57);
    for(let j=0;j<b-9;j+=15)fill('#5a5052',x+a+j+4,65+8*Math.sin(j),10,18);
   }
   fill('#25374a',x+53,15,2,144);
  }
  fill('#235371',0,101,w,14);fill('#e7be86',0,118,w,4)
 });
}

function yaesu({q,face,side,slab,block,solid,beam,group,glow}){
 // The concourse wings and Daimaru podium. Towers use surveyed anchors.
 for(const s of [-1,1]){
  const x=137*s;
  block(x-31,x+31,-61,-16,-2,52,white,0x90a4bd,'eastGlass');
  solid(x-31,x+31,-61,-16,52);
  for(let j=0;j<13;j++){
   const y=j*4;
   block(x-31,x+31,-16,-15.2,y,y+.6,0x9aabba,0x647081);
   face(x-31,x+31,y+.6,y+.76,-15.17,0xffefc7)
  }
  if(s>0){
   face(116,145,36,45,-15,white,'yaesuShop');
   side(105.95,-37,-17,36,43,white,'yaesuShop')
  }
 }
 block(-106,106,-44,-18,-2,16,0x44566b);
 solid(-106,106,-44,-18,16);
 for(let i=-105;i<105;i+=15){
  face(i,i+15,-.45,6.85,-17.94,white,'ticketHall');
  face(i,i+15,7,14,-17.94,0xc6d6ef,'ticketHall');
  block(i-.21,i+.21,-18,-16.85,-.5,14,metal);
  for(let t=0;t<3;t++)face(i+5*t,i+5*t+.07,0,6.7,-16.8,0xc4cde3)
 }
 // Concourse deck, balustrade and raised planters.
 slab(-106,106,-18,-5.9,6.43,0x675e5a);
 block(-106,106,-18,-5.9,6.43,7.1,0x949eae);
 face(-106,106,6.52,6.66,-5.85,0xffe7b7);
 face(-106,106,7.1,8.1,-6,0x435a70);
 face(-106,106,8.1,8.19,-5.95,0xd9eef5);
 for(let i=-105;i<105;i+=5){
  face(i,i+.1,7.1,8.17,-5.9,0xb7c8d6);
  if(Math.abs(i)>17)block(i,i+4.7,-7,-6.4,8.02,8.4+.33*Math.cos(i),i%2?0x304c41:0x3d6653);
  slab(i,i+4,-7.1,-6.8,6.38,0xffeba7);
  if(i%15===0)glow(i,6.36,-6.86,warm,2)
 }
 block(-12,12,-9,-5.52,3.8,8.5,ink);
 face(-12,12,3.8,8.5,-5.48,white,'yaesuGate');
 face(-94,-73,3.4,8.6,-5.21,white,'departures');
 // A cambered membrane. Each bay dips between trusses and narrows at the ends.
 function sail(x,k){
  const edge=(Math.abs(x)/115)**5;
  return [x,13.8+11.6*k-9*k*(1-k)-edge*2.3-.56*Math.abs(Math.sin((x+115)*Math.PI/11.5))*k,
          -27+26*k-edge*4*k]
 }
 const tones=[0x8f99ad,0xb7c1ce,0xe2dfd1,0xfff2d1,0xfff6dc,0xeae9e5,0xd4e2f0,0xe9f6ff];
 for(let i=0;i<40;i++){
  const x=-115+i*5.75,X=x+5.75;
  for(let j=0;j<8;j++){
   const a=sail(x,j/8),b=sail(X,j/8),c=sail(X,(j+1)/8),d=sail(x,(j+1)/8);
   q(a,b,c,d,tones[j]-(i%2?0x060505:0));
   if(i%2===0)q(a,d,[d[0]+.18,d[1]-.32,d[2]],[a[0]+.18,a[1]-.32,a[2]],metal);
   if(j===7)q(d,c,[c[0],c[1]+.32,c[2]],[d[0],d[1]+.32,d[2]],white)
  }
  if(i%4===2){
   beam(x,-.8,-10,x,16,-10,.4,0xb3bfcb);
   for(let off of [-5.75,5.75]){
    beam(x,10,-10,...sail(x+off,1),.13,0xb1bed1);
    beam(x,12.6,-10,...sail(x+off,.375),.17,0x8096ae)
   }
   beam(x,15,-10,...sail(x,1),.19,0xedeef4);
   glow(x,14.9,-9.6,0xffedd5,2.5)
  }
 }
 // Parked coaches and cabs sit off the drive-through lanes.
 for(let x of [-94,-79,-64]){
  block(x,x+11.5,3,5.55,.28,3.36,0xd8dfeb,0x91a5bc);
  face(x,x+11.5,.84,1.2,5.56,0x285999);
  for(let i=0;i<9;i++)face(x+i*1.26+.1,x+i*1.26+1.3,1.52,3.12,5.57,0x1d3046);
  side(x+11.51,3.1,5.49,1.23,3.1,ink);
  side(x+11.53,3.1,5.49,.7,.86,warm);
  for(let d of [2,9])block(x+d-.48,x+d+.48,3,5.61,.03,.93,0x121829)
 }
 for(let x of [-49,-42,-35,13,19,25]){
  const z=x<0?1.5:-1.6;
  const paint=x%2?0x0a1c21:0x16263a;
  block(x,x+4.6,z,z+1.85,.24,.83,paint,0x10222d);
  face(x,x+4.6,.72,.77,z+1.87,0xb0b7b6);
  // Taper the roof and rake both windscreens.
  const a=[x+.52,.84,z+.03],b=[x+3.83,.84,z+.03],c=[x+3.83,.84,z+1.82],d=[x+.52,.84,z+1.82];
  const A=[x+.92,1.52,z+.19],B=[x+3.07,1.52,z+.19],C=[x+3.07,1.52,z+1.66],D=[x+.92,1.52,z+1.66];
  q(a,b,B,A,0x2a384b);q(b,c,C,B,0x53677f);q(d,c,C,D,0x304359);q(d,a,A,D,0x576779);q(A,B,C,D,paint);
  beam(x+1.93,.84,z+1.825,x+1.93,1.53,z+1.68,.05,paint);
  beam(...d,...D,.06,paint);beam(...c,...C,.06,paint);
  block(x+1.68,x+2.22,z+.68,z+1.25,1.52,1.77,0xffcd67,warm);
  side(x-.015,z+.72,z+1.14,.36,.58,0x16524c);
  for(let t of [.13,1.33]){
   side(x-.02,z+t,z+t+.4,.57,.75,0xff4648);
   side(x+4.61,z+t,z+t+.4,.58,.73,warm)
  }
  for(let off of [.83,3.78]){
   const u=x+off;
   for(let i=0;i<8;i++){
    const X=(k,r)=>[u+r*Math.cos(k*Math.PI/4),.32+r*Math.sin(k*Math.PI/4),z+1.89];
    q(X(i,.32),X(i+1,.32),X(i+1,.18),X(i,.18),0x090c12);
    if(i<4)q(X(i,.18),X(i+1,.18),X(-i-1,.18),X(-i,.18),metal)
   }
  }
  glow(x+4.64,.69,z+.95,warm,.91)
 }
 // Glazed shelters, warm strip lighting, bay markings and bollards.
 for(const [a,n] of [[-100,11],[-31,4],[8,9]]){
  const b=a+6*n;
  slab(a,b,-5,-1.4,3.7,0x4c5869);
  face(a,b,3.69,4.04,-1.4,0xa0aebe);face(a,b,3.61,3.69,-1.38,0xffe9b4);
  for(let x=a;x<b;x+=6){
   block(x,x+.17,-2.82,-2.64,.11,3.7,metal);
   face(x,x+.14,.13,3.69,-2.62,0xc3cbdc);
   slab(x+.5,x+5.4,-2.25,-1.95,3.66,0xfff9d8);
   glow(x+3,3.47,-1.6,warm,1.6);
  }
 }
 for(let x=-97;x<46;x+=3){
  if(x>=-13&&x<6)continue;
  block(x,x+.14,-2.32,-2.18,.1,.93,metal);
  face(x,x+.14,.74,.85,-2.15,0xffd479)
 }
 for(let x=-99;x<-33;x+=3)slab(x,x+1.88,7.6,7.75,.06,0x9da4ae);
 for(let x=-100;x<-21;x+=10){
  slab(x,x+.09,-2,5.1,.07,0x6f8294);
  slab(x,x+9.96,5.1,5.18,.065,0x65707e)
 }
 for(let x of [-87,-63,-47,-21,-9,1,19,42])group(x,-3.7,4);
 slab(-102,104,-18,-2,.09,0x414457);
 slab(-98,101,-3.18,-2.8,.11,0xad8c56);
 face(-102,104,-.35,.09,-2,metal)
}

function shimbashi({face,slab,block,solid,group,glow}){
 block(-47,39,-18,-1.8,-1.4,7.3,0x707482);
 solid(-47,39,-18,-1.8,7.3);
 for(let i=-44;i<36;i+=10){
  face(i,i+10,-.32,5.7,-1.72,white,'ticketHall');
  block(i-.4,i+.4,-1.8,-.7,-.7,7.4,0x9597a1);
  face(i,i+10,5.69,6,-1.67,0x559773)
 }
 block(-88,90,-18,-.7,7.22,8.67,metal);
 slab(-88,90,-18,-.7,7.2,ink);
 face(-88,90,8.32,8.48,-.64,0xc6ced4);
 for(let i=-84;i<88;i+=19){
  block(i,i+18.7,-5.6,-2.5,8.73,11.96,0x8696a4);
  face(i,i+18.7,8.73,11.95,-2.46,white,'commuterWindows')
 }
 block(-50,48,-16,-3,13.5,14,0x617180);
 slab(-50,48,-16,-3,13.48,0x252d41);
 for(let i=-50;i<48;i+=7){
  block(i,i+.2,-3,-2.78,12,13.5,metal);
  face(i,i+6.7,13.17,13.33,-2.86,0xfff2cb)
 }
 block(-15,15,-2,1.48,4.38,4.82,metal);
 slab(-15,15,-2,1.48,4.37,0x313644);
 face(-15,15,4.41,4.52,1.49,warm);
 block(-8,8,-1.8,.1,4.85,8.82,ink);
 face(-8,8,4.85,8.82,.14,white,'shimbashiGate');
 for(let i=-14;i<15;i+=4)glow(i,4.22,1.2,warm,1.87);
 group(-11,.37,4);group(3,.35,4)
}
// North throat of the station. The track deck follows the eastern boundary
// of the curved road. All members share existing solid and ticket-hall batches.
function northApproach({q,block,side,slab,face,solid}){
 const steel=0x67798e,soffit=0x172235;
 const span=(a,b,l,r,y,h,c)=>{face(a,b,y,h,r,c);slab(a,b,l,r,y,soffit);slab(a,b,l,r,h,steel)};
 // Two levels behind the turning traffic, lit openings below the trains.
 span(-172,75,-39,-6,5.38,7.58,0x32445b);
 face(-172,75,7.18,7.55,-5.95,0x9facb4);
 face(-172,75,5.51,5.75,-5.95,steel);
 face(-172,75,6.95,7.05,-5.90,0xe0e4d6);
 side(-172,-39,-6,5.38,7.58,steel);side(75,-39,-6,5.38,7.58,steel);
 for(let u=-171;u<=74;u+=17.5){
   block(u-.8,u+.8,-11,-7.5,-1,5.39,0x525567,0x303849);
   solid(u-.8,u+.8,-11,-7.5,5.4);
   if(u>=74)break;
   const dark=(u+171)%52.5===0;
   face(u,u+17.5,-.5,5.36,-17,dark?0x141c2e:0x867976,dark?null:'ticketHall');
   if(!dark)face(u+1.2,u+16.3,4.49,4.7,-11,0xffe2b9);
   face(u-.14,u+.14,5.36,7.61,-5.84,steel);
   // Catenary portals across the tracks, with a shallow curved head.
   const rib=(h,z,H,Z)=>{
     const R=Math.hypot(H-h,Z-z),dy=.11*(z-Z)/R,dz=.11*(H-h)/R;
     q([u,h-dy,z-dz],[u,h+dy,z+dz],[u,H+dy,Z+dz],[u,H-dy,Z-dz],0xb6c7d0);
   };
   for(const z of [-7,-23]){
     face(u-.13,u+.13,7.48,12.32,z,0xc3cace);
     face(u-.25,u+.25,7.5,8.38,z,steel)
   }
   for(let i=0;i<6;i++){
     const h=k=>12.27+2.31*(1-((k-3)/3)**2);
     rib(h(i),-7-i*16/6,h(i+1),-7-(i+1)*16/6);
   }
   side(u,-23,-7,12.24,12.38,0x8194a8)
 }
 for(const z of [-7,-15,-23])face(-171,74,12.28,12.36,z,steel);
 // The row of pale arched frames over the outer platform reads in
 // silhouette from the north exit, even when the track deck is end-on.
 for(let j=0;j<5;j++){
   const x=-41+j*17.5,z=-6.6;
   face(x-.16,x+.16,7.53,13.62,z,0x91a4b4);
   face(x+16.18,x+16.50,7.53,13.62,z,0x91a4b4);
   face(x,x+16.34,13.01,13.19,z,0x7e95a9);
   for(let i=0;i<6;i++){
     const arc=(k,h)=>[x+k*16.34/6,h+13.51+3.2*(1-((k-3)/3)**2),z];
     q(arc(i,0),arc(i+1,0),arc(i+1,.25),arc(i,.25),0xbec9d0);
   }
 }
 // Outer concrete approach. Its west edge turns away from the platform
 // towards the brick building, leaving the whole road and median open.
 const bend=[[-171,3,6.7],[-78,3,7.67],[-45,3.25,8.01],[-29,5.2,8.23],[-14,10,8.55],[-2,19,9.02],[13,41,9.34],[30,42,9.63],[45,40,9.85]];
 for(let i=0;i<bend.length;i++){
   const [u,z,y]=bend[i];
   if(i){
     const [a,b,h]=bend[i-1];
     const A=(k,t=0)=>[a,h+k,b+t],B=(k,t=0)=>[u,y+k,z+t];
     for(const [lo,hi,c] of [[-2.4,-2.08,0x313d51],[-2.08,-.88,0x424f61],[-.88,-.7,0x7d8b9d],[-.7,0,0x5f6f81],[0,.13,0x9fa9ae]])
       q(A(lo),B(lo),B(hi),A(hi),c);
     q(A(-2.4),B(-2.4),B(-2.4,-6),A(-2.4,-6),soffit);
     q(A(.12),B(.12),B(.12,-6),A(.12,-6),steel);
   }
   if(i===4||i===bend.length-1)continue;
   const n=i===1?3:i===2?2:1;
   for(let j=0;j<n;j++){
     const x=u-(i?u-bend[i-1][0]:0)*j/n,H=y-(i?y-bend[i-1][2]:0)*j/n-2.36;
     block(x-1,x+1,z-3.6,z-1.6,-1,H,0x515968,0x394452);
     block(x-1.47,x+1.47,z-4.8,z-.45,H-.74,H,0x52565d,0x2d3645);
     face(x-.98,x-.76,-.45,H-.73,z-1.57,0x848d96);
     face(x-1,x+1,.1,.54,z-1.56,0x404755);
     solid(x-1,x+1,z-3.6,z-1.6,H);
   }
 }
 // Close both ends into station service buildings, with inset glazing
 // on the side that faces the plaza. Their thresholds follow the sidewalk.
 for(const [a,b,l,r,h] of [[-178,-165,-38,3.5,11.92],[39,74,-9,40.6,13.05]]){
   block(a,b,l,r,-1,h,0x344258,0x293449);
   solid(a,b,l,r,h);
   face(a,b,1.2,5.04,r+.06,0xb4b9b3,'ticketHall');
   side(a-.08,l,r,1.2,5.04,0xa6aeaf,'ticketHall');
   for(const y of [5.18,h-1.03,h-.22]){
     face(a,b,y,y+.17,r+.12,steel);
     side(a-.12,l,r,y,y+.17,steel);
   }
   for(let z=l+.8;z<r-.5;z+=4.5)side(a-.16,z,z+.35,.55,h-.24,0x57677b);
   for(let u=a+.8;u<b-.5;u+=4.5)face(u,u+.35,.55,h-.24,r+.18,0x57677b);
 }
}
export function stationFronts({texture,local,ground,anchored},addPoly){
 materials(texture);
 // Group both materials at the middle pier.
 const frame=local(6204,4.31,-2558,-Math.cos(.38),-Math.sin(.38),anchored?.(6220,-2600));
 northApproach(builder(frame,addPoly));
 yaesu(builder(local(6327,ground(6327,-2301),-2301,.914,.406),addPoly));
 shimbashi(builder(local(5423,ground(5423,-797),-797,.988,-.155),addPoly))
}
