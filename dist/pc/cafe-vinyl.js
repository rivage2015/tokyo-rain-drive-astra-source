// All measurements in the café frame, before the floor lift.
// The lacquer reflects the room, so only the printed paper, runout and
// platter marks follow the spindle. No per-frame canvas work or alpha layers.
const tau=2*Math.PI
const {cos,sin}=Math
const white=0xffffff,black=0x14151b,walnut=0x75432a,brass=0xc9955a

function studioArt(texture,pc){
 function paint(id,w,h,draw){
  const scale=pc?1:.625
  texture(id,Math.round(w*scale),Math.round(h*scale),g=>{
   let seed=2718
   const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
   g.scale(scale,scale)
   function rect(x,y,a,b,c){g.fillStyle=c;g.fillRect(x,y,a,b)}
   function line(x,y,u,v,c,d=1){
    g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.strokeStyle=c;g.lineWidth=d;g.stroke()
   }
   function arc(x,y,r,c,d=0,start=0,end=tau){
    g.beginPath();g.arc(x,y,r,start,end)
    if(d){g.lineWidth=d;g.strokeStyle=c;g.stroke()}
    else{g.fillStyle=c;g.fill()}
   }
   function ramp(p,stops){stops.forEach((c,i)=>p.addColorStop(i/(stops.length-1),c));return p}
   const grad=(x,y,u,v,...stops)=>ramp(g.createLinearGradient(x,y,u,v),stops)
   const pool=(x,y,r,...stops)=>ramp(g.createRadialGradient(x,y,0,x,y,r),stops)
   function type(t,x,y,font,c){
    g.textAlign='center';g.textBaseline='middle';g.font=font;g.fillStyle=c;g.fillText(t,x,y)
   }
   draw({g,random,rect,line,arc,grad,pool,type})
  })
 }
 paint('hifiGrain',384,256,({random,rect,line,grad})=>{
  rect(0,0,384,256,grad(0,0,30,256,'#c88144','#9d552b','#834427','#68341f','#301919'))
  for(let j=0;j<350;j++){
   const y=random()*256,k=random()*9,c=j%3?'#33130d3d':'#f5b97140'
   for(let x=0;x<384;x+=32){
    const v=u=>y+Math.sin(u/83+k)*3+Math.cos(u/32+y*.08)*1.25
    line(x,v(x),x+32,v(x+32),c,random()*1.6)
   }
  }
 })
 paint('hifiGrooves',768,768,({g,random,rect,arc,grad})=>{
  rect(0,0,768,768,grad(0,0,230,768,'#100e11','#252337','#100f15','#14171c'))
  // Split reflections of the two pendants. Vary each shoulder separately.
  if(g.createConicGradient){
   const p=g.createConicGradient(-.4,384,384)
   const colors=['#131216','#322632','#161317','#2f2221','#89644e','#edc48e','#825a47','#37292b','#181622','#161317','#16141c','#252123','#100f17','#392e2b','#726272','#9da8bd','#685d60','#292633','#12141c','#302429','#131216']
   colors.forEach((c,i)=>p.addColorStop(i/(colors.length-1),c));rect(0,0,768,768,p)
  }
  for(let r=142;r<380;r+=(pc?3.2:5.2)){
   arc(384,384,r,'#00000c4a',1.5)
   arc(384,384,r+.97,'rgba(255,231,206,'+(.03+.11*random())+')',1)
  }
  for(const r of [142,193,249,299,342,376]){
   arc(384,384,r,'#00000ca0',5);arc(384,384,r+2,'#fffbe06b',1.4)
  }
  arc(384,384,383,'#111016',6)
 })
 paint('hifiLabel',320,320,({g,arc,rect,type,line,grad})=>{
  rect(0,0,320,320,grad(0,32,310,250,'#211821','#0b111b','#271e24'))
  arc(160,160,151,'#6f5850',1.8)
  arc(160,160,135,'#e9b46c')
  arc(160,160,130,'#862720')
  arc(160,160,127,'#b52f22')
  // A cut-paper moon crossing an off-centre stripe makes even the small
  // mobile label read as rotating, without a flashing high contrast wedge.
  g.save();g.clip()
  arc(122,149,125,'#ffe6ae')
  arc(82,130,106,'#bd3421')
  for(let i=0;i<6;i++)line(12,204+7*i,287,204+7*i,'#8a271e',2)
  type('G I N Z A',126,91,'bold 33px Georgia,serif','#ffe8af')
  type('Midnight',121,124,'italic 32px Georgia,serif','#ffdeb1')
  type('A',61,166,'bold 31px Georgia,serif','#ffe2a7')
  type('33⅓',239,165,'bold 18px Georgia,serif','#562119')
  type('S T E R E O',154,256,'bold 13px sans-serif','#ffe8b8')
  g.restore()
  arc(160,160,36,'#732421',2);arc(160,160,32,'#ffe8ac',1.8)
  arc(160,160,143,'#a39483',2.2,.23,.88)
 })
 paint('hifiDeck',640,480,({rect,arc,grad,pool,type,line})=>{
  rect(0,0,640,480,grad(44,0,535,480,'#544741','#2f292b','#191b20','#51433c'))
  arc(292,245,257,pool(292,245,257,'#08080a','#09080a','#07070a','#00000000'))
  arc(577,104,92,pool(577,104,92,'#060609','#060609c0','#06060900'))
  arc(36,425,48,pool(36,425,48,'#08080a','#08080acc','#08080a00'))
  arc(46,448,36,pool(46,448,36,'#ee611b9a','#ee611b43','#ee611b00'))
  for(const x of [15,625])for(const y of [15,465]){
   arc(x,y,6,'#0d0c12');arc(x,y,4,'#95816d');line(x-2,y-1,x+2,y+1,'#15151c',2)
  }
  rect(572,198,3,144,'#090910');rect(575,198,1,144,'#d1b089')
  for(let i=0;i<=10;i++)line(551,204+13*i,i%5?558:565,204+13*i,'#ddc391',1.6)
  type('NOCTURNE',549,439,'bold 13px Georgia,serif','#f0c588')
  type('DIRECT DRIVE',549,454,'9px sans-serif','#efd2a1')
  type('33',86,441,'bold 12px sans-serif','#ffb656')
  type('45',115,441,'12px sans-serif','#d9c196')
 })
 paint('hifiVU',384,192,({rect,line,grad,pool,type,arc})=>{
  rect(0,0,384,192,grad(0,0,0,192,'#a84712','#ffaf32','#f99b29','#de660e','#7b2e08'))
  rect(0,0,384,192,pool(192,68,190,'#fff9bd','#ffe686b0','#ffac4500'))
  const x=192,y=192,ink='#4c2513'
  for(let j=0;j<=32;j++){
   const a=(j-16)*.048,r=j%4?169:159,c=j>=24?'#c02a12':ink
   line(x+r*sin(a),y-r*cos(a),x+178*sin(a),y-178*cos(a),c,j%4?1.5:3)
   if(j%4===0)type(['−20','10','7','5','3','1','0','1','3'][j/4],x+144*sin(a),y-144*cos(a),'bold 16px sans-serif',c)
  }
  arc(x,y,122,ink,3,-Math.PI/2-.76,-Math.PI/2+.38)
  arc(x,y,122,'#bc2914',7,-Math.PI/2+.38,-Math.PI/2+.76)
  type('VU',192,108,'bold 28px Georgia,serif',ink)
  type('L E V E L',192,139,'11px sans-serif',ink)
  line(2,4,382,4,'#ffe685',4)
  rect(0,0,384,32,grad(0,0,0,32,'#42170990','#6e2d0d00'))
  rect(0,0,384,192,grad(0,0,384,0,'#4a1d1260','#4a1d1200','#4a1d1200','#4a1d1260'))
 })
 paint('hifiBaffle',480,800,({rect,arc,line,grad,pool,type,random})=>{
  rect(0,0,480,800,grad(0,0,220,800,'#3c3029','#191617','#100f13'))
  for(let j=0;j<1750;j++)rect(random()*480,random()*800,1,3,'#f9cb7a17')
  for(const x of [18,462])for(const y of [18,388,782]){
   arc(x,y,6,'#0e0b0c');arc(x,y,4,'#907966');line(x-2,y-2,x+2,y+2,'#352a25',2)
  }
  // Polished phase plug above a flared rectangular horn.
  const gold=grad(165,22,289,100,'#a56a2e','#ffd992','#55351c','#b98546','#4d3226')
  arc(240,81,69,gold);arc(240,81,65,'#1f1817')
  arc(240,81,58,gold);arc(240,81,56,pool(240,81,56,'#090809','#342018','#94623b','#31211b'))
  arc(240,81,23,pool(233,69,34,'#fff2c2','#e9ad60','#412416','#180f12'))
  for(let j=0;j<8;j++)arc(240,81,27+3*j,'#281812af',1.7)
  rect(32,52,108,40,gold)
  type('NOCTURNE',86,68,'bold 15px Georgia,serif','#201610')
  type('M O N I T O R',86,82,'8px sans-serif','#321917')
  rect(350,52,91,40,'#181416')
  for(const x of [369,395,421])arc(x,72,9,gold)
  for(const x of [65,415]){
   arc(x,380,28,'#0b090b');arc(x,380,25,'#756459');arc(x,380,23,'#08080c')
  }
 })
 paint('hifiCone',448,448,({arc,grad,pool,rect,line})=>{
  rect(0,0,448,448,'#171419')
  const trim=grad(78,20,312,408,'#84562f','#ffd995','#7e6644','#2e2822','#dcad75','#624029')
  const dome=pool(206,197,95,'#857062','#342b2a','#171519','#070811')
  arc(224,224,224,trim);arc(224,224,219,'#131117');arc(224,224,206,'#69554b')
  arc(224,224,202,'#0b0a0d')
  for(let j=0;j<8;j++){
   const a=j*tau/8,x=224+212*cos(a),y=224+212*sin(a)
   arc(x,y,5,'#947964');line(x-2,y+2,x+2,y-2,'#140f0f',2)
  }
  for(const r of [196,189,182])arc(224,224,r,'#383030',3)
  arc(224,224,176,grad(100,50,272,400,'#393137','#776759','#c3a883','#ad8b65'))
  arc(224,224,176,pool(224,224,176,'#0b0a0c','#281616cc','#37231b24','#2c1c1803'))
  for(let r=68;r<176;r+=6){
   arc(224,224,r,'#271a1750',2);arc(224,224,r+2,'#fff1c124',1.5)
  }
  arc(224,224,67,'#181417');arc(224,224,62,dome)
 })
}

export function cafeVinyl({face,box,turn,shade,texture,animate,pc}){
 studioArt(texture,pc)
 const fine=pc?48:28,round=pc?16:10
 function front(x,X,y,Y,z,c,id){face([x,y,z],[X,y,z],[X,Y,z],[x,Y,z],c,id)}
 function top(x,X,z,Z,y,c,id){face([x,y,Z],[X,y,Z],[X,y,z],[x,y,z],c,id)}
 // A radial UV patch with optional depth profile. The shared edge of each
 // pair of sectors is sufficient to map the centre without a singular quad.
 function patch(n,at,id,profile){
  const point=(j,r,d)=>at(r*cos(tau*j/n),r*sin(tau*j/n),d)
  const uv=(j,r)=>[.5+.499*r*cos(tau*j/n),.5+.499*r*sin(tau*j/n)]
  for(let k=1;k<profile.length;k++){
   const [r,d]=profile[k-1],[R,D]=profile[k]
   for(let j=0;j<n;j+=r?1:2){
    const a=j+1,b=r?j+1:j+2
    face(point(j,r,d),point(j,R,D),point(a,R,D),point(b,r||R,r?d:D),
     white,id,[uv(j,r),uv(j,R),uv(a,R),uv(b,r||R)])
   }
  }
 }
 // Angled speaker enclosures. The horn and each roll of the woofer have
 // physical depth, so both read clearly when passing the end of the bar.
 function monitor(side){
  const a=-side*.225,x=side*1.92,z=-7.46
  const pos=(u,y,v)=>[x+cos(a)*u+sin(a)*v,y,z+cos(a)*v-sin(a)*u]
  function wall(u,U,y,Y,v,c,id,V=v){
   face(pos(u,y,v),pos(U,y,V),pos(U,Y,V),pos(u,Y,v),c,id)
  }
  function rim(l,r,y,Y,v,L,R,b,t,w,c){
   const A=pos(l,y,v),B=pos(r,y,v),C=pos(r,Y,v),D=pos(l,Y,v)
   const E=pos(L,b,w),F=pos(R,b,w),G=pos(R,t,w),H=pos(L,t,w)
   face(A,B,F,E,c);face(B,C,G,F,shade(c,.66))
   face(C,D,H,G,shade(c,.4));face(D,A,E,H,shade(c,.84))
  }
  wall(-.416,.416,0,1.09,-.045,0x825545,'hifiGrain')
  wall(-.416,-.416,0,1.09,-.36,0x754c40,'hifiGrain',-.045)
  wall(.416,.416,0,1.09,-.045,0x754c40,'hifiGrain',-.36)
  wall(-.421,.421,.98,1.05,-.043,black)
  wall(-.421,.421,1.034,1.048,-.042,brass)
  for(const d of [-1,1])wall(d*.483,d*.483,1.06,2.69,-.36,0xd1aea0,'hifiGrain',0)
  face(pos(-.483,2.69,0),pos(.483,2.69,0),pos(.483,2.69,-.36),pos(-.483,2.69,-.36),white,'hifiGrain')
  wall(-.483,.483,1.06,2.69,0,white,'hifiGrain')
  rim(-.479,.479,1.066,2.684,.003,-.454,.454,1.09,2.66,.017,0xc2854c)
  rim(-.454,.454,1.09,2.66,.017,-.446,.446,1.10,2.65,.018,0xf7bf75)
  rim(-.446,.446,1.10,2.65,.018,-.435,.435,1.12,2.63,.004,0x6c4331)
  wall(-.436,.436,1.118,2.632,.004,white,'hifiBaffle')
  patch(fine,(u,v,d)=>pos(.389*u,1.553-.389*v,d),'hifiCone',
   [[0,.068],[.29,.014],[.785,.079],[.86,.091],[1,.057]])
  for(let j=0;j<fine;j++){
   const p=(k,d)=>pos(.389*cos(tau*k/fine),1.553-.389*sin(tau*k/fine),d)
   face(p(j,.004),p(j+1,.004),p(j+1,.057),p(j,.057),0x221e23)
  }
  wall(-.369,.369,2.002,2.315,.012,black)
  rim(-.396,.396,1.986,2.329,.016,-.377,.377,2.005,2.310,.067,brass)
  rim(-.377,.377,2.005,2.310,.067,-.36,.36,2.021,2.294,.069,0x3e2c22)
  rim(-.36,.36,2.021,2.294,.069,-.214,.214,2.106,2.21,.013,0xb47a48)
  for(let i=-3;i<=3;i++){
   const u=i*.083,U=i*.044
   face(pos(u,2.037,.062),pos(U,2.106,.014),pos(U,2.21,.014),pos(u,2.279,.062),0x483126)
   wall(u-.0035,u+.0035,2.037,2.279,.063,0xe4b57d)
  }
  for(let j=-1;j<=1;j++)wall(-.34,.34,2.155+j*.053,2.16+j*.053,.07,0xe3a570)
 }
 monitor(-1);monitor(1)

 // Walnut plinth, rubber suspension, lacquered face and brushed metal rim.
 function cabinet(x,X,z,Z,y){
  box(x+.014,X-.014,1.122,1.144,z+.012,Z-.012,black)
  box(x,X,1.14,y,z,Z,walnut,0x281f1d)
  for(const u of [x-.001,X+.001])face([u,1.14,z],[u,1.14,Z],[u,y,Z],[u,y,z],0x9d9d9d,'hifiGrain')
  front(x,X,1.14,y,Z+.001,white,'hifiGrain')
  front(x,X,y-.008,y-.005,Z+.002,0xdda766)
  top(x,X,z,Z,y+.001,white,'hifiGrain')
 }
 cabinet(-.339,.229,-5.962,-5.478,1.187)
 top(-.326,.216,-5.95,-5.49,1.189,white,'hifiDeck')
 const x=-.075,z=-5.72
 turn(x,z,[[1.189,.194],[1.195,.204,black],[1.202,.204,0xd6b078],
  [1.218,.204,0x464145],[1.222,.204,0xd7c1a4],[1.222,.2,0x968169],[1.227,.2,black],
  [1.227,0,black]],fine)
 patch(fine,(u,v)=>[x+.198*u,1.229,z+.198*v],'hifiGrooves',[[0,0],[1,0]])
 animate('disc',()=>{
  patch(fine,(u,v)=>[x+.071*u,1.231,z+.071*v],'hifiLabel',[[0,0],[1,0]])
  // The bright strobe marks sit just proud of the dark platter.
  const n=pc?96:48
  for(let i=0;i<n;i++){
   const p=(k,y)=>[x+.205*cos(tau*k/n),y,z+.205*sin(tau*k/n)]
   face(p(i,1.207),p(i+.53,1.207),p(i+.53,1.214),p(i,1.214),0xdbc7ad)
  }
 })
 turn(x,z,[[1.231,.005],[1.243,.005,0xb6aea5],[1.244,0,0xffe5b6]],round)
 turn(-.295,-5.535,[[1.189,.029],[1.196,.029,black],[1.202,.025,0xe5c8a4],[1.202,0,0xac9b83]],round)
 top(-.306,-.284,-5.536,-5.534,1.203,0x524033)
 top(-.30,-.29,-5.531,-5.529,1.203,0x524033)
 front(-.319,-.288,1.156,1.161,-5.475,0xff8131)
 box(-.261,-.245,1.19,1.194,-5.516,-5.506,0xdca26e,0xff8125)
 box(.148,.187,1.189,1.2,-5.698,-5.674,black,0xbdad9a)

 // Machined pivot and a tapered tube with a dark underside, highlight strip
 // and counterweight. Stylus touches the lead-in at [.083,1.229,-5.623].
 const ax=.161,az=-5.852
 turn(ax,az,[[1.189,.046],[1.201,.046,black],[1.205,.042,brass],
  [1.21,.042,black],[1.219,.033,0x5a4942],[1.219,.024,0xe9d7bc],
  [1.267,.024,black],[1.269,.028,0xcf9a5d],[1.281,.028,0xcab7a5],
  [1.282,0,0xe4dac5]],round)
 animate('arm',()=>{
  function tube(a,b,r,R,metal,n=8){
   const [u,y,v]=a,[U,Y,V]=b
   const h=Math.atan2(U-u,V-v)
   const p=([x,y,z],s,k)=>[x+s*cos(h)*cos(k*tau/n),y+s*sin(k*tau/n),z-s*sin(h)*cos(k*tau/n)]
   for(let i=0;i<n;i++){
    const t=.32+.67*Math.max(0,cos((i+.5)*tau/n-2))
    face(p(a,r,i),p(a,r,i+1),p(b,R,i+1),p(b,R,i),shade(metal,t))
   }
  }
  const silver=0xfff1dd
  tube([.172,1.275,-5.921],[ax,1.275,az],.008,.008,silver)
  tube([.172,1.275,-5.921],[.172,1.275,-5.92],0,.021,black,round)
  tube([.172,1.275,-5.92],[.166,1.275,-5.888],.021,.021,0xc4b9a9,round)
  tube([.167,1.275,-5.893],[.166,1.275,-5.886],.022,.022,0xffc678,round)
  tube([.166,1.275,-5.886],[.165,1.275,-5.884],.022,0,black,round)
  turn(ax,az,[[1.28,.017],[1.289,.017,black],[1.289,0,brass]],round)
  tube([ax,1.275,az],[.136,1.268,-5.695],.008,.006,silver)
  tube([.136,1.268,-5.696],[.102,1.262,-5.643],.006,.006,silver)
  tube([.108,1.262,-5.652],[.091,1.26,-5.63],.011,.011,0xdb9953)
  box(.071,.105,1.254,1.266,-5.65,-5.609,0x252328,0x4c4850)
  for(const u of [.08,.095])top(u-.0025,u+.0025,-5.627,-5.622,1.267,0xc9baa5)
  box(.079,.094,1.237,1.254,-5.637,-5.616,0xb42a1d,0x781810)
  box(.082,.085,1.229,1.237,-5.626,-5.622,0xffe0a7)
  tube([.098,1.262,-5.632],[.13,1.272,-5.623],.002,.002,silver,6)
 })

 // Double VU integrated amplifier. Each pivot drives a single rigid needle.
 cabinet(-.81,-.36,-5.923,-5.51,1.285)
 front(-.796,-.374,1.145,1.28,-5.508,0x40352b)
 front(-.792,-.378,1.148,1.278,-5.507,0x171418)
 top(-.79,-.38,-5.908,-5.524,1.287,0x302b2a)
 for(let j=0;j<17;j++){
  const v=-5.88+j*.015
  top(-.764,-.406,v,v+.008,1.288,0x0e0e13)
 }
 for(const [u,group] of [[-.672,'meterL'],[-.498,'meterR']]){
  front(u-.082,u+.082,1.184,1.27,-5.506,brass)
  front(u-.079,u+.079,1.187,1.266,-5.505,white,'hifiVU')
  animate(group,()=>{
   face([u-.0017,1.187,-5.504],[u+.0017,1.187,-5.504],[u+.0006,1.261,-5.504],
    [u-.0006,1.261,-5.504],0x25191b)
  })
  front(u-.012,u+.012,1.185,1.194,-5.503,0x322724)
 }
 for(const [u,r] of [[-.763,.016],[-.713,.011],[-.67,.011],[-.626,.011],[-.454,.016],[-.403,.02]]){
  const p=(j,s,v)=>[u+s*cos(tau*j/round),1.165+s*sin(tau*j/round),v]
  for(let j=0;j<round;j++){
   const c=.54+.45*cos(tau*j/round-2.4)
   face(p(j,r,-5.506),p(j+1,r,-5.506),p(j+1,r,-5.489),p(j,r,-5.489),shade(0xffdfa7,c))
   face(p(j,r,-5.489),p(j+1,r,-5.489),p(j+1,0,-5.489),p(j,0,-5.489),shade(0xf8d6ae,.6+.35*sin(tau*j*2/round)))
  }
  front(u-.001,u+.001,1.166,1.165+.87*r,-5.488,0x51352b)
 }
 front(-.583,-.511,1.162,1.165,-5.505,0xdda25e)
 front(-.41,-.403,1.254,1.26,-5.505,0xff7428)
}
