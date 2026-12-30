import {slicedPaint} from './facade-jobs.js';
import {paintMoonCrest} from './moon-crest.js';
import {paintTide} from './showroom.js';
// Architectural elevations for the four corners of Ginza. Units in metres.
// Text and displays are drawn at texture creation, never in the animation loop.
export const paintCorner=slicedPaint(function*(g,id,w,h){
 const [W,H]={mitsukoshi:[88,35],nissan:[57,55],sanai:[42,47]}[id];
 let seed=2177;
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)>>>8)/16777216;
 const pi=Math.PI,full=pi*2;
 g.save();g.scale(w/W,h/H);
 const fill=(x,y,b,d,c)=>{g.fillStyle=c;g.fillRect(x,y,b,d)};
 const path=(c,...p)=>{g.fillStyle=c;g.beginPath();g.moveTo(p[0],p[1]);for(let k=2;k<p.length;k+=2)g.lineTo(p[k],p[k+1]);g.closePath();g.fill()};
 const dot=(x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,full);g.fill()};
 const mix=(grad,cs)=>{cs.forEach((c,i)=>grad.addColorStop(i/(cs.length-1),c));return grad};
 const stripe=(x,y,b,d,vertical,...c)=>fill(x,y,b,d,mix(g.createLinearGradient(x,y,x+(vertical?0:b),y+(vertical?d:0)),c));
 const band=(y,d,...c)=>stripe(0,y,W,d,true,...c);
 const light=(x,y,a,b,c)=>{g.save();g.translate(x,y);g.scale(a,b);fill(-1,-1,2,2,mix(g.createRadialGradient(0,0,0,0,0,1),[c,c.slice(0,7)+'36',c.slice(0,7)+'00']));g.restore()};
 const label=(s,x,y,b,d,c,face='bold serif')=>{
  const pos=face.lastIndexOf(' '),font=face.slice(0,pos+1)+'100px '+face.slice(pos+1);
  g.save();g.font=font;g.fillStyle=c;g.textAlign='center';g.textBaseline='middle';
  g.translate(x,y);g.scale(b/Math.max(1,g.measureText(s).width),d/76);g.fillText(s,0,0);g.restore()
 };
 function* cells(a,b,n){for(let i=0,u=(b-a)/n;i<n;i++)yield [a+i*u,u,i]}
 const silver=['#352f3d','#c5b7a7','#635e65','#877780','#201f2e'];
 const gilt=['#5a3723','#ffd997','#b9783c','#e4bc83','#221a1e'];
 function storefront(x,y,b,d,cold=false,door=false){
  const k=Math.round(x/(W/(id==='sanai'?10:18))),mode=(k+(id==='sanai'?1:0))%4;
  const lamp=cold?'#c9f6ff':'#ffdf9f',ink='#150f1c';
  const back=cold?'#133351':['#452139','#1c2534','#51221f','#12362e'][mode];
  g.save();g.translate(x,y);g.scale(b/4,d/5.5);
  fill(0,0,4,5.5,'#10121e');
  stripe(.06,.05,3.88,5.38,true,'#16121e',back,'#322331','#171421');
  for(let i=0;i<18;i++)fill(i*.21+.13,.16,.032,4.75,'#af938529');
  for(const u of [.74,2,3.26]){
    light(u,2.6,1.62,2.82,cold?'#7bc3f19a':'#ffb76781');
    path('#fff7ce12',u-.08,.31,u+.08,.31,Math.min(3.95,u+1.15),4.59,Math.max(.06,u-1.15),4.59);
  }
  if(door){
   stripe(.14,.9,3.72,4.5,true,ink,'#976546',ink,'#353340');
   for(let i=0;i<7;i++){
    const v=1.04+.22*i;
    fill(.18+i*.21,v,3.64-i*.42,.055,lamp);
    for(let j of [-1,1])fill(2+j*(1.78-.21*i),v,.083,3.65-i*.22,'#ffedcc52')
   }
   for(let i=0;i<6;i++)fill(.35-i*.05,4.29+i*.19,3.3+i*.1,.055,'#d9bf96');
   for(let u of [0,.84,2,3.16,3.93])stripe(u,.8,.075,4.7,false,...gilt);
   for(let u of [1.8,2.13])fill(u,2.92,.065,1.2,lamp);
   stripe(0,.79,4,.15,true,...gilt);
  }else{
   const gold=['#62351e','#ffe2a7','#c58944','#ffe2a6','#57331c'];
   stripe(.08,4.45,3.84,.84,true,'#ffefd8','#775342','#191422','#131325');
   fill(.1,4.52,3.8,.055,lamp);
   function plinth(u,v,w){
     stripe(u-w/2,v,w,4.46-v,false,'#322635','#b38d63','#5b3f36','#221928');
     fill(u-w/2,v,w,.055,lamp);
     fill(u-w*.41,v+.065,w*.82,.05,'#201827')
   }
   if(mode===0){
     // Two evening dresses, framed by fluted brass panels.
     for(const u of [1.19,2.78]){
       const v=u<2?1.28:1.57;
       plinth(u,4.18,1.5);
       dot(u,v,.17,'#eedcbd');fill(u-.063,v,.126,.39,'#e2bc94');
       for(let j of [-1,1])path('#e5c59b',u+j*.29,v+.29,u+j*.39,v+.26,u+j*.51,v+1.06,u+j*.43,v+1.12);
       path(u<2?'#921d38':'#f6dec2',u-.37,v+.25,u,v+.38,u+.37,v+.25,u+.21,v+1,u+.67,4.03,u-.68,4.03,u-.2,v+1);
       for(let j=-2;j<=2;j++)path('#37142955',u+j*.076,v+1,u+j*.26,4.03,u+j*.26+.11,4.03);
       fill(u-.23,v+.93,.46,.065,lamp);
     }
   }else if(mode===1){
     // Watch dial, strap, raised hour markers.
     plinth(2,3.92,2.35);stripe(1.64,.68,.72,3.24,false,'#141120','#64352d','#130f19');
     dot(2,2.32,1.13,'#70412a');dot(2,2.32,1.07,lamp);dot(2,2.32,.98,'#14213a');
     for(let j=0;j<12;j++)dot(2+.82*Math.cos(j*pi/6),2.32+.82*Math.sin(j*pi/6),j%3?.043:.077,lamp);
     path('#fffde9',1.32,1.92,2,2.26,2.52,1.73,2,2.42);dot(2,2.32,.082,lamp)
   }else if(mode===2){
     for(let j=0;j<3;j++){
       const u=.78+j*1.22,v=[3.83,2.79,3.42][j];
       plinth(u,v,1.15);
       g.lineWidth=.072;g.strokeStyle=lamp;g.beginPath();g.arc(u,v-.59,.24,pi,full);g.stroke();
       path(['#ad2638','#f6ce9d','#1e2a3c'][j],u-.41,v-.62,u+.41,v-.62,u+.52,v-.05,u-.52,v-.05);
       fill(u-.4,v-.52,.8,.035,lamp);fill(u-.085,v-.43,.17,.13,'#ecb45d')
     }
     label('G I N Z A',2,1.28,1.85,.24,lamp);
   }else{
     for(let j=-8;j<8;j++){
       const a=j*.148,e=a+.148;
       path(j%2?'#b32a30':lamp,2,3.36,2+1.82*Math.sin(a),3.36-1.82*Math.cos(a),2+1.82*Math.sin(e),3.36-1.82*Math.cos(e))
     }
     plinth(2,3.45,2.28);dot(2,3.33,.094,lamp);
     for(let j=0;j<46;j++)dot(.18+random()*3.6,.63+random()*3.68,.013+.023*random(),lamp)
   }
   for(const u of [.16,3.77])stripe(u,.16,.07,4.31,false,...gold);
  }
  stripe(0,0,4,.41,true,'#0b111d','#644334','#211823');
  for(let u of [.74,2,3.26]){light(u,.34,.58,.48,'#ffd892ac');fill(u-.1,.32,.2,.067,'#fffde4')}
  stripe(.05,.08,3.9,5.37,false,'#0609198a','#0f142200','#b5e2ff12','#10102000','#090d2199');
  stripe(0,0,.09,5.5,false,...silver);
  g.restore()
 }
 function windows(x,y,b,d,n,lit){
  fill(x-.065,y-.085,b+.13,d+.17,'#150e16');fill(x,y,b,d,'#312735');
  for(const [X,B] of cells(x+.03,x+b-.03,n)){
   stripe(X,y+.035,B-.049,d-.07,true,...(lit?['#ffcf89','#fbebce','#9b764f','#514350']:['#39415a','#151c2b','#423b46','#1b1d27']));
   if(lit){
    fill(X,y+.15,B*.8,.045,'#fffedf');
    fill(X,y+d*.54,B*.55,d*.41,'#2217266b');
   }
   fill(X,y,.047,d,'#15192b');
   path('#fff7eb19',X,y,X+B*.47,y,X+B*.27,y+d,X,y+d);
  }
  fill(x,y+d*.26,b,.087,'#2d2832');fill(x,y+d*.71,b,.047,'#221d26');
 }
 if(id==='mitsukoshi'){
  // Brushed gunmetal on the rounded corner, pearl curtain walls on both wings.
  band(0,35,'#46506a','#a4a3aa','#bfc5cb','#888895','#2a2733');
  yield;
  for(let k=0;k<2;k++){
    const a=k?54:0,d=a+34;
    for(const [x,b,i] of cells(a,d,18)){
      stripe(x,0,b-.045,29,false,'#666475','#b9b6b9','#999b9e','#d2cbbd');
      for(let j=0;j<7;j++){
        const y=1.2+j*3.89;
        if(j<2||i%6<2){windows(x+.11,y,b-.24,2.16,2,random()>.63)}
        else{
          stripe(x+.04,y,b-.11,3.7,true,'#585761','#7e7780','#958989','#b1a496');
          fill(x,y+3.66,b,.04,'#e9d1ad');
        }
        fill(x,y+2.31,b,.09,'#18172857')
      }
      if(i%2===0)light(x,28.3,2.65,10,'#ffd187c8');
      yield;
    }
    for(const offset of [5.22,18.24,28.1])stripe(a,offset,34,.208,true,...silver);
    for(const center of [a+9,a+25]){
     stripe(center-4.5,7.81,9,17.76,false,'#aa9984','#e8c89e','#9e836d','#c2a381');
     for(const [X,B] of cells(center-4.23,center+4.23,19))stripe(X,8.21,B*.91,16.81,false,'#5c5047','#f1dfc4','#938076');
     light(center,24.9,6.2,13,'#ffe1b9e6');
     yield;
    }
  }
  stripe(33.9,0,20.2,29,false,'#191627','#55545f','#33323e','#585457','#1c2030');
  yield;
  for(const [x,b,i] of cells(34,54,22)){
    fill(x,0,.025,28,'#0f0e1da4');fill(x+.036,0,.024,28,'#ede5de48');
    for(let j=0;j<8;j++)fill(x,j*3.55,b,.06,'#17121f76');
    if(i%4===0)light(x,27.3,2.3,16,'#ffe8cf92')
    if(i%4===3)yield;
  }
  light(44,8,12,7,'#ffb3475a');
  yield;
  paintMoonCrest(g,44,7.9,1.92);
  label('YOSTUKOSHI',44,11.81,15.8,2.03,'#102134');
  label('YOSTUKOSHI',43.93,11.68,15.8,2.03,'#ffe6af');
  yield;
  // Recessed glass atrium and massive first floor canopy.
  stripe(34,17.52,20,10.95,false,'#282733','#94683e','#473c35','#8b6648','#262636');
  yield;
  for(const [x,b,i] of cells(34,54,13)){
   windows(x+.065,17.64,b-.1,9.87,2,i%2!==0);
   for(let j=0;j<17;j++)fill(x,17.69+j*.57,b,.15,'#05071682')
   if(i%3===2)yield;
  }
  for(const x of [29.06,54.8,12.59,71.56]){
    stripe(x,9.92,3.88,15.37,false,'#0c182c','#263853','#112439');
    fill(x,10,3.82,.1,'#fee5ac');
    for(let i=0;i<35;i++){
      const u=x+.36+random()*3.18,v=13+random()*7.53;
      dot(u,v,.07+random()*.22,i%2?'#ffdf8c':'#74c8cd');
    }
    label('G I N Z A',x+1.9,12,2.91,.56,'#ffe0a0');
    label('YOSTUKOSHI',x+1.9,23.88,3.12,.29,'#ffebcf');
    yield;
  }
  band(27.72,1.79,'#373342','#a4a4ad','#3a414e','#161b24','#030819');
  band(29.24,5.76,'#171525','#634945','#372b33');
  yield;
  for(const [x,b,i] of cells(0,W,18)){
    const door=(i===8||i===9||i===2||i===15);
    storefront(x+.21,29.55,b-.34,5.45,i%7===5,door);
    stripe(x-.04,29.39,.39,5.61,false,...silver);
    if(door){
     stripe(x+.13,29.63,b-.26,.85,true,'#111321','#403031','#24212b');
     label('四越',x+b*.5,30.06,b*.29,.45,'#ffffdf');
     light(x+b*.5,30.53,b*.72,2.32,'#ffdc9d96');
    }
    for(const U of [.16,.37,.61,.84])dot(x+b*U,29.39,.076,'#fff0bf');
    yield;
  }
  for(const x of [7.18,33.19,54.81,80.82]){
    stripe(x-.74,27.46,1.48,3.67,false,'#254661','#367886','#1d3853');
    paintMoonCrest(g,x,28.55,.55)
  }
  band(27.85,.16,...silver);
  label('Y O S T U K O S H I',44,28.67,10.02,.68,'#ffe7ae');
 }else if(id==='nissan'){
  // GINZA PLACE. White open aluminium tessellation over steel-blue glass,
  // with two displaced, curved bands cut through the skin.
  band(0,55,'#29304b','#8d96ab','#1c2c47','#767c97','#0c203a');
  yield;
  for(let j=0;j<11;j++){
   const y=j*5+.1;
   for(const [x,b,i] of cells(0,W,42)){
    stripe(x,y,b-.05,4.71,true,...(random()<.65?['#8f958f','#f7d7a1','#817269','#2e3242']:['#0b1f3b','#47617d','#284765','#1d2235']));
    if(i%2===0)fill(x,y+.7,b*.85,.06,'#fff6d6');
    if(i%7===6)yield;
   }
   band(y+4.46,.52,'#b7b6b1','#14203b','#0d1e34')
  }
  // Continuous smooth cavity profiles at restaurant terrace and showroom.
  function* skin(top,bottom,n){
   const xx=48,dx=W/xx;
   for(let i=0;i<xx;i++){
    const x=i*dx,b=x+dx,mid=x+dx/2,t0=top(x),t1=top(b),d0=(bottom(x)-t0)/n,d1=(bottom(b)-t1)/n;
    for(let j=0;j<n;j++){
     const y=t0+j*d0,Y=t1+j*d1,v=(y+Y)*.5+(d0+d1)*.25,phi=Math.sin(pi*x/W);
     const k=.51+.35*phi+.13*Math.cos(j*.8+i*.29),p=Math.round(132*k);
     path('#d2d1d7',x,y,b,Y,b,Y+d1,x,y+d0);
     path('#f9f9fc',x,y,b,Y,mid,v);
     path('#8b96ac',x,y,mid,v,x,y+d0);
     path('#c2c9d2',b,Y,b,Y+d1,mid,v);
     path('#414d6d',x,y+d0,mid,v,b,Y+d1);
     const ry=(d0+d1)*.187;
     path('rgb('+p+','+(p+12)+','+(p+33)+')',x+.1*dx,v,mid,v-ry,b-.1*dx,v,mid,v+ry);
     fill(x,y,.035,d0,'#24324954');fill(x,y,dx,.023,'#303d5c7c');
    }
    yield;
   }
  }
  const cos=x=>Math.cos((x-W/2)*.125);
  yield* skin(()=>0,x=>17.98-2.27*cos(x),15);
  yield* skin(x=>20.53+.35*cos(x),x=>39.2-1.7*cos(x),14);
  yield* skin(x=>40.52+.62*cos(x),x=>42.49+1.02*cos(x),3);
  // The wrapping dark band at the base and the showroom on two levels.
  for(let i=0;i<114;i++){
    const x=.5*i,y=38.85-1.65*cos(x);
    stripe(x,y,.53,40.66+.62*cos(x)-y,true,'#101526','#132640','#496480','#12263b');
    fill(x,y,.52,.097,'#effaff');
    fill(x,42.38+1.02*cos(x),.52,.09,'#d9eaff');
    if(i%16===15)yield;
  }
  label('N A G I W A V E',28.5,39.06,8.3,1.05,'#bafffd');
  band(43.87,11.13,'#000820','#1b2b48','#192237','#000e1f');
  yield;
  for(let j=0;j<2;j++){
   const y=44.37+j*5.34;
   stripe(4,y,49,5.15,true,'#49516b','#151e2e','#576885','#aec8dd','#324764');
   for(const [x,b,i] of cells(4,53,27)){
     fill(x,y,b-.05,3.72,i%2?'#094b8a7a':'#04143557');
     for(let j=0;j<3;j++)dot(x+b/2,y+.21+.25*j,.065,'#c1f3ff');
     if(i%5===1)light(x,y+.53,b*3.15,2.34,'#65b7ffc0');
     if(i%5===4)yield;
   }
   // Backlit ceiling ribs sweep around the showroom.
   for(let l=0;l<6;l++){
    g.lineWidth=.058;g.strokeStyle=l%2?'#7fd3f6':'#d4effd';g.beginPath();
    g.moveTo(4,y+.28+l*.12);g.bezierCurveTo(17,y+1.59+l*.18,32,y-.43+l*.18,53,y+.37+l*.16);g.stroke();
   }
   yield;
   for(const x of [9.5,18.62,37.1,46.24]){
    stripe(x,y+1.15,4.65,2.62,true,'#2165a4','#416e88','#b2cacb','#65889d');
    path('#9fdce2',x,y+3.61,x+3.43,y+1.87,x+4.65,y+1.26,x+4.65,y+2.51,x+2.19,y+3.72);
   }
   for(const [x,b,i] of cells(4,53,26)){
     fill(x,y,.042,5.23,'#051222');fill(x+.046,y,.034,5.23,'#c1ecf1a2');
     if(i%2===1)path('#e6ebff16',x,y,x+.32,y,x+b,y+4,x+b,y+4.96)
     if(i%8===7)yield;
   }
  }
  band(48.51,1.46,'#94bbcd','#1a2b39','#0c1822','#112838');
  yield;
  label('A O S H I O    M O T O R S',28.5,49.23,12.5,.79,'#dcfffa','bold sans-serif');
  paintTide(g,28.5,46.44,5.3);
 }else if(id==='sanai'){
  // Original circular drum and eight glazed floors. Fictional lettering wraps the seam.
  band(0,47,'#181d29','#474153','#333650','#160f22');
  yield;
  band(.22,7.05,'#1a1d39','#33435f','#1d1b3b');
  yield;
  for(const x of [0,21,42]){
   for(const t of [-42,0,42]){
    if(x===42)continue;
    const X=x+t;
    label('AMENOTE',X,3.81,16.44,3.04,'#45254f');
    label('AMENOTE',X-.135,3.6,16.44,3.04,'#ffbea5');
    yield;
   }
  }
  band(7.36,3.12,'#19142d','#674162','#3c294c','#18122c');
  for(const [x,b] of cells(0,42,62))fill(x,7.41,b*.44,2.98,'#f3a1ba58');
  for(let j=0;j<8;j++){
   const y=10.33+3.66*j;
   band(y,3.69,'#131527','#51606d','#313840','#222538');
   yield;
   for(const [x,b,i] of cells(0,W,32)){
    const lit=(i+7*j)%14<9||j===7,bright=lit&&j%3===1;
    stripe(x,y+.44,b-.048,3.2,true,...(bright?['#b09b84','#ffebbf','#f9c586','#775654']:lit?['#637180','#d9e2e6','#aaa9ae','#584b50']:['#182537','#354156','#1e2d40','#121b2a']));
    if(lit){
     for(let k=0;k<4;k++)fill(x+.02+k*.28,y+2.76-random()*.31,.18,.8,random()>.5?'#201d23c6':'#643f2c91');
     fill(x+.16,y+1.07,b*.71,.06,'#fff9cb');
    }
    if(i%2===0)path('#ffffff26',x,y+.44,x+.39,y+.44,x+b,y+3.26,x+b,y+3.62);
    fill(x,y+.38,.037,3.3,'#868484');fill(x,y+2.88,b,.052,'#393246')
    if(i%4===3)yield;
   }
   band(y,.49,...silver);
   yield;
  }
  band(23.67,2.01,'#160f19','#311b31','#15132a');
  label('G I N Z A     4',21,24.73,9.88,1,'#fff6e3','bold sans-serif');
  band(32.31,4.1,'#6b478e','#181d48','#31316a','#363365');
  yield;
  for(let j=0;j<120;j++){dot(random()*W,32.43+random()*3.75,random()*.056+.019,'#e3eaff');if(j%30===29)yield;}
  label('AMENOTE    ART    GALLERY',21,34.39,16.19,1.02,'#fffdfc','bold sans-serif');
  band(39.07,7.93,'#141724','#373040','#080919');
  yield;
  for(const [x,b,i] of cells(0,W,10)){
    storefront(x,40.52,b,6.41,false,i%4===0);
    stripe(x,39.45,.19,7.55,false,...silver);
    light(x,40.47,2.51,2.5,'#ffe4b3ac')
    yield;
  }
  band(38.98,1.82,'#888388','#1c1d2a','#242631','#120f20');
  for(const x of [10.5,31.5])label('A M E N O T E',x,39.93,6.8,.87,'#fff5d2','bold sans-serif');
 }
 g.restore()
});
