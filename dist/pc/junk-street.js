// Sotokanda 3, June 2019. Original artwork; no photo textures or real shop logos.
// One atlas per trade, reused by the headers, interiors, blade signs and carts.
const trades=[
 ['#174d84','#ffe388','電脳宝探し','箱の底まで、見ていって！','発掘市','ケーブル各種','100','掘出し物','お宝はどこだ？'],
 ['#bf2328','#fff4dc','高価買取','スマホ ・ タブレット ・ パソコン','買取受付','液晶ワレあり','980','USED !','動作確認済み'],
 ['#152744','#65e4ee','BUILD IT.','自作派のための週末特価','自作応援','増設メモリ','500','2F  LAB','組立相談  2F'],
 ['#f9bc2f','#322022','バラ売り歓迎','１個から買えます。','部品直売','袋つめ放題','300','RADIO','抵抗 ／ LED ／ 工具']
]
const navy='#102854',cream='#fff1d7',red='#c71f2b',yellow='#ffda39'
function paint(g,k){
 const [base,ink,head,sub,blade,goods,price,upper,note]=trades[k]
 let seed=1987+k
 const rng=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
 const label=(s,x,y,size,w,col,font='"Hiragino Kaku Gothic ProN","Noto Sans CJK JP",NotoJP,sans-serif')=>{
  g.font='900 '+size+'px '+font;g.textAlign='center';g.textBaseline='middle';g.fillStyle=col;g.fillText(s,x,y,w)
 }
 const fade=(y,h,...colors)=>{
  const grad=g.createLinearGradient(0,y,0,y+h)
  colors.forEach((c,i)=>grad.addColorStop(i/(colors.length-1),c));return grad
 }
 const colors=['#3c6589','#e47c3f','#d3d4bb','#433d50','#eebc48','#b54138','#334351','#8cacc3']
 const pick=()=>colors[Math.floor(rng()*colors.length)]
 rect(0,0,768,768,'#121828')
 rect(0,0,768,110,base)
 if(k===1){
  for(let i=0;i<3;i++){
   rect(10,6+33*i,169,30,cream);label(['スマホ','タブレット','パソコン'][i],94,22+33*i,24,155,red)
  }
  label(head,421,58,96,441,ink)
  for(let j=0;j<2;j++){rect(654+j*44,14+j*14,49,77,ink);rect(659+j*44,20+j*14,39,61,base)}
 }else{
  for(let j=0;j<3;j++)rect(16+j*24,16,13,77,ink)
  label(head,273,58,k===2?78:68,352,ink)
  rect(472,12,281,85,k===3?red:navy)
  label(sub,613,36,25,265,cream);label(note,613,75,32,250,yellow)
 }
 rect(0,0,768,110,fade(0,110,'#00052050','#fff6dc0a','#080c2480'))
 // Back wall with a receding aisle, strip lights and stock.
 rect(0,112,768,248,fade(112,248,'#171927','#635849','#202331','#967659'))
 for(let j=0;j<10;j++){
  const x=j*79-6
  rect(x,135,65,4,'#fff5be');rect(x+10,144,48,2,'#fff4cd')
  if(j===4||j===5)continue
  rect(x,154,76,189,'#121a28')
  for(let n=0;n<5;n++){
   let y=157+n*36
   for(let u=3;u<68;){
    const w=Math.min(74-u,5+Math.floor(rng()*17)),h=12+rng()*18
    rect(x+u,y+31-h,w-1,h,pick());rect(x+u+1,y+32-h,w-3,3,'#fff8cda8')
    rect(x+u+1,y+26,w-3,4,'#1927359e');u+=w
   }
   rect(x,y+31,76,3,'#988572');rect(x+9,y+31,11,4,'#fff398')
  }
 }
 for(let i=0;i<4;i++){
  const x=316+i*34;rect(x,177,31,122,'#25262f')
  for(let j=0;j<12;j++)rect(x+2,180+j*10,27,6,pick())
 }
 rect(0,112,768,248,fade(112,248,'#050718b8','#131c3525','#02071390'))
 for(const [i,x] of [33,213,508,658].entries()){
  rect(x,155,70,51,cream);rect(x,155,70,13,red)
  label('特 価',x+35,162,11,60,cream);label(['¥480','¥980','¥1980','¥300'][(i+k)%4],x+35,185,19,62,red)
  rect(x+9,198,52,3,navy)
 }
 if(k===1){
  rect(0,113,286,245,'#881b2b')
  for(let y=113;y<358;y+=6){rect(0,y,286,2,'#411626');rect(0,y+2,286,1,'#d34c40')}
  label('OUTLET',142,224,60,262,'#ffbb57');label('現 品 限 り',142,273,27,210,cream)
 }
 if(k===0){
  rect(563,113,205,247,'#827e77')
  for(let y=114;y<358;y+=5){rect(563,y,205,1,'#4a4643');rect(563,y+1,205,1,'#a29783')}
 }
 // Window posters viewed above a canopy.
 rect(0,364,768,136,k===1?navy:base)
 rect(0,478,768,22,k===1?yellow:ink)
 label(upper,258,425,114,464,k===1?yellow:ink)
 rect(515,368,248,105,cream)
 label(note,640,399,32,230,red);label(k===1?'買取強化中':goods,640,449,38,236,navy)
 for(let x=0;x<768;x+=128){rect(x,364,6,136,'#151e30');rect(x+6,364,2,136,'#9da3a9')}
 rect(0,504,100,264,base)
 ;[...blade].forEach((s,i)=>label(s,50,534+i*244/blade.length,57,85,ink))
 rect(5,753,90,8,ink)
 // Wire baskets, dog-eared price cards and a top view of loose components.
 rect(104,508,330,108,k%2?'#925d37':'#305589')
 for(let j=110;j<430;j+=18)rect(j,516,10,87,'#121d2a81')
 rect(110,517,318,6,'#c6d1d4');rect(152,526,234,78,yellow)
 label(goods,269,546,24,220,navy);label('¥'+price,269,583,44,207,red)
 rect(104,624,330,144,'#25232a')
 for(let i=0;i<44;i++){
  g.save();g.translate(124+285*rng(),644+99*rng());g.rotate(rng()*2-1)
  if(k===0){g.strokeStyle=i%3?'#12171b':'#aca597';g.lineWidth=4;g.beginPath();g.ellipse(0,0,15,10,0,0,7);g.stroke();rect(10,-8,9,6,'#babbb7')}
  else{rect(-19,-9,38,18,k===2?'#206c53':pick());rect(-17,-7,25,12,'#161e26');rect(-17,7,30,2,'#dfb861');rect(10,-7,6,11,cream)}
  g.restore()
 }
 rect(440,506,178,238,cream);rect(447,512,164,53,red)
 label('本日特価',529,540,33,153,yellow);label(goods,529,594,29,165,navy)
 label('¥'+price,529,652,66,160,red);label('売切御免',529,712,29,158,navy)
 rect(624,506,144,254,navy)
 for(let j=0;j<4;j++){rect(630,511+62*j,132,57,j%2?red:cream);label(['2F','持込','歓迎','↑'][j],696,540+j*62,45,118,j%2?cream:navy)}
}
export function junkMarket(texture){
 const ready=new Set()
 return function dress(f,w,k,variant=0){
  const id='junk19_'+k
  if(!ready.has(k)){ready.add(k);texture(id,768,768,g=>paint(g,k))}
  const {box:B,quad:Q}=f,edge=w/2,iron=0x242939,silver=0x808795
  const uv=([x,y,a,b])=>[[x+1,y+1],[x+a-1,y+1],[x+a-1,y+b-1],[x+1,y+b-1]].map(p=>p.map(v=>v/768))
  const panel=(x,y,z,W,H,part)=>Q([x-W/2,y+H,z],[x+W/2,y+H,z],[x+W/2,y,z],[x-W/2,y,z],0xffffff,id,uv(part))
  const h=[3.05,3.37,3.18,2.88][k],over=k===1?.47:k===3?.83:1.05
  const lip=[0x3675b5,0xb63536,0x1c2737,0xac5526][k]
  panel(0,.02,.035,w,h,[0,112,768,248])
  for(const x of [-edge+.09,-w*.105,w*.105,edge-.09])B(x,0,.093,.14,h,.17,iron)
  B(0,h-.09,.27,w,.13,.57,iron)
  for(let j=-1;j<=1;j++)B(j*w*.32,h-.115,.285,w*.256,.03,.09,k%2?0xffdfb1:0xddefff)
  const awning=(t,z)=>[-edge+.04,h+.28-t*.35,z]
  const p=awning(0,.16),q=awning(1,over)
  Q(p,[edge-.04,p[1],p[2]],[edge-.04,q[1],q[2]],q,lip)
  B(0,h-.16,over,w-.08,.11,.05,lip)
  B(0,h+.76,.14,w,1.11,.36,iron)
  panel(0,h+.24,.34,w-.11,1.06,[0,0,768,110])
  if(!variant||k===1){
   B(0,5.76,.11,w-.21,1.78,.27,iron)
   panel(0,5.81,.26,w-.32,1.68,[0,364,768,136])
  }
  const side=k%2?1:-1,X=side*(edge-.42),H=variant?3.95:4.4
  B(X,H,.6,.2,2.55,.84,iron)
  for(const s of [-1,1]){
   const a=X+s*.112,l=.6+s*.412,r=.6-s*.412
   Q([a,H+2.51,l],[a,H+2.51,r],[a,H+.04,r],[a,H+.04,l],0xffffff,id,uv([0,504,100,264]))
  }
  for(const j of (variant?[1,-1]:[-1,1,2])){
   const x=j*w*.18*(k===1?1:-1),y=.65+.07*((j+3+k)%3),z=.51
   B(x,.06,z,1.31,y-.06,.66,iron)
   if(j===1)panel(x,.1,.854,1.29,y-.11,[104,508,330,108])
   else{
    B(x,.14,.84,1.28,y-.21,.04,j<0?0x315591:0x996a40)
    for(let m=0;m<3;m++)B(x,.21+m*.13,.87,1.23,.023,.016,0xb4b3af)
    panel(x+.14,.21,.89,.32,.41,[440,506,178,238])
   }
   Q([x-.64,y+.012,.19],[x+.64,y+.012,.19],[x+.64,y+.012,.83],[x-.64,y+.012,.83],0xffffff,id,uv([104,624,330,144]))
   for(let s of [-1,1])B(x+.64*s,y-.05,z,.036,.135,.66,silver)
   if(j===-1){
    // Laptops displayed open at different angles.
    for(let i=-1;i<=1;i++){
     const u=x+i*.405,t=.25+i*.03
     B(u,y+.02,.53,.366,.035,.25,silver)
     B(u,y+.05,.41,.366,t,.035,iron)
     B(u,y+.075,.43,.325,t-.048,.01,i===0?0x31628b:0x172133)
    }
   }
   if(j===1){
    B(x,y+.04,z,.037,.59,.05,silver)
    panel(x,y+.24,z+.04,.44,.58,[440,506,178,238])
   }
  }
  const a=side*(edge-.31)
  panel(a,.12,.22,.53,2.42,[624,506,144,254])
  if(k===1&&!variant){
   B(0,9.1,.14,w-.21,1.84,.27,iron)
   panel(0,9.15,.29,w-.32,1.72,[0,364,768,136])
  }
 }
}

// The narrow gap beside the buyback shop. Keep the right side of the lane clear.
export function arcadeGap(frame,texture,addPoly,ground){
 const f=frame(6511.13,-4484.1,-Math.PI/2-.067),{box:B,quad:Q}=f
 addPoly([[-5.8,0],[5.8,0],[5.8,-5],[-5.8,-5]].map(([u,v])=>{const [x,,z]=f.point([u,0,v]);return [x,z]}),ground(6511.13,-4484.1)+10.4)
 B(0,-.4,-2.5,11.6,10.8,4.88,0x48465a)
 texture('jShops',512,384,g=>{
  const bar=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
  bar(0,0,512,384,'#736c64')
  for(let j=0;j<3;j++){
   let x=j*170
   bar(x+4,6,163,88,'#292d3b');bar(x+8,10,155,79,j===1?'#987950':'#3d4954')
   for(let y=17;y<90;y+=7)bar(x+8,y,155,3,'#1d273682')
   for(let i=0;i<4;i++)bar(x+i*41,6,4,89,'#161c28')
   bar(x,105,170,6,'#272b39')
  }
  bar(6,126,500,252,'#221c25')
  bar(12,131,277,242,'#585567')
  for(let i=134;i<374;i+=5){bar(12,i,277,1,'#303341');bar(12,i+1,277,1,'#878489')}
  bar(88,195,105,58,'#e2d9ba');bar(92,198,97,51,'#92312c')
  g.textAlign='center';g.fillStyle='#ffecc7';g.font='bold 25px sans-serif';g.fillText('CLOSED',140,231,90)
  for(let j=0;j<3;j++){
   let x=311+j*64
   bar(x,142,60,222,'#623725')
   for(let i=0;i<5;i++)bar(x+i*13,143,5,220,'#241d1c')
   bar(x,144,59,91,'#143352');g.fillStyle='#fff2d1';g.font='bold 42px "Noto Sans CJK JP",NotoJP,sans-serif';g.fillText('定食屋'[j],x+29,209)
  }
 })
 Q([-5.8,6.2,.02],[5.8,6.2,.02],[5.8,0,.02],[-5.8,0,.02],0xffffff,'jShops',[[0,0],[1,0],[1,1],[0,1]])
 Q([1.1,4.36,.08],[5.8,4.36,.08],[5.8,3.01,.91],[1.1,3.01,.91],0x292331)
 B(3.45,2.92,.88,4.72,.13,.12,0x643525)
 B(4.88,1.83,.56,.44,.83,.4,0xe24a2e)
 for(let y of [1.81,2.63])B(4.88,y,.56,.46,.08,.41,0x2b1a1c)
 for(let y of [6.3,8.7]){
  B(0,y,.01,11.6,.17,.34,0x827867)
  for(let x=-4;x<=4;x+=2)B(x,y+.26,.02,1.8,1.32,.15,0x253348)
 }
 // Service lines hang above the west curb and stay above the traffic envelope.
 const o=frame(6501.5,-4470,Math.PI/2-.074)
 for(const x of [0,21,36]){
  o.box(x,0,.32,.19,9.1,.19,0x63616a)
  for(const y of [6.5,7.8,8.8])o.box(x,y,.38,.13,.1,1.06,0x28252c)
  if(x===36)break
  for(let i=0;i<5;i++){
   const line=(t,h)=>[x+t*(x?15:21),6.57+i*.48-.41*Math.sin(Math.PI*t)+h,.19+i*.09]
   for(let j=0;j<5;j++)o.quad(line(j/5,0),line((j+1)/5,0),line((j+1)/5,.039),line(j/5,.039),0x14141b)
  }
 }
}
