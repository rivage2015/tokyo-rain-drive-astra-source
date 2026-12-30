// Chuo-dori heading to Suehirocho, looking north in June 2019.
// Identify each outward edge by its adjusted left endpoint. Heights
// and the rest of the survey stay with akiba-blocks. The lettering and adverts are original.
// Six corner lots along the four side streets with widened road meshes.
// Move only the abutting endpoints inwards. Apply to wall, roof and walk
// obstruction together, after resolving the original shop exclusions and seed.
const retreat=new Map([
 ['6594.6,-4641.8',[6594.7,-4643]],                         // 11112
 ['6600.4,-4697.1',[6600.5,-4698.1]],['6587.9,-4698.3',[6588,-4699.2]], // 11307
 ['6631.8,-4643.6',[6631.95,-4645.2]],['6651.8,-4641.8',[6651.95,-4643.5]], // 11719
 ['6631.2,-4639.9',[6631,-4638.2]],['6650.7,-4638.2',[6650.55,-4636.5]],
 ['6640.5,-4733.1',[6640.4,-4732.4]],['6650.9,-4732',[6650.8,-4731.3]], // 11325
 ['6640.3,-4738',[6640.36,-4738.57]],['6658.8,-4736',[6658.86,-4736.56]]
])
export function northCorners(p){
 return p.map(pt=>retreat.get(pt.join(','))||pt)
}
// [left X, left Z, graphic, wall colour, shop type, projecting sign in metres]
// Type 0: tile, 1: individual windows, 2: horizontal ribbon, 3: display panel.
const street=[
 [6594.7,-4643,0,0x697580,2,6.8],
 [6596,-4655.3,1,0x87484c,1,0],
 [6596.8,-4660.3,2,0xc39b71,3,5.4],
 [6597.5,-4667.7,3,0x797c8b,0,0],
 [6598.2,-4671.4,4,0x555764,1,0],
 [6598.7,-4675.6,5,0x8d9296,2,7.5],
 [6599.4,-4682.4,6,0x8d323c,3,0],
 [6600.5,-4698.1,7,0x253245,3,8.4],
 [6601.2,-4705.2,8,0x998d7a,0,0],
 [6601.3,-4710.6,9,0x414a58,1,5],
 [6601.8,-4720.2,10,0x98897c,0,0],
 [6603.5,-4729.8,11,0x524039,1,5.8],
 [6604,-4735.2,12,0x8798ab,2,0],
 [6604.3,-4739.2,13,0x625353,1,0],
 [6604.7,-4744,14,0x86948f,2,7],
 [6605.1,-4750.2,15,0x765046,0,0],
 [6604.7,-4755.6,1,0x283545,2,0],
 [6606.7,-4771.4,3,0x73817e,0,0],
 // East side. Preserve the gap where the cross street meets the avenue.
 [6629.4,-4622.4,6,0x805768,0,0],
 [6630.4,-4633.5,11,0x847769,1,6.1],
 [6631,-4638.2,10,0x45617d,2,0],
 [6632.2,-4648,14,0x717983,0,0],
 [6633.2,-4657,12,0x96613e,1,0],
 [6635,-4672.7,7,0x202630,3,8.8],
 [6637.4,-4704.2,15,0x857e7b,1,0],
 [6638.6,-4714.5,13,0x955244,1,6.4],
 [6639.5,-4723.5,4,0x2b4257,3,0],
 [6640.4,-4732.4,2,0x979a96,2,0],
 [6641,-4743.6,1,0x685e53,0,6.5],
 [6641.8,-4753.5,8,0x455564,2,0],
 [6642.3,-4759.2,0,0x7b7c7a,1,5.4],
 [6643.1,-4767.1,5,0x446084,3,0],
 [6643.8,-4774.9,6,0x8d766c,0,7.1],
 [6644.1,-4779.8,12,0x435563,2,0],
 [6644.4,-4783,9,0x81746e,1,0],
 [6645,-4789.6,10,0x61646b,0,0]
]
// Wrap the corner elevations around the four splayed faces. No additional
// shop signs on the returns, and no projection at the corner pedestrian cut.
const corners=[
 [6642.9,-4679.5,7,0x202630,2,0],
 [6637,-4701,15,0x857e7b,1,0],
 [6608.4,-4787.8,3,0x73817e,0,0],
 [6648.7,-4794.8,10,0x61646b,0,0]
]
const regular=new Map(street.concat(corners).map((row,i)=>[row[0]+','+row[1],{row,i}]))
const atlas='sotoNorth', size=1536,height=1792
// Header, lightbox, advertising copy, upper display, interior palette
const shops=[
 ['#195194','#fff6c5','音の工房','試聴できます','Hi-Fi','HEADPHONES'],
 ['#951f38','#fff6e8','珈琲と本','喫茶室','BLEND','自家焙煎'],
 ['#ebac1e','#3e201c','掘り出し日和','中古買取','USED','まとめて査定'],
 ['#164b42','#eff6d5','みどり通り','駅前窓口','BANK','ATM'],
 ['#2857a7','#ecf6ff','星空文庫','新刊入荷','BOOKS','新刊は２階へ'],
 ['#204381','#ffe657','電脳百貨','特価市','SSD','増設で快適に'],
 ['#c32838','#fffad6','遊戯広場','遊戯広場','1 UP!','音ゲーは３階'],
 ['#162433','#a8e994','ビット電機','自作本舗','BUILD','自作応援フェア'],
 ['#574542','#ffe8b2','炭火焼　宵','炭火焼','宵','本日のお品書き'],
 ['#efe3cb','#ab2921','まちのカメラ','中古写真機','LENS','委託販売'],
 ['#196e91','#fff3ce','空色模型','模型専門店','HOBBY','プラモデル入荷'],
 ['#69342a','#ffe8be','天ぷら つゆ草','天ぷら','天丼','揚げたて'],
 ['#b14e78','#fff2e6','みるく堂','喫茶・軽食','CAFE','２階へどうぞ'],
 ['#ede3c3','#a6242c','牛かつ 月見','牛かつ','月見','ごはんおかわり自由'],
 ['#116659','#ffed92','つながる屋','携帯買取','SIM','即日開通'],
 ['#293145','#f1e6d2','盤と針','中古音盤','VINYL','輸入盤入荷']
]
// The opposite row shares displays but has its own shop lettering.
const extra=[
 '喫茶 四つ葉','末広町銀行','ハイスコア','かきあげ処','ホビーの森',
 'モバイル買取','喫茶パレット','電脳基地','レコード倉庫','牛かつ本舗',
 'コミックの森','発掘市場','純喫茶 ひかり','串焼き いろは','真空管の音',
 'パーツ直売','遊戯館','ソーダ喫茶','フィルム堂','模型工房'
]
function paint(g){
 const rect=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(x,y,w,h)}
 const word=(s,x,y,pt,w,col,serif=false)=>{
  g.font=serif?'bold '+pt+'px "Hiragino Mincho ProN","Noto Serif CJK JP",serif':'900 '+pt+'px "Hiragino Kaku Gothic ProN","Noto Sans CJK JP",sans-serif'
  g.fillStyle=col;g.textAlign='center';g.textBaseline='middle';g.fillText(s,x,y,w)
 }
 const grad=(y,h,colors)=>{
  const p=g.createLinearGradient(0,y,0,y+h)
  colors.forEach((c,i)=>p.addColorStop(i/(colors.length-1),c));return p
 }
 let seed=1247
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const dark='#121a27',gold='#ffda65',paper='#fff3d2',red='#ba2525'
 rect(0,0,size,height,dark)
 extra.forEach((title,n)=>{
  const x=n%5*306,y=1536+Math.floor(n/5)*64
  const k=street[n+16][2],[base,ink]=shops[k]
  rect(x,y,306,64,n%3===1?ink:base)
  word(title,x+153,y+33,44,280,n%3===1?base:ink,[1,8,11,13].includes(k))
  rect(x,y,306,64,grad(y,64,['#0c112755','#fffcd61c','#050c2155']))
 })
 shops.forEach(([base,ink,title,blade,line,sub],k)=>{
  g.save();g.translate(k%4*384,Math.floor(k/4)*384)
  const hot=[1,8,11,12,13].includes(k),light=hot?'#ffce83':'#d1edfa'
  rect(0,0,306,64,base)
  if(!hot&&k%3!==0){
   for(let j=0;j<3;j++)rect(8+j*9,10+j*3,6,43-j*6,ink)
   word(title,166,33,46,246,ink)
  }else word(title,153,33,44,283,ink,hot)
  rect(0,0,306,64,grad(0,64,['#090c1a55','#fff5db1c','#00001c55']))
  rect(313,0,71,384,base)
  rect(317,5,63,60,ink);word(hot?'二階':k%2?'2F':'本店',348,36,31,55,base)
  const chars=Array.from(blade)
  chars.forEach((ch,n)=>word(ch,348,75+(n+.5)*276/chars.length,53,57,ink,hot))
  rect(318,365,61,7,ink)
  // Upper window strip with reflected light and partially drawn blinds.
  rect(0,70,306,89,grad(70,89,[dark,k%3?'#415363':'#685551','#222b3a']))
  for(let j=0;j<6;j++){
   const x=2+51*j
   if(rand()>.62){rect(x,72,49,81,grad(72,81,[light,'#776765','#30303d']));rect(x+6,76,37,3,paper)}
   else if(rand()<.55)for(let y=77;y<130;y+=6)rect(x,y,47,2,'#bacbe133')
   rect(x,70,3,89,dark);rect(x+3,70,1,89,'#afb8be')
  }
  rect(0,151,306,5,'#1a2132')
  // The second floor also carries an original illustrated sale card.
  rect(0,166,306,82,base)
  for(let j=0;j<7;j++)rect(11+13*j,181+(j%3)*6,9,52-(j%3)*12,ink)
  word(line,201,196,44,178,ink,hot)
  rect(108,220,190,23,ink);word(sub,203,232,17,179,base,hot)
  // Recessed, lit shelves, tickets, sliding entry, glass reflection.
  rect(0,254,306,130,grad(254,130,[dark,hot?'#bb6b38':'#819aab','#3b3336']))
  for(let i=0;i<3;i++){
   const x=2+102*i
   rect(x,265,98,6,light);rect(x+5,267,88,3,'#fff9df')
   if(i===(k%3)){
    rect(x+6,279,88,105,grad(279,105,['#12141e',hot?'#673529':'#374156','#15151c']))
    for(let z of [8,49,89])rect(x+z,279,3,105,'#a7a09a')
    rect(x+38,330,4,29,paper);rect(x+57,330,4,29,paper)
    rect(x+14,307,28,16,base);word('入口',x+28,315,12,25,ink)
   }else if(k===6){
    // A row of sit-down arcade cabinets.
    rect(x,271,98,113,'#402238')
    for(let t=0;t<2;t++){
     const v=x+5+t*46
     rect(v,282,41,91,'#dcd8cd');rect(v+4,286,33,9,'#e03242')
     rect(v+2,299,37,31,dark);rect(v+5,302,31,23,grad(302,23,['#392f96','#36bdeb','#e2c577']))
     rect(v,335,41,7,'#d54c51');rect(v+6,353,28,20,'#575166')
     for(let j=0;j<4;j++)rect(v+18+j*5,334,3,3,gold)
     rect(v+8,329,2,7,dark);rect(v+7,329,5,3,red)
    }
   }else if(k===7||k===5){
    rect(x,278,98,106,k===7?'#263038':'#304263')
    for(let row=0;row<2;row++){
     const y=283+row*52
     rect(x+9,y,57,35,'#141720');rect(x+12,y+3,51,28,grad(y+3,28,row?['#482576','#cf5472']:['#125891','#50b5cf']))
     rect(x+33,y+33,6,5,dark);rect(x+12,y+38,52,2,'#aaa8ac')
     rect(x+70,y,20,39,dark)
     for(let j=0;j<2;j++){g.beginPath();g.arc(x+80,y+10+18*j,7,0,7);g.strokeStyle=j?'#a562e9':'#3ba2ef';g.lineWidth=2;g.stroke()}
     rect(x+1,y+41,96,5,'#b2a785');rect(x+14,y+41,29,5,paper)
    }
   }else if(k===3||k===14){
    for(let j=0;j<3;j++){
     const u=x+6+30*j
     rect(u,281,26,94,'#c4c5be');rect(u+1,283,24,11,base)
     rect(u+2,304,22,21,'#244764');rect(u+4,308,18,13,'#86ddf0')
     rect(u+2,328,22,5,ink);rect(u+3,343,20,3,dark);rect(u+7,358,12,5,base)
    }
   }else if(hot){
    for(let j=0;j<8;j++)rect(x+2+j*12,274,5,110,'#44271f')
    if(i===1||k===11||k===8){
     rect(x+15,280,68,29,base);word(line,x+49,296,18,63,ink,true)
     for(let j=0;j<4;j++){
      const u=x+10+21*j
      rect(u,328,14,24,j%2?'#4b2720':'#323728');rect(u+4,320,6,9,'#342422');rect(u,333,14,12,paper)
     }
     rect(x,352,96,6,'#5b351c')
    }else{
     rect(x+4,279,91,52,'#f9c47d88')
     rect(x+9,347,80,5,'#442329')
     for(let j=0;j<3;j++){rect(x+10+j*24,333,16,13,paper);rect(x+10+j*24,332,16,3,base)}
    }
   }else{
    for(let j=0;j<4;j++){
     const y=294+21*j
     for(let n=0;n<8;n++){
      let h=9+rand()*9
      rect(x+n*12+2,y-h,10,h,[paper,red,'#5376b3','#353545','#74a097',gold][Math.floor(rand()*6)])
     }
     rect(x,y,98,4,dark);for(let u=0;u<3;u++)rect(x+u*32+3,y,20,4,'#ffe9b5')
    }
    const t=x+(k%2?46:8)
    if((i+k)%3===1&&k!==4){
     const ticket=k===0?'試聴':k===2?'買取':k===10?'新作':k===9?'中古':'新譜'
     rect(t,298,42,28,k%2?paper:gold);word(k===10?'入荷':'店頭にて',t+21,305,9,39,red);word(ticket,t+21,317,15,40,red)
    }
   }
   rect(x,254,3,130,dark)
  }
  const glass=g.createLinearGradient(0,260,306,349)
  ;['#0b213955','#e3ecff11','#12183333','#9ec8ef40','#070d2133'].forEach((c,i)=>glass.addColorStop(i/4,c))
  rect(0,254,306,130,glass)
  g.restore()
 })
}
export function northShops(frame,texture){
 texture(atlas,size,height,paint)
 return function front(a,b,top){
  if(a[0]<6594||a[0]>6650||a[2]>-4615||a[2]<-4796)return false
  const spec=regular.get(a[0]+','+a[2])
  if(!spec)return false
  const dx=b[0]-a[0],dz=b[2]-a[2],w=Math.hypot(dx,dz)
  if(w<2)return false
  const [,,k,tone,type,blade]=spec.row
  const alt=spec.i-16,isCorner=spec.i>=street.length
  const o=frame(a[0]+dx/2,a[2]+dz/2,Math.atan2(-dz,dx))
  const h=top-o.point([0,0,0])[1],r=w*.5
  const q=o.quad,B=o.box,shadow=0x232636,edge=(tone>>1)&0x7f7f7f
  const print=(p,P,y,H,x,Y,W,L,tint=0xffffff,tile=k)=>{
   const u=(tile%4*384+x+2)/size,v=(Math.floor(tile/4)*384+Y+2)/height,U=u+(W-4)/size,V=v+(L-4)/height
   q([p[0],y+H,p[1]],[P[0],y+H,P[1]],[P[0],y,P[1]],[p[0],y,p[1]],tint,atlas,[[u,v],[U,v],[U,V],[u,V]])
  }
  const face=(x,y,z,w,h,t,H,col)=>print([x-w*.5,z],[x+w*.5,z],y,h,0,t,306,H,col)
  // Replace only the outward face. The storefront sits under an overhang;
  // the return at each jamb is wholly on the sidewalk side of the parcel.
  q([-r,-.72,0],[r,-.72,0],[r,h,0],[-r,h,0],tone)
  const over=type===3?1.02:type===1?.78:.51,band=type===3?1.48:type===2?1.17:.86
  const count=w>10.8?2:1,span=(w-.29)/count
  for(let j=0;j<count;j++){
   const x=(j-(count-1)*.5)*span
   if(j===1||isCorner)face(x,.04,.075,span,3.08,70,89,k%2?0xb7a992:0x7994ae)
   else face(x,.04,.075,span,3.08,254,130)
  }
  for(const x of [-r+.09,r-.09])B(x,-.13,.135,.16,3.34,.28,edge)
  B(0,3.13,over*.42,w-.08,.18,over*1.12,shadow)
  B(0,3.09,over*.85,w-.44,.045,.12,k%3?0xffdfb2:0xc6e7ff)
  const signWidth=Math.min(w-.14,band*8.1)
  B(0,3.31,.18,w-.1,band,.46,edge)
  if(isCorner)face(0,3.33,.43,signWidth,band-.04,70,89,0x8b91a7)
  else if(alt<0)face(0,3.33,.43,signWidth,band-.04,0,64)
  else print([-signWidth/2,.43],[signWidth/2,.43],3.33,band-.04,alt%5*306,1536+Math.floor(alt/5)*64,306,64,0xffffff,0)
  // Shallow canvas awnings with end caps on selected older shopfronts.
  if(!isCorner&&[1,2,8,10,11,12,15].includes(k)){
   const col=[0x24496b,0x843849,0x24504a,0x714433][k%4],t=r-.14
   const z=k===11?1.38:1.12
   q([-t,3.12,.2],[t,3.12,.2],[t,2.78,z],[-t,2.78,z],col)
   q([-t,2.78,z],[t,2.78,z],[t,2.64,z],[-t,2.64,z],col)
   q([-t,2.67,z+.01],[t,2.67,z+.01],[t,2.64,z+.01],[-t,2.64,z+.01],0xffe4a8)
   for(let u of [-t,t])q([u,3.12,.2],[u,2.78,z],[u,2.64,z],[u,2.64,.2],edge)
  }
  const bottom=3.4+band,floors=Math.max(1,Math.round((h-bottom)/3.49)),pitch=(h-bottom)/floors
  const n=type===1?Math.max(2,Math.floor(w/2.2)):Math.ceil(w/10),bay=(w-.35)/n
  for(let i=0;i<floors;i++){
   const y=bottom+i*pitch
   if(i===0&&(type===3||k===5||k===9))face(0,y+.16,.082,w-.38,pitch-.4,166,82)
   else for(let j=0;j<n;j++){
    const sw=bay*(type===1?.68:type===0?.84:.986),x=(j-(n-1)/2)*bay
    const light=(i*7+j*3+k)%5===0?0xfff0db:i%3===1?0x9eacbd:0x758699
    face(x,y+pitch*.16,.048,sw,pitch*(type===2?.78:.66),70,89,light)
   }
   const z=type===2?.22:.105
   q([-r,y,0],[r,y,0],[r,y+.08,z],[-r,y+.08,z],edge)
   q([-r,y+.08,z],[r,y+.08,z],[r,y+.18,0],[-r,y+.18,0],tone)
  }
  if(type===3||type===1)for(const x of [-r+.09,r-.09])B(x,bottom,.08,.16,h-bottom,.2,edge)
  if(blade){
   // Each side reads left to right to its own audience. Separate the two
   // printed faces by the thickness of the steel casing to avoid ghost text.
   const x=(dz<0?-1:1)*(r-.31),reach=1.4,wide=.24,start=4.99
   B(x,start,.96,wide,blade,reach,0x393e4c)
   for(let y of [start+.21,start+blade-.32])B(x,y,.14,.14,.17,.33,shadow)
   for(let side of [-1,1]){
    let u=x+side*(wide*.5+.012)
    print([u,.96+side*.66],[u,.96-side*.66],start+.045,blade-.09,313,0,71,384)
   }
  }
  if(type===3||k===0)o.glow(0,3.16,over+.08,k%3?0xffb377:0x97ccff,2.18)
  return true
 }
}
