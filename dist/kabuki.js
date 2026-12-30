import {slicedPaint} from './facade-jobs.js'
// Kabuki-za, Higashi-Ginza. Karahafu curves on the eaves of the central bays,
// layered wing gables and an illuminated entrance, facing Harumi-dori.
export function kabuki({quad,texture,glow}){
 const white=0xffffff,pi=Math.PI;
 function art(name,w,h,W,H,fn){
  texture(name,w,h,slicedPaint(function*(g){
   g.save();g.scale(w/W,h/H);
   const fill=(x,y,b,d,c)=>{g.fillStyle=c;g.fillRect(x,y,b,d)};
   const fade=(x,y,b,d,...colors)=>{
    const f=g.createLinearGradient(x,y,x,y+d);
    colors.forEach((v,i)=>f.addColorStop(i/(colors.length-1),v));fill(x,y,b,d,f);
   };
   const lit=(x,y,r,c)=>{
    const m=g.createRadialGradient(x,y,0,x,y,r);m.addColorStop(0,c);m.addColorStop(1,'rgba(255,206,137,0)');fill(x-r,y-r,2*r,2*r,m)
   };
   const dot=(x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,pi*2);g.fill()};
   function txt(s,x,y,size,c){
    g.textAlign='center';g.textBaseline='middle';g.font='bold 80px "Hiragino Mincho ProN","Yu Mincho",serif';
    g.save();g.translate(x,y);g.scale(size/80,size/80);g.fillStyle=c;g.fillText(s,0,0);g.restore()
   }
   function crest(x,y,r){
    // Five raindrops form a flower across the lanterns and gable.
    g.save();g.translate(x,y);g.scale(r,r);
    dot(0,0,1,'#ffe5a1');dot(0,0,.91,'#352341');
    for(let i=0;i<5;i++){
     g.beginPath();g.moveTo(0,-.18);
     g.bezierCurveTo(-.76,-.99,.76,-.99,0,-.18);
     g.fillStyle='#ffe5a1';g.fill();
     g.rotate(pi*2/5)
    }
    dot(0,0,.115,'#fff9ed');g.restore()
   }
   fill(0,0,W,H,'#221e24');const steps=fn(fill,fade,lit,dot,txt,crest,g);
   if(steps)yield* steps;
   g.restore();
  }))
 }
 art('kabuFront',1536,448,70,20,function*(f,fade,lit,dot,txt,crest){
  fade(0,0,70,20,'#443b43','#f4e4cf','#c8ae8e','#eee4ce','#9b897e');
  for(let i=0;i<2;i++){
    const y=i*5.41+.12;
    fade(0,y,70,1.17,'#302531','#775044','#eee3c8');
    for(let x=.02;x<70;x+=.31){f(x,y,.14,.84,'#f4d6b5');f(x,y+.16,.14,.11,'#704535')}
    for(let j=0;j<14;j++){
    yield;
      const x=j*5;
      lit(x+2.49,y+4.12,4.3,'#fff8dc');
      f(x+.24,y+.95,4.52,3.87,'#252126');
      fade(x+.42,y+1.12,4.16,3.24,'#604543','#ffd788','#9d5141');
      for(let k=0;k<18;k++)f(x+.4+.236*k,y+1.07,.111,3.52,'#2e2121');
      for(let k=0;k<5;k++)f(x+.35,y+1.16+.73*k,4.3,.087,'#513430');
      f(x+2.42,y+1,.16,3.53,'#231d22');
      f(x-.22,y+.95,.44,4.18,'#fff5d5');
      for(const t of [.49,3.94]){f(x+t,y+.67,.43,.51,'#8b4c38');f(x+t-.22,y+.89,.87,.15,'#dbc19b')}
    }
    fade(0,y+4.79,70,.54,'#fff9e3','#c6a487','#524138');
    for(let x=0;x<70;x+=.64)f(x,y+3.51,.158,1.36,'#bb2318');
    for(let off of [3.48,3.84,4.55])fade(0,y+off,70,.16,'#ff6942','#921813')
  }
  fade(0,10.82,70,9.18,'#352423','#f5ecd6','#ba8b70','#473131');
  for(let i=0;i<14;i++){
    yield;
    const x=i*5;lit(x+2.5,12.73,4.1,'rgba(255,251,230,.95)');
    f(x+.69,11.48,3.62,2.02,'#462e24');fade(x+.82,11.61,3.36,1.78,'#ffc779','#8d5336');
    for(let k=0;k<13;k++)f(x+.81+k*.27,11.56,.14,1.87,'#231722');
    f(x+.19,14.16,4.62,5.77,'#28212a');
    for(let j=0;j<4;j++){
     const u=x+.33+j*1.1;
     fade(u,14.72,1.04,4.94,'#7d5644','#ffeead','#f3b463','#302130','#c48c59');
     f(u,15.83,1.04,.13,'#2b191f');f(u,18.65,1.04,.18,'#403130');
     if(i<5||i>=9){
      fade(u+.055,16.14,.91,1.94,'#fff3d3',j%2?'#e74c37':'#27565e','#221b2e');
      dot(u+.5,16.89,.31,'#312338');dot(u+.52,16.97,.216,'#ffeac9');
      txt(['雪','月','花','舞'][j],u+.46,17.65,.46,'#fffdf1')
     }else{
      f(u,14.65,1.04,1.74,'#3a2340');crest(u+.53,15.54,.382);f(u+.86,17,.068,.98,'#fff5d3')
     }
    }
    f(x+.21,14.29,4.58,.49,'#2c1c29');
    for(const n of [1,2.5,4])dot(x+n,14.5,.08,'#fff9cf');
    f(x-.23,13.81,.48,6.19,'#ebe0c5');f(x-.23,18.97,.48,1.03,'#554c50')
  }
  // The two illuminated levels step back behind the central vermilion gallery.
  fade(25,0,20,10.83,'#412425','#982b1d','#e24e24','#421b1f');
  for(let j=0;j<7;j++){
   const x=25.4+2.77*j;
   f(x,.43,2.55,9.1,'#431820');
   fade(x+.11,1.1,2.33,8.16,'#ad7b56','#fff6d9','#fff4d3','#c69e77');
   // A fictional programme, independent of the current performance dates.
   const words=['銀雨囃子','霞舟','宵の辻','','月の櫛','灯絵巻','雫舞'][j];
   [...words].forEach((c,i)=>txt(c,x+1.27,2.45+i*1.67,1.57,'#211921'));
   f(x+1.5,8.23,.57,.61,'#c7341e')
  }
  for(let x of [25,44]){f(x,13.7,1,6.3,'#b01f14');f(x,14.42,1,.092,'#f7d38b');f(x,19,1,.94,'#714137')}
 });
 art('kabuGable',640,224,24,8,(f,fade,lit,dot,txt,crest)=>{
  fade(0,0,24,8,'#241829','#574039','#fbe7c9','#fffcf1','#fff4d3','#caab87');
  for(let x=2;x<24;x+=2){
   f(x-.29,1,.58,7,'#80563f');f(x-.2,1,.4,7,'#ffeace');
   f(x-.5,5.43,1,.4,'#673531');f(x-.44,5.47,.88,.12,'#deb168')
  }
  for(let y of [3,5.03,7.27])fade(0,y,24,.46,'#fff5dc','#eacd9f','#673e34');
  for(let x=8.2;x<16;x+=.32){f(x,3.42,.19,1.54,'#452928');f(x,4.33,.19,.13,'#ffc583')}
  lit(12,6,3,'#fff6dc');crest(12,5.68,1.22)
 });
 art('kabuLantern',96,160,1,1,(f,fade,lit,dot,txt,crest)=>{
  fade(0,0,1,1,'#291721','#1c1621','#ffb25b','#ffffdd','#fffce2','#ffb054','#1c1214','#231314');
  for(let j=0;j<21;j++)f(0,.169+.031*j,1,.006,'#8e41185e');
  for(const x of [.1,.88])f(x,.24,.031,.51,'#bc3123');
  crest(.5,.5,.263)
 });
 art('kabuRafters',512,80,10,1,(f,fade)=>{
  fade(0,0,10,1,'#170e19','#572621','#fff3d4');
  for(let i=0;i<20;i++){
   const x=i*.5;fade(x+.065,0,.29,.62,'#d2a780','#fffde5','#c79873');
   if(i%4===0)for(let j=0;j<3;j++){
    const w=1.42-j*.34;fade(x+.21-w/2,.2+j*.24,w,.21,'#ffebbc','#ac4423','#4a1d1c')
   }
  }
 });
 art('kabuRoof',512,128,30,6,(f,fade)=>{
  fade(0,0,30,6,'#192334','#364255','#576a76','#212c3f');
  for(let j=0;j<15;j++)f(0,j*.42,30,.055,'#172338');
  for(let x=0;x<30;x+=.32){f(x,0,.12,6,'#0f17278a');f(x+.12,0,.07,6,'#919da9aa')}
 });
 art('kabuPlaque',96,288,2,6,(f,fade,lit,dot,txt)=>{
  fade(0,0,2,6,'#553329','#101124','#4c2927');
  f(.1,.1,1.8,5.8,'#c7a04e');f(.16,.16,1.68,5.68,'#231c26');
  [...'銀雨劇場'].forEach((c,i)=>txt(c,1,1+1.37*i,1.25,'#ffe497'))
 });
 function front(x,y,b,d,z,color,tex=null){
  quad([x,y,z],[x+b,y,z],[x+b,y+d,z],[x,y+d,z],color,tex)
 }
 function side(x,y,z,d,h,c){
  const l=x<0?z-d:z,r=x<0?z:z-d;
  quad([x,y,l],[x,y,r],[x,y+h,r],[x,y+h,l],c,null)
 }
 const tile=0x293447,plaster=0xfff0d7,red=0xc43722,brass=0xefbc64;
 function beam(x,y,z,w,h,d,c,shade=0x70402d){
   front(x-w/2,y,w,h,z,c);
   for(const a of [x-w/2,x+w/2])side(a,y,z,d,h,shade);
   quad([x-w/2,y,z],[x+w/2,y,z],[x+w/2,y,z-d],[x-w/2,y,z-d],shade)
 }
 front(-35,-.3,70,20.3,0,white,'kabuFront');
 // Shadowed glazing behind raised gold door pulls.
 for(let j=-3;j<=3;j++){
   const x=j*2.21;
   beam(x,0,.12,.085,3.83,.13,0x4a2923);
   for(const sign of [-1,1]){
     const a=x+sign*.21;
     beam(a,1.14,.21,.054,.84,.21,brass);
     front(a-.02,1.27,.017,.63,.22,0xffffcf)
   }
 }
 // Kobikicho-dori: three tiled eaves with bracket sets, light plaster and
 // vermilion balustrades. The bay spacing follows the existing 42 m model;
 // the rear bays are quieter than the illuminated Harumi-dori corner.
 // Visual reference only: kabuki-za.co.jp/archive/rebuild/173.html
 art('kabuWing',896,448,42,20,function*(f,fade,lit){
  fade(0,0,42,20,'#494353','#c4b398','#ede4d1','#897976');
  for(const [level,y] of [2.45,8.2,13.78].entries()){
   const h=level===2?6.22:level?5.58:5.75;
   fade(0,y,42,h,'#3c292c','#baa690','#f2ebdb','#b5a28b');
   for(let j=0;j<10;j++){
    yield;
    const u=4.2*j,bright=j<4||(level===2&&j===6),door=level===2&&[1,2,6].includes(j);
    if(bright)lit(u+2.1,y+3.2,3.1,'#fff6ceaa');
    const a=y+1.26,b=door?4.88:level===2?2.14:2.68;
    f(u+.39,a-.11,3.42,b+.27,'#fff1d4');
    f(u+.46,a,3.28,b,'#281b21');
    fade(u+.59,a+.16,3.02,b-.36,...(bright?['#483237','#ffdca0','#956343']:['#191923','#51444a','#322e3b']));
    const frame=level===2?'#382727':'#982f20';
    for(let k=0;k<13;k++)f(u+.57+.246*k,a+.13,.086,b-.3,'#342129');
    for(const h of [.18,.49,.86])f(u+.53,a+b*h,3.12,.075,'#3f2524');
    for(const t of [.45,2.01,3.56])f(u+t,a,.17,b,frame);
    if(!door)fade(u+.33,a+b,3.54,.2,'#eddec9','#965a41','#462522');
    if(level<2){
     for(let k=0;k<11;k++)f(u+.38*k,y+4.32,.096,1.09,'#a72112');
     for(const t of [4.28,4.7,5.23])fade(u,y+t,4.2,.155,'#f78451','#b32419','#621d1a');
    }else if(!door)fade(u,y+4.87,4.2,1.35,'#655658','#423841','#262730');
    fade(u,y+.2,4.2,.73,'#24171c','#613820','#e4d4bc');
   }
  }
 });
 for(const s of [-1,1]){
  // d is the distance back from the front, r the projection into the lane.
  const point=(d,h,r=0)=>[s*(35+r),h,-d];
  function band(d,D,y,Y,r,R,color,tex=null){
   const [a,b]=s>0?[d,D]:[D,d];
   quad(point(a,y,r),point(b,y,r),point(b,Y,R),point(a,Y,R),color,tex)
  }
  function cap(d,y,Y,r,R,color){
   quad(point(d,y,r),point(d,y,R),point(d,Y,R),point(d,Y,r),color)
  }
  band(0,42,-.26,0,0,0,0x50454a);
  quad(point(0,0),point(42,0),point(42,20),point(0,20),s>0?white:0xe2dcd5,'kabuWing');
  // Close the original open triangular ends between the wall and ridge.
  quad(point(0,20),point(9,20),point(9,22.2),point(0,20.126),0xa69282);
  quad(point(9,20),point(42,20),point(42,20.01),point(9,22.2),0x837575);
  for(let j=0;j<=10;j++){
   const a=Math.max(0,4.2*j-.21),b=Math.min(42,4.2*j+.21);
   band(a,b,.65,17.26,.23,.23,plaster);
   cap(a,.65,17.26,.002,.23,0xa79180);
   cap(b,.65,17.26,.002,.23,0xb39c8c);
   band(a,b,-.25,.68,.25,.25,0x655653)
  }
  for(const [j,y] of [6.22,11.8,17.55].entries()){
   // Side and front canopies meet at the corner. Keep a smaller
   // projection at the Showa-dori service end, behind the first bays.
   const end=s>0?42:25.2,lip=[1.31,.37,1.91][j],r=[1.38,1.02,1.55][j];
   const span=(end+lip)/3;
   for(let k=0;k<3;k++){
    const a=k*span-lip,b=(k+1)*span-lip;
    band(a,b,y,y+.83,r,0,white,'kabuRoof');
    band(a,b,y-1.1,y-.3,.32,.32,white,'kabuRafters')
   }
   band(-lip,end,y-.31,y,r,r,tile);
   band(-lip,end,y-.32,y-.31,.28,r,0x4b3028);
   band(-lip,end,y-.33,y-.27,r+.008,r+.008,brass);
   for(const d of [-lip,end]){
    cap(d,y-.31,y,0,r,tile);
    quad(point(d,y,0),point(d,y,r),point(d,y+.03,r),point(d,y+.83,0),0x415165)
   }
   if(j<2){
    band(0,end,y+.035,y+.18,.44,.44,plaster);
    band(0,end,y+1.24,y+1.36,.42,.42,red);
    band(0,end,y+1.36,y+1.4,.01,.42,0xff8050)
   }
  }
 }
 quad([35,0,-42],[-35,0,-42],[-35,20,-42],[35,20,-42],0x686274,null);
 function roof(x,z,y,r,Y,Z){
   quad([x-r,y,z],[x+r,y,z],[x+r,Y,Z],[x-r,Y,Z],white,'kabuRoof');
   beam(x,y-.36,z,2*r,.36,z-Z,tile,0x42272a);
   front(x-r,y-.42,r*2,.08,z+.01,brass);
   const n=Math.round(r/5);
   for(let i=0;i<n;i++)front(x-r+2*r*i/n,y-1.27,2*r/n,.9,z-.4,white,'kabuRafters')
 }
 // A shallow sweep in the bargeboards, with a separate cusped entrance roof.
 function gable(x,y,z,r,h,d,bell=false){
  const n=bell?28:16;
  function p(i){
    const t=i/n*2-1,v=Math.abs(t);
    return [x+t*r,y+h*(bell?.56+.44*Math.cos(v*pi)+.155*v**8:1-1.22*v+.25*v*v+.105*v**8)]
  }
  for(let i=0;i<n;i++){
   const [l,a]=p(i),[m,b]=p(i+1),u=i/n,v=(i+1)/n;
   quad([l,y,z],[m,y,z],[m,b,z],[l,a,z],white,'kabuGable',[[u,1],[v,1],[v,1-(b-y)/h],[u,1-(a-y)/h]]);
   quad([l,a,z+.57],[m,b,z+.57],[m,b,z-d],[l,a,z-d],white,'kabuRoof',[[u,1],[v,1],[v,0],[u,0]]);
   for(const [off,t,c,f] of [[.22,.19,0x68768c,.54],[.03,.42,tile,.6],[-.39,.13,brass,.61],[-.52,.39,plaster,.55],[-.91,.12,0x6d3f2b,.54]]){
    quad([l,a+off-t,z+f],[m,b+off-t,z+f],[m,b+off,z+f],[l,a+off,z+f],c)
   }
   quad([l,a-1.03,z+.54],[m,b-1.03,z+.54],[m,b-1.03,z],[l,a-1.03,z],0x593d32)
  }
  for(const i of [0,n]){const [X,Y]=p(i);side(X,y-.5,z+.55,d+.55,Y-y+.52,0x62504c)}
  beam(x,y+h-.53,z+.67,.97,1.17,d+.65,tile,0x414658);
  for(const s of [-1,1])beam(x+s*.44,y+h+.33,z+.72,.43,.41,.42,0x5d6676);
  front(x-.19,y+h-.26,.38,.46,z+.69,brass)
 }
 roof(0,.98,19.9,35.4,22.2,-9);
 quad([-35,22.2,-9],[35,22.2,-9],[35,20,-42],[-35,20,-42],tile);
 gable(0,20.05,.55,14.3,8.83,14);
 roof(0,.79,9.41,35.2,10.76,-.37);
 roof(0,1.31,6.22,35.23,7.45,-.16);
 for(const s of [-1,1]){
   const a=s*25;
   // Return the plaster and lattice around each projecting wing.
   const l=a-9.8,r=a+9.8;
   quad([l,7.3,1.05],[r,7.3,1.05],[r,17.73,1.05],[l,17.73,1.05],white,'kabuFront',
    [[(35+l)/70,.535],[(35+r)/70,.535],[(35+r)/70,0],[(35+l)/70,0]]);
   for(const u of [l,r])side(u,7.2,1.05,1.05,10.54,0xc3a687);
   roof(a,1.91,17.55,10.46,20.61,-5);
   gable(a,17.66,1.68,9.9,6.31,8);
   roof(a,1.92,7.66,10.5,8.67,.86);
   for(const x of [l+.28,r-.28])beam(x,7.4,1.29,.5,9.26,.29,plaster,0xa87856);
   glow(a,16.1,2,0xffe7b2,2.15);
   for(const x of [s*10.05,s*4.12])beam(x,8.64,.59,.48,10.31,.61,red);
   for(const x of [s*7.42,s*13.2,s*23.8,s*32.81]){
     beam(x,0,1.39,.68,5.9,1.42,plaster,0xa88876);
     beam(x,0,1.47,.84,.81,1.5,0x60514b);
     beam(x,5.02,1.56,1.23,.41,1.55,red)
   }
 }
 function gallery(x,r,y,z){
   beam(x,y-.33,z,r*2,.32,z,plaster);
   for(let k=-r;k<=r;k+=1.15)front(x+k-.08,y,.16,1.21,z+.04,red);
   for(const t of [.19,.74,1.13]){
    front(x-r,y+t,2*r,.14,z+.11,red);
    front(x-r,y+t+.14,2*r,.049,z+.11,0xffad68)
   }
 }
 gallery(0,14.5,10.29,1.49);
 for(const s of [-1,1])gallery(25*s,10,12.41,1.72);
 // Portico on independent pillars. The noren hangs behind the lanterns.
 for(const x of [-8.22,8.22]){
  beam(x,0,2.84,.91,7.62,1.02,plaster,0x95745f);
  beam(x,0,2.91,1.15,.82,1.19,0x534641);
  for(let i=0;i<4;i++)beam(x,6.33+i*.29,2.94,1.21+i*.41,.24,1.36,i%2?red:brass)
 }
 beam(0,6.67,2.77,19.2,.81,2.8,0xa22817);
 for(let j=-4;j<=4;j++){
   const x=j*1.8;
   beam(x,6.94,2.87,1.38,.24,.57,0x682b1e);
   front(x-.54,7,1.08,.09,2.89,brass)
 }
 front(-9.6,6.63,19.2,.12,2.8,brass);
 gable(0,7.08,2.64,10.47,5.14,5.5,true);
 beam(0,13.48,.95,2.39,5.77,.96,0x573128);
 front(-1.12,13.52,2.24,5.68,.97,white,'kabuPlaque');
 function lantern(x,y,z,r){
  const edge=(i,k)=>[x+r*k*Math.sin(i*pi/6),z+r*k*Math.cos(i*pi/6)];
  for(let i=-3;i<3;i++){
   for(const [lo,hi,a,b,v,w] of [[-1.19,-.76,.59,1,1,.77],[-.76,.76,1,1,.77,.23],[.76,1.19,1,.59,.23,0]]){
    const pt=(j,k,h)=>{const [u,t]=edge(j,k);return [u,y+h*r,t]};
    const l=(i+3)/6,h=l+1/6;
    quad(pt(i,a,lo),pt(i+1,a,lo),pt(i+1,b,hi),pt(i,b,hi),white,'kabuLantern',[[l,v],[h,v],[h,w],[l,w]])
   }
  }
 }
 for(let i=-4;i<=4;i++)lantern(i*1.74,5.76,2.35,.71);
 for(const s of [-1,1])for(let i=0;i<8;i++)lantern(s*(11.18+3*i),4.86,1.35,.46);
 for(const x of [-31,-21,-13,13,21,31])glow(x,4.94,1.9,0xffaa5a,1.2);
 glow(0,6.01,3.13,0xffc586,2.41)
}

// The office tower has narrow vertical ceramic fins and recessed glass.
// Its highest point includes the screened mechanical penthouse.
export function kabukiTower({quad,texture}){
 const corners=[[6257.5,-1136.8],[6304,-1085.2],[6329.6,-1109.8],[6275.1,-1161.4]];
 const base=3.32,top=base+137.5;
 texture('kabukiOffice',896,1792,slicedPaint(function*(g,w,h){
   const rect=(x,y,b,d,c)=>{g.fillStyle=c;g.fillRect(x,y,b,d)};
   const b=w/38,d=h/24;
   for(let i=0;i<38;i++)for(let j=0;j<24;j++){
    if(j===0)yield;
    const k=(i*43+j*83+i*j*17)%97,x=i*b,y=j*d;
    const warm=(Math.floor(i/5)*17+j*29)%19<7&&k>10;
    const m=g.createLinearGradient(0,y,0,y+d);
    m.addColorStop(0,warm?'#fff2bd':'#58617a');m.addColorStop(.16,warm?'#c9bb9a':'#35465e');
    m.addColorStop(.73,warm?'#5d6267':'#14213c');m.addColorStop(1,'#0c1728');
    rect(x,y,b+1,d+1,m);
    if(k%3)rect(x,y,b,d*(k%8)*.08,'#1924397a');
    rect(x,y+d*.64,b,1.5,'#0c162a');rect(x,y+d*.78,b,d*.22,'#182338');
    rect(x,y+d*.79,b,1.3,'#71829b');
    if(warm){rect(x+5,y+9,b-10,2.5,'#fff9d8');rect(x+4,y+d*.59,b*.6,d*.17,'#0b1526aa')}
    rect(x,y,4,d+1,'#98a5b6');rect(x+4,y,4,d+1,'#111a2b')
   }
 }));
 for(let i=0;i<4;i++){
   const [x,z]=corners[i],[X,Z]=corners[(i+1)%4],n=i%2?17:38;
   const len=Math.hypot(X-x,Z-z),nx=(z-Z)/len,nz=(X-x)/len;
   const pt=(t,y,r=0)=>[x+(X-x)*t+nx*r,y,z+(Z-z)*t+nz*r];
   function face(l,r,a,b,c,f=0,t=f,id=null){
    quad(pt(l,a,f),pt(r,a,t),pt(r,b,t),pt(l,b,f),c,id,[[0,1],[n/38,1],[n/38,0],[0,0]])
   }
   face(0,1,base-.42,base+26,0x6a7285,0,0,'granite');
   face(0,1,base+26,top,i%2?0xb3bdce:0xffffff,0,0,'kabukiOffice');
   face(0,1,top,top+8,0x59667a);
   for(let j=0;j<n;j++){
     const a=j/n,b=a+.35/len;
     face(a,b,base+25,top+7.95,j%5?0x9ca7b3:0xbcc6ce,.48);
     face(b,b,base+25,top+7.95,0x303c51,.48,0);
     face(a,a,base+25,top+7.95,0x526076,0,.48)
   }
   face(0,1,top-.28,top+.08,0xffdc9c,.49);
   face(0,1,top+7.66,top+8,0xbfc8cf,.5)
 }
 quad(...corners.map(([x,z])=>[x,top+8,z]),0x3c4858)
}
