import {slicedPaint} from './facade-jobs.js';
import {nightArt,nightFront} from './ginza-night.js';
// Five and six chome. Edge indices refer to Chuo-dori on each surveyed
// footprint. Smaller tenant displays are illustrative evening vignettes.
import {districts} from './district-data.js';
// Follow the same footprint and roof height as the former generic shell.
// Front indices are on the road side, never across a side street.
const arcades=[
 [159801693,1,10],[159801777,2,9],[159801782,2,4],[159801824,2,12],[159801848,2,14],
 // Seven and the approach from eight
 [159801731,1,9],[159801769,2,8],[159801864,1,2],[159801691,1,13],
 [159801817,2,5],[159801868,4,3],[160074493,3,12],[160074412,3,4],
 [160074432,0,11],[762205772,0,14],[103509464,5,1],[160074444,0,6],
 [159801808,2,15],[159801774,1,13,2],[159801838,0,9,4],[159801729,0,11],
 [159801757,2,1],[159801754,0,8],[159801877,1,14],[159801862,5,5],
 [159801842,1,6],[159801803,3,12],[159801873,0,3],
 // Harumi-dori, both sides of the Sukiyabashi approach
 [149314587,1,13],[149314661,2,9],[149314622,1,14],[149314574,1,8],
 [1177254414,1,5],[149314614,0,3],[149314568,3,6],[39520708,1,15],
 [149161209,3,12],[149161198,3,2],[795471755,3,4],[795471756,2,9],
 [795471757,2,13],[149161197,2,11,1],[149161224,2,14],[149167543,1,4,8],
 [669790923,8,15]
];
const frontage=[
 ...arcades.map(([id,edge,...shops])=>[id,edge,0,...shops]),
 [522041514,1,4,0],[522041515,0,7,6],[149314650,1,6,2],[149314597,2,8,3],
 [149314665,5,6,4],[149314639,2,7,5,8,11],[195551646,2,9,9,1],
 [1382999356,1,7,10],[195551649,1,12,7],[195551668,3,8,8],[195551671,0,6,12],
 [195551662,3,7,13],[195551664,3,6,14],[195551677,5,11,15],[159801764,2,8,1,5],
 [195551680,4,10,11,12],[234946727,3,7,14],[195551648,5,6,9],
 [195551670,0,8,13],[195551656,1,7,15],[160074497,3,6,3]
];
export const avenueSkip=frontage.map(r=>r[0]);
const stories=[
// Fascia, perpendicular sign, frames, lining, light, window type
 ['文 霞 堂','文霞堂','#4e3440','#453145','#ffdb99',0],
 ['L U N E   D ’ O R','月乃舎','#302937','#774039','#ffd8b0',1],
 ['茶 寮　花 し ず く','花しずく','#283438','#21473b','#fcdd99',2],
 ['A U R É L I E','AURÉLIE','#363438','#514a66','#fbe2b3',3],
 ['S O I E   ･   G I N Z A','SOIE','#414655','#273854','#bbe3ff',1],
 ['きもの　彩 月','彩月','#543234','#9e3835','#ffc78c',0],
 ['香 房　白 檀','白檀','#462a24','#6d4729','#ffdda2',2],
 ['NUIRO','NUIRO','#96c1c3','#748d94','#effbfe',1],
 ['銀座  星環堂','星環堂','#1e2b36','#223446','#ffe6b2',3],
 ['珈 琲　宵 待','宵待珈琲','#43251d','#6f3425','#ffb772',2],
 ['銀 座　花 衣','花衣','#293834','#2c544c','#f1d7ad',0],
 ['画 廊　銀 白','銀白画廊','#43485b','#466782','#d9edff',3],
 ['菓 匠　露 月','露月','#33201d','#60392a','#ffcf79',0],
 ['M I R E I   C O U T U R E','美玲','#452331','#693549','#ffd8c3',1],
 ['洋 食　銀 燈 亭','銀燈亭','#2a3743','#3e453f','#ffca85',2],
 ['N U I T   B L E U E','NUIT','#3a3844','#3a4d58','#e5eefb',1]
];
function art(g){
 const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
 const grad=(x,y,r,t,...colors)=>{const f=g.createLinearGradient(x,y,r,t);colors.forEach((c,i)=>f.addColorStop(i/(colors.length-1),c));return f};
 const poly=(color,...a)=>{g.beginPath();g.moveTo(a[0],a[1]);for(let i=2;i<a.length;i+=2)g.lineTo(a[i],a[i+1]);g.closePath();g.fillStyle=color;g.fill()};
 const disc=(x,y,r,c)=>{g.beginPath();g.arc(x,y,r,0,2*Math.PI);g.fillStyle=c;g.fill()};
 const type=(str,x,y,px,c,limit=450,face='"Hiragino Mincho ProN","Noto Serif CJK JP",serif')=>{g.font='600 '+px+'px '+face;g.textAlign='center';g.fillStyle=c;g.fillText(str,x,y,limit)};
 const doll=(x,y,s,c)=>{
   g.save();g.translate(x,y);g.scale(s,s);
   disc(0,-84,5.7,'#fff3da');rect(-3,-82,6,9,'#ffe8c7');
   poly('#ece0cc',-10,-42,9,-42,10,-2,6,0,0,-34,-6,0,-9,-1);
   poly(c,-14,-71,-4,-76,4,-76,14,-71,19,-39,15,-38,10,-59,8,-49,15,-26,-15,-26,-8,-49,-10,-59,-15,-38,-19,-39);
   poly('#ffffff72',-5,-75,0,-72,5,-75,0,-58);poly('#17152770',-1,-54,9,-70,8,-48,15,-26,0,-26);
   rect(-9,-50,18,1.8,'#efca80');g.restore()
 };
 return {rect,grad,poly,disc,type,doll}
}
function square(g,x,y,s){
 const {rect,poly,type}=art(g);
 g.save();g.translate(x,y);g.scale(s/100,s/100);
 rect(0,0,100,100,'#143e53');
 // A folded ribbon above the type.
 poly('#9fead7',12,50,31,12,47,12,28,50);
 poly('#54a6ab',31,12,47,12,69,50,53,50);
 poly('#ffe4aa',53,50,72,12,88,12,69,50);
 type('NUIRO',50,84,25,'#fff',86,'sans-serif');
 g.restore()
}
function* display(g,n){
 const {rect,grad,poly,disc,type,doll}=art(g);
 const [name,sign,base,wall,light,kind]=stories[n];
 rect(0,0,512,256,grad(0,0,0,256,base,'#171726',base,'#0c0f1b'));
 yield;
 for(let i=0;i<5;i++){
  const x=12+i*98;
  g.save();g.translate(x,57);g.beginPath();g.rect(0,0,94,190);g.clip();
  rect(0,0,94,190,grad(0,0,0,190,'#132032',wall,light,wall,'#292232'));
  rect(0,0,94,24,grad(0,0,0,24,wall,light));
  poly('#00000055',0,0,18,23,18,144,0,184);
  poly('#00000088',94,0,78,23,78,144,94,184);
  for(let a=0;a<5;a++)rect(17+15*a,23,1,120,'#3b2c324d');
  for(let a=0;a<3;a++){
   disc(14+a*33,10,3,'#fffde9');
   poly('#fffbd729',14+a*33,10,48+a*33,140,-16+a*33,140)
  }
  if(i===2){
   rect(1,21,94,160,'#14243782');
   for(let k=0;k<6;k++){rect(10,30+k*17,70,12,wall);rect(10,40+k*17,70,2,light)}
   poly('#cfc19f',12,131,82,131,102,190,-10,190);
   for(let a of [6,44,49,87])rect(a,0,2,184,'#2d2730');
   for(let a of [39,53])rect(a,83,2,32,'#ffde99');
   rect(0,0,94,14,base);rect(0,174,94,5,base);
  }else{
   rect(2,135,90,38,grad(2,135,2,173,light,base,'#110e1b'));
   rect(2,138,90,2,'#fff7da');rect(8,169,78,2,light);
   if(n===10){
    // A lit spray of cut flowers with leaves behind the stems.
    for(let j=0;j<27;j++){
     const a=2.4*j,r=Math.sqrt(j)*6.4,x=47+r*Math.cos(a),y=67+r*Math.sin(a);
     poly(j%2?'#37593a':'#193c35',44,117,x-7,y-6,x+7,y+5,50,117)
    }
    for(let j=0;j<19;j++){
     const a=j*2.4,r=Math.sqrt(j)*6.7,x=47+r*Math.cos(a),y=67+r*Math.sin(a);
     const col=['#fbcbc8','#fff1c4','#bd3352','#e48250'][(i+j*j+j)%4];
     for(let k=0;k<6;k++)disc(x+Math.sin(k*1.047)*4,y+Math.cos(k*1.047)*4,3.4,col);
     disc(x,y,2.8,'#fac561')
     if(j%7===6)yield;
    }
    poly('#eee9d4',31,99,63,99,56,134,38,134);rect(33,103,28,2,'#b28755')
   }else if(n===11){
    // Framed ink landscapes in the gallery windows.
    rect(12,25,70,89,'#392937');rect(14,27,66,85,'#c19863');rect(16,29,62,81,'#ffebcb');
    rect(22,36,50,65,grad(0,36,0,101,'#748597','#f0cf93','#c7b8a5'));
    disc(31+7*i,54,8,'#e67f53');
    for(let k=0;k<3;k++){
     const y=76+8*k;
     poly(['#92867f','#4d5b67','#253544'][k],22,y,35+i*3,y-10-k*3,54,y-4,72,y-12+i,72,101,22,101)
    }
    rect(39,121,16,5,'#fff3d7')
   }else if(n===3){
    // Pearl strand and pendant on a velvet bust.
    rect(14,125,66,10,'#281e26');rect(15,126,64,1,light);
    poly('#21202b',22,61,38,54,40,42,54,42,56,54,72,61,61,125,33,125);
    for(let k=0;k<=22;k++){
     const t=k/22;
     disc(28+38*t,61+31*Math.sin(Math.PI*t),1.6,'#fff9e4')
    }
    poly('#ffdb87',47,91,52,98,47,105,42,98);disc(47,97,2,'#ffffff')
   }else if(kind===1){
    doll(32,132,1.11,['#c12532','#283455','#dda76d','#354647','#16323d'][i]);
    doll(64,134,1,['#fff9ea','#b72b41','#3a393d','#f3c673','#efbea1'][i])
   }else if(n===12){
    for(let j=0;j<3;j++){
     const y=135-j*31;
     rect(10,y,74,4,base);rect(10,y+4,74,2,light);
     for(let k=0;k<5;k++){
      const x=14+14*k;
      rect(x,y-8,12,8,wall);disc(x+6,y-11,5,['#ee8962','#f0c988','#a99365','#ffefda'][(k+j+i)%4])
     }
    }
    disc(47,43,16,light);disc(47,43,14,wall);type('菓',47,51,20,light)
   }else if(kind===2){
    for(let j=0;j<3;j++){
     for(let t=0;t<7;t++){
      const y=62+j*31,x=11+t*11;
      rect(x,y-14,8,14,t%2?'#502521':'#243d38');rect(x+2,y-19,4,5,base);rect(x+1,y-10,6,5,light)
     }
     rect(6,62+j*31,83,5,base);rect(6,67+j*31,83,1,light);
    }
   }else if(kind===3){
    rect(17,103,60,30,base);rect(17,102,60,2,light);
    rect(40,35,14,67,'#312639');disc(47,68,24,light);disc(47,68,21,wall);
    for(let j=0;j<12;j++)disc(47+17*Math.cos(j*.524),68+17*Math.sin(j*.524),1.1,light);
    poly('#fff7dc',32,61,47,67,60,53,48,70);
   }else{
    rect(11,93,71,41,base);
    for(let j=0;j<8;j++)rect(14,94+j*5,65,3,j%2?wall:light);
    for(let j=-6;j<6;j++){
     const p=j*.198,q=p+.2;
     poly(j%2?'#b64631':light,46,88,46+45*Math.sin(p),88-45*Math.cos(p),46+45*Math.sin(q),88-45*Math.cos(q))
    }
   }
  }
  // The moving highlight comes from the glass, not the back panel.
  rect(0,0,94,48,grad(0,0,0,48,'#070a18ad','#1b0f1600'));
  rect(0,0,94,187,grad(0,0,94,0,'#070713ac','#170c1400','#170c1400','#080b1596'));
  rect(1,4,2,181,'#fffff487');rect(90,0,4,190,'#241f2e');rect(5,7,82,2,'#fffae8');
  g.restore()
  yield;
 }
 rect(0,5,512,2,'#ffffff49');rect(0,49,512,2,light);
 if(n===7)square(g,231,1,50);else type(name,256,39,33,light);
}
function* gallery(g,n){
 const {rect,grad,poly,disc,type,doll}=art(g),[,sign,base,wall,light]=stories[n];
 rect(0,0,512,512,base);
 if(n===0){
  for(let j=0;j<64;j++){for(let i=-1;i<28;i++)rect(i*19+j%2*9.5,j*8,18,7,['#965138','#a56546','#854332'][(j*j+i*i)%3]);if(j%4===3)yield;}
  for(let i=0;i<5;i++){
   const x=63+i*96;
   for(let j=0;j<3;j++){
    const w=40-j*5,c=['#d18d65','#603224','#1f2130'][j];
    disc(x,74,w,c);rect(x-w,74,w*2,390,c)
   }
   for(let k=0;k<3;k++){
    rect(x-27,78+k*134,54,110,grad(0,78+k*134,0,188+k*134,'#ffc67b','#84473f','#372534'));
    rect(x-2,78+k*134,4,116,'#35282b');
    rect(x-27,103+k*134,54,4,'#35282b')
   }
   yield;
  }
  rect(0,447,512,65,'#492939');type('文　霞　堂',256,496,44,light);
  return
 }
 const floors=n===7?11:n===15||n===11?9:n===4?5:6,bays=n===7?5:n%3+3;
 for(let j=0;j<floors;j++){
  const h=512/floors,y=j*h;
  for(let i=0;i<bays;i++){
   const w=512/bays,x=i*w,lit=n===7||j===floors-1||((n+j*23+i*i*11)%13)<6;
   rect(x+2,y+2,w-4,h-4,grad(x,y,x+w*.1,y+h,lit?light:'#596680',lit?wall:'#17253c',lit?'#654e50':'#0d1425'));
   rect(x+5,y+4,w-10,2,lit?'#fffbee':'#637089');
   rect(x+4,y+9,w-8,1,lit?light:'#8f96a4');
   if(n===7){
    for(let k=0;k<5;k++)doll(x+12+k*19,y+h-4,.33,['#c51b2e','#1f2d45','#f0cf79','#f0f3fa','#332634'][(j+i+k)%5])
   }else{
    // Break the repeated glass grid with different blind drops, recessed
    // ceilings and furniture silhouettes behind the glazing.
    const pattern=(i*17+j*43+n*5+i*j*11)%19;
    const down=h*(.12+.63*(pattern%6)/5);
    if(pattern%4!==0){
      rect(x+5,y+9,w-10,down,lit?'#b4957550':'#3540616e');
      for(let k=0;k<down;k+=4)rect(x+5,y+9+k,w-10,1.2,'#0b122194');
      rect(x+5,y+9+down,w-10,2,'#100c17a6');
    }
    if(lit&&pattern%3!==0){
      rect(x+w*.13,y+h*.79,w*.7,h*.065,'#130f1dbf');
      for(let k=0;k<3;k++){
        const e=x+w*(.14+.23*k),t=h*(.09+.035*((pattern+k*3)%5));
        rect(e,y+h*.79-t,w*.14,t,'#1d1923b8');
        rect(e+1,y+h*.8-t,w*.12,t*.27,'#5b6f896e')
      }
    }
    rect(x+w*.5,y,3,h,'#152031')
   }
   rect(x+2,y+2,w-4,h-4,grad(x,y,x+w,y,'#060d2099','#16234000','#2d395709','#070c1c80'));
   rect(x,y,2,h,'#ffffff6f')
   if(n===7)yield;
  }
  rect(0,y+h-5,512,5,base);rect(0,y+h-5,512,1,light)
  yield;
 }
 if(n===7)square(g,190,11,132);
 // Filigree screens across selected upper floors; each catches the downlights.
 if(n===3||n===15||n===11){
  const jewelry=n===3;
  rect(0,0,512,343,jewelry?'#42342ed9':'#1f3044c7');
  yield;
  for(let i=-10;i<28;i++)for(let j=0;j<10;j++){
   const x=29*i+(j%2)*14.5,y=34*j;
   poly(jewelry?'#ffdaa49a':'#c2d8eb75',x,y,x+14,y+17,x,y+34,x-14,y+17);
   poly(jewelry?'#483730':'#29394a',x,y+3,x+10,y+17,x,y+31,x-10,y+17)
   if(j===9&&i%2===0)yield;
  }
  rect(0,281,512,60,base);type(stories[n][0],256,325,37,light,424)
 }
 if(n===6||n===12||n===2){
  for(let j=0;j<24;j++){
   const x=512*j/24;rect(x,0,10,512,'#523d32');rect(x+9,0,3,512,'#ce9c69');rect(x+12,0,4,512,'#241e22')
  }
 }
}
function* atlas(g,fn,h){
 for(let i=0;i<stories.length;i++){
  g.save();g.translate(i%4*512,(i>>2)*h);g.beginPath();g.rect(0,0,512,h);g.clip();
  yield* fn(g,i);
  g.restore();yield;
 }
}
const uv=(i,x=0,y=0,w=1,h=1)=>{
 const l=(i%4+x+.002)/4,t=((i>>2)+y+.002)/4,r=l+(w-.004)/4,b=t+(h-.004)/4;
 return [[l,b],[r,b],[r,t],[l,t]]
};
export function ginzaAvenue({quad,texture,local,ground}){
 nightArt(texture);
 texture('showcases',2048,1024,slicedPaint(function*(g){yield* atlas(g,display,256)}));
 texture('galleries',1536,1536,slicedPaint(function*(g){g.scale(.75,.75);yield* atlas(g,gallery,512)}));
 texture('blades',768,2048,slicedPaint(function*(g){
  g.scale(2,2);
  const {rect,type,grad,poly,disc}=art(g);
  for(const [i,[,s,base,wall,c]] of stories.entries()){
   g.save();g.translate(i%4*96,(i>>2)*256);
   const paper=[0,2,5,8,10,11,13,14].includes(i),ink=paper?wall:c;
   rect(0,0,96,256,base);rect(3,3,90,250,c);
   rect(5,5,86,246,paper?grad(5,0,91,0,'#dec19b','#fff9e7','#ffffff','#f5ddb5'):grad(0,0,0,256,wall,base,wall));
   rect(9,9,78,1,ink);rect(9,246,78,1,ink);
   if(i===7){square(g,0,29,96);square(g,0,131,96)}
   else{
    // Each lightbox carries a small, independently drawn maker's mark.
    g.save();g.translate(48,31);
    for(let k=0;k<6+i%4;k++){
     g.rotate(Math.PI*2/(6+i%4));
     if(i%3===0)disc(0,-10,4,ink);
     else if(i%3===1)poly(ink,-3,-9,0,-16,3,-9,0,-4);
     else rect(-1,-14,2,10,ink)
    }
    g.restore();
    if(/^[A-Z]/.test(s)){g.translate(48,144);g.rotate(Math.PI/2);type(s,0,14,40,ink,174)}
    else [...s].forEach((v,j)=>type(v,48,143+(j-(s.length-1)/2)*(s.length===4?44:53)+17,s.length===4?42:50,ink,76));
   }
   g.restore()
   yield;
  }
 }));
 const plans=new Map(frontage.map(([id,...plan])=>[id,plan]));
 for(const [id,h,levelsRecorded,p] of districts){
  const plan=plans.get(id);if(!plan)continue;
  const [front,count,...tenants]=plan,H=h||(count?count*3.66+1.12:levelsRecorded?levelsRecorded*3.56+1.55:16+(id%7)*3.37),top=ground(...p[front])+H;
  for(let i=0;i<p.length;i++){
   const a=p[(i+1)%p.length],b=p[i],w=Math.hypot(a[0]-b[0],a[1]-b[1]);
   if(i>0&&i<p.length-1)quad([p[0][0],top,p[0][1]],[a[0],top,a[1]],[b[0],top,b[1]],[b[0],top,b[1]],0x303748);
   if(w<.1)continue;
   const {quad:q,glow}=local(a[0],top-H,a[1],(a[1]-b[1])/w,(b[0]-a[0])/w);
   const face=(l,r,y,t,z,c,tex,U)=>q([l,y,z],[r,y,z],[r,t,z],[l,t,z],c,tex,U);
   if(i!==front&&!(id===195551677&&i===7)){
    // Turn the storefront around the first few metres of a side street.
    const fromLeft=(i+1)%p.length===front,fromRight=(front+1)%p.length===i;
    if(w<5||(!fromLeft&&!fromRight)){
      face(0,w,-.55,H,0,0x9c99aa,'granite');continue
    }
    const n=fromLeft?tenants[0]:tenants.at(-1),end=Math.min(w,7.6);
    const l=fromLeft?0:w-end,r=l+end;
    const tint=parseInt(stories[n][2].slice(1),16);
    face(0,w,4.38,H,0,0xbab9c8,'granite');
    if(w>end){
      const a=fromLeft?r:0,b=fromLeft?w:l;
      face(a,b,-.55,4.38,0,0x393746);
      face(a,b,0,.35,.03,0x1b1e2c);
      if(b-a>3){
        const m=fromLeft?a+1.62:b-1.62;
        face(m-1,m+1,0,3.24,.04,0x191a22);
        face(m-.87,m+.87,.05,3.08,.06,0x424051);
        face(m-.032,m+.032,0,3.08,.075,0x191b29);
        face(m-.54,m+.54,3.36,3.47,.12,0xffedc6);
      }
    }
    face(l,r,-.55,4.38,0,0xe7d8cf,'showcases',uv(n));
    face(l,r,3.37,3.58,.28,tint);
    q([l,3.37,0],[r,3.37,0],[r,3.37,.28],[l,3.37,.28],0x2e2432);
    face(l,r,3.33,3.37,.28,0xffecbb);
    for(let j=0;j<6;j++){
      const t=l+.06+(end-.12)*j/5;
      face(t-.05,t+.05,0,3.37,.125,0xac9073);
      for(const x of [t-.05,t+.05])q([x,0,0],[x,0,.125],[x,3.37,.125],[x,3.37,0],0x332b31);
    }
    for(let j=1;j<7;j++){
      const y=H-j*(H-4.38)/7;
      face(0,w,y-.12,y,.115,0x706f77);
      q([0,y-.12,0],[w,y-.12,0],[w,y-.12,.115],[0,y-.12,.115],0x161828)
    }
    continue
   }
   const shops=i===front?tenants:[4];
   shops.forEach((n,j)=>{
    const L=w*j/shops.length,R=w*(j+1)/shops.length,W=R-L,light=parseInt(stories[n][4].slice(1),16),base=parseInt(stories[n][2].slice(1),16);
    const y=4.5+n%3*.35,canopy=n%4===2?1.52:.92,lip=n%4===2?3.43:3.86;
    const side=(x,b,t,z,c)=>q([x,b,0],[x,b,z],[x,t,z],[x,t,0],c);
    const ledge=(l,r,t,back,front,color)=>q([l,t,back],[r,t,back],[r,t,front],[l,t,front],color);
    const metal=n===7||n===4?0xb3c1cd:n===0?0xb16f4d:0xb89b71;
    const deep=n===7?0x343b4e:0x211924;
    function post(x,z,d,b,t,width,finish){
      const l=x-width*.5,r=x+width*.5;
      q([l,b,z],[l,b,d],[l,t,d],[l,t,z],deep);
      q([r,b,d],[r,b,z],[r,t,z],[r,t,d],base);
      face(l,r,b,t,d,finish);
      face(l,l+width*.17,b,t,d+.006,0xf5e6cb);
    }
    // Five independent bays. The centre entrance sits further inside the
    // building than the lit cases. No ground-level piece reaches the curb.
    const head=y-(y+.45)*.22;
    face(L,R,head,y,0,0xffffff,'showcases',uv(n,0,0,1,.22));
    for(let k=0;k<5;k++){
      const l=L+k*W/5,r=l+W/5,mid=(l+r)/2;
      const door=k===2,depth=-Math.min((r-l)*(door?.55:.35),door?.83:.46);
      const lipY=door?.035:.48;
      face(l,r,-.45,lipY,.015,deep);
      face(l,r,lipY,head,depth,0xffffff,'showcases',uv(n,(12+k*98)/512,.22,94/512,door?.75:.69));
      if(!k||door)side(l,lipY,head,depth,deep);
      if(k===4||door)side(r,lipY,head,depth,base);
      ledge(l,r,lipY,depth,.105,door?0x91877b:0xd5b585);
      ledge(l,r,head,depth,.12,deep);
      face(l,r,lipY-.085,lipY,.11,metal);
      if(k)post(l,door||k===3?-.01:depth,.135,0,head,.095,metal);
      if(door){
        for(let a of [-1,1])post(mid+a*(r-l)*.07,depth,depth+.135,.86,1.79,.042,0xe4bd80);
        post(mid,depth,depth+.035,.04,head,.05,metal);
      }else{
        const m=(r-l)*.33;
        face(mid-m,mid+m,.49,.75,depth*.32,base);
        ledge(mid-m,mid+m,.75,depth,depth*.32,metal);
        face(mid-m,mid+m,.70,.735,depth*.32+.01,light);
      }
      ledge(mid-.14,mid+.14,head-.022,depth*.72,depth*.32,0xffefc7);
      face(l+.06,r-.06,head-.105,head-.059,.05,light);
    }
    face(L,R,y,H,0,0xffffff,'galleries',uv(n));
    for(const x of [L+.09,R-.09])post(x,0,.34,0,H,.18,metal);
    const bars=n===7||n===0?5:n%3+3;
    for(let k=1;k<bars;k++)post(L+W*k/bars,0,n===0?.41:.19,y,H,.088,metal);
    const levels=n===7?11:n===15||n===11?9:n===4?5:6;
    if(n!==0)for(let k=1;k<levels;k++){
      if((n===3||n===15||n===11)&&k/levels<.67)continue;
      const t=H-(H-y)*k/levels;
      ledge(L,R,t,0,.145,0x48434a);face(L,R,t,t+.085,.145,metal);
      face(L,R,t-.21,t,.14,deep);ledge(L,R,t-.21,0,.14,0x181b28);
    }
    if(n===6||n===12||n===2)for(let k=1;k<24;k+=2)
      post(L+W*(k+.23)/24,0,.12,y,H,.077,0xb08052);
    // Boxed awning, shadowed underside and inset lamps.
    q([L,lip,canopy],[R,lip,canopy],[R,4,0],[L,4,0],n%4===2?0x944a3a:base);
    face(L,R,lip-.17,lip,canopy,base);face(L,R,lip-.21,lip-.17,canopy,light);
    ledge(L,R,lip-.21,0,canopy,deep);
    for(const x of [L,R])q([x,lip-.21,0],[x,lip-.21,canopy],[x,lip,canopy],[x,4,0],base);
    for(let k=0;k<5;k++){
      const x=L+W*(k+.5)/5;
      ledge(x-.22,x+.22,lip-.225,.34*canopy,.53*canopy,0xffecc4);
    }
    if(n===4||n===9||n===15||n===7){
     const h=n===7?12:9.2;
     q([L,h,.65],[R,h,.65],[R,h,0],[L,h,0],base);
     face(L,R,h,h+.21,.65,base);face(L,R,h-.09,h,.65,light)
    }
    const x=L+.63,z=n===7?2.25:1.48+.22*(n%3),t=n===7?10.8:8.5+.68*(n%4);
    for(const h of [y+.44,t-.22]){
     ledge(x,x+.17,h,.12,z,0x544959);
     face(x-.04,x+.21,h,h+.095,z+.012,metal)
    }
    q([x,y+.32,.16],[x,y+.32,z],[x,t,z],[x,t,.16],0xffffff,'blades',uv(n));
    q([x+.17,y+.32,z],[x+.17,y+.32,.16],[x+.17,t,.16],[x+.17,t,z],0xffffff,'blades',uv(n));
    face(x,x+.17,y+.32,t,z,0xcfbea1);
    nightFront(q,id,n,L,R,y,H);
    glow(L+W*.52,lip-.29,canopy+.1,light,1.38)
   })
  }
 }
}
