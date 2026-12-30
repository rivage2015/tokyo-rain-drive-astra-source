import {slicedPaint} from './facade-jobs.js';
import {sixInterior} from './six-interior.js';
// Chuo-dori elevation, measured horizontally from the Ginza 4-chome end.
// Graphic units are centimetres / 10. Every texture is drawn once.
export const paintSix=slicedPaint(function*(g,id,w,h){
 const office=id==='office',W=1150,H=office?280:310;
 g.save();g.scale(w/W,h/H);
 let seed=1067;
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 function r(x,y,a,b,c){g.fillStyle=c;g.fillRect(x,y,a,b)}
 function grad(x,y,a,b,...stops){
  const t=g.createLinearGradient(x,y,a,b);stops.forEach((c,i)=>t.addColorStop(i/(stops.length-1),c));return t;
 }
 function v(x,y,a,b,...stops){r(x,y,a,b,grad(x,y,x,y+b,...stops))}
 function u(x,y,a,b,...stops){r(x,y,a,b,grad(x,y,x+a,y,...stops))}
 function stroke(c,k){g.strokeStyle=c;g.lineWidth=k;g.stroke()}
 function line(x,y,X,Y,c,k=.4){g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);stroke(c,k)}
 function glow(x,y,dx,dy,c){
  g.save();g.translate(x,y);g.scale(dx,dy);
  const t=g.createRadialGradient(0,0,0,0,0,1);t.addColorStop(0,c);t.addColorStop(1,c.slice(0,7)+'00');
  r(-1,-1,2,2,t);g.restore();
 }
 function letters(str,x,y,a,b,f="Arial",c='#fff6d9',weight=500,track=.05){
  g.save();g.font=weight+' '+b+'px '+f;g.textBaseline='middle';g.fillStyle=c;
  const widths=[...str].map(t=>g.measureText(t).width+b*track),sum=widths.reduce((z,q)=>z+q,0)-b*track;
  g.translate(x,y);g.scale(a/sum,1);let i=-sum*.5;
  [...str].forEach((t,n)=>{g.fillText(t,i,0);i+=widths[n]});g.restore();
 }
 // Miniature point lights baked into the plate, with a bright filament
 // and a broad warm halo that survives downsampling through the rain.
 function spark(x,y,s){
  glow(x,y,s*6,s*7,'#ffae39a8');
  r(x-.44*s,y-1.1*s,.88*s,2.2*s,'#fffada');
  r(x-1.24*s,y-.23*s,2.48*s,.46*s,'#fffbd9');
 }
 function gold(x,y,h,width=2){
  u(x-4*width,y,8*width,h,'#e7781400','#ffab4333','#ffdc8396','#ffac3133','#ed791300');
  r(x-width*.5,y,width,h,'#ffca70');r(x-width*.36,y,width*.6,h,'#fff6dc');
 }
 function pane(x,y,a,b,vivid){
  const warm=vivid||rnd()>.64;
  v(x,y,a,b,...(warm?['#edc592','#866044','#463a3b','#1c1d23']:['#384051','#1d2538','#11182a','#212a3f']));
  if(warm){
   for(let j=1;j<=4;j++)r(x+1,y+j*2.7,a-2,.6,j===1?'#fff8d6':'#ffedc639');
   for(let j=0;j<5;j++){const t=rnd()*a*.84;r(x+t,y+b*.74-5*rnd(),a*.13,b*.24,'#261a2099')}
  }
  r(x,y,a,.6,'#090f1f');r(x,y,.74,b,'#0b101a');
  r(x+.75,y,.4,b,'#d0e9ff5a');r(x+a-1.3,y,1.3,b,'#08162734');
  if(rnd()>.3)r(x+.8,y+.7,a-1,Math.round(rnd()*b*.7),warm?'#76655486':'#47455469');
 }
 r(0,0,W,H,'#101522');
 yield;
 if(office){
  for(let j=0;j<7;j++){
   const y=j*40;
   for(let i=0;i<72;i++){pane(i*W/72,y,W/72,36,j===0&&i%12<5);if(i%12===11)yield;}
   for(let i=0;i<24;i++)r(i*W/24,y,1.35,39,'#8d8e96');
   v(0,y,W,39,'#111520bf','#100f2100','#5485af1a','#00082052');
   v(0,y+33,W,7,'#131623','#3d4759','#939ea9','#505c6d','#d5d3bc');
   for(let i=0;i<6;i++)glow((i+0.5)*W/6,y+37,55,2,'#fffaddaa');
   yield;
  }
  g.restore();return;
 }
 function reflect(x,width,y=0,b=310){
  g.save();g.beginPath();g.rect(x,y,width,b);g.clip();
  for(let i=0;i<width/13;i++){
   const a=x+rnd()*width;
   line(a,y,a-18*rnd(),y+b,rnd()>.5?'#87c6ff19':'#ffffff18',2+rnd()*10);
  }
  for(let i=0;i<width/5;i++){
   const a=x+rnd()*width,s=y+rnd()*b;
   r(a,s,1+rnd()*4,1+rnd()*2,'#fbecce27');
  }
  g.restore();
 }
 // Polished display plinths, mannequin silhouettes and backlit showcases.
 // Individual window sets are baked into the same atlas as the stonework.
 // Deep accent colours sit behind neutral downlights and reflective glazing.
 function pendant(x,y,size){
  g.save();g.translate(x,y);g.scale(size,size);
  g.beginPath();g.moveTo(0,-1);
  g.bezierCurveTo(.17,-.62,.66,-.14,.66,.32);
  g.bezierCurveTo(.66,1.23,-.66,1.23,-.66,.32);
  g.bezierCurveTo(-.66,-.14,-.17,-.62,0,-1);
  g.fillStyle=grad(-.66,.4,.66,-.2,'#0b648e','#c3fff9','#248eb6');g.fill();
  stroke('#ffe6ad',.13);g.restore()
 }
 function display(m,w,i,name){
  const [dark,light,fabric]=({
   ORILUME:['#59402b','#ed9a63','#362437'],
   VESPERI:['#431b42','#dd7495','#521539'],
   'Brume & Perle':['#102843','#5d99b8','#102436'],
   'RAIN FOLD':['#172939','#8bb0bf','#132131'],
   IVOCLAIR:['#533b34','#f6c7a1','#47302c'],
   Souna:['#2c3a46','#bcd1cd','#294555']
  })[name];
  const half=w*.5-3;
  const oval=(x,y,a,b,c)=>{
   g.beginPath();g.ellipse(x,y,a,b,0,0,2*Math.PI);g.fillStyle=c;g.fill();
  };
  u(m-half,265,half*2,36,dark,light,dark);
  v(m-half,265,half*2,36,'#100f1eb8','#ffefd61f','#21131980');
  const cx=m+(i%2?3:-3);
  oval(cx,281,half*.82,half*.82,grad(cx-9,276,cx+8,282,light,'#fff1cf',light));
  stroke('#fff5d6',.5);
  for(let k=-4;k<=4;k++)r(m+k*3.5,266,.46,32,'#fff5ea2b');
  glow(m,271,half,14,'#fff3c69f');
  oval(m,300,half,2.2,'#1a13239b');
  const stand=(x,b,w)=>{
   u(x-w/2,b,w,300-b,dark,light,'#ffe6bd',light,dark);
   r(x-w/2,b,w,.8,'#fff6cf');r(x-w/2,299,w,.6,'#fff2c1');
   oval(x,b,w*.5,.85,'#ffefcd');
  };
  if(name==='Brume & Perle'){
   stand(m,292,18);
   g.beginPath();g.moveTo(m-3,272);g.lineTo(m+3,272);
   g.bezierCurveTo(m+2,278,m+12,276,m+8,281);
   g.lineTo(m+4,292);g.lineTo(m-4,292);g.lineTo(m-8,281);
   g.bezierCurveTo(m-12,276,m-2,278,m-3,272);
   g.fillStyle=grad(m-8,278,m+8,281,'#375151',fabric,'#121825');g.fill();
   for(let k=-9;k<=9;k++){
    const d=k/9;oval(m+d*5.45,285-8*d*d,.46,.53,'#fff6cb');
   }
   pendant(m,287,2.1);
   spark(m+.8,287,.74);
  }else if(i%2||name==='IVOCLAIR'){
   for(const s of [-1,1]){
    const x=m+s*6.3,b=s<0?296:287;
    stand(x,b,12);
    g.beginPath();g.arc(x,b-6,2.8,Math.PI,2*Math.PI);stroke(fabric,.9);
    u(x-5,b-6,10,6,fabric,s===1?dark:'#a95c33',fabric);
    line(x-5,b-6,x,b-3,'#d7a675');line(x,b-3,x+5,b-6,'#d7a675');
    r(x-.8,b-4,1.6,1.2,'#ffde92');
    spark(x-1,b-4,.58);
   }
  }else{
   stand(m,296,19);
   const t=i?1:-1;
   for(const s of [-1,1]){
    line(m+s,286,m+s*2,295,'#a78269',1.18);
    line(m+s*2,295,m+s*2+1.3*t,295.4,fabric,1);
    line(m+s*3,276,m+s*4.6,285,'#c49e85',1.05);
   }
   oval(m,271.5,1.86,2.43,grad(m-2,271,m+2,271,'#90664f','#ffebc2','#ce9579'));
   r(m-.85,273,1.7,2.5,'#d6b591');
   oval(m-.55*t,270.25,2.28,1.42,fabric);
   if(i===0)oval(m,270.8,4.2,.56,fabric);
   const flare=i===0?8:4.5;
   g.beginPath();g.moveTo(m,275.2);
   g.lineTo(m+3.8,275);g.lineTo(m+2.5,280.2);
   g.quadraticCurveTo(m+2.9,285,m+flare,291);
   g.quadraticCurveTo(m,293,m-flare,290);
   g.lineTo(m-2.5,280);g.lineTo(m-3.65,275);g.closePath();
   g.fillStyle=grad(m-flare,278,m+flare,282,fabric,dark,fabric,dark,fabric);g.fill();
   line(m-2.8,280,m+2.8,280.3,'#fbd190',.68);
   for(let q=-2;q<=2;q++)line(m+q,281,m+q*flare*.38,290,'#fff1c329',.52);
  }
  r(m-half,301,half*2,.82,'#ffe0a5');
  v(m-half,302,half*2,2,dark,'#fff4c1');
 }
 function* showcase(x,a,n,name,f='Arial',tone='#d7af80',bold=600){
  const size=a/n;
  for(let i=0;i<n;i++){
   const m=x+size*(i+.5),door=i===Math.floor(n/2),p=m-size*.5;
   r(p,257,size,53,'#10151c');
   // Back wall, illuminated reveal and deep shadow behind each display.
   u(p+1,260,size-2,49,'#201925',tone,'#ffedc2',tone,'#302327');
   v(p+1,260,size-2,49,'#ffcf854a','#ffe7b144','#ab512024','#48203051');
   for(const side of [-1,1]){
    const edge=m+side*(size*.5-2.3);
    r(edge-.66,261,1.32,43,'#402e3399');gold(edge,264,38,.55);
    line(edge,264,m+side*size*.28,269,'#fff1ceaa',.7);
    line(edge,302,m+side*size*.28,296,'#fff1ceaa',.65);
   }
   glow(m,265,size*.47,28,'#ffffdba6');
   v(p+1,260,size-2,49,'#050a1877','#ffedc819','#ffd79e66','#121421');
   for(let m=1;m<4;m++){
    r(p+m*size/4-1,261,2,.85,'#fffde0');glow(p+m*size/4,263,3,5,'#fff1b9b3')
   }
   r(p+2,303,size-4,1.3,'#fffbd6');
   r(p+2,305,size-4,1,'#231622');
   yield;
   if(door){
    r(p+2,263,size-4,44,'#261b214d');
    for(let j=1;j<=4;j++)r(p+j*size/5,263,.72,32,'#d4ac83');
    for(let j=0;j<2;j++){
     r(p+1,272+j*9,size-2,.57,'#fff6c6');
     for(let k=0;k<6;k++)r(p+size*(.15+.12*k),269+j*9,1+rnd(),3,'#381c12a0');
    }
    r(p+2,262,size-4,47,'#24345245');r(m-.45,261,.9,48,'#10131a');
    for(const s of [-1,1])r(m+s*1.1,284,.45,11,'#ffe8b0');
   }else{
    display(m,size,i,name);
   }
   r(p,258,.5,50,'#e8f0ff65');reflect(p,size,262,48);
   yield;
  }
  v(x,248,a,12,'#1c1b21','#11131a','#070c11');r(x,259.4,a,.4,'#cbba9380');
  glow(x+a*.5,254,a*.43,7,'#ffdd9359');
  letters(name,x+a*.5,254,Math.min(name.length*5.9,a*.75),7.6,f,'#fff8e3',bold,.08);
 }
 function* segment(x,a,fn){
  g.save();g.translate(x,0);g.beginPath();g.rect(0,0,a,H);g.clip();
  yield* fn(a);
  yield;
  reflect(0,a,0,254);
  u(0,0,3.4,H,'#01050c','#666575','#1c2133');
  u(a-3.4,0,3.4,H,'#756f70','#232c3c','#04050a');g.restore();
  yield;
 }
 // Galleria north corner: six-tier, softly lit Roman arches.
 yield* segment(0,216,function*(a){
  v(0,0,a,250,'#b5b5b9','#f4f0db','#aea79d','#eee4cd');
  yield;
  for(let j=0;j<6;j++)for(let k=0;k<8;k++){
   const x=15.25+k*26.5,y=6+j*39,b=19;
   g.beginPath();g.moveTo(x-b*.5,y+33);g.lineTo(x-b*.5,y+b*.5);g.arc(x,y+b*.5,b*.5,Math.PI,2*Math.PI);g.lineTo(x+b*.5,y+33);g.closePath();
   g.fillStyle=grad(x-9,y,x+7,y+29,'#3b3e47','#6a6c73','#8e887c',rnd()>.6?'#fff0ac':'#aaa492');g.fill();
   stroke('#fffcea',1.6);r(x-.28,y+1,.5,31,'#fff7df91');
   if(k===7)yield;
  }
  for(let j=0;j<9;j++)r(2+j*26.5,2,.6,248,'#fffef5');
  for(let k=0;k<8;k++){
   let x=15.25+k*26.5;
   for(let j=0;j<6;j++){
    glow(x,35+j*39,14,20,'#ffa92aa1');spark(x,37+j*39,.9)
    yield;
   }
  }
  r(2,241,a-4,1,'#fffae8');
  letters('ORILUME',a/2,228,79,14,'Georgia,serif','#301c34',600,.12);
  yield;
  yield* showcase(0,a,5,'ORILUME');
 });
 // Blackened mesh screening warmer gallery lighting.
 yield* segment(216,191,function*(a){
  v(0,0,a,250,'#262530','#80786a','#242129','#716558');
  yield;
  for(let j=0;j<4;j++){for(let k=0;k<6;k++)pane(2+31*k,12+j*60,31,50,j===3);yield;}
  for(let k=0;k<a;k+=1.6)r(k,2,.75,246,'#aaa9a599');
  yield;
  for(let j=0;j<247;j+=3)r(0,j,a,.48,'#15171799');
  for(let k=0;k<a;k+=16)r(k,0,.75,248,'#2e2e2d');
  yield;
  for(let k=0;k<6;k++){
   const x=17.5+31*k;
   for(let j=0;j<4;j++){
    glow(x,23+60*j,16,29,'#fc7745ad');
    for(let i=-1;i<2;i++)spark(x+i*6,15+60*j,1.08);
   }
   gold(x-15,0,247,.72);
   yield;
  }
  u(0,201,a,37,'#250a1933','#3b0b21cb','#300a1733');
  letters('VESPERI',a*.5,218,98,14,'Arial','#ffe6d9',500,.19);
  yield;
  yield* showcase(0,a,5,'VESPERI','Georgia,serif','#ee946f',400);
 });
 // Main atrium, two open-height portals and luminous wordmark on dark glass.
 yield* segment(407,184,function*(a){
  for(let k=0;k<10;k++){for(let j=0;j<6;j++)pane(k*a/10,j*32,a/10,31,false);yield;}
  v(0,0,a,206,'#081225d9','#213043ce','#151a24f0');
  yield;
  for(let k=0;k<11;k++)r(k*a/10,0,.87,207,'#697d9369');
  for(let j=0;j<6;j++)r(0,j*32,a,.85,'#0a0d18');
  // The hanging installation traces a pair of gold waves above the sign.
  // Short glass pendants sit behind the mullions, at varied heights.
  glow(a*.5,73,120,100,'#23619979');
  yield;
  for(let i=0;i<39;i++){
   const x=7+i*4.48,y=61+29*Math.sin(i*.16)+17*Math.cos(i*.29);
   line(x,0,x,y,'#edc48984',.38);
   gold(x,y-22,22,.78);
   spark(x,y,1.9);
   for(let j=0;j<6;j++)spark(x,3+rnd()*(y-5),.5+rnd()*.7);
   const y2=82+32*Math.cos(i*.135+.3);
   spark(x,y2,1.3);spark(x,y2-6,.78);
   if(i%2===1)yield;
  }
  v(0,114,a,92,'#132a4300','#081934e6','#0a1023ae');
  glow(a*.5,152,86,43,'#ffd8974a');
  yield;
  g.save();g.shadowColor='#fff5bc';g.shadowBlur=10;
  // Falling lights leave ripples on the glass above the doors.
  for(let i=-1;i<=1;i++){
   g.beginPath();g.ellipse(a*.5,155+i*5,50-12*i*i,6,0,0,Math.PI*2);
   stroke('#ffe2ac',1.2);
  }
  yield;
  for(const [x,y,s] of [[-20,137,3.5],[0,126,5],[22,144,3]])spark(a*.5+x,y,s);
  g.restore();
  yield;
  letters('GINZA 0',a*.5,189,101,15.5,'Arial','#fff2c0',600,.25);
  r(4,203,a-8,1.3,'#fff5c0');
  for(let j=0;j<2;j++){
   const x=4+j*89;
   v(x,206,86,103,'#5d3520','#df9856','#fff0b9','#cd853c','#472323');
   for(let i=0;i<9;i++){
    const k=x+3+i*9.7;
    r(k,208,1,98,'#2a211e');r(k+1,208,.4,98,'#ffe2a09c');
    for(let n=0;n<4;n++)spark(k+3,209+n*4.7,n?1:1.4);
    yield;
   }
   // Glazed upper landing and twin escalators, with stepped treads,
   // bronze soffits and a continuous backlit handrail.
   v(x,213,86,10,'#48352b55','#3336449c');
   r(x,213,86,.7,'#fff4c2');
   for(let k=0;k<7;k++)r(x+k*14,213,.67,10,'#dabc92');
   v(x,222,86,5,'#ffedb9','#92643f','#563827');
   for(let k=0;k<6;k++)spark(x+5+14*k,227,.72);
   yield;
   for(let n=0;n<2;n++){
    const y=248+n*6;
    line(x+7,y,x+73,y-26,'#312931',4);
    for(let k=0;k<26;k++)r(x+7+k*66/26,y-k-2,2.6,1.35,'#d0a272');
    line(x+7,y-5,x+73,y-31,'#412f27',1.55);
    line(x+7,y-5.5,x+73,y-31.5,'#fff5ca',.65);
    line(x+7,y+1.5,x+73,y-24.5,'#ffeeae',.8);
    r(x+72,y-27.8,13,3.5,'#433633');
    r(x+72,y-28.7,13,.9,'#fff5bc');
    r(x+72,y-32,13,.92,'#45332d');
    yield;
   }
   // Brass-framed portals, columns set behind the glazing, display cases
   // on the far walls, and the polished floor visible between them.
   v(x,263,86,46,'#ffdf8e','#f9bc66','#824a31','#ffdf95','#482331');
   for(let k=0;k<2;k++){
    yield;
    const m=x+21.5+43*k;
    if(j!==k){
     // The centre pair opens onto the lit passage rather than a display case.
     u(m-19,267,38,31,'#703a21','#ffcf83','#ffedb1','#703a21');
     v(m-17,267,34,39,'#41233392','#fdcf7e40','#793514d4','#ffc47164');
     const at=(side,d)=>m+side*(18-11*d);
     for(const side of [-1,1]){
      line(at(side,0),266,at(side,1),276,'#fffbcc',.9);
      line(at(side,0),306,at(side,1),289,'#fffbcc',.9);
      for(let i=0;i<5;i++){
       const t=i/5;
       gold(at(side,t),267+9*t,29-16*t,.97-.54*t);
       spark(at(side,t)-side*2.5,268+9*t,.85);
      }
     }
     u(m-7,277,14,13,'#472a25','#d17636','#372328');
     r(m-6,277,12,.85,'#fff6c4');
     r(m-.6,278,.8,12,'#c6925a');
     continue;
    }
    u(m-19,267,38,31,'#351f22','#d79152','#553021');
    for(let n=0;n<4;n++){
     r(m-17,271+6*n,34,1.5,'#ffefa4');
     for(let q=0;q<6;q++)r(m-16+q*5,268+6*n,1+rnd()*3,3,'#281923bd');
    }
    for(let side of [-1,1])gold(m+side*18,267,33,1.5);
    line(m,295,m-16,307,'#fff1aca1',1.1);line(m,295,m+16,307,'#fff1acaa',1.1);
   }
   for(let k=0;k<8;k++){
    const t=x+k*10.75;
    r(t,265,10.75,43,k%4===0?'#24518a58':'#734a2a29');
    r(t,265,1,43,'#171521');r(t+1,265,.48,43,'#fff4bf');
    if(k%2===0)r(t+1,285,19,.68,'#fff7da');
    for(const s of [-1,1])if(k%2)r(t+s*1.3,287,.56,8,'#fbd28d');
   }
   r(x,306,86,1,'#ffe8bf');
   yield;
  }
  r(0,251,a,12.5,'#111021');r(0,264,a,1.45,'#fff6c7');
  letters('GINZA 0',a/2,257,76,11,'Arial','#fffff6',600,.21);
  glow(a/2,266,100,12,'#ffd78e8d');
  for(const x of [4,a-4])gold(x,205,104,1.36);
  gold(92,205,45,1.36);gold(92,265,44,1.36);
  yield;
 });
 // Bronze-finish pleated glass facade.
 yield* segment(591,123,function*(a){
  v(0,0,a,248,'#322b2b','#1e2331','#8a765e');
  yield;
  for(let j=0;j<8;j++){
   const x=3+j*14.7;u(x,0,14,248,'#0d1116','#424348','#615d51','#29292c','#171820');
   gold(x,0,248,1.32);r(x+12,0,.57,248,'#e5c291');
   for(let k=0;k<18;k++)spark(x+2+rnd()*8,rnd()*244, .55+rnd());
   yield;
  }
  glow(a/2,215,85,110,'#e8b57850');
  pendant(61,217,9);
  spark(65,216,2.2);
  yield;
  yield* showcase(0,a,3,'Brume & Perle','Georgia,serif','#b2985e',500);
 });
 yield* segment(714,121,function*(a){
  v(0,0,a,248,'#0b0c12','#363740','#131621');
  yield;
  for(let i=0;i<19;i++)r(4+i*6,12,.45,234,'#e6ebf957');
  for(let j=0;j<20;j++)line(6,121+6*j,a-6,81+6*j,'#a7a7b13d',1);
  yield;
  for(let i=0;i<190;i++){spark(5+rnd()*(a-10),14+rnd()*196,.72+rnd()*.44);if(i%12===11)yield;}
  letters('RAIN FOLD',a*.5,226,86,8,'Arial','#ffffff',700,.04);
  yield;
  yield* showcase(0,a,3,'RAIN FOLD','Arial','#918976',600);
 });
 yield* segment(835,113,function*(a){
  v(0,0,a,250,'#382e27','#dcb589','#6a533f');
  yield;
  for(let j=0;j<45;j++)for(let k=0;k<12;k++){
   const x=4+k*8.8,y=3+j*5.4;
   r(x,y,7.7,4.5,rnd()>.47?'#d4b491':'#cba583');
   line(x,y,x+7.7,y,'#f8d5ab',.5);
   r(x,y+4,7.7,.7,'#42332f');
   if(k===11&&j%3===2)yield;
  }
  yield* showcase(0,a,3,'IVOCLAIR','Arial','#d6bd9a');
 });
 yield* segment(948,202,function*(a){
  u(0,0,a,250,'#9ba2b5','#ecf0ef','#9cabb4','#f5ede5','#adbdc6');
  yield;
  for(let x=3;x<a;x+=1.5){r(x,0,.52,250,'#414c6242');if(x%24===1.5)yield;}
  for(let j=-240;j<a;j+=6){line(j,246,j+206,0,'#ffffed49',.7);if(j%48===0)yield;}
  glow(a*.5,105,101,78,'#fffde364');
  yield;
  letters('Souna',a*.5,126,105,34,'Georgia,serif','#183442',400,.08);
  yield;
  yield* showcase(0,a,5,'Souna','Georgia,serif','#b8aebc',400);
 });
 for(const x of [4,216,407,591,714,835,948,W-4]){
  gold(x,0,246,1.6);
  glow(x,238,15,89,'#ffac3575');glow(x,18,22,74,'#fff3976d');
  yield;
 }
 v(0,0,W,15,'#020619ba','#09162a00');
 r(0,0,W,1,'#acb5c2');r(0,309,W,1,'#67656b');
 g.restore();
});

// Match the surveyed front edge used by ginza.js. Keep the display glass
// behind projecting bronze returns, so the shopfront has parallax in the taxi.
export function sixDepth({quad,glow}){
 const at=(u,h,d)=>[5939.1-75.4*u/1150-.76*d,h,-1173.9+88.3*u/1150-.65*d];
 const wall=(a,b,l,h,d,e,c)=>quad(at(a,l,d),at(b,l,e),at(b,h,e),at(a,h,d),c);
 const ledge=(a,b,y,d,e,c)=>quad(at(a,y,d),at(b,y,d),at(b,y,e),at(a,y,e),c);
 function pier(x,w,l,h,d,edge,face,base=0){
  const a=x-w*.5,b=x+w*.5;
  wall(a,a,l,h,base,d,edge);
  wall(a,b,l,h,d,d,face);
  wall(b,b,l,h,d,base,edge);
 }
 // The north return lies behind the original side wall. Wrap the arcade
 // around the corner so the illuminated arches are visible on approach.
 quad(at(-1.3,2.98,-21),at(-1.3,2.98,0),at(-1.3,34.3,0),at(-1.3,34.3,-21),
   0xedeae6,'six',[[.0002,.9998],[.1878,.9998],[.1878,.0002],[.0002,.0002]]);
 wall(-1.3,0,2.98,34.3,0,0,0x9e8566);
 wall(-1.3,.24,2.98,34.3,-21,-21,0x584335);
 wall(-1.54,-1.54,8.03,8.16,-21,0,0xffe0a7);
 for(let k=1;k<5;k++)wall(-1.3,-2.2,2.98,8.03,-4.2*k,-4.2*k,0x69513e);
 const bays=[[0,216,5],[216,407,5],[591,714,3],[714,835,3],[835,948,3],[948,1150,5]];
 for(const [a,b,n] of bays){
  const w=(b-a)/n,black=a===714||a===948;
  for(let i=0;i<n;i++){
   const x=a+i*w,m=x+w/2,door=i===(n-1)/2;
   if(i){
    pier(x,1.25,2.94,8.025,.24,0x231c22,black?0x697580:0xb39571);
    wall(x-.53,x-.29,3.34,7.93,.275,.275,0xffe5ba);
   }
   if(!door){
    // Carved stone kickplate, polished cap, and a setback line of light.
    wall(x+.76,x+w-.76,2.93,3.45,.19,.19,black?0x34353c:0x655750);
    ledge(x+.76,x+w-.76,3.45,.02,.19,0xd1b896);
    wall(x+1.1,x+w-1.1,3.46,3.51,.12,.12,0xffebbc);
   }else{
    for(const s of [-1,1])pier(m+s*w*.31,1.05,2.94,7.98,.34,0x3c342c,0xcca678);
    glow(...at(m,7.7,.48),black?0xffedd1:0xffc67d,1.65);
   }
  }
  // Thin parallel glazing bars in the lit transom.
  wall(a+1.3,b-1.3,7.71,7.82,.28,.28,0x574436);
  wall(a+1.3,b-1.3,7.69,7.73,.32,.32,0xffeac2);
 }
 for(const u of [1.4,216,407,591,714,835,948,1148.6]){
  pier(u,2.65,2.94,7.5,.48,0x46332d,0x928067);
  pier(u,.93,3.4,7.5,.56,0xc49b64,0xffe9b8,.48);
 }
 // Recessed lobby and double row of polished brass entry frames.
 for(const x of [411,454,499,543,586]){
  pier(x,1.7,2.94,7.49,.7,0x4c2e22,0xd6a457);
  pier(x,.68,3.24,7.49,.81,0x9d723f,0xffefb3,.7);
  pier(x,1.1,8.91,13.59,.23,0x73452f,0xf1c582);
 }
 ledge(409,589,13.59,0,.42,0x77502f);
 wall(409,589,13.59,13.72,.42,.42,0xffe6a5);
 // Floating display case around the wordmark. Reuse the central glass
 // area of the large atlas so all lettering and reflections stay aligned.
 const l=13.77,h=22.84;
 quad(at(412,l,.35),at(586,l,.35),at(586,h,.35),at(412,h,.35),0xffffff,'six',
  [[412/1150,(34.3-l)/31.32],[586/1150,(34.3-l)/31.32],[586/1150,(34.3-h)/31.32],[412/1150,(34.3-h)/31.32]]);
 for(const x of [412,586])wall(x,x,l,h,0,.35,0x967548);
 for(const y of [l,h])ledge(412,586,y,0,.35,0x5d4934);
 for(let i=1;i<10;i++)pier(407+i*18.4,.62,h,34.17,.165,0x1c2330,0x738397);
 // The projecting fins stop clear of each house's lettering.
 for(let j=0;j<9;j++)pier(2.1+j*26.5,.89,12.34,34.16,.16,0xa29a8c,0xfff5d7);
 for(let j=0;j<6;j++)pier(218.5+j*31,.86,14.14,34.15,.22,0x4b3a35,0xbd9668);
 for(let j=0;j<8;j++){
  const t=594+j*14.7;
  for(const [l,h] of [[9.27,11.4],[13.4,34.16]]){
   wall(t,t+1.45,l,h,.01,.33,0x856043);
   wall(t+1.45,t+1.98,l,h,.33,.33,0xffe4a8);
   wall(t+1.98,t+3.1,l,h,.33,.01,0x604631);
  }
 }
 for(let j=1;j<7;j++)pier(835+j*15.1,.55,9.34,34.12,.14,0x6d5a47,0xe1c39c);
 for(let j=1;j<10;j++){
  const x=948+j*20.2;
  if(j===1||j===2||j===8||j===9)  pier(x,.64,9.34,34.12,.12,0x788896,0xe3e6e3);
  else for(const [l,h] of [[9.34,18.8],[24.7,34.12]])wall(x-.3,x+.3,l,h,.01,.11,0xfdfef3);
 }
}
// Recesses cut into the Chuo-dori elevation. Each display is a separate
// box with its own rear wall, projecting top edge and glazing plane.
export function sixArcade({quad,texture,glow}){
 const p=(u,y,d)=>[5939.1-75.4*u/1150-.76*d,y,-1173.9+88.3*u/1150-.65*d]
 const face=(a,b,l,h,d,e,c)=>quad(p(a,l,d),p(b,l,e),p(b,h,e),p(a,h,d),c)
 const shelf=(a,b,y,d,e,c)=>quad(p(a,y,d),p(b,y,d),p(b,y,e),p(a,y,e),c)
 function panel(a,b,l,h,d){
  const u=a/1150,v=b/1150,t=(34.3-l)/31.32,r=(34.3-h)/31.32
  quad(p(a,l,d),p(b,l,d),p(b,h,d),p(a,h,d),0xffffff,'six',[[u,t],[v,t],[v,r],[u,r]])
 }
 texture('sixPane',256,256,(g,w,h)=>{
  const bg=g.createLinearGradient(0,0,w,h)
  for(const [t,c] of [[0,'#6999b847'],[.36,'#d1f6ff12'],[.43,'#b5e8ff38'],[.46,'#abc4d319'],[.83,'#1330481f'],[1,'#ffc78238']])bg.addColorStop(t,c)
  g.fillStyle=bg;g.fillRect(0,0,w,h)
  g.fillStyle='#fbf5db88';g.fillRect(1,0,1,h);g.fillRect(0,4,w,1)
 })
 const pane=(a,b,l,h,d)=>quad(p(a,l,d),p(b,l,d),p(b,h,d),p(a,h,d),0xffffff,'sixPane')
 for(const [a,b,n,depth] of [[0,216,5,.34],[216,407,5,.68],[407,591,4,4.8],[591,714,3,.48],[714,835,3,.74],[835,948,3,.34],[948,1150,5,.26]]){
  const lobby=a===407,top=lobby?13.78:8.05
  const back=lobby?-53:-8.2
  if(!lobby)panel(a,b,2.98,top,back)
  if(lobby)panel(a,b,22.84,34.3,-depth);else panel(a,b,top,34.3,-depth)
  for(const x of [a,b]){
   face(x,x,2.98,top,lobby?-53:back,.02,lobby?0x8c8276:0x72523f)
   face(x,x,top,34.3,-depth,.04,0x463c38)
  }
  if(!lobby){shelf(a,b,3.08,back,.2,0xaf9a85);shelf(a,b,top,back,.17,0x75665a)}
  // Each house hangs at a different depth below the continuous eave.
  const lip=lobby?1.28:.73
  shelf(a,b,34.12,-depth,lip,0x403631)
  face(a,b,34.12,34.55,lip,lip,0xa8aab0)
  face(a,b,34.08,34.15,lip,lip,0xe9e0d3)
  shelf(a,b,34.55,-.4,lip,0x59453b)
  for(let i=0;i<n;i++){
   const x=a+(b-a)*i/n,X=a+(b-a)*(i+1)/n,m=(x+X)/2
   pane(x,X,3.14,top,.035)
   if(i)face(x,x,3,top,lobby?-.15:back*.5,0,lobby?0x73716e:0x825634)
   if(!lobby)shelf(x+3,X-3,top-.09,back*.65,back*.65+.16,0xffe5ae)
   if(!lobby&&i!==(n-1)/2){
    face(m-6,m+6,3.1,3.9,-.67,-.67,0x826958)
    face(m-6,m-6,3.1,3.9,-1.48,-.67,0x493531)
    face(m+6,m+6,3.1,3.9,-1.48,-.67,0x493531)
    shelf(m-6,m+6,3.9,-1.48,-.67,0xffedd1)
    face(m-6,m+6,3.84,3.91,-.65,-.65,0xffdf9c)
    for(const d of [-3.4,-6.1]){
     const w=Math.min(9,(X-x)*.26);
     face(m-w,m+w,3.11,3.86,d,d,0x9a8b7c);
     face(m-w,m-w,3.11,3.86,d-.86,d,0x5f554e);
     face(m+w,m+w,3.11,3.86,d-.86,d,0x5f554e);
     shelf(m-w,m+w,3.86,d-.86,d,0xddd0be);
     face(m-w*.42,m+w*.42,3.86,4.25,d-.22,d-.22,0xb4a799);
     shelf(m-w,m+w,7.92,d-.6,d-.48,0xffeed2);
    }
   }
  }
  if(lobby){
   sixInterior({quad,glow,texture,p});
   pane(a,b,22.86,34.05,.025)
   for(let i=0;i<27;i++){
    const x=415+i*6.42,d=-.8-(i%3)*.97,y=28.2+2.6*Math.sin(i*.28)
    face(x,x+.24,y,34,d,d,0x997854)
    face(x-.47,x+.78,y,y+1.52,d,d,0xffce75)
    face(x-.55,x+.86,y,y+.27,d+.02,d+.02,0xfff9d3)
    if(i%4===0)glow(...p(x,y,d),0xffcd86,1.35)
   }
  }
 }
}
