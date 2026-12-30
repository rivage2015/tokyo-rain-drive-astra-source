// Seated diner under the kebab awning. Local +Z faces the street.
export function diner(o,texture){
 const Q=o.quad,B=o.box,{sin,cos,PI}=Math
 const navy=0x172e55,cotton=0xf5eee0,rubber=0x161a23,metal=0xa4b4bf,frame=0x222735,skin=0xe7ac82,hair=0x28232a
 function shade(c,f){return (Math.min(255,Math.round((c>>16)*f))<<16)|(Math.min(255,Math.round((c>>8&255)*f))<<8)|Math.min(255,Math.round((c&255)*f))}
 // Each horizontal ring has its own centre and elliptical radii.
 function loft(x,z,rows,c,n=12){
  const ring=([h,w,d,shift=0,dx=0])=>Array.from({length:n},(_,i)=>[x+dx+w*sin(i*2*PI/n),h,z+shift+d*cos(i*2*PI/n)])
  let low=ring(rows[0])
  for(let j=1;j<rows.length;j++){
   const high=ring(rows[j])
   for(let i=0;i<n;i++){
    const k=(i+1)%n
    Q(low[i],low[k],high[k],high[i],shade(typeof c==='function'?c(j,i):c,.87+.13*cos((i+1.8)*2*PI/n)))
   }
   low=high
  }
 }
 function oval(x,y,z,w,h,d,c,n=8){
  loft(x,z,[-1,-.72,0,.72,1].map(t=>[y+h*t,w*Math.sqrt(1-t*t),d*Math.sqrt(1-t*t)]),c,n)
 }
 function tube(a,b,r,c,t=r,n=7){
  const [x,y,z]=b.map((v,i)=>v-a[i]),len=Math.hypot(x,y,z),h=Math.hypot(x,z)
  const u=h?[-z/h,0,x/h]:[1,0,0],v=[y*u[2]/len,(z*u[0]-x*u[2])/len,-y*u[0]/len]
  const p=(pt,i,w)=>pt.map((q,k)=>q+w*(u[k]*cos(i*2*PI/n)+v[k]*sin(i*2*PI/n)))
  for(let i=0;i<n;i++)Q(p(a,i,r),p(a,i+1,r),p(b,i+1,t),p(b,i,t),shade(c,.87+.13*cos(i*2*PI/n)))
 }
 function wheel(x,y,z,r,w,c,n){
  const point=(i,R,s)=>[x+s*w,y+R*cos(i*2*PI/n),z+R*sin(i*2*PI/n)]
  for(let i=0;i<n;i++){
   Q(point(i,r,-1),point(i+1,r,-1),point(i+1,r,1),point(i,r,1),shade(c,.81+.18*cos(i*2*PI/n)))
   for(const s of [-1,1])Q(point(i,r,s),point(i+1,r,s),point(i+1,r-w*1.65,s),point(i,r-w*1.65,s),c)
  }
 }
 // Two open foot loops, satin-black tubing and scissor braces. Dimensions
 // inferred from the front view, adapted to the seated character.
 const pipe=0x151d2a,cloth=0x141926,edgeBlue=0x394559
 const rail=(points,r,col=pipe)=>{for(let i=1;i<points.length;i++)tube(points[i-1],points[i],r,col,r,8)}
 B(0,.412,.076,.45,.06,.435,cloth)
 B(0,.469,-.133,.414,.392,.026,cloth)
 for(let i=-6;i<6;i++){
  const point=(k,y)=>[.033*k,y,-.134-.045*(1-(k/6)**2)]
  Q(point(i,.483),point(i+1,.483),point(i+1,.867),point(i,.867),i%2?0x18212e:0x171f2b)
  tube(point(i,.868),point(i+1,.868),.005,edgeBlue)
 }
 // Actual open diamond net under the seat.
 for(let k of [-1,1])for(let i=-13;i<=13;i++){
  const intercept=i*.024,lo=Math.max(-.178,intercept-.148),hi=Math.min(.178,intercept+.148)
  const P=x=>[k*x,.174+.019*(x/.178)**2,.131+x-intercept]
  if(hi>lo)tube(P(lo),P(hi),.0016,pipe,.0016,3)
 }
 B(0,.17,.287,.385,.024,.011,cloth)
 for(let k of [-1,1]){
  const x=k*.273,f=k*.206
  wheel(x,.312,0,.312,.014,0x191e28,48)
  wheel(x,.312,0,.291,.008,0x78869a,48)
  wheel(x+.038*k,.312,0,.271,.011,pipe,48)
  wheel(x+.045*k,.312,0,.276,.002,0x546272,48)
  for(let i=0;i<24;i++){
   const a=2*PI*i/24
   const p=[x,.312+.287*cos(a),.287*sin(a)]
   tube([x+.012*k,.312+.016*cos(a+.4),.016*sin(a+.4)],p,.0018,0x8995a1,.0018,3)
   if(i%4===0)tube(p,[x+.038*k,.312+.271*cos(a),.271*sin(a)],.005,pipe)
  }
  tube([k*.196,.312,0],[k*.304,.312,0],.032,pipe)
  oval(.306*k,.312,0,.011,.016,.016,metal)
  rail([[f,.31,0],[f,.412,-.122],[f,.85,-.157],[f,.908,-.169],[f,.928,-.195],[f,.928,-.245]],.013)
  tube([f,.928,-.205],[f,.928,-.326],.018,rubber)
  tube([f,.39,-.135],[f,.408,.302],.015,pipe)
  tube([f,.31,0],[f,.261,.335],.016,pipe)
  rail([[f,.408,.285],[f,.391,.326],[f,.36,.353],[f,.102,.416]],.014)
  tube([f,.249,.376],[f,.09,.416],.012,pipe)
  for(let h of [.139,.167])tube([f-.016,h,.41],[f+.016,h,.41],.005,metal)
  rail([[f,.096,.42],[k*.185,.096,.423],[k*.02,.096,.427]],.011)
  rail([[k*.164,.096,.423],[k*.164,.096,.493],[k*.157,.096,.523],[k*.14,.096,.542],[k*.119,.096,.55],[k*.019,.096,.55]],.01)
  for(let z of [.426,.55])tube([k*.019,.096,z],[k*.026,.096,z],.011,edgeBlue)
  tube([f,.286,.32],[k*.24,.143,.341],.018,pipe)
  const fork=.247*k
  wheel(fork,.063,.373,.062,.019,rubber,24)
  wheel(fork,.063,.373,.037,.02,pipe,20)
  for(let j of [-1,1])tube([fork+j*.026,.146,.34],[fork+j*.026,.063,.373],.009,pipe)
  tube([fork-.034,.063,.373],[fork+.034,.063,.373],.006,metal)
  rail([[f,.67,-.132],[k*.242,.72,-.105],[k*.262,.72,-.048]],.014)
  tube([k*.262,.72,-.05],[k*.272,.72,.109],.021,rubber)
  tube([k*.272,.72,.11],[k*.272,.72,.115],.014,0x687989)
  tube([k*.262,.72,-.052],[k*.262,.72,-.038],.023,metal)
  for(let z of [.015,.245]){
   tube([k*.19,.397,z],[-k*.19,.208,z+.004],.011,pipe)
   tube([0,.303,z-.014],[0,.303,z+.018],.007,metal)
  }
  tube([k*.188,.198,-.022],[k*.188,.198,.288],.014,pipe)
  B(.25*k,.497,.244,.031,.023,.05,0x1f2532)
  if(k<0)B(.25*k,.521,.247,.018,.005,.033,0xb13021)
  // Trouser fabric at bent knees, ankle cuffs, sneakers with contrasting soles.
  const leg=.106*k
  tube([leg,.554,.034],[leg,.527,.405],.096,0xc4aa82,.077,10)
  loft(leg,.411,[[.20,.067,.068],[.239,.073,.079],[.25,.065,.072],[.29,.074,.077],[.42,.083,.081],[.518,.087,.088],[.58,.075,.073],[.609,.04,.03]],j=>j===2?0x887557:0xcbb38f)
  loft(leg,.485,[[.107,.066,.129],[.133,.073,.136],[.17,.069,.13],[.209,.061,.082,-.04],[.219,.056,.062,-.065]],j=>j===1?cotton:0x233346)
  for(let i=0;i<3;i++)B(leg,.189-i*.007,.51+i*.019,.075,.008,.009,cotton)
 }
 // Navy Breton shirt wraps around the body and sleeves.
 const stripes=(j)=>j%2?navy:cotton
 const rows=Array.from({length:17},(_,i)=>[.546+i*.032+(i%2?.009:0),.165+.009*sin(i*.31),.119+.014*sin(i*.33),.004*i])
 rows.push([1.089,.128,.101,.066],[1.105,.074,.078,.07])
 loft(0,.031,rows,stripes,18)
 loft(0,.105,[[1.067,.076,.076],[1.097,.082,.079],[1.11,.073,.069],[1.149,.06,.06]],j=>j===3?skin:navy)
 for(const k of [-1,1]){
  loft(.184*k,.068,Array.from({length:10},(_,i)=>[.79+.032*i-(i%2?.008:0),.056*(i===9?.25:1),.065,.123-.013*i,-k*.003*i]),j=>stripes(j+1))
 }
 // Zipped navy crossbody and heather lap pouch
 loft(0,.32,[[.595,.126,.056],[.612,.177,.092],[.696,.174,.09],[.717,.149,.068],[.721,.003,.003]],0x797882,16)
 loft(0,.228,[[.672,.139,.06],[.694,.164,.08],[.817,.147,.074],[.847,.127,.059],[.849,.002,.002]],0x242941,16)
 for(let i=0;i<3;i++){
  const y=.716+.042*i,z=.313-.005*i
  B(0,y,z,.217,.033,.016,0x343950)
  B(0,y+.014,z+.01,.208,.004,.003,0x868492)
  B(-.095+.038*i,y+.006,z+.014,.009,.019,.005,metal)
 }
 B(.026,.684,.411,.19,.005,.004,frame)
 const strap=[[.121,1.088,.042],[.124,1.087,.132],[.115,1.022,.188],[.108,.888,.205],[.106,.817,.285]]
 for(let i=1;i<strap.length;i++){
  const a=strap[i-1],b=strap[i],edge=([x,y,z])=>[x+.032,y,z]
  Q(a,b,edge(b),edge(a),0x363643)
 }
 // Rolled yellow neckerchief with the knot just off centre.
 const lemon=0xffdf24,goldFold=0xe7a90b
 loft(0,.108,[[1.059,.131,.111,.006],[1.072,.139,.114,.004],
  [1.089,.115,.105],[1.097,.116,.104],[1.117,.1,.084],[1.123,.086,.079]],
  j=>[0,goldFold,lemon,0xf8c511,0xffe345,lemon][j],24)
 for(let k of [-1,1]){
  rail([[k*.096,1.112,.13],[k*.094,1.077,.194],[.036+k*.018,1.031,.234]],.019,lemon)
  rail([[k*.096,1.112,.143],[k*.094,1.077,.211],[.036+k*.018,1.031,.251]],.004,0xfff27b)
 }
 oval(.036,1.031,.238,.032,.027,.03,0xffd617,12)
 for(const k of [-1,1]){
  const flap=(t,u)=>[.036+k*.043*t+.021*u*(1-.38*t),
   1.03-(k<0?.106:.078)*t+.009*u*k,
   .237+.019*sin(t*PI)+.012*t-.01*u*u-.014*t*(k+1)]
  for(let j=0;j<3;j++)for(let u of [-1,0]){
   const t=j/3,h=(j+1)/3
   Q(flap(t,u),flap(t,u+1),flap(h,u+1),flap(h,u),u<0?0xffec56:0xffca0a)
  }
 }
 // Head inclined toward the pita.
 loft(0,.155,[[1.103,.035,.045,.046],[1.127,.073,.079,.025],[1.181,.103,.111,.011],[1.248,.12,.12],[1.315,.115,.116,-.009],[1.367,.058,.072,-.017]],skin,18)
 loft(0,.138,[[1.277,.125,.123],[1.323,.123,.134,-.003],[1.37,.093,.104,-.012],[1.394,.046,.051,-.017],[1.398,0,0,-.02]],hair,18)
 for(let i=-3;i<=3;i++){
  const x=i*.025,z=.268-.006*i*i
  Q([x-.021,1.32,z],[x+.022,1.32,z],[x+.008,1.298,z+.002],[x-.032,1.272-.003*i,z+.001],i%2?hair:0x362e31)
 }
 for(const k of [-1,1]){
  oval(.116*k,1.209,.141,.02,.036,.024,skin)
  oval(.111*k,1.266,.13,.018,.057,.069,hair)
  tube([.026*k,1.256,.275],[.071*k,1.252,.253],.0055,hair,.003)
  tube([.026*k,1.232,.275],[.049*k,1.238,.269],.0048,hair)
  tube([.049*k,1.238,.269],[.069*k,1.23,.256],.0046,hair)
  oval(.07*k,1.209,.253,.02,.007,.005,0xd98e76)
 }
 oval(0,1.205,.277,.017,.023,.017,0xd99b76)
 oval(0,1.163,.271,.034,.011,.006,0x793d38)
 // One hand wraps the sleeve, the other steadies the pita from below.
 for(const k of [-1,1]){
  const palm=[k*.069,k<0?1.011:.935,k<0?.359:.372]
  const elbow=[k*.188,.785,.198]
  oval(...elbow,.049,.056,.054,navy)
  const along=t=>elbow.map((v,i)=>v+(palm[i]-v)*t)
  for(let j=0;j<8;j++)tube(along(j*.105),along((j+1)*.105),.051-.0016*j,j%2?cotton:navy,.049-.0016*j,10)
  tube(along(.84),palm,.043,frame,.041,10)
  oval(...palm,.041,.059,.04,0xbdb7aa)
  oval(palm[0]+k*.024,palm[1],palm[2],.024,.052,.037,frame)
  for(let i=0;i<4;i++){
   const y=palm[1]-.034+i*.02
   tube([k*.084,y,.381],[k*(.031+.003*i),y+.007,.424],.011,skin,.009)
  }
  tube([k*.081,palm[1]+.02,.355],[k*.037,palm[1]+.059,.32],.016,skin,.013)
 }
 loft(0,.371,[[.877,.039,.035],[.958,.064,.051],[1.056,.095,.066,-.008],[1.074,.1,.067,-.009]],j=>j===2?0xf9f3de:0xc83c29)
 loft(0,.36,[[1.057,.088,.059],[1.103,.109,.072,-.009],[1.14,.103,.062,-.021],[1.155,.085,.05,-.027]],j=>j===3?0xffd186:0xc88335)
 for(let i=0;i<22;i++){
  const a=i*2.4,r=.08*Math.sqrt((i+.5)/22)
  oval(r*cos(a),1.154+.012*sin(i*5),.327+r*.6*sin(a),.022,.016,.019,[0x8e4823,0x94ae39,0xe34a22,0xf7dfaf,0xbd622f][i%5],6)
 }

 // Brakes, axle release, finger guards and seat sling.
 for(const k of [-1,1]){
  const x=.239*k
  tube([x,.43,.22],[x,.568,.194],.009,metal)
  tube([x,.568,.194],[x,.578,.139],.013,rubber)
  tube([.302*k,.312,0],[.32*k,.312,0],.012,0x8b929a)
  tube([x,.454,-.133],[x,.592,.003],.011,frame)
  for(let i=0;i<12;i++){
   const p=(j,r)=>[x,r*cos((j-6)*.104)+.312,r*sin((j-6)*.104)]
   Q(p(i,.316),p(i+1,.316),p(i+1,.264),p(i,.264),rubber)
  }

  B(.195*k,.29,.17,.022,.078,.095,0x171c27)
  B(.201*k,.34,.17,.019,.015,.073,metal)
  oval(.092*k,.576,.32,.076,.032,.066,0xb29973)
  tube([k*.079,.209,.455],[k*.135,.184,.517],.006,cotton)
  for(let i=0;i<3;i++){
   let a=k*(.101+.014*i)
   tube([a,.464,.513],[a,.466,.527],.004,0xb09574)
  }
  // Small cuff and sleeve folds, a bent thumb and a wrapper seam.
  tube([k*.182,.81,.201],[k*.179,.828,.197],.058,navy,.059,10)
  tube([k*.079,.969,.408],[k*.052,.993,.432],.008,0xf3b896)
 }
 for(let j=0;j<17;j++){
  const a=j*.354
  oval(.091*sin(a),1.144+.005*cos(4*a),.329+.05*cos(a),.011,.006,.005,0xe5a856,5)
 }
 for(let i=-3;i<=3;i++){
  const x=i*.016
  tube([x,.947,.412-.004*Math.abs(i)],[x*1.5,1.037,.423-.003*Math.abs(i)],.002,0xc2b19d,.001,4)
 }
 // Navy summer fedora: indented teardrop crown, curved brim, bound edge
 // and separate grosgrain band. All coordinates belong to the seated figure.
 texture?.('akNavyWeave',512,128,(g,w,h)=>{
  g.fillStyle='#929cc1';g.fillRect(0,0,w,h)
  for(let y=0;y<h;y+=4)for(let x=-4;x<w;x+=6){
   const u=x+3*((y/4)%2)
   g.fillStyle='#4c5577';g.fillRect(u,y,5,3)
   g.fillStyle='#dae0ed';g.fillRect(u,y,3,1)
  }
 })
 const N=40
 const ring=(rx,rz,h,turn=0,pinch=0)=>Array.from({length:N+1},(_,j)=>{
  const a=j*2*PI/N,s=sin(a),c=cos(a),cut=pinch*Math.exp(-((c-.77)**2)/.024)
  const x=s*(rx-cut),z=c*(rz-cut*.52)
  return [x,h-.112*z+.079*x+turn*(s*s-.68*c)+pinch*.3*Math.cos(a*2),.139+z]
 })
 function join(a,b,c,weave=false){
  for(let i=0;i<N;i++){
   const t=2*PI*(i+.5)/N
   const color=shade(c,.87+.11*cos(t-.6)+.026*cos(6*t))
   Q(a[i],a[i+1],b[i+1],b[i],color,weave?'akNavyWeave':null,
    [[i/N,.99],[(i+1)/N,.99],[(i+1)/N,.01],[i/N,.01]])
  }
 }
 const base=ring(.136,.145,1.307),rim=ring(.196,.212,1.312,.014),edge=ring(.196,.212,1.306,.014)
 join(base,rim,0xa4accb,true);join(rim,edge,0x30374f);join(edge,base,0x1c253d)
 const band=ring(.134,.142,1.35),mid=ring(.126,.137,1.394,0,.008)
 const top=ring(.112,.122,1.445,0,.018),fold=ring(.087,.103,1.447,0,.016)
 join(base,band,0x121b34);join(band,mid,0x838eaf,true);join(mid,top,0x939fbf,true)
 join(top,fold,0xbac2d9,true);join(fold,ring(.052,.077,1.425),0x414d6e)
 join(ring(.052,.077,1.425),ring(0,0,1.417),0x26324b)
 join(ring(.137,.146,1.313),ring(.136,.144,1.351),0x18223a)
 join(ring(.136,.144,1.351),ring(.135,.143,1.353),0x46506b)
 B(-.136,1.304,.107,.009,.033,.072,0x1a2441)
 B(-.142,1.307,.136,.006,.027,.018,0x27304a)
}
