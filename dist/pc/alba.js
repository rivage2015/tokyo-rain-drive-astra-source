// Approximate frontage on the low two-storey lot, west side of Junk Street.
export function alba(frame,texture){
 const f=frame(6502.65,-4486.4,Math.PI/2-.05),{box:B,quad:Q,glow:G,sign:S}=f
 const wood=0x773723,trim=0x421e19,ochre=0xa45124,cream=0xffe6af
 f.reserve(6.42,8.4,7.1)
 B(0,0,-4.52,6.42,7.06,7.8,trim)
 B(0,0,-.24,6.42,.13,.91,0x938075)
 for(let k of [-1,1]){
  B(k*2,0,-.34,2.4,3,.64,wood)
  for(let j=0;j<15;j++)B(k*2,j*.197,.012,2.4,.181,.065,[0x96492b,0x8c3924,0xab5935][j%3])
  for(let x of [.84,3.12])B(k*x,0,.035,.145,3.08,.18,trim)
  B(k*.73,.13,-.28,.07,2.58,.66,wood)
  B(k*.34,.16,-.558,.64,2.37,.07,0x301e1c)
  B(k*.34,.38,-.512,.55,2.04,.023,k<0?0x885332:0xaf7443)
  for(let y of [.76,1.79,2.02])B(k*.34,y,-.472,.59,.046,.08,trim)
  B(k*.105,.91,-.42,.034,.44,.052,cream)
  B(k*2,4.19,-.23,2.37,2.52,.56,0x6a2f1c)
  for(let j=0;j<6;j++)B(k*(1.08+j*.35),4.25,.08,.32,2.28,.048,0x98432b)
 }
 B(0,4.13,-.21,1.66,2.62,.5,0x311e1b)
 for(let j=-1;j<=1;j++)B(.49*j,4.37,.07,.42,1.88,.04,0x343848)
 B(0,6.62,0,6.62,.32,.69,trim)
 B(0,2.69,.11,6.68,.18,1.08,trim)
 B(0,2.85,.15,6.54,1.28,.72,ochre)
 function panel(x,y,z,w,h,id){
  Q([x-w/2,y+h,z],[x+w/2,y+h,z],[x+w/2,y,z],[x-w/2,y,z],0xffffff,id,[[0,0],[1,0],[1,1],[0,1]])
 }
 S(-1.74,2.86,.61,3.01,1.25,'煮込みカレー','#a45124');S(1.52,2.86,.61,3.51,1.25,'琥珀軒','#a45124')
 texture('albaMenu',480,640,g=>{
  g.fillStyle='#fff0cc';g.fillRect(0,0,480,640)
  g.fillStyle='#75391b';g.font='900 54px sans-serif';g.fillText('夜更けカレー',28,62)
  for(let j=0;j<6;j++){
   const x=125+j%2*229,y=158+Math.floor(j/2)*183
   function oval(dx,dy,w,h,c){g.beginPath();g.ellipse(x+dx,y+dy,w,h,-.17,0,Math.PI*2);g.fillStyle=c;g.fill()}
   oval(0,0,109,65,'#98918a');oval(0,0,99,56,'white');oval(12,7,86,47,'#58230d');oval(-55,-12,33,27,'#b9cb62')
   for(let i=0;i<5;i++)oval(-29+i*20,6-4*i,9,31,j%2?'#e78623':'#c46418')
   if(j>2)oval(42,20,31,17,'#ffdc69')
   g.fillStyle='#461606';g.font='bold 24px sans-serif';g.fillText(['カツカレー','三種盛り','チキンカツ','目玉焼き','エビフライ','ウインナー'][j],x-85,y+97,180)
  }
 })
 for(let [x,y,z,w,h] of [[-1.87,.76,.136,1.59,1.63],[1.42,1.07,.14,.78,1.19],[2.37,.13,.68,.92,1.34],[-1.23,.1,.69,.62,.91]]){
  B(x,y,z-.04,w+.08,h+.06,.078,trim);panel(x,y+.03,z+.01,w,h,'albaMenu')
  if(z>.5)B(x,.02,z-.18,w+.06,.11,.48,trim)
 }
 S(2.61,.72,.25,.47,1.79,'カレー','#833d23')
 S(-2.9,.26,.43,.48,2.31,'琥珀軒','#833d23')
 B(0,.13,-.06,1.33,.014,.74,ochre)
 for(let i=-2;i<=2;i++){
  B(i*1.42,4.11,.54,.06,.19,.74,trim);B(i*1.42,4.03,.86,.25,.13,.21,0x171524)
  B(i*1.42,4,.86,.22,.035,.18,cream);G(i*1.42,3.98,.85,cream,.72)
 }
 B(0,2.63,.02,1.41,.05,.21,cream);G(0,2.48,.07,0xffad55,1.6)
}
