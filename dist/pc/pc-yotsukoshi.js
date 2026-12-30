// Ginza, PC only. The atlases are generated once, in the district's
// facade queue. All dimensions below the paint routines are in metres.
import {slicedPaint} from './facade-jobs.js';
import {paintMoonCrest} from './moon-crest.js';
const {sin,cos,PI,hypot}=Math;
const crown='pcYotsuCrown',mall='pcYotsuMall',bill='pcYotsuBill';
function brushes(g){
 let seed=3729;
 const rand=()=> (seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
 const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
 const fade=(f,colors)=>{colors.forEach((c,i)=>f.addColorStop(i/(colors.length-1),c));return f};
 const band=(x,y,w,h,vertical,...colors)=>rect(x,y,w,h,fade(g.createLinearGradient(x,y,x+(vertical?0:w),y+(vertical?h:0)),colors));
 const lamp=(x,y,w,h,c)=>{
  g.save();g.translate(x,y);g.scale(w,h);
  rect(-1,-1,2,2,fade(g.createRadialGradient(0,0,0,0,0,1),[c,c.slice(0,7)+'30',c.slice(0,7)+'00']));g.restore();
 };
 const dot=(x,y,r,c)=>{g.beginPath();g.arc(x,y,r,0,PI*2);g.fillStyle=c;g.fill()};
 const title=(word,x,y,font,c)=>{g.font=font;g.textAlign='center';g.textBaseline='middle';g.fillStyle=c;g.fillText(word,x,y)};
 return {rand,rect,band,lamp,dot,title};
}

function* upper(g){
 const {rand,rect,band,lamp,dot,title}=brushes(g);
 // Warm prismatic glass border. The arched reveal below has a separate
 // geometric lip, so the internal wash stays behind it at grazing angles.
 rect(0,0,896,1536,'#211e2b');
 for(let j=0;j<36;j++){
  for(let i=0;i<21;i++){
   const x=i*896/21+1,z=j*1536/36+1;
   if(j>4&&i>3&&i<17)continue;
   const a=Math.abs(i-10)<6||rand()>.29;
   band(x,z,40,40,false,'#32232b','#a16842',a?'#b99871':'#9d775c','#855745','#271e28');
   band(x+1,z+2,38,36,true,'#fff6cf72','#3b2824a2','#4f3445c3','#ffbd644f');
   lamp(x+21,z+21,20,20,a?'#ffcf8966':'#ffe5ca4f');
   rect(x+5,z+5,2,27,'#cba38284');
  }
  yield;
 }
 const arch=(r,c)=>{
  g.fillStyle=c;g.beginPath();g.moveTo(448-r,1536);g.arc(448,368,r,PI,2*PI);g.lineTo(448+r,1536);g.closePath();g.fill();
 };
 arch(322,'#161522');arch(314,'#443744');arch(310,'#221e2d');
 // One radial half-plane and two straight gradients share the same stops.
 g.save();arch(270,'#3a2d32');g.clip();
 const colors=['#392c31','#664433','#b0733a','#ffb456','#ffe1a9'];
 const halo=g.createRadialGradient(448,368,205,448,368,270);
 colors.forEach((c,i)=>halo.addColorStop(i/4,c));
 rect(178,98,540,271,halo);
 band(178,368,65,1168,false,...colors.slice().reverse());
 band(653,368,65,1168,false,...colors);
 g.restore();
 g.save();arch(205,'#463849');g.clip();
 band(240,130,416,1406,true,'#936746','#64464a','#36374a','#363445','#64363a');
 g.restore();
 lamp(448,1450,310,184,'#ff925692');
 for(let j=0;j<19;j++){
  rect(184,374+j*65,528,2,'#0709109b');
  rect(184,376+j*65,528,1,'#ffa86461');
 }
 for(let k=0;k<5;k++)rect(204+k*122,374,1.5,1162,'#03051486');

 // One brass chandelier. The stem, three unequal arms on each side and
 // draped crystals share one suspension, leaving the wall visible between.
 lamp(448,739,255,623,'#ffbc663f');
 band(441,124,14,1118,false,'#342839','#cf955a','#ffedbf','#6d412d','#332434');
 for(let i=0;i<6;i++){
  const v=185+i*29;
  dot(448,v,8+i*2,'#472c2e');dot(446,v-2,5+i*2,'#dcab73');
  dot(444,v-4,4,'#ffedc2');
 }
 const gem=(x,y,r)=>{
  g.beginPath();g.moveTo(x,y-r*1.8);g.lineTo(x+r,y);g.lineTo(x,y+r*2.2);g.lineTo(x-r,y);g.closePath();
  g.fillStyle='#c4a07c';g.fill();rect(x-r*.6,y-r,r*.54,r*1.42,'#ffe2b8');
 };
 for(const [k,r] of [44,36,24].entries()){
  const v=370+k*29;
  band(448-r,v,2*r,22,false,'#46303a','#ad8056','#ffe5b9','#79503b','#382835');
 }
 for(const s of [-1,1]){
  for(const [i,r] of [100,159,203].entries()){
   const x=448+s*r,top=475+96*i,seat=top+72;
   for(const [w,c] of [[14,'#392c32'],[9,'#987052'],[4,'#ffd592']]){
    g.lineWidth=w;g.strokeStyle=c;g.beginPath();g.moveTo(448,seat+47);
    g.bezierCurveTo(448+s*32,seat-87,x,seat+195,x,seat);
    g.stroke();
   }
   const drops=i+3;
   g.beginPath();g.moveTo(448,422);
   g.quadraticCurveTo(448+s*22,seat+66,x,seat);g.strokeStyle='#c79a70';g.lineWidth=2;g.stroke();
   for(let j=1;j<drops;j++){
    const f=j/drops,u=448+s*(44*(1-f)*f+r*f*f),v=422*(1-f)**2+2*(seat+66)*f*(1-f)+seat*f*f;
    gem(u,v,5);
   }
   lamp(x,top-7,51,112,'#ffbb658d');
   band(x-7,top,14,72,false,'#986c50','#fff8d8','#dfb778');
   dot(x,top-8,7,'#fff3be');
   band(x-22,seat-4,44,10,false,'#44303a','#c69352','#fff4b7','#936644');
   yield;
  }
  // Festoon chain and long fluted drops converge on the single finial.
  for(let j=0;j<10;j++){
   const f=(j+.5)/10,x=448+s*f*197,top=827-42*f,low=1174-332*f*f;
   rect(x,top,1.8,low-top,'#b6947285');
   band(x-3.5,top+21,7,Math.max(5,low-top-32),false,'#433238','#cdb599','#8a7069');
   gem(x,low,5+(j%2)*2);
   if(j%5===0)yield;
  }
 }
 for(const [v,r] of [[779,35],[810,51],[1204,34],[1241,20]]){
  band(448-r,v,r*2,19,false,'#4b3339','#ce9651','#ffe5b1','#95654c','#3e3036');
 }
 gem(448,1295,17);
 lamp(448,1295,52,89,'#ffce7378');
 // Enamel fins, dark glass and vermilion sign.
 band(896,0,64,1536,true,'#8c7c77','#f3ebde','#8c909e','#666e80','#616981','#858592','#ffe4b0','#343445');
 band(896,0,64,1536,false,'#171a3066','#ffefdb20','#bfc2cf12','#30314573');
 band(960,0,224,1536,true,'#192032','#364456','#132339','#26324b','#141628');
 for(let j=0;j<7;j++){
  const y=j*219;
  if(j===1||j===4)band(963,y+32,215,160,true,'#675246','#473c42','#152036');
  for(let i=0;i<20;i++)rect(963,y+i*10,215,2,'#080c1687');
  rect(960,y+5,224,22,'#080e1a');rect(960,y+27,224,2,'#98908c');
  rect(896,y,64,2,'#22203398');
  yield;
 }
 rect(1069,0,6,1536,'#0e1423');
 band(1184,0,96,1536,true,'#471d28','#843437','#682327','#a63e2b','#e16d35');
 g.save();g.translate(1232,302);g.rotate(PI/2);
 title('YOSTUKOSHI',0,0,'bold 68px sans-serif','#ffefda');g.restore();
}

function* retail(g){
 const {rand,rect,band,lamp,dot,title}=brushes(g);
 for(let j=0;j<3;j++){
  g.save();g.translate(j*512,0);
  band(0,0,512,448,true,'#29222a',['#b78657','#503340','#32485b'][j],'#211b27');
  // The inner brass lattice can be seen through two layers of doors.
  if(j===0){
   for(let i=0;i<7;i++){
    rect(26+i*35,26+i*11,460-i*70,5,'#ffeec3');
    for(let x of [26+i*35,486-i*35])rect(x,30+i*11,3,310-i*16,'#d5a370');
   }
   for(let k=0;k<4;k++){
    const x=128*k;
    band(x+4,82,120,355,false,'#282128','#ffcf7a','#b47643','#755041','#30202a');
    for(let i=0;i<15;i++)rect(x+7+i*8,82,3,355,'#241622a8');
    rect(x,70,7,377,'#261a20');
    rect(x+8,70,3,377,'#f3c284');
    lamp(x+60,140,69,313,'#ffdc8989');
   }
  }else{
   // Display cases with a botanical filigree backdrop and perfume bottles.
   for(let i=0;i<23;i++){
    const x=rand()*512,y=rand()*300;
    g.beginPath();g.arc(x,y,35+rand()*110,0,2*PI);g.strokeStyle='#ffa35e51';g.lineWidth=1;g.stroke();
   }
   for(let i=0;i<3;i++){
    const x=96+i*160,y=295-(i===1?61:0),col=j===1?'#fcb784':'#9fe1ec';
    lamp(x,165,130,280,col+'b0');
    band(x-64,y,128,370-y,false,'#57403a','#ccb891','#81604d','#42323b');
    rect(x-64,y,128,4,'#fff3c6');
    band(x-30,y-69,60,68,false,'#1e1c29',col,'#553431','#2f232a',col,'#391d25');
    rect(x-13,y-87,26,17,'#211c28');rect(x-15,y-73,30,4,'#eddcb4');
    rect(x-16,y-53,32,24,'#ffe3b2');rect(x-11,y-45,22,2,'#7c5b47');
   }
   title(j===1?'L U N E':'M I N U I T',256,81,'25px serif','#fff2ce');
   rect(0,367,512,81,'#150f17');
  }
  yield;
  // A dining room behind the continuous upper strip.
  band(0,448,512,320,true,'#171827','#b88b5a','#ffe3a7','#5b4136','#151522');
  for(let i=0;i<5;i++){
   const x=55+i*101,y=511+rand()*48;
   rect(x,448,2,y-448,'#34262b');rect(x-18,y,36,16,'#ffe7ba');lamp(x,y+10,65,95,'#fff49dce');
  }
  for(let k=0;k<34;k++){
   const x=rand()*512,y=616+rand()*70;
   rect(x,y,7,70,'#54392e8e');
   for(let i=0;i<6;i++)dot(x+rand()*35-18,y+rand()*31,rand()*8+3,['#29352f','#412f29','#524733'][j]);
  }
  rect(0,711,512,57,'#16121c');rect(0,710,512,2,'#faddb0');
  g.restore();yield;
 }
 // Granite facing and entrance nameplate.
 band(0,768,512,256,true,'#312933','#948072','#73615c','#473d45');
 for(let i=0;i<4096;i++){
  rect(rand()*512,768+rand()*256,rand()*2+1,1+rand()*2,i%2?'#110d1b54':'#fef4d23a');
  if(i%512===511)yield;
 }
 for(let x=0;x<512;x+=128){rect(x,768,2,256,'#251e29');rect(x+2,768,1,256,'#cab091')}
 band(512,768,1024,256,true,'#171522','#392c32','#2b232b','#100e19');
 paintMoonCrest(g,648,896,83);
 title('四越  銀座店',1089,867,'bold 82px "Noto Serif CJK JP", "Hiragino Mincho ProN", serif','#ffe7b8');
 title('Y O S T U K O S H I',1089,957,'39px serif','#eec89e');
}

// Original silk banner and vermilion version of the fictional house crest.
// Both share one atlas with the horizontal louvres of the rooftop screen.
function* poster(g){
 const {rect,band,dot,title,lamp}=brushes(g);
 band(0,0,512,1024,true,'#d3b9a1','#fff2d6','#ffeecf','#f3d1b7','#ffe7ce','#fff6dc','#ccb191');
 g.save();
 g.beginPath();g.rect(0,0,512,1024);g.clip();
 // An off-centre camellia in overlapping layers of garnet and rose silk.
 for(let j=0;j<5;j++){
  const r=302-j*55,n=10-j;
  for(let i=0;i<n;i++){
   g.save();g.translate(312,481);g.rotate(i*PI*2/n+.71*j);
   const petal=g.createLinearGradient(0,-r,0,0);
   petal.addColorStop(0,j%2?'#f9bab0':'#ef928a');
   petal.addColorStop(.37,j%2?'#b54453':'#d75255');
   petal.addColorStop(1,'#660f29');
   g.beginPath();g.moveTo(0,0);
   g.bezierCurveTo(-r*.57,-r*.47,-r*.51,-r*1.12,0,-r*.96);
   g.bezierCurveTo(r*.56,-r*1.09,r*.45,-r*.37,0,0);
   g.fillStyle=petal;g.fill();
   g.strokeStyle='#ffc8ab5c';g.lineWidth=2;g.stroke();
   g.restore();
  }
  yield;
 }
 for(let j=0;j<31;j++){
  const a=2.4*j,r=Math.sqrt(j)*8;
  dot(312+r*cos(a),481+r*sin(a),3,'#ffcd76');
 }
 const face='"Noto Serif CJK JP", "Hiragino Mincho ProN", serif';
 title('花 の 夜',256,94,'64px '+face,'#492333');
 title('G  I  N  Z  A',256,159,'26px serif','#84504b');
 title('YOSTUKOSHI',256,877,'45px serif','#542b35');
 title('四 越　銀 座 店',256,934,'23px '+face,'#76484c');
 for(let x=0;x<512;x+=46)
  band(x,0,46,1024,false,'#42181c0d','#fffff508','#ffefe708','#251b210b');
 g.restore();yield;
 band(512,0,256,1024,true,'#272535','#3b3743','#43383e','#242334');
 for(let y=270;y<1024;y+=26){
  rect(512,y,256,6,'#131525');rect(512,y+6,256,4,'#82706a');
 }
 lamp(640,656,125,353,'#ff352350');
 dot(640,128,126,'#891b21');dot(640,128,119,'#ff532f');
 dot(640,128,111,'#af1620');dot(640,128,97,'#ff341f');
 dot(629,133,72,'#ffe2ae');dot(654,110,68,'#ff341f');
 g.fillStyle='#ffedc2';g.beginPath();g.moveTo(671,57);
 for(const [x,y] of [[678,88],[701,95],[678,101],[671,132],[664,101],[641,95],[664,88]])g.lineTo(x,y);
 g.closePath();g.fill();
}

export function pcYotsukoshi({quad,texture,glow},path,y,h){
 texture(crown,1280,1536,slicedPaint(upper));
 texture(mall,1536,1024,slicedPaint(retail));
 texture(bill,768,1024,slicedPaint(poster));
 const d=[0],norm=[];
 for(let i=1;i<path.length;i++){
  const a=path[i-1],b=path[i],dx=b[0]-a[0],dz=b[1]-a[1],length=hypot(dx,dz);
  norm.push([-dz/length,dx/length]);d.push(d[i-1]+length);
 }
 const miters=path.map((_,i)=>{
  const a=norm[i-1]||norm[0],b=norm[i]||norm.at(-1),m=1+a[0]*b[0]+a[1]*b[1];
  return [(a[0]+b[0])/m,(a[1]+b[1])/m];
 });
 const mix=(a,b,t)=>a+(b-a)*t;
 // Distance along the street line, height above plinth and depth outwards.
 function p(x,z,r){
  let i=0;while(i<d.length-2&&d[i+1]<x)i++;
  const t=(x-d[i])/(d[i+1]-d[i]),coord=k=>mix(path[i][k]+r*miters[i][k],path[i+1][k]+r*miters[i+1][k],t);
  return [coord(0),y+z,coord(1)];
 }
 const A=d[1],B=d[4],L=d[5],C=(A+B)/2,H=h-y,base=8.7,cap=H-.84;
 const white=0xffffff;
 // Clip each sweep at the surveyed corners, including its UVs.
 function strip(a,b,l,t,r,s,color,id,uv){
  let start=a;
  for(const end of [...d.filter(v=>v>a&&v<b),b]){
   let map;
   if(uv){
    const [u,v,w,k]=uv,dim=id===mall?[1536,1024]:id===bill?[768,1024]:[1280,1536];
    const U=x=>mix(u+2,u+w-2,(x-a)/(b-a))/dim[0],V=(v+2)/dim[1],W=(v+k-2)/dim[1];
    map=[[U(start),W],[U(end),W],[U(end),V],[U(start),V]];
   }
   quad(p(start,l,r),p(end,l,r),p(end,t,s),p(start,t,s),color,id,map);
   start=end;
  }
 }
 const panel=(a,b,l,t,r,c,id,uv)=>strip(a,b,l,t,r,r,c,id,uv);
 const shelf=(a,b,z,r,s,c)=>strip(a,b,z,z,r,s,c);
 function post(a,b,l,t,r,s,color,id,uv){
  panel(a,b,l,t,s,color,id,uv);
  for(const x of [a,b])quad(p(x,l,r),p(x,l,s),p(x,t,s),p(x,t,r),x===a?0x393038:0x514954);
 }
 const stone=[0,768,512,256];
 for(const [a,b,count] of [[0,A,22],[B,L,18]]){
  const pitch=(b-a)/count;
  for(let j=0;j<count;j++){
   const x=a+j*pitch,w=x+pitch,m=(x+w)/2;
   panel(x,w,base,cap,0,j%3===1?0xddeaff:white,crown,[960,0,224,1536]);
   post(m-.48,m+.48,base,cap,0,.46,white,crown,[896,0,64,1536]);
   panel(m-.48,m-.451,base,cap,.475,0xbdb5b1);
   post(m-.28,m+.28,base+.52,base+.69,.46,.74,0x362f36);
   shelf(m-.28,m+.28,base+.69,.46,.74,0xffedbf);
   if(j%3===1)glow(...p(m,base+.76,.71),0xffcd86,1.28);
   if(j===count-1){
    post(w-1.31,w-.07,base,cap,0,.86,white,crown,[1184,0,96,1536]);
    shelf(w-1.31,w-.07,base,0,.86,0x302032);
   }
  }
  for(let i=1;i<7;i++){
   const z=cap-(cap-base)*i/7;
   shelf(a,b,z,0,.41,0x171827);
  }
 }
 // Recess, raised architrave and projected crystal chandelier.
 panel(A,B,base,cap,0,white,crown,[0,0,896,1536]);
 const X=u=>A+u*(B-A)/896,Z=v=>cap-v*(cap-base)/1536;
 const rim=[[178,1536],[178,368]];
 for(let i=1;i<=36;i++)rim.push([448-270*cos(i*PI/36),368-270*sin(i*PI/36)]);
 rim.push([718,1536]);
 const outer=([u,v])=>[X(448+(u-448)*1.145),Z(v===1536?v:368+(v-368)*1.145)];
 const inner=([u,v])=>[X(u),Z(v)];
 for(let i=1;i<rim.length;i++){
  const a=rim[i-1],b=rim[i],t=inner(a),u=inner(b),v=outer(a),w=outer(b);
  quad(p(...t,.04),p(...u,.04),p(...u,.34),p(...t,.34),0xfed188);
  quad(p(...t,.34),p(...u,.34),p(...w,.34),p(...v,.34),i%5===0?0x3c3340:0x39303a);
  quad(p(...v,.34),p(...w,.34),p(...w,0),p(...v,0),0x171827);
 }
 for(const edge of [A,B]){
  const sign=edge===A?1:-1;
  for(let i=0;i<=3;i++){
   const x=edge+sign*(.06+i*.75);
   post(x-.033,x+.033,base,cap,0,.23,0x54403a);
  }
 }

 // Raised brass rail and the front row of hanging crystal.
 for(const [cy,r,n] of [[762,199,14],[1174,48,5]]){
  let prev;
  for(let i=0;i<=n;i++){
   const u=i*PI/n,x=X(448-r*cos(u)),z=Z(cy+r*.23*sin(u)),depth=.11+.63*sin(u);
   if(prev){
    const [a,b,c]=prev;
    quad(p(a,b-.105,c),p(x,z-.105,depth),p(x,z,depth),p(a,b,c),0x654435);
    quad(p(a,b,c),p(x,z,depth),p(x,z+.048,depth),p(a,b+.048,c),0xe8bd7e);
   }
   prev=[x,z,depth];
   const low=z-.42-.8*sin(u)-(i%2?.1:.41);
   panel(x-.019,x+.019,low,z,depth+.02,0xbf9467);
   quad(p(x-.082,low,depth),p(x,low-.28,depth+.08),p(x+.082,low,depth),p(x,low+.19,depth+.08),i%3?0xcbb599:0xffe2ab);
  }
 }
 // One large illuminated hanging banner on the Chuo-dori wing.
 const left=A-18.42,right=A-7.92,bottom=base+2.28,top=bottom+20.65;
 post(left-.14,right+.14,bottom-.15,top+.15,.48,.84,0x514445);
 panel(left,right,bottom,top,.855,white,bill,[0,0,512,1024]);
 for(const z of [bottom-.15,top+.15]){
  shelf(left-.14,right+.14,z,.48,.84,0x392f3a);
  panel(left-.16,right+.16,z-.071,z+.071,.875,0xcabaae);
 }
 for(let k=0;k<5;k++){
  const x=left+.87+k*2.19;
  shelf(x-.063,x+.063,top+.42,.23,1.67,0x7a6a61);
  post(x-.32,x+.32,top+.23,top+.51,1.25,1.69,0x3b3740);
  shelf(x-.32,x+.32,top+.23,1.25,1.69,0xfff3d5);
  glow(...p(x,top+.18,1.49),0xffeac1,1.62);
 }
 // Set-back service screen with horizontal louvres and a red moon sign.
 // The front of the medallion follows one surveyed plane, never a fold.
 const start=A-6.1,end=B+5.9,roof=H+7.7,face=-1.55;
 post(start,end,H,roof,-5.86,face,white,bill,[512,270,256,754]);
 panel(start,end,H,roof,-5.86,0x302e38);
 shelf(start,end,roof,face,-5.86,0x3f3b42);
 panel(start,end,roof-.12,roof,face+.05,0x786c6a);
 for(const x of [A,B])post(x-.043,x+.043,H,roof,face,face+.06,0x171925);
 const mid=(d[2]+d[3])/2,center=H+4.69;
 const axis=norm[2],origin=p(mid,center,face);
 const pt=(a,r,q)=>[origin[0]+r*cos(a)*axis[1]+q*axis[0],origin[1]+r*sin(a),origin[2]-r*cos(a)*axis[0]+q*axis[1]];
 const glyph=(a,r)=>[(640+124*r*cos(a))/768,(128-124*r*sin(a))/1024];
 for(let i=0;i<48;i++){
  const a=i*PI/24,b=(i+.5)*PI/24,c=(i+1)*PI/24;
  quad(pt(a,2.31,0),pt(c,2.31,0),pt(c,2.31,.35),pt(a,2.31,.35),0x7b2023);
  quad(pt(0,0,.35),pt(a,2.31,.35),pt(b,2.31,.35),pt(c,2.31,.35),white,bill,
       [glyph(0,0),glyph(a,1),glyph(b,1),glyph(c,1)]);
 }
 glow(...pt(0,0,.41),0xff462b,3.4);
 // Folded white eaves, limestone belt and soffit.
 shelf(0,L,cap,0,1.32,0xc8bfa7);
 shelf(0,L,cap-.015,.97,1.20,0xfff4d7);
 panel(0,L,cap,H,1.32,0xece5cf);
 shelf(0,L,H,1.32,0,0x48414a);
 for(let k=1;k<6;k++)panel(0,L,cap+k*.135,cap+k*.135+.022,1.33,0xb5ada3);
 panel(0,L,cap,cap+.086,1.34,0xfff6df);
 for(const [l,t,r] of [[0,.56,.2],[4.04,5.24,.32],[7.37,base,.54]]){
  shelf(0,L,l,-1.6,r,0x322732);
  for(let i=0;i<21;i++)panel(L*i/21,L*(i+1)/21,l,t,r,white,mall,stone);
  shelf(0,L,t,r,-1.6,0x41383c);
  panel(0,L,t-.085,t,r+.012,0xc09868);
 }
 for(let i=0;i<5;i++){
  const a=d[i],b=d[i+1],count=Math.round((b-a)/5),pitch=(b-a)/count;
  for(let j=0;j<count;j++){
   const x=a+j*pitch,w=x+pitch,m=(x+w)/2;
   const entry=i===2||(count>1&&j===2),style=entry?0:1+(i+j)%2;
   const front=entry?-.51:.11,back=entry?-1.57:-1.04;
   panel(x,w,.56,4.04,back,white,mall,[style*512,0,512,448]);
   panel(x,w,5.24,7.37,-1.02,j%3===1?0xcbd6ef:white,mall,[((i+j)%3)*512,448,512,320]);
   for(const [l,t,r] of [[.56,4.04,front],[5.24,7.37,.15]]){
    for(const u of [x,w])quad(p(u,l,-1.6),p(u,l,r),p(u,t,r),p(u,t,-1.6),0x553f38);
    panel(x,w,l,t,r,white,'pcGlass');
    shelf(x+.25,w-.25,t-.04,-.68,-.48,0xffdfab);
    for(const u of [x+.28,w-.28,m]){
     post(u-.038,u+.038,l,t,r,r+.078,0x362833);
     panel(u-.034,u-.02,l,t,r+.09,0xfdca7a);
    }
   }
   post(x-.18,x+.18,.4,7.37,-.04,.35,white,mall,stone);
   panel(x+.16,x+.181,.6,7.37,.36,0xe0be92);
   if(entry){
    const step=pitch/6;
    for(let k=1;k<6;k++){
     const u=x+k*step;
     if(k!==3)post(u-.04,u+.04,.56,3.38,front,front+.11,0xbb945e);
     if(k%2)for(const s of [-1,1]){
      const e=u+s*.115;
      post(e-.024,e+.024,1.31,2.19,front+.12,front+.22,0xffdc98);
     }
    }
    panel(x,w,3.28,3.37,front+.14,0xa47742);
    panel(x,w,.56,.8,front+.14,0x725644);
    panel(x,w,3.39,4.02,front+.14,0x231d27);
    panel(m-1.22,m+1.22,3.4,4.01,front+.155,white,mall,[512,768,1024,256]);
    shelf(x,w,.565,front,.24,0xb1957d);
    panel(x,w,.45,.565,.24,0x886a5b);
    shelf(x,w,.45,.24,.52,0xaf8b71);
    panel(x,w,.28,.45,.52,0x634e46);
   }
  }
 }
 // Clear span above the lion. Recessed coffers, a dark bronze fascia
 // and the house moon medallion on the parapet.
 shelf(A,B,4.17,.33,2.44,0x392f30);
 shelf(A,B,4.41,2.44,.33,0x4a4043);
 panel(A,B,4.17,4.41,2.44,0x735b4e);
 panel(A,B,4.18,4.22,2.46,0xffedc2);
 for(let i=0;i<12;i++){
  const u=A+(B-A)*(i+.5)/12;
  shelf(u-.46,u+.46,4.15,.51,2.21,0xd9b48a);
  shelf(u-.39,u+.39,4.13,.61,2.11,0xffedc4);
  if(i%3===1)glow(...p(u,4.09,1.83),0xffd393,1.9);
 }
 panel(C-.5,C+.5,7.51,8.51,.57,white,mall,[520,768,256,256]);
}
