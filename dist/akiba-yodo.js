// Wrap the wall, ad frames and roof lighting around the southwest corner.
export function yodobashi(frame,texture,ground){
 const a=-Math.PI/2-.09,x=6872,z=-4362,Y=ground(x,z)
 const root=frame(x,z,a,Y),B=root.box,dark=0x252433,lit=0xfff2ca
 root.reserve(82,50,40)
 B(-6.5,-.5,-27,69,40.5,46,dark)
 B(34.5,-.5,-31.5,13,40.5,37,dark)
 const end=28+13*Math.PI/2
 function wall(t){
  const r=Math.max(0,Math.min(Math.PI/2,(t-28)/13))
  const [X,,Z]=root.point([Math.min(t,28)+13*Math.sin(r),0,13*(Math.cos(r)-1)-Math.max(0,t-end)])
  return frame(X,Z,a+r,Y)
 }
 const words=['デジタル一眼','Sound','Mobile','PC & Tablet','PHOTO','4K TV']
 for(let k=0;k<6;k++)texture('akRingAd'+k,384,896,(g,w,h)=>{
  g.fillStyle=['#ffcc16','#202033','#eef4ff','#d7ecff','#191722','#ffece2'][k];g.fillRect(0,0,w,h)
  g.fillStyle=k===1||k===4?'white':'#181628';g.textAlign='center';g.font='bold 56px sans-serif';g.fillText(words[k],192,94,350)
  g.font='bold 27px sans-serif';g.fillText('SEIKAN DENKI',192,841)
  g.translate(192,436);g.rotate(-.21)
  if(k===0||k===4){
   g.fillStyle='#333239';g.fillRect(-156,-98,312,212);g.fillRect(-74,-139,154,50)
   for(let j=0;j<7;j++){g.fillStyle=['#121217','#83828b','#201e26','#444952','#191829','#284e72','#112134'][j];g.beginPath();g.arc(0,5,115-j*14,0,7);g.fill()}
   g.fillStyle='#d8fbff';g.fillRect(-32,-30,17,12)
  }else{
   for(let j=-1;j<=1;j++){
    g.save();g.translate(j*66,j*124);g.rotate(j*.18)
    g.fillStyle='#181620';g.fillRect(-91,-148,182,296)
    const c=g.createLinearGradient(0,-142,31,142)
    c.addColorStop(0,['#1142ca','#ff3959','#35e6eb'][j+1]);c.addColorStop(.64,'#6918aa');c.addColorStop(1,'#fcab4c')
    g.fillStyle=c;g.fillRect(-84,-134,168,260);g.restore()
   }
  }
 })
 const N=42,step=126/N
 for(let i=0;i<N;i++){
  const t=-41+(i+.5)*step,o=wall(t),b=o.box
  b(0,5.5,-1.9,3.46,34.5,3.78,0x383441)
  b(0,32,.04,3.09,7.9,.18,i%2?0x457485:0x488693)
  b(0,32,.15,.088,7.88,.14,0x253758)
  b(0,39.84,.22,3.08,.14,.14,lit)
  b(0,31.95,.25,3.09,.17,.24,0xaffff3)
  b(0,6.13,.08,3.1,1.15,.34,0x2a202c)
  b(0,5.74,.91,3.32,.37,2.45,0x42343b)
  b(0,5.68,1.87,3.08,.075,.15,lit)
  b(0,27.2,.48,.14,.15,.95,dark)
  b(0,27.07,.95,.47,.21,.25,lit)
  b(0,7.46,.21,.09,19.32,.13,0x171623)
  if(i%2===0){
   const f=wall(t+1.5),w=2.92
   if(t>24&&t<49||i%8===0){
    for(let j=0;j<8;j++)f.sign(0,7.7+j*2.38,.58,5.65,2.19,['カメラ','TAX FREE','Audio','時計','PC','家電','8F レストラン','ゲーム'][(i+j)%8],['#24365e','#ba5728','#f8f6ee','#273348'][j%4],j%4===2?'#172030':'#ffffff')
   }else{
    f.box(0,7.4,.27,5.98,19.49,.4,0x14141e)
    f.quad([-w,26.72,.5],[w,26.72,.5],[w,7.6,.5],[-w,7.6,.5],0xffffff,'akRingAd'+(i/2%6),[[0,0],[1,0],[1,1],[0,1]])
   }
  }
  b(0,-.44,-3.86,3.5,6.1,.3,0xffefc5)
  b(-1.45,-.42,-.19,.22,6.16,.48,0x817c82)
  for(let j=0;j<3;j++)b(0,5.43,-j*1.39,2.58,.075,.13,lit)
  if(t<17||t>31){
   b(0,.03,-.85,2.86,3.84,.38,0xe9e8df)
   o.quad([-1.39,3.76,-.61],[1.39,3.76,-.61],[1.39,.13,-.61],[-1.39,.13,-.61],0xffffff,'akGoods',[[0,0],[1,0],[1,1],[0,1]])
   b(0,4.1,-.45,2.88,.96,.27,0x323340)
  }else{
   for(let j=0;j<2;j++)o.quad([-1.42,1.55+j*1.56,-3.46],[1.42,1.55+j*1.56,-3.46],[1.42,.06+j*1.56,-3.46],[-1.42,.06+j*1.56,-3.46],0xffffff,'akGoods',[[0,0],[1,0],[1,1],[0,1]])
   if(i%2)b(0,0,-1.1,1.33,1.23,.77,0xe6e1ce)
  }
 }
 root.sign(-3,33.44,.47,41,4.3,'SEIKAN DENKI','#123855','#fff7cc')
 root.sign(-5,6.14,.44,42,1.07,'星環電器　秋葉原駅前店','#143957')
 root.sign(23,5.86,2.36,15.9,2.12,'SEIKAN DENKI','#0f354a','#ffd78d')
 root.sign(23,3.93,.21,12,1.17,'星環電器　秋葉原駅前店','#9a4926')
 for(let i=-2;i<=2;i++){
  root.sign(23+i*2.4,3.13,.16,2.34,.67,i%2?'免税店':'TAX FREE','#14736b')
  root.glow(23+i*2.4,4.95,1.1,lit,2.5)
 }
 for(let k of [-1,1]){
  B(23+k*5.8,0,.3,.56,5.69,.53,0xada6a2)
  root.sign(23+k*4.6,.31,1.28,1.34,1.66,'免税','#ad542c')
  B(23+k*4.6,0,1.02,1.43,.31,.59,dark)
 }
}
