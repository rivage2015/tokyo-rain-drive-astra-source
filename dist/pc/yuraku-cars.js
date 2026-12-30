// Local +u points towards Tokyo. Keep the original 20 m / phase travel
// (5.8 m/s). A 25 m car joins its neighbour after 1.25 phases.
export const railPhase=ms=>(ms*.00029)%1
const parts=new Map()
export const trainPart=id=>parts.get(id)
export function offset(ms,part){
 const cycles=ms*.00029
 return part.fast?-((Math.floor(cycles)%5+railPhase(ms))*.8)%1:railPhase(ms)
}
export function train({quad,texture},side){
 // Ginza approach is +v. Swap sides while preserving travel along -u.
 const fast=side===-1,W=fast?2500:2000,L=W/100
 const name=fast?'streetN700':'streetE235'
 function atlas(key,w,h,fn){
  const id=name+key
  parts.set(id,{fast,glass:key==='Glass'})
  texture(id,w,h,(g,width,height)=>{
   g.scale(width/W,height/400)
   const box=(x,y,w,h,c,r=0)=>{
    g.fillStyle=c
    if(!r){g.fillRect(x,y,w,h);return}
    g.beginPath();g.roundRect(x,y,w,h,r);g.fill()
   }
   const grad=(y,h,...cs)=>{
    const f=g.createLinearGradient(0,y,0,y+h)
    cs.forEach((c,i)=>f.addColorStop(i/(cs.length-1),c))
    return f
   }
   const path=(c,...p)=>{
    g.fillStyle=c;g.beginPath();g.moveTo(p[0],p[1])
    for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1])
    g.closePath();g.fill()
   }
   const label=(s,x,y,w,h,c)=>{
    g.font='bold '+h+'px sans-serif';g.textAlign='center';g.fillStyle=c;g.fillText(s,x,y,w)
   }
   fn(box,grad,path,label,g)
  })
  return id
 }
 const edge=-10+side*3.55
 const doors=fast?[100,2400]:[210,736,1264,1790]
 const windows=[]
 if(fast){
  for(let i=0;i<20;i++)windows.push([1250+(i-9.5)*104,54,126,78,17])
 }else{
  windows.push([84,89,103,113,7],[1916,89,103,113,7])
  for(let i=0;i<3;i++)for(const s of [-1,1])windows.push([473+527*i+s*88,165,103,113,7])
 }
 for(const x of doors)for(const d of fast?[0]:[-34,34])windows.push([x+d,fast?32:42,fast?121:98,fast?75:102,8])
 const shell=atlas('Shell',W,400,(b,f,p,t,g)=>{
  const metal=f(0,394,...(fast?['#46506a','#b8c7d7','#f4f6ff','#ceddeb','#e5edf5','#a6b5cb','#6d7892','#303b54']:['#1f2e42','#53637d','#acbdcf','#55637b','#8191a3','#c0cdda','#607088','#172237']))
  b(0,0,W,400,'#131c2a')
  for(let i=0;i<36;i+=5)b(i-18,35,2,325,'#394453')
  b(16,0,W-32,fast?384:326,metal,12)
  b(19,20,W-38,3,'#f2ffff');b(19,29,W-38,2,'#79879a')
  if(fast){
   // The express has a plum sash with fine brass inlays under the windows.
   b(16,224,W-32,37,f(224,37,'#a55667','#73344c','#4e2a47'))
   b(16,228,W-32,3,'#f3c182')
   for(let x=206;x<W-180;x+=104){
    p('#ffd59a',x-15,243,x,237,x+15,243,x,249)
    p('#713049',x-7,243,x,240,x+7,243,x,246)
   }
   b(20,312,W-40,2,'#73849e')
   for(let x=185;x<W-180;x+=131){b(x,315,1,66,'#56627a');b(x+13,324,23,3,'#515e77')}
   for(const x of [310,W-310]){
    b(x-119,329,238,58,'#1e2839',12)
    for(const d of [-68,68])for(const [r,c] of [[31,'#101722'],[24,'#515c6a'],[18,'#242c3d'],[7,'#89909c']])b(x+d-r,370-r,2*r,2*r,c,r)
   }
  }else{
   for(let y=52;y<312;y+=3)b(18,y,W-36,1,y%2?'#c3daed1a':'#11284214')
   for(let x=35;x<W-140;x+=179){
    p('#f1c88c1a',x,58,x+24,58,x+67,310,x+28,310)
    b(x+50,63,7,246,'#b7f3ff22')
   }
   b(16,41,W-32,6,'#e7be86')
   b(16,238,W-32,23,f(238,23,'#38718b','#235371','#193950'))
   b(16,264,W-32,5,'#e7be86')
   b(17,310,W-34,5,'#e2e5eb')
   for(let x=60;x<W-80;x+=105){
    b(x,329,92,53,'#303848',4);b(x,332,92,2,'#73839a')
    for(let k=0;k<7;k++)b(x+6,343+k*4,76,2,'#141d28')
   }
  }
  for(let i=0;i<doors.length;i++){
   const x=doors[i],w=fast?81:140,a=x-w/2
   b(a-4,65,w+8,247,'#283343',8);b(a-2,67,w+4,243,'#ebf6fc',7)
   b(a,68,w,241,fast?metal:f(68,241,'#285168','#5094a6','#35748b','#275470','#162e46'),6)
   if(!fast){
    // Fold the belt line into a pair of angled gold strokes at each door.
    for(const s of [-1,1]){
     const u=x+s*w/2
     p('#efc381',u,264,x,286,x,291,u,269)
     p('#a6ced1',u,251,x,273,x,275,u,253)
    }
    b(x-2,69,4,241,'#162a3a');b(x+2,70,1,239,'#b8dee1')
    for(const d of [-57,57])b(x+d,83,3,202,'#d8efff66')
    b(a-5,306,w+10,6,'#424956');b(a,306,w,2,'#eee9d3')
    b(a-32,71,25,24,'#25303c',2);t('07',a-20,89,21,15,'#ffda83')
    b(a+w+9,75,8,14,'#58313b',3)
   }else{
    b(x+48,94,26,28,'#5c2c41',4);t('4',x+61,116,22,22,'#ffda83')
    b(x-1,249,2,40,'#636b78');b(x-12,269,24,2,'#636b78')
   }
  }
  if(!fast){
   g.clearRect(0,0,15,400);g.clearRect(W-15,0,15,400)
   for(const x of [16,W-20])b(x,22,4,296,'#e1effd')
  }
  for(const [x,w,y,h,r] of windows){
   for(const [j,c] of [[6,'#f5ffff'],[5,'#526072'],[4,'#1a2537'],[1,'#34404a']])b(x-w/2-j,y-j,w+2*j,h+2*j,c,r+j)
   g.save();g.globalCompositeOperation='destination-out';b(x-w/2,y,w,h,'black',r);g.restore()
  }
  const x=fast?240:1000
  b(x-83,62,166,32,'#637084',4);b(x-81,63,162,29,'#071119',3)
  if(fast){
   t('特急',x-46,84,59,16,'#ffc155');t('新大阪',x+29,86,78,21,'#fafff4')
   t('宵風 04',W-211,106,81,19,'#632f45')
  }else{
   b(x-77,66,24,23,'#f1bf78',2);t('環',x-65,83,22,14,'#162a3a')
   t('山手線',x-10,86,69,22,'#ade5eb');t('外回り',x+51,84,45,14,'#fff8dc')
   t('雨凪 07',1096,290,92,14,'#2d3c4e')
  }
  for(let j=0;j<5;j++)b(x-78,68+j*5,155,.8,'#07111977')
  for(const a of [21,W-25]){b(a,37,3,267,'#273148');b(a+3,37,1,267,'#fff')}
 })
 const rear=atlas('Cabin',Math.round(W*.68),282,(b,f,p,t)=>{
  b(0,0,W,400,f(0,400,'#858079','#fffbe6','#fcf1d9','#c4c4b9','#fff4dd','#746e69'))
  for(const [x,w,y,h,r] of windows){
   b(x-w/2-6,y-5,w+12,h+11,'#918d85',r+4)
   b(x-w/2,y,w,h,f(y,h,'#1e3046','#617890','#18283b'),r)
   b(x-w*.45,y+11,w*.9,3,'#f8edcaaa')
   if(!fast){b(x-w/2,106,w,21,'#9da5a6');b(x-w/2,126,w,3,'#f7f2df')}
   else if(x%7<3)b(x-w/2-1,y-1,w+2,15+x%53,'#d7cabc',8)
  }
  for(let i=0;i<3;i++){
   const x=i*527+473
   if(fast)break
   b(x-173,180,346,75,f(180,75,'#7ebac4','#3b7c8e','#2d5369'),9)
   for(let j=0;j<7;j++){
    const a=x-162+47*j
    b(a,188,42,45,'#62a9b3',4)
    if((i*3+j)%4>0){b(a+7,161+j%3*5,26,31,'#453d40',12);b(a,190,42,40,['#4a5473','#353442','#746052'][j%3],10)}
   }
   for(let j=-1;j<=1;j++){
    const a=x+j*115
    b(a-53,56,106,39,'#29333c',2);b(a-49,59,98,33,['#377881','#eda466','#5578a7'][j+1])
    b(a-46,63,42,3,'#fffbdf');b(a-46,70,32,2,'#e3edf2')
    p('#c8f0dc',a,91,a+25,66,a+48,91)
   }
  }
  for(const x of doors){
   b(x-71,36,142,42,'#263946',3)
   t(fast?'次は　品川':'次は　新橋',x,64,120,20,'#fffcdd')
   if(!fast)b(x,79,4,228,'#525a65')
  }
  b(0,28,W,7,'#fffff2')
  for(let x=0;x<W;x+=L*4)b(x,0,2,50,'#998c77')
 })
 if(fast){
  const row=atlas('Aisle',W,310,(b,f)=>{
   for(let x=262;x<W-200;x+=104){
    b(x+9,142,25,113,f(142,110,'#53719b','#243b69','#182940'),10)
    b(x+10,144,23,29,'#e7e1d7',6)
    b(x+11,168,18,3,'#bcc1ca')
    b(x-38,209,56,12,'#213255',6)
   }
  })
  strip(row,0,400,1.87)
 }
 const people=atlas('Seats',W*1.5,600,(b,f,p,t,g)=>{
  // Profiles at the window: headrests, hair, coats, collars and reading lights.
  const person=(x,y,i,standing)=>{
   g.save();g.translate(x,y);g.scale(fast||i%3===0?-1:1,1)
   g.rotate(standing?(i%5-2)*.048:0)
   g.save();g.rotate(i%3===1?-.11:.12+i%4*.078)
   const hair=['#211f29','#483331','#302b32','#56505a'][i%4],skin=['#c59078','#d0a088','#956651'][i%3]
   const coat=['#334257','#504754','#253044','#816958','#565962','#344951'][i%6]
   b(-7,12,14,21,skin,3);b(-12,-12,26,35,f(-8,31,'#775244',skin,skin,'#986c59'),12)
   p(skin,11,-1,17,8,10,9)
   b(-16,-18,30,20,f(-18,18,'#847873',hair,hair),11);b(-16,-10,17,27,hair,7)
   p(hair,-13,-7,14,-9,6,4,7,-2,-4,9,-7,19)
   if(i%4===2)b(-20,-8,13,15,hair,7)
   b(8,12,5,1,'#744941');b(7,0,6,1,'#68473b')
   if(i%4===1)b(-18,-6,16,41,hair,7)
   b(-3,5,5,7,'#b27f68',3);b(8,2,5,1,'#463338')
   if(i%5===0){b(0,1,16,2,'#121925');b(9,3,6,4,'#b5cee0')}
   g.restore()
   b(-21,23,39,standing?95:69,f(23,60,'#888482',coat,'#1e2838'),14)
   p('#e0d8c9',-7,22,9,26,15,52)
   p('#131f32',-12,27,13,57,-4,23)
   if(standing&&i%3===1){
    p(coat,-11,30,16,49,34,30,32,1,25,1,23,26,15,32,0,23)
    b(24,-9,10,16,skin,5)
   }else if(i%3!==1){
    g.save();g.translate(23,40);g.rotate(.28);b(0,0,11,19,'#1d2938',2);b(1,2,3,14,'#bee7ee');g.restore()
    b(17,54,12,12,skin,5);p(coat,-9,62,4,76,23,64,18,56,4,59,3,34,-10,35)
   }
   g.restore()
  }
  if(fast){
   for(let i=0;i<20;i++){
    const x=1250+(i-9.5)*104
    if(i%5!==3)person(x-3,159+(i*13%19),i,false)
    b(x+13,144,22,100,f(153,100,'#455a8a','#21365a','#192b4b'),10)
    b(x+12,146,21,27,'#efeee6',6);b(x+12,171,19,3,'#b1bfd1')
    b(x-24,222,50,12,'#27395b',4)
   }
  }else{
   for(let j=0;j<3;j++)for(let i=0;i<7;i++){
    const n=i+j*7,x=473+j*527+(i-3)*46
    if((n*7)%11<8)person(x,169+n%4*4,n,false)
    b(x-22,213,44,52,f(213,52,'#69aaba','#315971'),6)
   }
   for(let i=0;i<doors.length;i++)person(doors[i]+(i%2?-35:31),137+i%3*10,i+3,true)
   for(const x of [376,1064,1470,1884])person(x,133+x%13,x+3,true)
  }
 })
 const rack=atlas('Rack',W,400,(b,f,p,t,g)=>{
  // Strip samples V=0..172/400, keep the common roof origin.
  b(0,0,W,50,f(0,50,'#696660','#cbbfac','#fffbe9'))
  for(let x=0;x<W;x+=110){
   b(x,23,109,2,'#b2aaa1');b(x,2,1,42,'#a19784')
   b(x+1,31,108,9,'#fffff9');b(x,43,110,3,'#e6d5bf')
   if(fast){
    if(x%7<3){b(x+8,56,63,26,'#464050',6);b(x+14,58,50,2,'#746e82')}
    b(x,79,110,5,'#b7b3a8');b(x,85,110,5,'#fff3dc')
   }
  }
  if(fast)return
  for(let x=0;x<W;x+=10)b(x,72,4,16,'#8e9698')
  for(const y of [63,85,89])b(0,y,W,3,'#727e83')
  for(const x of doors){
   for(const a of [x-81,x+81]){
    b(a,61,5,110,'#62707a');b(a+1,62,2,110,'#fff9ef')
   }
  }
  for(let i=0;i<64;i++){
   const x=16+i*31.25,y=118+(i%8<3?7:0)
   b(x-2,85,5,y-85,'#b8b3a5');b(x-3,87,7,4,'#606562')
   g.beginPath();g.moveTo(x,y);g.lineTo(x-8,y+12);g.lineTo(x+8,y+12);g.closePath()
   g.lineJoin='round';g.strokeStyle='#28566c';g.lineWidth=4;g.stroke()
   g.strokeStyle='#82bfcb';g.lineWidth=2;g.stroke()
  }
 })
 const glass=atlas('Glass',1000,160,(b,f,p)=>{
  b(0,0,W,400,f(0,400,'#36628035','#83adcc20','#24395a35'))
  for(let i=0;i<18;i++){
   const x=i*W/18
   p('#bde9ff16',x,0,x+13,0,x+100,400,x+82,400)
   b(x,115+i%5*13,42,2,'#ffedbe55')
  }
 })
 // Cross section, in cm from the crown. Independent physical layers cast
 // different silhouettes as the eye passes underneath the bridge.

 if(!fast){
  const joint=atlas('Joint',W,320,(b,f)=>{
   for(const x of [0,W-21]){
    b(x,0,21,400,'#08131d')
    for(let k=0;k<20;k++)b(x,32+14*k,21,4,'#283843')
    b(x,319,21,12,'#667483')
   }
  })
  strip(joint,0,399,.30)
  const ac=atlas('Roof',W,64,(b,f)=>{
   for(const [x,w,h] of [[45,114,175],[232,190,135],[749,502,334],[1600,245,130],[1880,75,136]]){
    b(x,400-h,w,h,f(400-h,h,'#d8e3ec','#617284','#28374a','#141e2e'),14)
    for(let k=12;k<w-10;k+=9)b(x+k,440-h,5,h*.54,'#233044')
    b(x,383,w,15,'#090f1d')
   }
  })
  strip(ac,-47,0,.68,.68,0xffffff,0,1)
  strip(ac,-47,0,1.81,1.81,0x8a9bb1,0,1)
 }
 function strip(id,a,b,da,db=da,col=0xffffff,top=a/400,bottom=b/400){
  const A=(x,y,d)=>[x,12.54-y/100,edge-side*d]
  for(let x=-30;x<70;x+=L){
   const l=side>0?x:x+L,r=side>0?x+L:x
   quad(A(l,b,db),A(r,b,db),A(r,a,da),A(l,a,da),col,id,[[0,bottom],[1,bottom],[1,top],[0,top]])
  }
 }
 strip(rear,0,400,fast?2.93:2.55,undefined,fast?0xffffff:0xd6e1e5)
 strip(rear,31,32,2.95,0,0xfffaee)
 strip(rack,0,172,.86)
 strip(people,0,400,.39)
 strip(shell,0,13,.52,.23);strip(shell,13,36,.23,.058)
 strip(shell,36,70,.058,0);strip(shell,70,270,0)
 strip(shell,270,310,0,.06);strip(shell,310,353,.06,.22)
 strip(shell,353,399,.22,.25)
 strip(shell,75,252,.069,.069,0x505761)
 strip(glass,87,228,.024)
}

// Arm on the Ginza approach. After dispatch only the simulation clock
// moves the train, including during traffic stops or a change of view.
const crossings=new WeakMap()
const trainSpeed=12.5 // m/s (45 km/h)
export function trainFront(s,city=true){
 const c=s.car
 if(!city||!c||s.highway){crossings.delete(s);return null}
 const x=c.x-5774,z=c.z+1500,v=.795*x+.606*z,u=.606*x-.795*z
 const now=s.clock??0
 let run=crossings.get(s)
 if(run&&(now<run.start||run.route!==s.route||v>340||v< -230||Math.abs(u)>240)){
  crossings.delete(s);run=null
 }
 if(run)return Math.max(-130,70-trainSpeed*(now-run.start))
 if(!s.taxi||!s.autoDrive||s.sight||Math.abs(u)>39||v<0||v>340||
    Math.abs(c.y-3.08)>6||.606*Math.cos(c.a)-.795*Math.sin(c.a)<.72)return null
 if(v<=198)crossings.set(s,{start:now,route:s.route})
 return 70
}

// Clip all layers at the same moving carriage ends, retaining the
// original texture scale, door spacing and the direction of travel.
export function windowTrain(P,front){
 const a=P[0],b=P[1]
 const start=Math.round(((a[0]-5774)*.606-(a[2]+1500)*.795)/(.606**2+.795**2))
 const lo=Math.max(start,front),hi=Math.min(start+20,front+100)
 if(hi<=lo)return null
 const dx=(b[0]-a[0])/20,dz=(b[2]-a[2])/20
 return P.map((p,i)=>{
  const u=i===0||i===3?lo:hi
  return [a[0]+dx*(u-start),p[1],a[2]+dz*(u-start),(u-front)/20,p[4]]
 })
}
