import {streetLimit} from './street-at.js';
import {updateWindshieldWiper} from './pc-quality.js';
// 東京雨景 — driver view. The interior has its own resolution budget, independent of the street renderer.
const TAU = Math.PI*2, rad = Math.PI/180;
const clamp = (n,a=0,b=1)=>Math.min(b,Math.max(a,n));
function pen(c) {
  const paint=(shape,fill,stroke,b=1)=>{
    if(fill) {c.fillStyle=fill;c.fill(shape)}
    if(stroke){c.strokeStyle=stroke;c.lineWidth=b;c.stroke(shape)}
  };
  function path(d,...args){paint(new Path2D(d),...args)}
  function rect(x,y,w,h,r,...args){let p=new Path2D();p.roundRect(x,y,w,h,r);paint(p,...args)}
  function arc(x,y,r,s,e,...args){let p=new Path2D();p.arc(x,y,r,s,e);paint(p,...args)}
  function disc(x,y,r,...args){arc(x,y,r,0,TAU,...args)}
  function grad(x1,y1,x2,y2,...stops){
    const g=c.createLinearGradient(x1,y1,x2,y2);
    stops.forEach((s,i)=>g.addColorStop(i/(stops.length-1),s));
    return g;
  }
  function txt(t,x,y,size,color,weight=600,font='Arial, sans-serif'){
    c.fillStyle=color;c.font=weight+' '+size+'px '+font;c.textAlign='center';
    c.textBaseline='middle';c.fillText(t,x,y);
  }
  return {path,rect,disc,arc,grad,txt};
}
function bezierOverlay(c,W,H,U,X,Y) {
  const {path,rect,disc,grad,txt}=pen(c);
  c.save();c.translate(X,Y);c.scale(U,U);
  const left=-X/U, right=(W-X)/U,top=-Y/U,bottom=(H-Y)/U;
  // Windshield surround. The roots of both pillars spread to the edge of the dash.
  for(const sign of [-1,1]) {
    c.save();c.translate(sign<0?left:right,0); c.scale(-sign,1);
    const a=Math.min(215,(right-left)*.143), b=Math.min(a*0.24,56);
    const end=-182, tint=sign<0?'#365065':'#4b344c';
    path('M-5 '+top+' H'+a+' Q'+(a*.14)+' '+(top*.49-104)+' '+b+' '+end+' H-5 Z',
      grad(0,top,a*.55,-190,'#050813','#121526','#151520','#080912'), '#02040a',7);
    path('M'+(a-7)+' '+top+' Q'+(a*.14-6)+' '+(top*.49-104)+' '+(b-5)+' '+end,null,
      grad(0,top,0,end,'#0d1322',tint,'#242334','#0a0d18'),4);
    path('M'+(a*.66)+' '+top+' Q'+(a*.025)+' '+(top*.49-56)+' -14 '+end,null,'#04050d',5);
    path('M'+(a*.66-5)+' '+top+' Q'+(a*.025-4)+' '+(top*.49-56)+' -16 '+end,null,'#2a2b3b',1);
    path('M-1 -280 Q'+(b+18)+' -272 '+(b+31)+' -196 H-1Z','#090c15','#242d3b',1.5);
    c.restore();
  }
  path('M'+left+' '+top+' h'+(right-left)+' v34 Q10 '+(top-6)+' '+left+' '+(top+32)+' Z',
    grad(0,top,0,top+34,'#05070c','#080a15','#181b2b'),'#02040b',4);
  const sun=grad(0,top+12,0,top+128,'#02051a77','#12284713','#0e2d5800');
  rect(left,top+8,right-left,120,0,sun);
  // Sculpted dash shelf, passenger speaker and continuous vent.
  const roadEdge='M'+left+' -218 Q'+(left*.55)+' -201 -145 -216 Q0 -222 167 -218 Q'+(right*.7)+' -202 '+right+' -213';
  path(roadEdge+' V'+bottom+' H'+left+' Z',grad(0,-219,0,bottom,'#141f31','#181925','#070c13','#05060b','#090e19'),'#05060b',6);
  path(roadEdge,null,grad(left,0,right,0,'#2b3e5a','#78a8bd','#2e4160','#6f3c63','#233454'),2);
  path('M'+left+' -217 Q-300 -189 -190 -177 L-204 -137 L'+left+' -155Z',grad(left,-211,-155,-175,'#263247','#1e273b','#101828'));
  path('M'+right+' -211 Q321 -196 208 -174 L211 -144 L'+right+' -157Z',grad(right,-206,188,-154,'#261e33','#261f32','#0d1423'));
  for(const sign of [-1,1]){
    c.save();c.scale(sign,1);const edge=sign===1?right:-left;
    const shape='M186 -165 Q344 -182 '+edge+' -157 V-95 Q371 -118 202 -103Z';
    path(shape,'#050611','#212b3e',3);
    for(let i=0;i<6;i++) path('M203 '+(-151+i*6)+' Q347 '+(-169+i*6)+' '+edge+' '+(-145+i*6),null,i%2?'#111724':'#222632',1.8);
    const strip='M177 -166 Q333 -184 '+edge+' -159';
    c.shadowBlur=8;c.shadowColor='#11c5d6';path(strip,null,'#05cbe3',3.5);c.shadowBlur=0;
    path(strip,null,grad(178,0,edge,0,'#354a63','#89fff5','#11c8da','#105066'),1.7);
    path('M211 -102 Q345 -113 '+edge+' -93',null,'#363d4b',3);
    path('M222 -92 Q336 -102 '+edge+' -82',null,'#101521',3);
    c.setLineDash([4,3]);path('M243 -78 Q354 -89 '+edge+' -69',null,'#424452',1.2);c.setLineDash([]);
    c.restore();
  }
  // Passenger-side console, angled toward the driver.
  c.save();c.translate(-357,-138);c.transform(.96,-.038,.09,.9,0,0);
  path('M-137 -45 L129 -42 L111 267 H-166 Z',grad(-142,-31,130,230,'#06060e','#080b17','#181b29','#050713'),'#030611',7);
  rect(-126,-31,231,122,9,grad(-22,-33,77,93,'#171b29','#050712','#0c101d'),'#474c5e',2.5);
  rect(-116,-24,210,108,6,'#020711','#00030a',2);
  for(let q=0;q<2;q++) {
    let x=-110+q*99;
    for(let j=0;j<6;j++) rect(x,-19+j*7,96,2.7,1,grad(x,-22,x+96,-22,'#151c2e','#465366','#151c2e'));
    rect(x+34,-5,23,6,2,'#090c19','#474e60',1.7);
  }
  rect(-109,26,195,52,4,grad(-110,26,86,78,'#0b2637','#0a1927','#141628'));
  txt('東京雨景',-50,48,16,'#96f8f8',700,'"Hiragino Kaku Gothic ProN", "Noto Sans CJK JP", Meiryo, sans-serif');txt('TOKYO RAIN DRIVE',-50,65,7.6,'#4592a8');
  for(let i=0;i<11;i++)rect(5+i*6,47-(i%4+1)*2.3,2,7+(i%4+1)*4.1,1,i<7?'#25878e':'#a4527b');
  for(let q of [-94,73]){
    disc(q,133,27,'#030511','#394456',3);disc(q,133,20,'#121b28','#0cbbcf',1.8);
    path('M'+q+' 115 v9',null,'#b9fbfb',2.5);
  }
  path('M-10 122 l11 18 h-22 Z',null,'#fb4e7d',2);
  c.restore();
  // Hand-stitched binnacle and shrouded instrument cluster.
  path('M-265 -111 Q-253 -169 -222 -210 Q-182 -246 -118 -248 Q-8 -257 122 -249 Q188 -243 218 -214 Q249 -187 260 -115 L213 48 L-233 48Z',
    grad(-243,-190,235,-90,'#111c27','#2a3645','#172236','#182034','#201c2c','#11131d'),'#080b16',3);
  path('M-250 -130 Q-220 -224 -154 -233 Q-50 -248 114 -236 Q216 -236 249 -133',null,grad(-205,-190,229,-194,'#2d5165','#59768c','#182438','#60485d'),2);
  c.setLineDash([3,3]);path('M-249 -119 Q-212 -217 -148 -224 Q-52 -239 114 -227 Q215 -226 244 -123',null,'#465061',1.6);c.setLineDash([]);
  path('M-210 -70 Q-187 -178 -145 -192 Q-94 -204 0 -202 Q127 -204 164 -175 Q190 -157 220 -51 V51 H-215Z','#03050e','#29364d',3);
  rect(-160,-168,320,143,28,'#070d17','#161e2b',4);
  for(const d of [-1,1]){
    c.save();c.scale(d,1);
    path('M157 -39 L254 -74 Q270 -74 275 -63 L275 -44 Q273 -34 248 -34 L170 -10Z',grad(249,-72,255,-32,'#37465a','#0c121e','#02040b'),'#010408',2.5);
    path('M252 -70 Q265 -61 259 -39 M243 -69 Q256 -58 250 -37',null,'#354157',2);
    path('M148 8 L146 -99 Q156 -120 171 -119 L194 -38 L167 15Z',grad(166,-119,189,0,'#1b222f','#495165','#151c29'),'#050812',4);
    c.restore();
    txt(d<0?'−':'+',161*d,-89,14,'#aabbd4');
  }
  const {arc}=pen(c);
  for(const sign of [-1,1]) {
    const x=sign*90,y=-103;
    disc(x,y,61,grad(x-43,y-42,x+45,y+49,'#1d2532','#8392a3','#07080d','#142034','#373647'),'#020405',3);
    disc(x,y,57,grad(x-12,y-59,x+17,y+51,'#0d1d2a','#050915','#0a0e1c'),'#040813',3);
    const start=137*rad;
    c.shadowColor='#0ccee0';c.shadowBlur=5;
    arc(x,y,53,start,start+218*rad,null,'#17b6bb',1.6);
    c.shadowColor='#fa3683';
    arc(x,y,53,start+220*rad,start+266*rad,null,'#e8407d',2.2);
    c.shadowBlur=0;
    for(let i=0;i<=40;i++) {
      const a=start+266*rad*i/40,m=Math.cos(a),n=Math.sin(a),k=i%5===0;
      const r=k?41:46;
      path('M'+(x+50*m)+' '+(y+50*n)+' L'+(x+r*m)+' '+(y+r*n),null,i<33?(k?'#b9f9fc':'#557990'):'#ff5180',k?1.7:1);
      if(k)txt(sign<0?i/5:i*5,x+33*m,y+33*n,10.3,i>=35?'#ff6989':'#c1ddea');
    }
    txt(sign<0?'×1000':'km/h',x,y+17,8,'#6e9cb8');
  }
  c.restore();
}
function wheelArtwork(c) {
  const {path,disc,arc,grad,txt}=pen(c);
  // Metal spokes, black leather, waxed thread, and race stripe.
  path('M-215 -45 L-50 -32 L50 -32 L215 -45 L198 21 L70 40 L33 78 L27 213 H-27 L-33 78 L-70 40 L-198 21Z',
       grad(0,-45,0,60,'#43515e','#111925','#060913','#262e40'),'#050916',5);
  for(const s of [-1,1]) {
    c.save();c.scale(s,1);
    path('M90 -28 L180 -34 L174 14 L87 22 Z',grad(82,-12,180,4,'#46515f','#29394b','#505c6f'),'#05060a',4);
    path('M98 -22 L169 -28 L160 10 L99 14 Z','#0a0c18');
    disc(117,-6,13,'#111727','#394458',2);
    path('M111 -5 H123 M144 -17 H154 M142 -4 H152 M140 6 H150',null,'#89ccdb',1.5);
    c.restore();
  }
  disc(0,0,77,grad(0,-73,0,53,'#050813','#333748','#060812'),'#020306',4);
  disc(0,0,65,grad(-10,-45,12,20,'#1a2232','#141622','#090d13'),'#3f4858',2);
  disc(0,0,53,'#10121c','#050711',1.5);
  path('M-25 -17 H-6 L2 -7 L-4 2Z M-1 -17 H26 L0 18 L-8 8 L11 -10Z',grad(-18,-14,15,17,'#defbff','#748698','#d4e5e9'));
  txt('T  O  K  Y  O',0,28,6.8,'#747f90');
  // Concentric rim lighting only on the outside edge.
  for(const [thick,col] of [[51,'#03050a'],[45,grad(-212,-141,208,96,'#456079','#182537','#191927','#443140')],[40,'#0c101b'],[34,grad(0,-226,0,28,'#171b27','#0d111d','#10141c')],[26,grad(-189,-110,150,213,'#111624','#080a0f','#14131a')]])disc(0,0,212,null,col,thick);
  c.setLineDash([3.4,2.7]);disc(0,0,196,null,'#66535a',2.4);c.setLineDash([]);
  for(const [n,v] of [[.064,'#02050b'],[.048,grad(0,-235,0,-190,'#ffd57d','#f66124','#ffad65','#68251d')]])arc(0,0,212,-Math.PI/2-n,-Math.PI/2+n,null,v,45);
  arc(0,0,232,3.57,4.54,null,'#3e4e64',2);
  arc(0,0,232,4.9,5.69,null,'#463044',2.5);
  // Gloves wrap the rim with thumbs hooking around its inner edge.
  for(const sign of [-1,1]){
    c.save();c.scale(sign,1);c.rotate(-.295);c.translate(211,0);
    const tint=sign<0?'#556073':'#644553';
    path('M-13 69 Q-22 49 -20 16 L-23 -22 Q-21 -47 -3 -47 L24 -45 Q35 -44 39 -25 Q50 -12 45 8 L35 65Z',
      grad(-18,-23,44,11,'#141b2a','#202a3a','#121926',tint),'#03060d',3);
    for(let i=0;i<4;i++){
      const k=-34+i*17;path('M-13 '+k+' q24 -9 53 -3',null,'#050915',3);
      path('M-9 '+(k+2)+' q27 -8 45 -2',null,'#313a4a',2);
    }
    path('M-2 -24 L26 -25 Q41 -15 36 14 L25 42 L-11 27 Z',
         grad(-4,-17,30,26,'#141c2a','#222735','#0c0f19'),'#090e19',2);
    path('M8 -14 l11 -1 l6 21 l-11 5 Z M10 16 l16 -5 l-7 12 l-8 2 Z','#ef6428');
    path('M6 37 Q-12 44 -27 20 Q-45 3 -39 -17 Q-36 -31 -24 -24 Q-17 -21 -13 -9 Q-4 -2 3 1 Q11 4 13 13',
         grad(-34,-12,5,13,tint,'#1f2735','#0e1420','#222938'),'#070a12',3);
    path('M-37 -11 Q-31 -20 -16 -14 M-32 2 Q-21 -4 -15 -4 M-21 18 L-7 8',null,'#333a48',1.7);
    path('M-22 37 L44 43 L40 71 L-21 67Z','#0d111d','#04050a',3);
    path('M-16 44 L35 48 L30 58 L-16 54Z',grad(-12,45,40,55,'#ac3c1e','#ff7026','#fc9f45','#862927'));
    c.restore();
  }
}
function dials(c,speed,gear,rpm,brake){
  const {arc,path,disc,txt,rect}=pen(c);
  const km=Math.min(999,Math.round(Math.abs(speed)));
  for(const sign of [-1,1]){
    const a=137*rad,b=a+266*rad*(sign<0?rpm:clamp(Math.abs(speed)/200));
    c.save();c.translate(90*sign,-103);
    arc(0,0,54,a,b,null,'#56f9ff',2.4);
    c.rotate(b);path('M-10 -2 L46 -1 L46 1 L-10 2 Z','#ff5868');disc(0,0,5,'#182333','#98a9bf',1);
    c.restore();
  }
  txt(String(km),0,-103,km>99?28:31,'#d9fbff',800);
  txt('km/h',0,-83,10,'#72b9d3',600);
  txt(speed<-.3?'R':speed<=0?'N':'D'+gear,0,-135,15,'#75ffef',700);
  for(let i=0;i<9;i++)rect(-24+i*5.6,-156,4,3,1,i<rpm*9?(i<6?'#57edee':'#ff486d'):'#233343');
  if(brake)txt('BRAKE',0,-65,9,'#ff6574',700);
}
function rearView(c,mirror,W,H,U){
  if(!mirror?.width||!mirror.height)return;
  const {rect,path,grad}=pen(c);
  // Keep the reflection clear of the left-hand navigation square.
  const w=Math.min(W*.31,306*U),h=w*.28;
  const x=Math.max(W*.116,W*.235-w/2);
  const y=Math.max(H*.12,56*U);
  const border=Math.max(3,6*U);
  c.save();c.translate(x,y);c.rotate(-.025);
  path('M'+(w*.6)+' 4 l'+(w*.075)+' '+(-y-12)+' h'+(w*.066)+' L'+(w*.69)+' 6Z','#080b14','#202433',1);
  rect(-border,-border,w+2*border,h+2*border,13*U,'#090b12','#262838',1.6);
  const crop=new Path2D();crop.roundRect(0,0,w,h,9*U);c.clip(crop);
  const scale=Math.max(w/mirror.width,h/mirror.height);
  c.translate(w,0);c.scale(-1,1);
  c.drawImage(mirror,(w-mirror.width*scale)*.5,(h-mirror.height*scale)*.5,mirror.width*scale,mirror.height*scale);
  rect(0,0,w,h,0,grad(0,0,w,h,'#91dbf342','#2583a62b','#05223956'));
  c.restore();
}
function wiper(c,x,y,u,ang,rx,ry) {
  const dx=Math.cos(ang)*rx,dy=Math.sin(ang)*ry;
  c.save();c.translate(x,y);c.rotate(Math.atan2(dy,dx));
  const l=Math.hypot(dx,dy);
  c.lineJoin='round';
  c.strokeStyle='#050911';c.lineWidth=6*u;
  c.beginPath();c.moveTo(0,0);c.lineTo(l*.42,7*u);c.lineTo(l*.67,0);c.stroke();
  c.strokeStyle='#485567';c.lineWidth=1.25*u;c.stroke();
  c.rotate(.008);c.beginPath();c.moveTo(l*.345,-2*u);c.quadraticCurveTo(l*.67,-8*u,l,-3*u);
  c.strokeStyle='#030710';c.lineWidth=6*u;c.stroke();
  c.strokeStyle='#344154';c.lineWidth=1.4*u;c.stroke();
  c.fillStyle='#040813';c.fillRect(l*.62,-8*u,l*.08,11*u);
  c.restore();
}
function arm(c,s,turn,bottom){
  const wristX=228*s, wristY=-18;
  const x=wristX*Math.cos(turn)-wristY*Math.sin(turn), y=wristX*Math.sin(turn)+wristY*Math.cos(turn);
  const dx=228*s-x, dy=bottom+95-y, len=Math.hypot(dx,dy);
  const {path,grad}=pen(c);
  c.save();c.translate(x,y);c.rotate(Math.atan2(-dx,dy));
  path('M-28 -10 H27 L51 '+len+' H-52Z',grad(-47,-3,55,11,'#191d2b','#0c0e19','#232330','#13131f','#373546'),'#090810',3);
  path('M-34 34 L31 26 L35 49 L-36 58Z',grad(-42,37,41,37,'#872914','#c54c21','#fc8230','#8c3319'),'#090810',2);
  path('M-32 68 L26 59 L-21 80',null,'#04060e',3);
  c.restore();
}
export function makeCockpit(container) {
  const newCanvas=()=>document.createElement('canvas');
  const glass=newCanvas(), fixed=newCanvas(), wheel=newCanvas(), droplet=newCanvas();
  glass.setAttribute('aria-hidden','true');glass.className='driver-windscreen';
  glass.style.cssText='position:absolute;inset:0;width:100%;height:100%;display:none;pointer-events:none;z-index:1;background:transparent';
  container.appendChild(glass);
  const c=glass.getContext('2d');
  const drops=Array.from({length:310},(_,j)=>({
    x:(j*.754877666+.19)%1,y:(j*.569840296+.41)%1, seed:(j*.33631)%1, birth:-5,life:1,resume:-1
  }));
  droplet.width=droplet.height=24;
  const dc=droplet.getContext('2d'), dp=pen(dc);
  dp.disc(12,12,9,dp.grad(4,4,16,21,'#141929b5','#0c143466','#3e577413','#d0effd8e'),'#0e14345a',1);
  dp.arc(12,12,8,3.5,4.61,null,'#d8f5ffdf',2.2);
  let W,H,U,X,Y,visible=false,last=-3,phase=0,turn=0,prevAngle=0;
  let rpm=.11,prevSpeed=0;
  function fit(w,h) {
    W=w;H=h;U=Math.min(W/660,H/675,Math.max(W/1280,H/720));
    X=W*.52;Y=Math.min(H-13*U,H*.8+132*U);
    const dpr=Math.min(2,window.devicePixelRatio||1,Math.sqrt(1800000/(W*H)));
    fixed.width=glass.width=Math.ceil(W*dpr);fixed.height=glass.height=Math.ceil(H*dpr);
    c.setTransform(dpr,0,0,dpr,0,0);
    const fc=fixed.getContext('2d');fc.scale(dpr,dpr);
    bezierOverlay(fc,W,H,U,X,Y);
    wheel.width=wheel.height=Math.ceil(552*U*dpr);
    const wc=wheel.getContext('2d');wc.scale(wheel.width/552,wheel.width/552);
    wc.translate(276,276);wheelArtwork(wc);
  }
  return function update({active,time=0,speed=0,steer=0,transmission=null,wipers=true,brake=false,mirror=null,rain=true,covered=false,gas,drift=false}) {
    if(!active){
      updateWindshieldWiper(null);
      if(visible)glass.style.display='none';
      visible=false;return;
    }
    const entering=!visible;
    if(entering){glass.style.display='block';last=time;turn=steer*.65;visible=true}
    const width=container.clientWidth||window.innerWidth, height=container.clientHeight||window.innerHeight;
    if(width!==W||height!==H)fit(width,height);
    const dt=clamp(time-last,0,.15);last=time;
    c.clearRect(0,0,W+1,H+1);
    const edge=Y-211*U,py=edge+17*U;
    if(covered)wipers=false;
    if(wipers||phase>.0001)phase+=dt*(.91+.003*clamp(Math.abs(speed),0,140));
    if(phase>=1)phase=wipers?phase%1:0;
    const sweep=1.42*(.5-.5*Math.cos(TAU*phase)), angle=Math.PI+.055+sweep;
    const rx=W*.448,ry=clamp(py*.84,rx*.57,rx*1.66), minAng=Math.min(prevAngle,angle), maxAng=Math.max(prevAngle,angle);
    updateWindshieldWiper({W,H,py,rx,ry,angle,time,sport:false});
    if(rain)for(const d of drops){
      let t=time-d.birth;
      if(t>d.life||t<0){
        // Let existing beads drain, then stagger fresh impacts on exit.
        if(covered){d.resume=time+.55*d.seed;continue}
        if(time<d.resume)continue;
        d.life=.7+2.3*d.seed;d.birth=time;d.x=(d.x+.6180339887)%1;d.y=(d.y+.732050808)%1;t=0;
      }
      const x=d.x*W, y=d.y*edge+(d.seed>.775?14*U*t*t:1.4*U*t);
      if(y>edge)continue;
      if(angle!==prevAngle){
        for(let k=0;k<2;k++){
          const pole=k ? .907 : .487;
          const a=(pole*W-x)/rx,b=(py-y)/ry,r=a*a+b*b;
          if(r<.117||r>1)continue;
          const rel=Math.PI+Math.atan2(b,a);
          if(rel>=minAng-.009&&rel<=maxAng+.009){d.life=t+.085;break}
        }
      }
      const size=(1.5+5*d.seed*d.seed)*U*clamp(t*4)*clamp((d.life-t)*5);
      if(size>.6)c.drawImage(droplet,x-size*.5,y-size*.5,size,size*1.24);
    }
    prevAngle=angle;
    wiper(c,W*.487,py,U,angle,rx,ry);
    wiper(c,W*.907,py,U,angle,rx,ry);
    c.save();c.setTransform(1,0,0,1,0,0);c.drawImage(fixed,0,0);c.restore();
    rearView(c,mirror,W,H,U);
    c.save();c.translate(X,Y);c.scale(U,U);
    const v=Math.abs(speed), accelerating=gas ?? (v>prevSpeed && !brake);
    const gear=transmission?.gear??1;
    const demand=(864+clamp(v/streetLimit(gear))*4980+(accelerating?544:0)+(drift?630:0))/8000;
    rpm=entering ? demand : rpm+(demand-rpm)*(1-Math.exp(-dt*9));
    prevSpeed=v;
    dials(c,speed,gear,rpm,brake);
    turn+=(clamp(steer,-1,1)*.65-turn)*(1-Math.exp(-12*dt));
    arm(c,-1,turn,(H-Y)/U);arm(c,1,turn,(H-Y)/U);
    c.rotate(turn);c.drawImage(wheel,-276,-276,552,552);
    c.restore();
  };
}
